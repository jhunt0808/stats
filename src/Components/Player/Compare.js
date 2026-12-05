import React, { useMemo, useState } from 'react';
import useProgressiveRows from '../../shared/useProgressiveRows';
import PageHeader from '../../shared/PageHeader';
import DataTable from 'react-data-table-component';
import statsData from '../../Data/stats';
import CompareFilters from './CompareFilters';
import columns from '../../Columns';
import playersDropdown from '../../Data/players';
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

const playerDropdownValue = [];
playersDropdown.forEach((p) => playerDropdownValue.push(p.value));

const Compare = () => {
	const [players, setPlayers] = useState(playerDropdownValue);
	let filteredPlayers = [];

	const filteredPlayersFunc = () => {
		filteredPlayers = statsData.filter((player) =>
			players.includes(player.PlayerId),
		);
	};

	filteredPlayersFunc();
	// Recompute only when the filters change, so the table can build its rows
	// progressively (see useProgressiveRows).
	const rows = useMemo(() => filteredPlayers, [players]);
	const shownRows = useProgressiveRows(rows);

	const resetPlayersSelect = () => {
		setPlayers(playerDropdownValue);
	};

	const subHeaderComponentMemo = React.useMemo(() => {
		const handleSelect = (inputValue) => {
			if (inputValue) {
				setPlayers([]);
				inputValue.forEach((p) => {
					setPlayers((oldArray) => [...oldArray, p.value]);
				});
			}
		};

		const removeValue = (inputValue) => {
			if (inputValue) {
				handleSelect(inputValue);
			} else {
				setPlayers([]);
				resetPlayersSelect();
			}
		};

		const clearSelection = () => {
			setPlayers([]);
			resetPlayersSelect();
		};

		return (
			<CompareFilters
				onSelectFn={handleSelect}
				clearSelection={clearSelection}
				removeValue={removeValue}
			/>
		);
	}, []);

	return (
		<div>
			<PageHeader
				title='Compare Players'
				subtitle='Pick players to see their sessions side by side.'
			/>
			<div className={styles.teamInfo}>
				<div className={styles.teamLeaders}>
					<h2 className='section-title'>Best sessions</h2>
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
	);
};

export default Compare;
