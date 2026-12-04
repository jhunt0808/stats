import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faBaseball, faXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './header.module.scss';
import SlidingPanel from './SlidingPanel';
import ThemeToggle from './ThemeToggle';
import navLinks, { isActive } from '../../shared/navLinks';

const Header = () => {
	const [openPanel, setOpenPanel] = useState(false);
	const { pathname } = useLocation();

	const links = (className) =>
		navLinks.map(({ href, label }) => {
			const active = isActive(href, pathname);
			return (
				<a
					key={href}
					href={href}
					className={`${className}${active ? ' active' : ''}`}
					aria-current={active ? 'page' : undefined}
				>
					{label}
				</a>
			);
		});

	return (
		<>
			<header className={styles.header}>
				<div className={styles.inner}>
					<a href='/' className={styles.brand}>
						<FontAwesomeIcon icon={faBaseball} className={styles.brandIcon} />
						Softball Stats
					</a>
					<nav className={styles.nav} aria-label='Main'>
						{links(styles.navLink)}
					</nav>
					<div className={styles.actions}>
						<ThemeToggle className={styles.iconButton} />
						<button
							type='button'
							className={`${styles.iconButton} ${styles.menuButton}`}
							onClick={() => setOpenPanel(true)}
							aria-label='Open menu'
						>
							<FontAwesomeIcon icon={faBars} />
						</button>
					</div>
				</div>
			</header>
			<SlidingPanel
				isOpen={openPanel}
				backdropClicked={() => setOpenPanel(false)}
			>
				<div className='panelHeading'>
					<span>Menu</span>
					<button
						type='button'
						className='closeButton'
						onClick={() => setOpenPanel(false)}
						aria-label='Close menu'
					>
						<FontAwesomeIcon icon={faXmark} />
					</button>
				</div>
				<nav className='panelContent' aria-label='Main'>
					{links('panelLink')}
				</nav>
			</SlidingPanel>
		</>
	);
};

export default Header;
