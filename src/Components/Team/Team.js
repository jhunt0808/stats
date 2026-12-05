import React, { useMemo, useState } from 'react';
import useProgressiveRows from '../../shared/useProgressiveRows';
import { rate } from '../../utils/format';
import StatTile from '../../shared/StatTile';
import PageHeader from '../../shared/PageHeader';
import DataTable from 'react-data-table-component';
import statsData from '../../Data/stats';
import teamStats from '../../Data/teamStats';
import styles from './team.module.scss';
import Filter from '../Filter/Filter';
import fields from '../../Data/performanceFields';
import TopPerformers from '../TopPerformers/TopPerformers';
import sessionOptions from '../../Data/SessionOptions';
import sessionsArray from '../../Data/Sessions';
import yearOptions from '../../Data/YearOptions';
import yearsArray from '../../Data/Years';
import columns from '../../Columns';

const customStyles = {
	headCells: {
		style: {
			alignItems: 'center',
			paddingLeft: '10px',
			paddingRight: '10px',
		},
	},
	cells: {
		style: {
			paddingLeft: '10px',
			paddingRight: '10px',
		},
	},
};

const Team = (props) => {
	const [sessions, setSessions] = useState(sessionsArray);
	const [years, setYears] = useState(yearsArray);
	let filteredPlayers = [];
	let isJourney = false;

	const filteredPlayersFunc = () => {
		if (props.teamName !== 'Scared Hitless') {
			isJourney = true;
		}
		filteredPlayers = statsData
			.filter((team) => team.Session.includes(props.teamName))
			.filter((team) => years.includes(team.Year))
			.filter((team) => sessions.includes(team.Session));

		if (props.teamId) {
			filteredPlayers = statsData.filter(
				(team) => team.teamId === props.teamId,
			);
		}
	};

	filteredPlayersFunc();
	// Recompute only when the filters change, so the table can build its rows
	// progressively (see useProgressiveRows).
	const rows = useMemo(
		() => filteredPlayers,
		[props.teamName, props.teamId, years, sessions],
	);
	const shownRows = useProgressiveRows(rows);

	let filteredTeams = [];
	if (!isNaN(props.teamId)) {
		filteredTeams = teamStats.filter((team) => team.id === props.teamId);
	}

	const name = props.teamName;
	const season = filteredTeams[0];
	const seasonSubtitle = season
		? `${season.Year} session`
		: `Every ${name} session`;

	const resetSessionSelect = () => {
		sessionOptions.forEach((so) => {
			setSessions((oldArray) => [...oldArray, so.value]);
		});
	};

	const resetYearsSelect = () => {
		yearOptions.forEach((yo) => {
			setYears((xx) => [...xx, yo.value]);
		});
	};

	const subHeaderComponentMemo = React.useMemo(() => {
		const handleSelect = (inputValue, select) => {
			if (select === 'years') {
				if (inputValue) {
					setYears([]);
					inputValue.forEach((iv) => {
						setYears((xx) => [...xx, iv.value]);
					});
				}
			}

			if (select === 'sessions') {
				if (inputValue) {
					setSessions([]);
					inputValue.forEach((iv) => {
						setSessions((oldArray) => [...oldArray, iv.value]);
					});
				}
			}
		};

		const removeValue = (inputValue, select) => {
			if (select === 'sessions') {
				if (inputValue) {
					handleSelect(inputValue, 'sessions');
				} else {
					clearSelection('sessions');
				}
			}

			if (select === 'years') {
				if (inputValue) {
					handleSelect(inputValue, 'years');
				} else {
					clearSelection('years');
				}
			}
		};

		const clearSelection = (select) => {
			if (select === 'sessions') {
				setSessions([]);
				resetSessionSelect();
			} else if (select === 'years') {
				setYears([]);
				resetYearsSelect();
			}
		};

		return (
			isNaN(props.teamId) && (
				<Filter
					onFilter={() => {}}
					filters={'sessions'}
					onClear={''}
					filterText={''}
					onSelectFn={handleSelect}
					clearSelection={clearSelection}
					removeValue={removeValue}
					yearsFilter={true}
					sessionFilter={!isJourney}
					textFilter={false}
					teamsPage={!isJourney}
				/>
			)
		);
	}, [isJourney, props.teamId]);

	return (
		<div>
			<PageHeader title={name} subtitle={seasonSubtitle} />
			{season && (
				<div className={styles.statTiles}>
					<StatTile label='Record' value={`${season.WINS}–${season.LOSES}`} />
					<StatTile label='AVG' value={rate(season.AVG)} />
					<StatTile label='OPS' value={rate(season.OPS)} />
					<StatTile label='Runs' value={season.R} />
					<StatTile label='HR' value={season.HR} />
				</div>
			)}
			<div className={styles.teamInfo}>
				<div className={styles.teamLeaders}>
					<h2 className='section-title'>
						{season ? 'Session leaders' : 'Best sessions'}
					</h2>
					<div className={styles.topPerformersWrapper}>
						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.AVG}
							teamPage={false}
						/>

						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.HR}
							teamPage={false}
						/>

						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.RBI}
							teamPage={false}
						/>
						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.Hits}
							teamPage={false}
						/>
					</div>
				</div>
			</div>
			<div className='table-card'>
				<DataTable
					showFooter
					theme='stats'
					noHeader={true}
					columns={columns}
					data={shownRows}
					responsive
					fixedHeader={true}
					dense={true}
					striped={true}
					subHeader={subHeaderComponentMemo}
					highlightOnHover={true}
					defaultSortFieldId='AB'
					defaultSortAsc={false}
					customStyles={customStyles}
				/>
			</div>
		</div>
	);
};

export default Team;
