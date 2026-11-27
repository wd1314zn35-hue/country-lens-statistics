import { cp, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname);
const out = resolve(root, "out");
await mkdir(out, { recursive: true });
await cp(resolve(root, "app"), resolve(out, "app"), { recursive: true });
await writeFile(resolve(out, "manifest.json"), JSON.stringify({title:"Country Lens",snapshot:"World Bank 2023",offline:true}, null, 2));
console.log("Wrote " + out);
