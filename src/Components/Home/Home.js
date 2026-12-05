import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
	faArrowRight,
	faChartColumn,
	faScaleBalanced,
	faTableList,
	faTrophy,
} from '@fortawesome/free-solid-svg-icons';
import statsData from '../../Data/stats';
import calcTotals from '../../utils/totals';
import { rate, sessionAbbr } from '../../utils/format';
import { teamSeasons } from '../../utils/seasons';
import styles from './home.module.scss';

// Decorative softball with red stitching.
const Softball = ({ className }) => (
	<svg className={className} viewBox='0 0 100 100' aria-hidden='true'>
		<circle cx='50' cy='50' r='48' fill='var(--gold)' />
		<path
			d='M22 12 C40 32 40 68 22 88 M78 12 C60 32 60 68 78 88'
			fill='none'
			stroke='#c8312a'
			strokeWidth='2.5'
			strokeDasharray='5 4'
		/>
	</svg>
);

const TEAMS = ['Scared Hitless', 'Journey 2'];
const MIN_CAREER_AB = 50;

// Career totals for each player, counting only their seasons on one team.
const careerLeaders = (teamName) => {
	const byPlayer = {};
	statsData
		.filter((row) => row.Session.includes(teamName))
		.forEach((row) => {
			(byPlayer[row.PlayerId] = byPlayer[row.PlayerId] || []).push(row);
		});
	const careers = Object.values(byPlayer).map(calcTotals);
	const top = (key, filter = () => true) =>
		careers.filter(filter).sort((a, b) => b[key] - a[key])[0];

	return [
		{ label: 'Hits', player: top('Hits'), value: (p) => p.Hits },
		{ label: 'HR', player: top('HR'), value: (p) => p.HR },
		{
			label: 'AVG',
			note: `min. ${MIN_CAREER_AB} AB`,
			player: top('AVG', (p) => p.AB >= MIN_CAREER_AB),
			value: (p) => rate(p.AVG),
		},
	];
};

const TeamCard = ({ name }) => {
	const seasons = teamSeasons(name);
	const latest = seasons[0];
	const wins = seasons.reduce((sum, s) => sum + s.WINS, 0);
	const losses = seasons.reduce((sum, s) => sum + s.LOSES, 0);
	const years = seasons.map((s) => Number(s.Year));
	const first = Math.min(...years);
	const last = Math.max(...years);
	const pct = wins + losses ? wins / (wins + losses) : 0;

	return (
		<section className={`card ${styles.teamCard}`}>
			<div className={styles.teamCardHeader}>
				<div>
					<h2 className={styles.teamName}>
						<a href={`/teams/${name}`}>{name}</a>
					</h2>
					<div className={styles.teamMeta}>
						{first === last ? first : `${first}–${last}`} · {seasons.length}{' '}
						{seasons.length === 1 ? 'session' : 'sessions'}
					</div>
				</div>
				<div className={styles.record}>
					<div className={styles.recordValue}>
						{wins}–{losses}
					</div>
					<div className={styles.recordLabel}>All-time · {rate(pct)}</div>
				</div>
			</div>

			<a
				className={styles.latest}
				href={`/teams/${latest.Session}/${latest.id}`}
			>
				<span className={styles.latestLabel}>Latest session</span>
				<span className={styles.latestSeason}>
					{sessionAbbr(latest.Session)} · {latest.Year}
				</span>
				<span
					className={
						latest.WINS >= latest.LOSES
							? styles.winningRecord
							: styles.losingRecord
					}
				>
					{latest.WINS}–{latest.LOSES}
				</span>
			</a>

			<div className={styles.leadersLabel}>Team career leaders</div>
			<ul className={styles.leaders}>
				{careerLeaders(name).map(({ label, note, player, value }) =>
					player ? (
						<li key={label}>
							<span className={styles.leaderStat} title={note}>
								{label}
							</span>
							<a
								href={`/player/${player.PlayerId}/${player.First}-${player.Last}`}
							>
								{player.First} {player.Last}
							</a>
							<span className={styles.leaderValue}>{value(player)}</span>
						</li>
					) : null,
				)}
			</ul>

			<a className={styles.cardLink} href={`/teams/${name}`}>
				View {name} stats <FontAwesomeIcon icon={faArrowRight} />
			</a>
		</section>
	);
};

const EXPLORE = [
	{
		href: '/teams',
		icon: faTrophy,
		title: 'Team Stats',
		text: 'Records and totals for every session.',
	},
	{
		href: '/career',
		icon: faChartColumn,
		title: 'Career Stats',
		text: 'Each player’s totals across all seasons.',
	},
	{
		href: '/compare',
		icon: faScaleBalanced,
		title: 'Compare Players',
		text: 'Put players’ sessions side by side.',
	},
	{
		href: '/all',
		icon: faTableList,
		title: 'All Stats',
		text: 'Every player, every session, filterable.',
	},
];

const Home = () => {
	const players = new Set(statsData.map((row) => row.PlayerId)).size;
	const seasons = TEAMS.reduce((n, t) => n + teamSeasons(t).length, 0);
	const all = calcTotals(statsData);
	const years = statsData.map((row) => Number(row.Year));

	return (
		<div className={styles.home}>
			<section className={styles.scoreboard}>
				<Softball className={styles.ball} />
				<div className={styles.hero}>
					<div className={styles.kicker}>Since {Math.min(...years)}</div>
					<h1>Softball Stats</h1>
					<p>Every at-bat for Scared Hitless and Journey 2.</p>
				</div>
				<dl className={styles.board}>
					{[
						['Sessions', seasons],
						['Players', players],
						['Hits', all.Hits.toLocaleString()],
						['Home runs', all.HR.toLocaleString()],
						['Runs', all.R.toLocaleString()],
					].map(([label, value]) => (
						<div key={label} className={styles.cell}>
							<dt>{label}</dt>
							<dd>{value}</dd>
						</div>
					))}
				</dl>
			</section>

			<div className={styles.teams}>
				{TEAMS.map((name) => (
					<TeamCard key={name} name={name} />
				))}
			</div>

			<h2 className='section-title'>Explore</h2>
			<div className={styles.explore}>
				{EXPLORE.map(({ href, icon, title, text }) => (
					<a key={href} href={href} className={`card ${styles.exploreCard}`}>
						<span className={styles.exploreIcon}>
							<FontAwesomeIcon icon={icon} />
						</span>
						<span>
							<span className={styles.exploreTitle}>{title}</span>
							<span className={styles.exploreText}>{text}</span>
						</span>
					</a>
				))}
			</div>
		</div>
	);
};

export default Home;
