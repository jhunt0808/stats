import React, { useMemo, useState } from 'react';
import useProgressiveRows from '../../shared/useProgressiveRows';
import PageHeader from '../../shared/PageHeader';
import DataTable from 'react-data-table-component';
import statsData from '../../Data/stats';
import Filter from '../Filter/Filter';
import columns from '../../Columns';
import sessionOptions from '../../Data/SessionOptions';
import sessionsArray from '../../Data/Sessions';
import yearOptions from '../../Data/YearOptions';
import yearsArray from '../../Data/Years';
import styles from '../Team/team.module.scss';
import fields from '../../Data/performanceFields';
import TopPerformers from '../TopPerformers/TopPerformers';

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

const StatsTable = () => {
	const [filterText, setFilterText] = useState('');
	const [sessions, setSessions] = useState(sessionsArray);
	const [years, setYears] = useState(yearsArray);
	const [resetPaginationToggle, setResetPaginationToggle] = useState(false);
	let filteredPlayers = [];

	const filteredPlayersFunc = () => {
		filteredPlayers = statsData
			.filter(
				(player) =>
					player.First.toLowerCase() &&
					player.First.toLowerCase().includes(filterText.toLowerCase()),
			)
			.filter((player) => sessions.includes(player.Session))
			.filter((player) => years.includes(player.Year));
	};

	filteredPlayersFunc();
	// Recompute only when the filters change, so the table can build its rows
	// progressively (see useProgressiveRows).
	const rows = useMemo(() => filteredPlayers, [filterText, sessions, years]);
	const shownRows = useProgressiveRows(rows);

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
		const handleClear = () => {
			if (filterText) {
				setResetPaginationToggle(!resetPaginationToggle);
				setFilterText('');
			}
		};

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
				onFilter={(e) => setFilterText(e.target.value)}
				onClear={handleClear}
				filterText={filterText}
				onSelectFn={handleSelect}
				clearSelection={clearSelection}
				removeValue={removeValue}
				yearsFilter={true}
				sessionFilter={true}
				textFilter={true}
			/>
		);
	}, [filterText, resetPaginationToggle]);

	return (
		<>
			<PageHeader title='All Stats' subtitle='Every player, every session.' />
			<div>
				<div className={styles.teamInfo}>
					{/* <div className={styles.record}>
					<h3>Record</h3>
					<div>
						{teamStat[0].WINS} - {teamStat[0].LOSES}
					</div>
				</div> */}
					<div className={styles.teamLeaders}>
						<h2 className='section-title'>Best sessions</h2>
						<div className={styles.topPerformersWrapper}>
							<TopPerformers filteredPlayers={statsData} param={fields.AVG} />

							<TopPerformers filteredPlayers={statsData} param={fields.HR} />

							<TopPerformers filteredPlayers={statsData} param={fields.RBI} />
							<TopPerformers filteredPlayers={statsData} param={fields.Hits} />
						</div>
					</div>
				</div>
				<div className='table-card'>
					<DataTable
						showFooter
						theme='stats'
						columns={columns}
						data={shownRows}
						fixedHeader={true}
						responsive
						subHeader={subHeaderComponentMemo}
						dense={true}
						persistTableHead
						striped={true}
						highlightOnHover={true}
						customStyles={customStyles}
						defaultSortFieldId='AB'
						defaultSortAsc={false}
						noHeader={true}
					/>
				</div>
			</div>
		</>
	);
};

export default StatsTable;
