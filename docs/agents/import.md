# Importing GameChanger stats

Season stats come from GameChanger CSV exports. `yarn import-stats <year>` converts one year's exports into the data the site reads: `src/Data/stats.js` (one row per player per session) and `src/Data/teamStats.js` (one row per team per session).

Years are imported one at a time, working backwards from 2026. The exports have many more stats than the site displays. Keep the import to the current fields until every year is in; expanding the displayed stats is a separate, later step.

## Layout

```
data/gamechanger/<year>/
  seasons.csv            which session each export is, its team ID, and W-L
  players.csv            export name → player ID in src/Data/players.js
  scared-hitless-1.csv   GameChanger exports, renamed by session
  scared-hitless-2.csv
  scared-hitless-3.csv
  journey-2.csv
```

`data/` sits outside `public/` (which Netlify serves) and `src/` (app code) on purpose.

`seasons.csv`:

```csv
file,session,teamId,wins,losses
scared-hitless-1.csv,Scared Hitless - 1,823,8,4
```

- `session` must be one of the values in `src/Data/Sessions.js`.
- `teamId` is a new, unused ID: the next number after the highest `id` in `src/Data/teamStats.js`.
- Wins and losses aren't in the exports; the user supplies them.

`players.csv`:

```csv
name,playerId
Josh Hunt,16
Danny,83
```

`name` is exactly `First Last` as it appears in the export, trimmed (some exports only have a first name). The mapping is per year because a first name like "Kevin" can mean different people in different years.

## Adding a year

1. **Copy and rename the exports** into `data/gamechanger/<year>/`. GameChanger names them like `Scared Hitless Spring 2025 Stats.csv`. If there are two copies (`... Stats (1).csv`), use the newest.

2. **Map files to sessions.** The usual rule:

   | Export name | Session |
   |---|---|
   | Scared Hitless Spring | Scared Hitless - 1 |
   | Scared Hitless Summer | Scared Hitless - 2 |
   | Scared Hitless Fall | Scared Hitless - 3 |
   | Journey 2 Fall | Journey 2 |

   Older years without a Spring season break the rule. Verified against the existing data:
   - 2015 and 2016: `Scared Hitless Summer` = SH-1, `Scared Hitless 2 Summer` = SH-2, `Scared Hitless 3 Fall` (2016) = SH-3.
   - 2017: `Scared Hitless 2 Summer` = SH-2, `Scared Hitless 3 Fall` = SH-3.
   - 2020: `Scared Hitless Summer` = SH-1.

   When unsure, compare a few players' PA/AB/H/RBI with that year's rows already in `src/Data/stats.js`.

3. **Match player names** from every export against `src/Data/players.js` and sort them into:
   - **existing**: clear full-name matches;
   - **new**: full names not in the list;
   - **unclear**: first-name-only entries, spelling variants (e.g. "Ross Polite" vs 67 "Ross Politte"), or a first name that matches an old first-name-only player.

   Ask the user about the unclear ones before writing anything. Don't guess that a first-name-only player is someone already in the list. If the user doesn't know, add a new player rather than merge two people's stats.

4. **Add new players** to the end of `src/Data/players.js` with the next IDs. Use a trailing space for first-name-only labels, matching the existing ones (`label: 'Kevin '`).

5. **Write `seasons.csv` and `players.csv`**, then run:

   ```sh
   yarn import-stats <year>
   ```

   If any export name is missing from `players.csv`, a player ID isn't in `players.js`, or a team ID is already taken, the script lists the problems and writes nothing.

6. **Check the result.**
   - `git diff --stat`: `stats.js` and `teamStats.js` should only gain lines, unless the year was already on the site.
   - `yarn build` should succeed.
   - The user checks the pages in their own dev server on port 3000 (see the dev-server note in `CLAUDE.md`).

Re-running the import is safe. Rows with the same Year + Session are replaced, so fix a mapping and run it again.

## Years already on the site (2022 and earlier)

Seasons from 2015–2022 were entered by hand. The user still wants them re-imported from the exports, but **any difference from the existing data must be reported to them first**.

- In `seasons.csv`, give each session its **existing** team ID and check that the W-L matches what's in `teamStats.js`.
- In `players.csv`, map names to the player IDs the existing rows already use. If the export credits a row to a different player than the site does (2022: the site's "Matt" (68) was really Matt Hasenbeck), ask the user before changing it.
- A re-import puts each session's rows back in the same place, keeps their row `id`s and order (matched by `PlayerId`), and prints any existing player missing from the export. After running it, `git diff src/Data/` *is* the comparison: anything listed there differs from what was on the site. Report it to the user before committing.

## What the script does

`scripts/import-gamechanger.js`:

- Reads only the **batting** section of each export. Pitching and fielding repeat column names like `H`, `BB`, `SO` and `LOB`, so the script finds where the Batting banner in row 1 ends.
- Field mapping: `H`→`Hits`, `1B`→`S`, `2B`→`D`, `3B`→`T`, `SO`→`K`, `BA/RISP`→`BARISP`, `2OUTRBI`→`TWOOUTRBI`; `PA AB HR BB SF FC RBI R AVG OBP SLG OPS LOB` are unchanged. `-` and `N/A` become `0`.
- Players with 0 GP and 0 PA (on the roster but never played) are skipped and listed in the output. They don't need a `players.csv` entry.
- Player rows: `First`/`Last` come from the `players.js` label, not the export. Row `id`s continue from the current highest.
- Team rows come from the export's `Totals` row plus W-L from `seasons.csv`, with keys in the same order as the existing `teamStats.js` entries.
- It rewrites both data files in their existing format (tabs, single quotes, trailing commas). Rewriting them unchanged produces identical files, so diffs stay clean.

Converting the 2022 SH-1 export reproduces that season's existing rows and team totals exactly, which checks the field mapping.

## Imported so far

| Year | Sessions | Team IDs | Notes |
|---|---|---|---|
| 2026 | SH-1, SH-2, SH-3 | 823–825 | New players 77–90. Unconfirmed: whether Kevin (87) is the same as Kevin (74). |
| 2025 | SH-1, SH-2, SH-3 | 826–828 | New players 91–93 (Matt, Luke, Mehdi; no last names). "Luke" also appears in Spring 2024: ask before reusing 92. |
| 2024 | SH-1, SH-2 (no fall session) | 829–830 | New players 94–102. Unconfirmed: whether Dillon (97) is the same as Dillon (52, 2016). |
| 2023 | SH-1, SH-2, SH-3 | 831–833 | New players 103–107 (Jake Marlow; first-name-only Kevin, Ken, Tommy, Marc, each confirmed new). "Kaelin", "Kyle" and "Lucas" are Komlos (77) and the Schraders (81, 96). Jeremy Nagle skipped (0 GP). |
| 2022 | SH-1 (re-import), SH-2 | 822, 834 | SH-1 matched the site exactly except player identity: "Matt" (68) merged into Matt Hasenbeck (70), including his 2021 SH-1 row, and 68 removed. Ross's existing row said "Polite"; now "Politte". SH-2: "Matt ?" is Matt Lukens (25); "Tyler" is 76; Max is new (108), not 60. |

Earlier years (2015–2022, teams 801–822) were entered by hand before this script existed.
