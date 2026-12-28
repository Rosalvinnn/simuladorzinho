const serieA = ["Athletico-PR","Atlético-MG","Bahia","Bragantino","Corinthians","Coritiba","Cruzeiro","Flamengo","Fluminense","Fortaleza","Grêmio","Juventude","Mirassol","Novorizontino","Palmeiras","Santos","São Paulo","Vasco","Vila Nova","Vitória"];

const serieB = ["Athletic","Atlético-GO","Botafogo","Botafogo-SP","Ceará","Chapecoense","CRB","Criciúma","Cuiabá","Ferroviária","Goiás","Inter de Limeira","Internacional","Maringá","Náutico","Operário-PR","Remo","Santa Cruz","São Bernardo","Sport"];

const serieC = ["ABC","Amazonas","América-MG","Anápolis","ASA","Avaí","Barra-SC","Botafogo-PB","Brusque","Caxias","Figueirense","Floresta","Gama","Goiatuba","Guarani","Ituano","Londrina","Maranhão","Nacional-AM","Paysandu","Ponte Preta","Uberlândia","Volta Redonda","Ypiranga-RS"];

export const SIZES = { a: 20, b: 20, c: 24 };

export const TEAMS = [...serieA, ...serieB, ...serieC].sort((a, b) => a.localeCompare(b));

export const DEFAULT_DIVISIONS = Object.fromEntries(
  TEAMS.map((t) => [t, serieA.includes(t) ? "a" : serieB.includes(t) ? "b" : "c"])
);