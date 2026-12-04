// Shared react-select styles, themed from the site's CSS custom properties.
// Menus sit at z-index 10: the data tables' sticky header row is at z-index 1
// and would otherwise draw over an open menu.
const selectStyles = {
	control: (base, state) => ({
		...base,
		backgroundColor: 'var(--surface)',
		borderColor: state.isFocused ? 'var(--accent)' : 'var(--border-strong)',
		borderRadius: 8,
		boxShadow: state.isFocused ? '0 0 0 3px var(--accent-soft)' : 'none',
		minHeight: 38,
		'&:hover': { borderColor: 'var(--accent)' },
	}),
	menu: (base) => ({
		...base,
		backgroundColor: 'var(--surface)',
		border: '1px solid var(--border)',
		borderRadius: 8,
		boxShadow: 'var(--shadow-hover)',
		zIndex: 10,
	}),
	option: (base, state) => ({
		...base,
		backgroundColor: state.isFocused ? 'var(--accent-soft)' : 'transparent',
		color: 'var(--text)',
		cursor: 'pointer',
	}),
	placeholder: (base) => ({ ...base, color: 'var(--text-muted)' }),
	input: (base) => ({ ...base, color: 'var(--text)' }),
	singleValue: (base) => ({ ...base, color: 'var(--text)' }),
	multiValue: (base) => ({
		...base,
		backgroundColor: 'var(--accent-soft)',
		borderRadius: 999,
	}),
	multiValueLabel: (base) => ({
		...base,
		color: 'var(--accent-strong)',
		fontWeight: 600,
		paddingLeft: 8,
	}),
	multiValueRemove: (base) => ({
		...base,
		borderRadius: 999,
		color: 'var(--accent-strong)',
		':hover': { backgroundColor: 'var(--accent)', color: '#fff' },
	}),
	indicatorSeparator: (base) => ({ ...base, backgroundColor: 'var(--border)' }),
	dropdownIndicator: (base) => ({ ...base, color: 'var(--text-muted)' }),
	clearIndicator: (base) => ({ ...base, color: 'var(--text-muted)' }),
};

export default selectStyles;
