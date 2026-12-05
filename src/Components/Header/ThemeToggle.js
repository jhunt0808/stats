import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';

// public/index.html sets data-theme from localStorage before first paint;
// with nothing saved the site follows the system setting.
const currentTheme = () =>
	document.documentElement.dataset.theme ||
	(window.matchMedia('(prefers-color-scheme: dark)').matches
		? 'dark'
		: 'light');

const ThemeToggle = ({ className }) => {
	const [theme, setTheme] = useState(currentTheme);

	const toggle = () => {
		const next = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem('theme', next);
		} catch (e) {}
		setTheme(next);
	};

	const label =
		theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

	return (
		<button
			type='button'
			className={className}
			onClick={toggle}
			aria-label={label}
			title={label}
		>
			<FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} />
		</button>
	);
};

export default ThemeToggle;
