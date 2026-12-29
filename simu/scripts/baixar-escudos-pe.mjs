import { mkdir, writeFile } from "node:fs/promises";

const clubes = {
  "central": "Central Sport Club Caruaru",
  "petrolina": "Petrolina Social Futebol Clube",
  "ibis": "Íbis Sport Club",
  "vitoria-das-tabocas": "Vitória das Tabocas futebol Vitória de Santo Antão",
};
const headers = { "User-Agent": "simulador-brasileirao/1.0 (projeto pessoal)" };

await mkdir("public/escudos", { recursive: true });

for (const [arquivo, busca] of Object.entries(clubes)) {
  try {
    const params = new URLSearchParams({
      action: "query", format: "json", generator: "search", gsrsearch: busca, gsrlimit: "1",
      prop: "pageimages", piprop: "thumbnail", pithumbsize: "120", pilicense: "any",
    });
    const data = await (await fetch(`https://pt.wikipedia.org/w/api.php?${params}`, { headers })).json();
    const page = Object.values(data.query.pages)[0];
    const img = await fetch(page.thumbnail.source, { headers });
    if (!img.ok) throw new Error(`erro ${img.status}`);
    await writeFile(`public/escudos/${arquivo}.png`, Buffer.from(await img.arrayBuffer()));
    console.log("OK", arquivo, "->", page.title);
  } catch (e) {
    console.log("FALHOU", arquivo, e.message);
  }
  await new Promise((r) => setTimeout(r, 4000));
}