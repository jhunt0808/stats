const navLinks = [
	{ href: '/', label: 'Home' },
	{ href: '/teams/Scared Hitless', label: 'Scared Hitless' },
	{ href: '/teams/Journey 2', label: 'Journey 2' },
	{ href: '/teams', label: 'Team Stats' },
	{ href: '/career', label: 'Career' },
	{ href: '/compare', label: 'Compare' },
	{ href: '/all', label: 'All Stats' },
];

// Which nav link a path belongs to. Season pages
// (/teams/Scared Hitless - 2/807) count as their team.
export const isActive = (href, pathname) => {
	const path = decodeURI(pathname).replace(/\/$/, '') || '/';
	if (href === '/') return path === '/';
	if (href === '/teams') return path === '/teams';
	return path.startsWith(href);
};

export default navLinks;
