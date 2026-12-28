// Turno e returno pelo método do círculo (38 rodadas com 20 times)
export function buildSchedule(teams) {
  const list = [...teams];
  const first = [];
  for (let r = 0; r < list.length - 1; r++) {
    const round = [];
    for (let i = 0; i < list.length / 2; i++) {
      const a = list[i];
      const b = list[list.length - 1 - i];
      const swap = i === 0 ? r % 2 === 1 : i % 2 === 1;
      round.push(swap ? [b, a] : [a, b]);
    }
    first.push(round);
    list.splice(1, 0, list.pop());
  }
  return [...first, ...first.map((round) => round.map(([h, a]) => [a, h]))];
}

export const matchKey = (home, away) => `${home}_${away}`;

export function buildTable(teams, schedule, results) {
  const table = Object.fromEntries(
    teams.map((t) => [t, { team: t, P: 0, J: 0, V: 0, E: 0, D: 0, GP: 0, GC: 0, SG: 0 }])
  );

  const add = (team, gf, ga) => {
    const s = table[team];
    s.J++;
    s.GP += gf;
    s.GC += ga;
    s.SG = s.GP - s.GC;
    if (gf > ga) { s.V++; s.P += 3; }
    else if (gf === ga) { s.E++; s.P += 1; }
    else s.D++;
  };

  schedule.flat().forEach(([h, a]) => {
    const [hg = "", ag = ""] = results[matchKey(h, a)] || [];
    if (hg === "" || ag === "") return;
    add(h, Number(hg), Number(ag));
    add(a, Number(ag), Number(hg));
  });

  return Object.values(table).sort(
    (x, y) => y.P - x.P || y.V - x.V || y.SG - x.SG || y.GP - x.GP || x.team.localeCompare(y.team)
  );
}