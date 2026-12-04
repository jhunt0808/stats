import React from 'react';

// A single headline number with a small label above it.
const StatTile = ({ label, value, note }) => (
	<div className='card stat-tile'>
		<div className='stat-tile-label'>{label}</div>
		<div className='stat-tile-value'>{value}</div>
		{note && <div className='stat-tile-note'>{note}</div>}
	</div>
);

export default StatTile;
