const serieA = ["Athletico-PR","Atlético-MG","Bahia","Bragantino","Corinthians","Coritiba","Cruzeiro","Flamengo","Fluminense","Fortaleza","Grêmio","Juventude","Mirassol","Novorizontino","Palmeiras","Santos","São Paulo","Vasco","Vila Nova","Vitória"];

const serieB = ["Athletic","Atlético-GO","Botafogo","Botafogo-SP","Ceará","Chapecoense","CRB","Criciúma","Cuiabá","Ferroviária","Goiás","Inter de Limeira","Internacional","Maringá","Náutico","Operário-PR","Remo","Santa Cruz","São Bernardo","Sport"];

const serieC = ["ABC","Amazonas","América-MG","Anápolis","ASA","Avaí","Barra-SC","Botafogo-PB","Brusque","Caxias","Figueirense","Floresta","Gama","Goiatuba","Guarani","Ituano","Londrina","Maranhão","Nacional-AM","Paysandu","Ponte Preta","Uberlândia","Volta Redonda","Ypiranga-RS"];

// em ordem geográfica, usada para montar os grupos
export const statesD = {
  "Acre": ["Santa Cruz-AC","Rio Branco-AC","Humaitá"],
  "Rondônia": ["Guaporé","Rondoniense","Porto Velho"],
  "Amazonas": ["Manaus","Manauara"], "Roraima": ["GAS","Baré"],
  "Amapá": ["Santos-AP","São José-AP","Trem"],
  "Pará": ["Cametá","Castanhal","Águia de Marabá","Tuna Luso"],
  "Tocantins": ["Tocantinópolis","União-TO"],
  "Maranhão": ["IAPE","Sampaio Corrêa","Imperatriz","Moto Club"],
  "Piauí": ["Piauí","Atlético-PI","Altos","Fluminense-PI"],
  "Ceará": ["Ferroviário","Iguatu","Horizonte","Maracanã"],
  "Rio Grande do Norte": ["América-RN","Potiguar"],
  "Paraíba": ["Sousa","Campinense","Serra Branca","Treze"],
  "Pernambuco": ["Retrô","Decisão","Maguary"], "Alagoas": ["CSA","Murici"],
  "Sergipe": ["Itabaiana","Confiança","Sergipe","Desportiva Aracaju"],
  "Bahia": ["Jacuipense","Juazeirense","Jequié"],
  "Distrito Federal": ["Sobradinho","Ceilândia","Capital-DF","Brasiliense"],
  "Goiás": ["Anapolina","Agro","Jataiense","CRAC","Aparecidense"],
  "Mato Grosso": ["Mixto","Luverdense"],
  "Mato Grosso do Sul": ["Operário-MS","Bataguassu","Ivinhema"],
  "Minas Gerais": ["Pouso Alegre","North","URT","Betim","Tombense"],
  "Espírito Santo": ["Porto Vitória","Rio Branco-VN"],
  "Rio de Janeiro": ["Madureira","Bangu","Boavista","Portuguesa-RJ","Nova Iguaçu"],
  "São Paulo": ["Portuguesa","Capivariano","Primavera","São José-SP","Velo Clube","XV de Piracicaba"],
  "Paraná": ["São Joseense","Azuriz","Foz do Iguaçu","Cianorte","FC Cascavel"],
  "Santa Catarina": ["Camboriú","Santa Catarina","Joinville","Marcílio Dias"],
  "Rio Grande do Sul": ["São Luiz","Novo Hamburgo","Gramadense","São José-RS","Brasil de Pelotas","Guarany de Bagé"],
};
export const serieD = Object.values(statesD).flat();

export const SIZES = { a: 20, b: 20, c: 24, d: 96 };

export const TEAMS = [...serieA, ...serieB, ...serieC, ...serieD].sort((a, b) => a.localeCompare(b));

export const DEFAULT_DIVISIONS = Object.fromEntries(
  TEAMS.map((t) => [t, serieA.includes(t) ? "a" : serieB.includes(t) ? "b" : serieC.includes(t) ? "c" : "d"])
);