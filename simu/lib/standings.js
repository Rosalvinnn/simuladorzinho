// Cálculo da tabela. Função pura, funciona no servidor e no navegador.
//
// teams:   [{ id, name, logo, ... }]
// matches: [{ home, away, hg, ag }]  (somente jogos com placar completo)
//
// Critérios: pontos, vitórias, saldo de gols, gols pró, nome.
export function computeTable(teams, matches) {
  const rows = new Map(
    teams.map((t) => [
      t.id,
      { team: t, pts: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0 },
    ])
  );

  for (const { home, away, hg, ag } of matches) {
    const h = rows.get(home);
    const a = rows.get(away);
    if (!h || !a) continue;

    h.j++; a.j++;
    h.gp += hg; h.gc += ag;
    a.gp += ag; a.gc += hg;

    if (hg > ag) { h.v++; h.pts += 3; a.d++; }
    else if (hg < ag) { a.v++; a.pts += 3; h.d++; }
    else { h.e++; a.e++; h.pts++; a.pts++; }
  }

  return [...rows.values()]
    .map((r) => ({ ...r, sg: r.gp - r.gc }))
    .sort(
      (x, y) =>
        y.pts - x.pts ||
        y.v - x.v ||
        y.sg - x.sg ||
        y.gp - x.gp ||
        x.team.name.localeCompare(y.team.name)
    );
}