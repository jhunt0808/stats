import { createTheme } from 'react-data-table-component';

// Every table uses theme='stats'. The values are the site's CSS custom
// properties (src/styles/theme.scss), so tables follow light/dark mode.
createTheme('stats', {
	primary: 'var(--accent)',
	text: {
		primary: 'var(--text)',
		secondary: 'var(--text-muted)',
		disabled: 'var(--text-muted)',
	},
	background: {
		default: 'var(--surface)',
		header: 'var(--surface)',
	},
	context: { background: 'var(--accent-soft)', text: 'var(--text)' },
	divider: { default: 'var(--border)' },
	button: {
		default: 'var(--text-muted)',
		focus: 'var(--accent-soft)',
		hover: 'var(--accent-soft)',
		disabled: 'var(--border-strong)',
	},
	selected: { default: 'var(--accent-soft)', text: 'var(--text)' },
	highlightOnHover: { default: 'var(--surface-hover)', text: 'var(--text)' },
	striped: { default: 'var(--surface-2)', text: 'var(--text)' },
	typography: { fontFamily: 'var(--font)' },
});

export const TABLE_THEME = 'stats';
