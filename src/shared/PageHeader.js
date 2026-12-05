import React from 'react';

const PageHeader = ({ title, subtitle, children }) => (
	<div className='page-header'>
		<h1>{title}</h1>
		{subtitle && <div className='page-subtitle'>{subtitle}</div>}
		{children}
	</div>
);

export default PageHeader;
