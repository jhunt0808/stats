import React from 'react';
import fields from '../../Data/performanceFields';
import { rate, seasonLabel, sessionAbbr } from '../../utils/format';
import styles from './topPerformers.module.scss';

const MIN_AB_FOR_AVG = 20;

// A leaderboard card: the top five rows of filteredPlayers for one stat.
// teamPage lists team seasons (Team Stats page) instead of players.
const TopPerformers = ({ filteredPlayers, param, teamPage }) => {
	const isAvg = param === fields.AVG;
	const criteria = isAvg && !teamPage ? `min. ${MIN_AB_FOR_AVG} AB` : null;

	const leaders = [...filteredPlayers]
		.filter((row) => !isAvg || teamPage || row.AB >= MIN_AB_FOR_AVG)
		.filter((row) => row[param] > 0)
		.sort((a, b) => b[param] - a[param])
		.slice(0, 5);

	return (
		<div className={`card ${styles.topPerformer}`}>
			<div className={styles.category}>
				<span className={styles.stat}>{param}</span>
				{criteria && <span className={styles.criteria}>{criteria}</span>}
			</div>
			<ol className={styles.list}>
				{leaders.map((row, i) => (
					<li key={`${row.id}-${param}`} className={styles.leader}>
						<span className={styles.rank}>{i + 1}</span>
						<span className={styles.who}>
							{teamPage ? (
								<a href={`/teams/${row.Session}/${row.id}`}>
									{sessionAbbr(row.Session)} · {row.Year}
								</a>
							) : (
								<>
									<a href={`/player/${row.PlayerId}/${row.First}-${row.Last}`}>
										{row.First} {row.Last}
									</a>
									{row.Session && (
										<span className={styles.season}>{seasonLabel(row)}</span>
									)}
								</>
							)}
						</span>
						<span className={styles.value}>
							{isAvg ? rate(row[param]) : row[param]}
						</span>
					</li>
				))}
				{leaders.length === 0 && <li className={styles.empty}>No data</li>}
			</ol>
		</div>
	);
};

export default TopPerformers;
