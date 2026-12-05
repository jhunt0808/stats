import React, { useState } from 'react';
import DataTable from 'react-data-table-component';
import statsData from '../../Data/stats';
import playersData from '../../Data/players';
import sessionOptions from '../../Data/SessionOptions';
import sessionsArray from '../../Data/Sessions';
import yearOptions from '../../Data/YearOptions';
import yearsArray from '../../Data/Years';
import columns from './Columns';
import Filter from '../Filter/Filter';
import styles from './player.module.scss';
import teamStyles from '../Team/team.module.scss';
import PageHeader from '../../shared/PageHeader';
import StatTile from '../../shared/StatTile';
import SeasonChart from './SeasonChart';
import calcTotals from '../../utils/totals';
import { rate } from '../../utils/format';
import SegmentedControl from '../../shared/SegmentedControl';

const ALL_TEAMS = 'all';

// 'Scared Hitless - 2' → 'Scared Hitless'; 'Journey 2' stays as is.
const teamOf = (row) => row.Session.replace(/ - \d$/, '');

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

const Player = (playerId) => {
	const [sessions, setSessions] = useState(sessionsArray);
	const [years, setYears] = useState(yearsArray);
	const [team, setTeam] = useState(ALL_TEAMS);
	let filteredPlayers = [];
	let name = '';
	let player = [];
	const filteredPlayersFunc = () => {
		filteredPlayers = statsData
			.filter((player) => player.PlayerId === playerId.playerId)
			.filter((team) => years.includes(team.Year))
			.filter((team) => sessions.includes(team.Session))
			.filter((row) => team === ALL_TEAMS || teamOf(row) === team);
		player = playersData.filter((player) => player.value === playerId.playerId);
		name = [player[0].label];
	};

	filteredPlayersFunc();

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
			<Filter
				onFilter={() => {}}
				filters={'sessions'}
				onClear={''}
				filterText={''}
				onSelectFn={handleSelect}
				clearSelection={clearSelection}
				removeValue={removeValue}
				yearsFilter={true}
				sessionFilter={true}
				textFilter={false}
			/>
		);
	}, []);

	const allSeasons = statsData.filter(
		(row) => row.PlayerId === playerId.playerId,
	);
	const teamRows = allSeasons.filter(
		(row) => team === ALL_TEAMS || teamOf(row) === team,
	);
	const career = teamRows.length ? calcTotals(teamRows) : null;
	const seasonYears = allSeasons.map((row) => Number(row.Year));
	const teams = [...new Set(allSeasons.map(teamOf))];
	const span =
		Math.min(...seasonYears) === Math.max(...seasonYears)
			? Math.min(...seasonYears)
			: `${Math.min(...seasonYears)}–${Math.max(...seasonYears)}`;

	return (
		<div className={styles.playerWrapper}>
			<PageHeader
				title={name}
				subtitle={
					allSeasons.length > 0 &&
					`${teams.join(' & ')} · ${span} · ${allSeasons.length} ${
						allSeasons.length === 1 ? 'session' : 'sessions'
					}`
				}
			/>
			{teams.length > 1 && (
				<SegmentedControl
					className={styles.teamToggle}
					label='Team'
					options={[
						{ value: ALL_TEAMS, label: 'All teams' },
						...teams.map((t) => ({ value: t, label: t })),
					]}
					value={team}
					onChange={setTeam}
				/>
			)}
			{career && (
				<>
					<h2 className='section-title'>
						{team === ALL_TEAMS ? 'Career' : `Career · ${team}`}
					</h2>
					<div className={teamStyles.statTiles}>
						<StatTile label='AVG' value={rate(career.AVG)} />
						<StatTile label='OPS' value={rate(career.OPS)} />
						<StatTile label='Hits' value={career.Hits} />
						<StatTile label='HR' value={career.HR} />
						<StatTile label='RBI' value={career.RBI} />
						<StatTile label='Runs' value={career.R} />
					</div>
					<SeasonChart rows={teamRows} />
				</>
			)}
			<h2 className='section-title'>Sessions</h2>
			<div className='table-card'>
				<DataTable
					showFooter
					theme='stats'
					noHeader={true}
					columns={columns}
					data={filteredPlayers}
					fixedHeader={true}
					responsive
					subHeader={subHeaderComponentMemo}
					dense={true}
					striped={true}
					highlightOnHover={true}
					defaultSortFieldId='AB'
					defaultSortAsc={false}
					customStyles={customStyles}
				/>
			</div>
		</div>
	);
};

export default Player;
