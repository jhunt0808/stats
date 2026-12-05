import React from 'react';
import { withTotalsFooter } from './utils/totals';
import { rate } from './utils/format';

const columns = [
	{
		pinned: 'left',
		name: 'Player',
		sortable: true,
		id: 'First',
		selector: (row) => row.First,
		cell: (row) =>
			row.First === 'Totals' ? (
				<div>
					{row.First} {row.Last}
				</div>
			) : (
				<div>
					<a
						href={`/player/${row.PlayerId}/${row.First}-${row.Last}`}
					>
						{row.First} {row.Last}
					</a>
				</div>
			),
		width: '140px',
		grow: 1
	},
	{
		name: 'Team / Session',
		id: 'Session',
		selector: (row) => row.Session,
		cell: (row) => (
			<div>
				<a href={`/teams/${row.Session}`}>{row.Session}</a>
			</div>
		),
		sortable: true,
		width: '140px'
	},
	{
		name: 'Year',
		id: 'Year',
		selector: (row) => row.Year,
		cell: (row) => (
			<div>
				<a href={`/teams/${row.Session}/${row.teamId}`}>{row.Year}</a>
			</div>
		),
		sortable: true,
		width: '70px'
	},
	{
		name: 'AB',
		id: 'AB',
		selector: (row) => row.AB,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'H',
		id: 'Hits',
		selector: (row) => row.Hits,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: '1B',
		id: 'S',
		selector: (row) => row.S,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: '2B',
		id: 'D',
		selector: (row) => row.D,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: '3B',
		id: 'T',
		selector: (row) => row.T,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'HR',
		id: 'HR',
		selector: (row) => row.HR,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'R',
		id: 'R',
		selector: (row) => row.R,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'RBI',
		id: 'RBI',
		selector: (row) => row.RBI,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'BB',
		id: 'BB',
		selector: (row) => row.BB,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'SO',
		id: 'K',
		selector: (row) => row.K,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'SF',
		id: 'SF',
		selector: (row) => row.SF,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'FC',
		id: 'FC',
		selector: (row) => row.FC,
		sortable: true,
		center: true,
		width: '65px'
	},
	{
		name: 'AVG',
		id: 'AVG',
		selector: (row) => row.AVG,
		sortable: true,
		center: true,
		width: '70px',
		format: (row) => rate(row.AVG)
	},
	{
		name: 'OBP',
		id: 'OBP',
		selector: (row) => row.OBP,
		sortable: true,
		center: true,
		width: '70px',
		format: (row) => rate(row.OBP)
	},
	{
		name: 'SLG',
		id: 'SLG',
		selector: (row) => row.SLG,
		sortable: true,
		center: true,
		width: '70px',
		format: (row) => rate(row.SLG)
	},
	{
		name: 'OPS',
		id: 'OPS',
		selector: (row) => row.OPS,
		sortable: true,
		center: true,
		width: '70px',
		format: (row) => rate(row.OPS)
	}
];

export default withTotalsFooter(columns);
