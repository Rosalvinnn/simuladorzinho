import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { statesD } from "../lib/teams.js";

const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "-");
const headers = { "User-Agent": "simulador-brasileirao/1.0 (projeto pessoal)" };
const wait = () => new Promise((r) => setTimeout(r, 4000));

await mkdir("public/escudos", { recursive: true });

for (const [estado, times] of Object.entries(statesD)) {
  for (const time of times) {
    const file = `public/escudos/${slug(time)}.png`;
    if (existsSync(file)) continue;
    try {
      const params = new URLSearchParams({
        action: "query", format: "json", generator: "search", gsrlimit: "1",
        gsrsearch: `${time.replace(/-[A-Z]{2}$/, "")} clube de futebol ${estado}`,
        prop: "pageimages", piprop: "thumbnail", pithumbsize: "120", pilicense: "any",
      });
      const data = await (await fetch(`https://pt.wikipedia.org/w/api.php?${params}`, { headers })).json();
      const page = Object.values(data.query.pages)[0];
      const img = await fetch(page.thumbnail.source, { headers });
      if (!img.ok) throw new Error(`erro ${img.status}`);
      await writeFile(file, Buffer.from(await img.arrayBuffer()));
      console.log("OK", time, "->", page.title);
    } catch (e) {
      console.log("FALHOU", time, e.message);
    }
    await wait();
  }
}