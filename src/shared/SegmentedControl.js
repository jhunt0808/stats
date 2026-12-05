import React from 'react';

// A row of toggle buttons where exactly one option is selected.
// options: [{ value, label }]
const SegmentedControl = ({
	options,
	value,
	onChange,
	label,
	className = '',
}) => (
	<div className={`segmented ${className}`} role='group' aria-label={label}>
		{options.map((option) => (
			<button
				key={option.value}
				type='button'
				className={option.value === value ? 'selected' : ''}
				aria-pressed={option.value === value}
				onClick={() => onChange(option.value)}
			>
				{option.label}
			</button>
		))}
	</div>
);

export default SegmentedControl;
