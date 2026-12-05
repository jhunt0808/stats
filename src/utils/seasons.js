import teamStats from '../Data/teamStats';

// SH-1/2/3 are the spring, summer and fall sessions, so within a year a
// higher session number is later. Journey 2 played one season a year.
const sessionOrder = (session) => {
	const m = /- (\d)$/.exec(session);
	return m ? Number(m[1]) : 0;
};

export const bySeasonDesc = (a, b) =>
	Number(b.Year) - Number(a.Year) ||
	sessionOrder(b.Session) - sessionOrder(a.Session);

export const teamSeasons = (teamName) =>
	teamStats.filter((t) => t.Session.includes(teamName)).sort(bySeasonDesc);
