import { mkdir, writeFile } from "node:fs/promises";

const clubes = {
  "Athletico-PR": "Club Athletico Paranaense", "Atlético-MG": "Clube Atlético Mineiro",
  "Bahia": "Esporte Clube Bahia", "Bragantino": "Red Bull Bragantino",
  "Corinthians": "Sport Club Corinthians Paulista", "Coritiba": "Coritiba Foot Ball Club",
  "Cruzeiro": "Cruzeiro Esporte Clube", "Flamengo": "Clube de Regatas do Flamengo",
  "Fluminense": "Fluminense Football Club", "Fortaleza": "Fortaleza Esporte Clube",
  "Grêmio": "Grêmio Foot-Ball Porto Alegrense", "Juventude": "Esporte Clube Juventude",
  "Mirassol": "Mirassol Futebol Clube", "Novorizontino": "Grêmio Novorizontino",
  "Palmeiras": "Sociedade Esportiva Palmeiras", "Santos": "Santos Futebol Clube",
  "São Paulo": "São Paulo Futebol Clube", "Vasco": "Club de Regatas Vasco da Gama",
  "Vila Nova": "Vila Nova Futebol Clube", "Vitória": "Esporte Clube Vitória",
  "Athletic": "Athletic Club (Minas Gerais)", "Atlético-GO": "Atlético Clube Goianiense",
  "Botafogo": "Botafogo de Futebol e Regatas", "Botafogo-SP": "Botafogo Futebol Clube (Ribeirão Preto)",
  "Ceará": "Ceará Sporting Club", "Chapecoense": "Associação Chapecoense de Futebol",
  "CRB": "Clube de Regatas Brasil", "Criciúma": "Criciúma Esporte Clube",
  "Cuiabá": "Cuiabá Esporte Clube", "Ferroviária": "Associação Ferroviária de Esportes",
  "Goiás": "Goiás Esporte Clube", "Inter de Limeira": "Associação Atlética Internacional (Limeira)",
  "Internacional": "Sport Club Internacional", "Maringá": "Maringá Futebol Clube",
  "Náutico": "Clube Náutico Capibaribe", "Operário-PR": "Operário Ferroviário Esporte Clube",
  "Remo": "Clube do Remo", "Santa Cruz": "Santa Cruz Futebol Clube",
  "São Bernardo": "São Bernardo Futebol Clube", "Sport": "Sport Club do Recife",
};
import { existsSync } from "node:fs";

const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "-");
const headers = { "User-Agent": "simulador-brasileirao/1.0 (projeto pessoal)" };
const esperar = (s) => new Promise((r) => setTimeout(r, s * 2500));

async function pedir(url) {
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    const res = await fetch(url, { headers });
    if (res.ok) return res;
    if (res.status !== 429) throw new Error(`erro ${res.status}`);
    const s = Number(res.headers.get("retry-after")) || 30 * tentativa;
    console.log(`Limite atingido, esperando ${s}s...`);
    await esperar(s);
  }

throw new Error("limite de pedidos, tente mais tarde");
}

await mkdir("public/escudos", { recursive: true });

for (const [nome, titulo] of Object.entries(clubes)) {
  const arquivo = `public/escudos/${slug(nome)}.png`;
  if (existsSync(arquivo)) continue; // já baixado

  try {
    const params = new URLSearchParams({
      action: "query", format: "json", redirects: "1", titles: titulo,
      prop: "pageimages", piprop: "thumbnail", pithumbsize: "120", pilicense: "any",
    });
    const data = await (await pedir(`https://pt.wikipedia.org/w/api.php?${params}`)).json();
    const url = Object.values(data.query.pages)[0].thumbnail?.source;
    if (!url) throw new Error("imagem não encontrada");

    const img = await pedir(url);
    await writeFile(arquivo, Buffer.from(await img.arrayBuffer()));
    console.log("OK", nome);
  } catch (e) {
    console.log("FALHOU", nome, e.message);
  }
  await esperar(3);
}