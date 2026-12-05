// Sums counting stats over rows and recomputes the rate stats from the sums.
export const sumStats = (rows) => {
	const totals = rows;
	let wins = 0;
	let loses = 0;

	let pa = 0;
	let ab = 0;
	let hits = 0;
	let s = 0;
	let d = 0;
	let t = 0;
	let hr = 0;
	let bb = 0;
	let sf = 0;
	let fc = 0;
	let k = 0;
	let rbi = 0;
	let r = 0;
	let avg = 0.0;
	let obp = 0.0;
	let slg = 0.0;
	let ops = 0.0;
	let barisp = 0.0;
	let lob = 0;
	let twooutrbi = 0;

	for (var i = 0; i < totals.length; i++) {
		wins += totals[i].WINS || 0;
		loses += totals[i].LOSES || 0;
		pa += totals[i].PA;
		ab += totals[i].AB;
		hits += totals[i].Hits;
		s += totals[i].S;
		d += totals[i].D;
		t += totals[i].T;
		hr += totals[i].HR;
		bb += totals[i].BB;
		sf += totals[i].SF;
		fc += totals[i].FC;
		k += totals[i].K;
		rbi += totals[i].RBI;
		r += totals[i].R;
		barisp += totals[i].BARISP;
		lob += totals[i].LOB;
		twooutrbi += totals[i].TWOOUTRBI;
	}
	barisp = i ? barisp / i : 0;

	// if ab = 0, 0
	// hits / ab
	if (ab === 0) {
		avg = 0;
	} else {
		avg = hits / ab;
	}

	// if ab + bb + sf = 0, 0
	// (hits + bb)/(ab + bb + sf)
	if (ab === 0) {
		obp = 0;
	} else {
		obp = (hits + bb) / (ab + bb + sf);
	}

	// if ab = 0, 0
	// ((s + (2 * d) + (3 * t) + (4 * hr)) / ab)
	if (ab === 0) {
		slg = 0;
	} else {
		slg = (s + 2 * d + 3 * t + 4 * hr) / ab;
	}

	// obp + slg
	ops = obp + slg;

	return {
		WINS: wins,
		LOSES: loses,
		PA: pa,
		AB: ab,
		Hits: hits,
		S: s,
		D: d,
		T: t,
		HR: hr,
		BB: bb,
		SF: sf,
		FC: fc,
		K: k,
		RBI: rbi,
		R: r,
		AVG: avg,
		OBP: obp,
		SLG: slg,
		OPS: ops,
		BARISP: barisp,
		LOB: lob,
		TWOOUTRBI: twooutrbi,
	};
};

// A player's career line: their summed stats plus name and id.
const calcTotals = (playersStats) => ({
	id: playersStats[0].PlayerId,
	PlayerId: playersStats[0].PlayerId,
	Year: '',
	Session: '',
	First: playersStats[0].First,
	Last: playersStats[0].Last,
	...sumStats(playersStats),
});

// Adds a totals footer row (over the table's current rows) to a column list.
// The first column reads "Totals"; team/year columns stay blank.
export const withTotalsFooter = (columns) =>
	columns.map((col, i) => ({
		...col,
		footer: (rows) => {
			if (i === 0) return 'Totals';
			if (['Session', 'Year'].includes(col.id)) return '';
			const totals = sumStats(rows);
			return col.format ? col.format(totals) : col.selector(totals);
		},
	}));

export default calcTotals;
