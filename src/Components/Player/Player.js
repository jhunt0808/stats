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
	let filteredPlayers = [];
	let name = '';
	let player = [];
	const filteredPlayersFunc = () => {
		filteredPlayers = statsData
			.filter((player) => player.PlayerId === playerId.playerId)
			.filter((team) => years.includes(team.Year))
			.filter((team) => sessions.includes(team.Session));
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
	const career = allSeasons.length ? calcTotals(allSeasons) : null;
	const seasonYears = allSeasons.map((row) => Number(row.Year));
	const teams = [
		...new Set(
			allSeasons.map((row) =>
				row.Session.startsWith('Scared Hitless')
					? 'Scared Hitless'
					: row.Session,
			),
		),
	];
	const span =
		Math.min(...seasonYears) === Math.max(...seasonYears)
			? Math.min(...seasonYears)
			: `${Math.min(...seasonYears)}–${Math.max(...seasonYears)}`;

	return (
		<div className={styles.playerWrapper}>
			<PageHeader
				title={name}
				subtitle={
					career &&
					`${teams.join(' & ')} · ${span} · ${allSeasons.length} ${
						allSeasons.length === 1 ? 'session' : 'sessions'
					}`
				}
			/>
			{career && (
				<>
					<h2 className='section-title'>Career</h2>
					<div className={teamStyles.statTiles}>
						<StatTile label='AVG' value={rate(career.AVG)} />
						<StatTile label='OPS' value={rate(career.OPS)} />
						<StatTile label='Hits' value={career.Hits} />
						<StatTile label='HR' value={career.HR} />
						<StatTile label='RBI' value={career.RBI} />
						<StatTile label='Runs' value={career.R} />
					</div>
					<SeasonChart rows={allSeasons} />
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
