import React, { useState } from 'react';
import PageHeader from '../../shared/PageHeader';
import DataTable from 'react-data-table-component';
import Filter from '../Filter/Filter';
import teamColumns from './TeamColumns';
import sessionOptions from '../../Data/SessionOptions';
import sessionsArray from '../../Data/Sessions';
import yearOptions from '../../Data/YearOptions';
import yearsArray from '../../Data/Years';
import TopPerformers from '../TopPerformers/TopPerformers';
import teamStats from '../../Data/teamStats';
import fields from '../../Data/performanceFields';
import styles from '../Team/team.module.scss';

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

const TeamsStats = () => {
	const [sessions, setSessions] = useState(sessionsArray);
	const [years, setYears] = useState(yearsArray);
	let filteredPlayers = [];

	const filteredPlayersFunc = () => {
		filteredPlayers = teamStats
			.filter((team) => years.includes(team.Year))
			.filter((team) => sessions.includes(team.Session));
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

	return (
		<div>
			<PageHeader
				title='Team Stats'
				subtitle='Session-by-session totals for every team.'
			/>
			<div className={styles.teamInfo}>
				<div className={styles.teamLeaders}>
					<h2 className='section-title'>Best sessions</h2>
					<div className={styles.topPerformersWrapper}>
						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.AVG}
							teamPage={true}
						/>

						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.HR}
							teamPage={true}
						/>

						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.RBI}
							teamPage={true}
						/>
						<TopPerformers
							filteredPlayers={filteredPlayers}
							param={fields.Hits}
							teamPage={true}
						/>
					</div>
				</div>
			</div>

			<div className='table-card'>
				<DataTable
					showFooter
					theme='stats'
					columns={teamColumns}
					data={filteredPlayers}
					responsive
					fixedHeader={true}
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
	);
};

export default TeamsStats;
