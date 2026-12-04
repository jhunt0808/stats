#!/usr/bin/env node
/*
 * Import GameChanger season exports into src/Data/stats.js and src/Data/teamStats.js.
 *
 *   yarn import-stats 2026
 *
 * Reads data/gamechanger/<year>/:
 *   seasons.csv  file,session,teamId,wins,losses  (one line per GameChanger export)
 *   players.csv  name,playerId                      (name as it appears in the export → src/Data/players.js id)
 *   <file>.csv   the GameChanger season export itself
 *
 * Re-running is safe: rows for the same Year + Session are replaced, not duplicated.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data', 'gamechanger');
const STATS_FILE = path.join(ROOT, 'src', 'Data', 'stats.js');
const TEAM_STATS_FILE = path.join(ROOT, 'src', 'Data', 'teamStats.js');
const PLAYERS_FILE = path.join(ROOT, 'src', 'Data', 'players.js');

// ---------- CSV ----------

function parseCsv(text) {
	text = text.replace(/^﻿/, '');
	const rows = [];
	let row = [];
	let field = '';
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quoted) {
			if (c === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else quoted = false;
			} else field += c;
		} else if (c === '"') quoted = true;
		else if (c === ',') {
			row.push(field);
			field = '';
		} else if (c === '\n' || c === '\r') {
			if (c === '\r' && text[i + 1] === '\n') i++;
			row.push(field);
			rows.push(row);
			row = [];
			field = '';
		} else field += c;
	}
	if (field || row.length) {
		row.push(field);
		rows.push(row);
	}
	return rows;
}

// Simple CSVs we maintain by hand (header row, then records).
function readTable(file) {
	const [header, ...rows] = parseCsv(fs.readFileSync(file, 'utf8')).filter((r) => r.some((v) => v.trim()));
	return rows.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] || '').trim()])));
}

// ---------- reading/writing src/Data/*.js ----------

function loadDataModule(file) {
	const src = fs.readFileSync(file, 'utf8');
	const match = src.match(/export default (\w+);/);
	if (!match) throw new Error(`No "export default" found in ${file}`);
	return { name: match[1], value: new Function(src.replace(match[0], `return ${match[1]};`))() };
}

function formatValue(v) {
	if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
	return String(v);
}

function writeDataModule(file, name, rows) {
	const body = rows
		.map((row) => `\t{\n${Object.entries(row).map(([k, v]) => `\t\t${k}: ${formatValue(v)},\n`).join('')}\t},\n`)
		.join('');
	fs.writeFileSync(file, `const ${name} = [\n${body}];\n\nexport default ${name};\n`);
}

// ---------- GameChanger export ----------

function toNumber(v) {
	if (v === undefined || v === '' || v === '-' || v === 'N/A') return 0;
	const n = Number(v);
	if (Number.isNaN(n)) throw new Error(`Not a number: "${v}"`);
	return n;
}

// GameChanger → our field names. Only batting columns, in the order stats.js uses.
const BATTING_FIELDS = [
	['PA', 'PA'],
	['AB', 'AB'],
	['Hits', 'H'],
	['S', '1B'],
	['D', '2B'],
	['T', '3B'],
	['HR', 'HR'],
	['BB', 'BB'],
	['SF', 'SF'],
	['FC', 'FC'],
	['K', 'SO'],
	['RBI', 'RBI'],
	['R', 'R'],
	['AVG', 'AVG'],
	['OBP', 'OBP'],
	['SLG', 'SLG'],
	['OPS', 'OPS'],
	['BARISP', 'BA/RISP'],
	['LOB', 'LOB'],
	['TWOOUTRBI', '2OUTRBI'],
];

function readExport(file) {
	const rows = parseCsv(fs.readFileSync(file, 'utf8'));
	// Row 0 is the section banner ("Batting", "Pitching", "Fielding"); row 1 is the column names.
	// Pitching/fielding reuse names like H, BB, SO and LOB, so only look inside the batting section.
	const sections = rows[0];
	const header = rows[1];
	const battingEnd = sections.findIndex((s, i) => i > 0 && s && s !== 'Batting');
	const col = {};
	for (const [, gc] of BATTING_FIELDS) {
		const i = header.indexOf(gc);
		if (i === -1 || (battingEnd !== -1 && i >= battingEnd)) throw new Error(`${file}: no batting column "${gc}"`);
		col[gc] = i;
	}
	const batting = (r) => Object.fromEntries(BATTING_FIELDS.map(([ours, gc]) => [ours, toNumber(r[col[gc]])]));
	const gpCol = header.indexOf('GP');

	const players = [];
	const skipped = [];
	let totals = null;
	for (const r of rows.slice(2)) {
		if (r[0] === 'Totals') totals = batting(r);
		else if (r[0] === 'Glossary') break;
		else if ((r[1] || r[2] || '').trim()) {
			const name = `${r[2].trim()} ${r[1].trim()}`.trim();
			const line = batting(r);
			// On the roster but never played: leave them out.
			if (toNumber(r[gpCol]) === 0 && line.PA === 0) skipped.push(name);
			else players.push({ name, ...line });
		}
	}
	if (!totals) throw new Error(`${file}: no Totals row`);
	return { players, skipped, totals };
}

// ---------- main ----------

function main() {
	const year = process.argv[2];
	if (!/^\d{4}$/.test(year || '')) {
		console.error('Usage: yarn import-stats <year>');
		process.exit(1);
	}
	const yearDir = path.join(DATA_DIR, year);
	const seasons = readTable(path.join(yearDir, 'seasons.csv'));
	const nameToId = Object.fromEntries(readTable(path.join(yearDir, 'players.csv')).map((p) => [p.name, Number(p.playerId)]));

	const playersById = Object.fromEntries(loadDataModule(PLAYERS_FILE).value.map((p) => [p.value, p.label]));
	const stats = loadDataModule(STATS_FILE);
	const teamStats = loadDataModule(TEAM_STATS_FILE);

	const sessions = new Set(seasons.map((s) => s.session));
	const replacing = (r) => r.Year === year && sessions.has(r.Session);
	const keptTeams = teamStats.value.filter((r) => !replacing(r));

	const errors = [];
	const statsBySession = {};
	const teamBySession = {};
	let nextId = Math.max(0, ...stats.value.map((r) => r.id)) + 1;

	for (const season of seasons) {
		const teamId = Number(season.teamId);
		const clash = keptTeams.find((t) => t.id === teamId);
		if (clash) errors.push(`teamId ${teamId} is already used by ${clash.Year} ${clash.Session}`);

		// Rows already on the site for this session: reuse their ids and order so a re-import only
		// shows what actually changed.
		const existing = stats.value.filter((r) => r.Year === year && r.Session === season.session);
		const newStats = (statsBySession[season.session] = []);

		const { players, skipped, totals } = readExport(path.join(yearDir, season.file));
		if (skipped.length) console.log(`${year} ${season.session}: skipped (0 GP, 0 PA): ${skipped.join(', ')}`);
		for (const p of players) {
			const playerId = nameToId[p.name];
			if (!playerId) {
				errors.push(`${season.file}: "${p.name}" is not in ${year}/players.csv`);
				continue;
			}
			const label = playersById[playerId];
			if (label === undefined) {
				errors.push(`${season.file}: player id ${playerId} ("${p.name}") is not in src/Data/players.js`);
				continue;
			}
			if (newStats.some((r) => r.PlayerId === playerId)) {
				errors.push(`${season.file}: player id ${playerId} is used for more than one name`);
				continue;
			}
			const [First, ...rest] = label.trim().split(' ');
			const { name, ...line } = p;
			const old = existing.find((r) => r.PlayerId === playerId);
			newStats.push({ id: old ? old.id : nextId++, Year: year, Session: season.session, teamId, PlayerId: playerId, First, Last: rest.join(' '), ...line });
		}
		const position = (r) => {
			const i = existing.findIndex((e) => e.PlayerId === r.PlayerId);
			return i === -1 ? Infinity : i;
		};
		newStats.sort((a, b) => position(a) - position(b)); // stable: new players stay in export order, after existing ones
		for (const r of existing) {
			if (!newStats.some((n) => n.PlayerId === r.PlayerId)) {
				console.log(`${year} ${season.session}: removing ${r.First} ${r.Last} (${r.PlayerId}), not in the export`);
			}
		}

		// Same key order as the existing teamStats.js entries.
		teamBySession[season.session] = {
			id: teamId,
			AB: totals.AB,
			BARISP: totals.BARISP,
			BB: totals.BB,
			D: totals.D,
			FC: totals.FC,
			HR: totals.HR,
			Hits: totals.Hits,
			K: totals.K,
			LOB: totals.LOB,
			PA: totals.PA,
			R: totals.R,
			WINS: Number(season.wins),
			LOSES: Number(season.losses),
			RBI: totals.RBI,
			S: totals.S,
			SF: totals.SF,
			Session: season.session,
			T: totals.T,
			TWOOUTRBI: totals.TWOOUTRBI,
			Year: year,
			AVG: totals.AVG,
			OBP: totals.OBP,
			SLG: totals.SLG,
			OPS: totals.OPS,
		};
		const action = existing.length ? `replacing ${existing.length} existing rows` : 'new';
		console.log(`${year} ${season.session}: ${players.length} players (${action}), team ${teamId} (${season.wins}-${season.losses})`);
	}

	if (errors.length) {
		console.error(`\nNothing was written:\n  ${errors.join('\n  ')}`);
		process.exit(1);
	}

	writeDataModule(STATS_FILE, stats.name, spliceSessions(stats.value, year, statsBySession, (rows) => rows));
	writeDataModule(TEAM_STATS_FILE, teamStats.name, spliceSessions(teamStats.value, year, teamBySession, (row) => [row]));
	const count = Object.values(statsBySession).reduce((n, rows) => n + rows.length, 0);
	console.log(`\nWrote ${count} player rows and ${Object.keys(teamBySession).length} team rows.`);
}

// Put each session's new rows where that session's old rows were; sessions not on the site yet go at the end.
function spliceSessions(rows, year, bySession, toRows) {
	const out = [];
	const placed = new Set();
	for (const r of rows) {
		if (r.Year !== year || !(r.Session in bySession)) out.push(r);
		else if (!placed.has(r.Session)) {
			placed.add(r.Session);
			out.push(...toRows(bySession[r.Session]));
		}
	}
	for (const session of Object.keys(bySession)) if (!placed.has(session)) out.push(...toRows(bySession[session]));
	return out;
}

if (require.main === module) main();

module.exports = { parseCsv, readExport };
