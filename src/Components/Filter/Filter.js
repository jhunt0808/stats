import React from 'react';
import SessionSelect from '../SessionSelect';
import YearSelect from '../YearSelect';
import LeagueSelect from '../LeagueSelect';
import styles from './filter.module.scss';

const Filter = ({
	filterText,
	onFilter,
	onClear,
	onSelectFn,
	clearSelection,
	removeValue,
	yearsFilter,
	sessionFilter,
	textFilter,
	leagueFilter,
	teamsPage,
}) => {
	return (
		<div className={styles.filtersWrapper}>
			{leagueFilter && (
				<LeagueSelect
					onSelectFn={onSelectFn}
					clearSelection={clearSelection}
					removeValue={removeValue}
				/>
			)}
			{yearsFilter && (
				<YearSelect
					onSelectFn={onSelectFn}
					clearSelection={clearSelection}
					removeValue={removeValue}
				/>
			)}
			{sessionFilter && (
				<SessionSelect
					onSelectFn={onSelectFn}
					clearSelection={clearSelection}
					removeValue={removeValue}
					teamsPage={teamsPage}
				/>
			)}
			{textFilter && (
				<div className={styles.nameFilter}>
					<input
						id='search'
						type='search'
						placeholder='Filter by first name'
						aria-label='Filter by first name'
						value={filterText}
						onChange={onFilter}
					/>
					{filterText && (
						<button type='button' aria-label='Clear filter' onClick={onClear}>
							✕
						</button>
					)}
				</div>
			)}
		</div>
	);
};

export default Filter;
