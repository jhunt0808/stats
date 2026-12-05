import React from 'react';
import styles from './footer.module.scss';

const Footer = () => (
	<footer className={styles.footer}>
		<div className={styles.inner}>
			<span>Created by Joshua Hunt</span>
			<a href='http://www.devwithapassion.com'>devwithapassion.com</a>
		</div>
	</footer>
);

export default Footer;
