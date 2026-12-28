const serieA = ["Athletico-PR","Atlético-MG","Bahia","Bragantino","Corinthians","Coritiba","Cruzeiro","Flamengo","Fluminense","Fortaleza","Grêmio","Juventude","Mirassol","Novorizontino","Palmeiras","Santos","São Paulo","Vasco","Vila Nova","Vitória"];

const serieB = ["Athletic","Atlético-GO","Botafogo","Botafogo-SP","Ceará","Chapecoense","CRB","Criciúma","Cuiabá","Ferroviária","Goiás","Inter de Limeira","Internacional","Maringá","Náutico","Operário-PR","Remo","Santa Cruz","São Bernardo","Sport"];

export const TEAMS = [...serieA, ...serieB].sort((a, b) => a.localeCompare(b));

export const DEFAULT_DIVISIONS = Object.fromEntries(
  TEAMS.map((t) => [t, serieA.includes(t) ? "a" : "b"])
);