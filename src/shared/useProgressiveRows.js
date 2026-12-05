import { startTransition, useEffect, useState } from 'react';

const FIRST_PAINT_ROWS = 40;

// Big tables (450+ rows) take a few hundred ms to build in one go, which
// blocks the page. Render the first screenful at once, then hand the full
// list to React as a transition so it builds the rest in small,
// interruptible chunks. Every row is still on the page once it finishes.
// `rows` must be a stable array (e.g. from useMemo) or this re-runs on
// every render.
const useProgressiveRows = (rows) => {
	const [shown, setShown] = useState(() =>
		rows.length > FIRST_PAINT_ROWS ? rows.slice(0, FIRST_PAINT_ROWS) : rows,
	);

	useEffect(() => {
		startTransition(() => setShown(rows));
	}, [rows]);

	return shown;
};

export default useProgressiveRows;
