import React, { useEffect, useRef, useState } from 'react';
import calcTotals from '../../utils/totals';
import { rate, seasonLabel } from '../../utils/format';
import { bySeasonDesc } from '../../utils/seasons';
import styles from './seasonChart.module.scss';
import SegmentedControl from '../../shared/SegmentedControl';

const METRICS = [
	{ key: 'AVG', label: 'AVG', format: rate },
	{ key: 'OPS', label: 'OPS', format: rate },
	{ key: 'Hits', label: 'Hits', format: String },
	{ key: 'HR', label: 'HR', format: String },
	{ key: 'RBI', label: 'RBI', format: String },
];

const VIEWS = [
	{ value: 'year', label: 'By year' },
	{ value: 'session', label: 'By session' },
];

const PAD = { top: 16, right: 8, bottom: 28, left: 44 };
// Space between year groups in session view, as a fraction of one bar slot.
const GROUP_GAP = 0.8;

// Round tick spacing (1, 2, 2.5 or 5 × a power of ten) giving at most 5 steps.
const niceStep = (max) => {
	if (max <= 0) return 1;
	const raw = max / 5;
	const pow = Math.pow(10, Math.floor(Math.log10(raw)));
	return [1, 2, 2.5, 5, 10].map((m) => m * pow).find((st) => st >= raw);
};

// Bar chart of one stat over a player's career: one bar per calendar year
// (combining that year's sessions), or one bar per session grouped by year.
const SeasonChart = ({ rows }) => {
	const [metric, setMetric] = useState(METRICS[0]);
	const [view, setView] = useState('year');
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

	if (rows.length < 2) return null;

	const byYear = {};
	rows.forEach((r) => (byYear[r.Year] = byYear[r.Year] || []).push(r));
	const years = Object.keys(byYear).sort();
	// Each bar: { key, year, title, note, ...stats }.
	const data =
		view === 'year'
			? years.map((year) => {
					const n = byYear[year].length;
					return {
						...calcTotals(byYear[year]),
						key: year,
						year,
						title: year,
						note: `${n} ${n === 1 ? 'session' : 'sessions'}`,
					};
				})
			: [...rows]
					.sort(bySeasonDesc)
					.reverse()
					.map((row) => ({
						...row,
						key: `${row.Session}-${row.Year}`,
						year: row.Year,
						title: seasonLabel(row),
						note: row.Session.replace(/ - \d$/, ''),
					}));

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
	// Bars sit in equal slots; session view adds a gap between years.
	const gap = view === 'session' ? GROUP_GAP : 0;
	const band = plotW / (data.length + gap * (years.length - 1));
	const slotX = (i) =>
		PAD.left + band * (i + gap * years.indexOf(data[i].year));
	const barW = Math.min(44, band * (view === 'session' ? 0.75 : 0.6));
	// Year labels sit under the middle of each year's bars.
	const yearLabels = years.map((year) => {
		const idx = data.flatMap((d, i) => (d.year === year ? [i] : []));
		const first = slotX(idx[0]);
		const last = slotX(idx[idx.length - 1]) + band;
		return { year, x: (first + last) / 2, width: last - first };
	});
	const y = (v) => PAD.top + plotH - (v / max) * plotH;
	const best = data.reduce((a, b) => (b[metric.key] > a[metric.key] ? b : a));
	const hovered = hover !== null ? data[hover] : null;

	return (
		<section className={`card ${styles.chartCard}`}>
			<div className={styles.chartHeader}>
				<h2 className='section-title'>
					{metric.label} by {view}
				</h2>
				<div className={styles.controls}>
					<SegmentedControl
						label='Group bars by'
						options={VIEWS}
						value={view}
						onChange={(v) => {
							setView(v);
							setHover(null);
						}}
					/>
					<SegmentedControl
						label='Stat to chart'
						options={METRICS.map((m) => ({ value: m.key, label: m.label }))}
						value={metric.key}
						onChange={(key) => setMetric(METRICS.find((m) => m.key === key))}
					/>
				</div>
			</div>
			<div className={styles.plot} ref={plotRef}>
				<svg
					viewBox={`0 0 ${W} ${H}`}
					role='img'
					aria-label={`${metric.label} by ${view}: ${data
						.map((d) => `${d.title} ${metric.format(d[metric.key])}`)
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
						const cx = slotX(i) + band / 2;
						const top = y(d[metric.key]);
						const h = PAD.top + plotH - top;
						const r = Math.min(4, h);
						return (
							<g key={d.key}>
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
								<rect
									x={slotX(i)}
									y={PAD.top}
									width={band}
									height={plotH}
									fill='transparent'
									onMouseEnter={() => setHover(i)}
								/>
							</g>
						);
					})}
					{yearLabels.map(({ year, x, width }) => (
						<text
							key={year}
							className={styles.axis}
							x={x}
							y={H - 8}
							textAnchor='middle'
						>
							{width < 40 ? `'${year.slice(2)}` : year}
						</text>
					))}
				</svg>
				{hovered && (
					<div
						className={styles.tooltip}
						style={{
							left: `${Math.min(88, Math.max(12, ((slotX(hover) + band / 2) / W) * 100))}%`,
						}}
					>
						<div className={styles.tooltipTitle}>{hovered.title}</div>
						<div>
							{metric.label}{' '}
							<strong>{metric.format(hovered[metric.key])}</strong>
						</div>
						<div className={styles.tooltipNote}>
							{hovered.AB} AB · {hovered.note}
						</div>
					</div>
				)}
			</div>
		</section>
	);
};

export default SeasonChart;
