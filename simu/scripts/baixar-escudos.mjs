import { mkdir, writeFile } from "node:fs/promises";

const clubes = {
  "ABC": "ABC Futebol Clube", "Amazonas": "Amazonas Futebol Clube",
  "América-MG": "América Futebol Clube (Minas Gerais)", "Anápolis": "Anápolis Futebol Clube",
  "ASA": "Agremiação Sportiva Arapiraquense", "Avaí": "Avaí Futebol Clube",
  "Barra-SC": "Barra Futebol Clube (Santa Catarina)", "Botafogo-PB": "Botafogo Futebol Clube (Paraíba)",
  "Brusque": "Brusque Futebol Clube", "Caxias": "Sociedade Esportiva e Recreativa Caxias do Sul",
  "Figueirense": "Figueirense Futebol Clube", "Floresta": "Floresta Esporte Clube",
  "Gama": "Sociedade Esportiva do Gama", "Goiatuba": "Goiatuba Esporte Clube",
  "Guarani": "Guarani Futebol Clube", "Ituano": "Ituano Futebol Clube",
  "Londrina": "Londrina Esporte Clube", "Maranhão": "Maranhão Atlético Clube",
  "Nacional-AM": "Nacional Futebol Clube (Amazonas)", "Paysandu": "Paysandu Sport Club",
  "Ponte Preta": "Associação Atlética Ponte Preta", "Uberlândia": "Uberlândia Esporte Clube",
  "Volta Redonda": "Volta Redonda Futebol Clube", "Ypiranga-RS": "Ypiranga Futebol Clube (Erechim)",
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