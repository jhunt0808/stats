import React, { useEffect, useRef, useState } from 'react';
import calcTotals from '../../utils/totals';
import { rate } from '../../utils/format';
import styles from './seasonChart.module.scss';

const METRICS = [
	{ key: 'AVG', label: 'AVG', format: rate },
	{ key: 'OPS', label: 'OPS', format: rate },
	{ key: 'Hits', label: 'Hits', format: String },
	{ key: 'HR', label: 'HR', format: String },
	{ key: 'RBI', label: 'RBI', format: String },
];

const PAD = { top: 16, right: 8, bottom: 28, left: 44 };

// Round tick spacing (1, 2, 2.5 or 5 × a power of ten) giving at most 5 steps.
const niceStep = (max) => {
	if (max <= 0) return 1;
	const raw = max / 5;
	const pow = Math.pow(10, Math.floor(Math.log10(raw)));
	return [1, 2, 2.5, 5, 10].map((m) => m * pow).find((st) => st >= raw);
};

// Bar chart of one stat per calendar year, combining every session the
// player played that year.
const SeasonChart = ({ rows }) => {
	const [metric, setMetric] = useState(METRICS[0]);
	const [hover, setHover] = useState(null);
	const [W, setW] = useState(960);
	const plotRef = useRef(null);

	// Draw at the container's real width so text stays a readable size.
	useEffect(() => {
		const el = plotRef.current;
		if (!el) return undefined;
		const observer = new ResizeObserver(([entry]) =>
			setW(Math.max(280, Math.round(entry.contentRect.width))),
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	const H = W < 600 ? 200 : 260;

	const byYear = {};
	rows.forEach((r) => (byYear[r.Year] = byYear[r.Year] || []).push(r));
	const data = Object.keys(byYear)
		.sort()
		.map((year) => ({
			year,
			sessions: byYear[year].length,
			...calcTotals(byYear[year]),
		}));

	if (data.length < 2) return null;

	const isRate = metric.format === rate;
	const step = niceStep(Math.max(...data.map((d) => d[metric.key])));
	const max =
		Math.ceil(Math.max(...data.map((d) => d[metric.key])) / step) * step ||
		step;
	const ticks = [];
	for (let t = 0; t <= max + step / 2; t += step) ticks.push(t);
	const tickLabel = (t) =>
		isRate ? rate(t).replace(/0+$/, '').replace(/\.$/, '') || '0' : t;
	const plotW = W - PAD.left - PAD.right;
	const plotH = H - PAD.top - PAD.bottom;
	const band = plotW / data.length;
	const barW = Math.min(44, band * 0.6);
	const y = (v) => PAD.top + plotH - (v / max) * plotH;
	const best = data.reduce((a, b) => (b[metric.key] > a[metric.key] ? b : a));
	const hovered = hover !== null ? data[hover] : null;

	return (
		<section className={`card ${styles.chartCard}`}>
			<div className={styles.chartHeader}>
				<h2 className='section-title'>{metric.label} by year</h2>
				<div
					className={styles.segmented}
					role='group'
					aria-label='Stat to chart'
				>
					{METRICS.map((m) => (
						<button
							key={m.key}
							type='button'
							className={m.key === metric.key ? styles.selected : ''}
							aria-pressed={m.key === metric.key}
							onClick={() => setMetric(m)}
						>
							{m.label}
						</button>
					))}
				</div>
			</div>
			<div className={styles.plot} ref={plotRef}>
				<svg
					viewBox={`0 0 ${W} ${H}`}
					role='img'
					aria-label={`${metric.label} by year: ${data
						.map((d) => `${d.year} ${metric.format(d[metric.key])}`)
						.join(', ')}`}
					onMouseLeave={() => setHover(null)}
				>
					{ticks.map((t) => (
						<g key={t}>
							<line
								className={t === 0 ? styles.baseline : styles.grid}
								x1={PAD.left}
								x2={W - PAD.right}
								y1={y(t)}
								y2={y(t)}
							/>
							<text
								className={styles.axis}
								x={PAD.left - 8}
								y={y(t) + 4}
								textAnchor='end'
							>
								{tickLabel(t)}
							</text>
						</g>
					))}
					{data.map((d, i) => {
						const cx = PAD.left + band * i + band / 2;
						const top = y(d[metric.key]);
						const h = PAD.top + plotH - top;
						const r = Math.min(4, h);
						return (
							<g key={d.year}>
								<path
									className={`${styles.bar} ${hover === i ? styles.barHover : ''}`}
									d={`M${cx - barW / 2},${top + h} V${top + r} q0,-${r} ${r},-${r} H${
										cx + barW / 2 - r
									} q${r},0 ${r},${r} V${top + h} Z`}
								/>
								{d === best && hover === null && (
									<text
										className={styles.valueLabel}
										x={cx}
										y={top - 6}
										textAnchor='middle'
									>
										{metric.format(d[metric.key])}
									</text>
								)}
								<text
									className={styles.axis}
									x={cx}
									y={H - 8}
									textAnchor='middle'
								>
									{band < 40 ? `'${d.year.slice(2)}` : d.year}
								</text>
								<rect
									x={PAD.left + band * i}
									y={PAD.top}
									width={band}
									height={plotH}
									fill='transparent'
									onMouseEnter={() => setHover(i)}
								/>
							</g>
						);
					})}
				</svg>
				{hovered && (
					<div
						className={styles.tooltip}
						style={{
							left: `${Math.min(88, Math.max(12, ((PAD.left + band * hover + band / 2) / W) * 100))}%`,
						}}
					>
						<div className={styles.tooltipTitle}>{hovered.year}</div>
						<div>
							{metric.label}{' '}
							<strong>{metric.format(hovered[metric.key])}</strong>
						</div>
						<div className={styles.tooltipNote}>
							{hovered.AB} AB · {hovered.sessions}{' '}
							{hovered.sessions === 1 ? 'session' : 'sessions'}
						</div>
					</div>
				)}
			</div>
		</section>
	);
};

export default SeasonChart;
