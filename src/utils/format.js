// Baseball-style rate stats: .826 rather than 0.826; 1.028 stays as is.
export const rate = (value) => {
	const n = Number(value) || 0;
	const s = n.toFixed(3);
	return n < 1 ? s.replace(/^0/, '') : s;
};

const SESSION_ABBR = {
	'Journey 2': 'J2',
	'Scared Hitless - 1': 'SH-1',
	'Scared Hitless - 2': 'SH-2',
	'Scared Hitless - 3': 'SH-3',
};

export const sessionAbbr = (session) => SESSION_ABBR[session] || session || '';

export const seasonLabel = (row) =>
	row.Session ? `${sessionAbbr(row.Session)} · ${row.Year}` : '';
