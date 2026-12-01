// Safety net (Ashley, 2026-12-01): every place featured on the homepage must have a photo.
// Featured = on the New & hot shelf (featuredOrder) or one of La Güera's Picks (pick).
// Run by `npm run qa:data` (and so by the deploy workflow). Exits 1 and lists the places that need a photo.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = process.env.PLACES_JSON || join(root, "src/data/places.json");
const raw = JSON.parse(readFileSync(file, "utf8"));
const places = Array.isArray(raw) ? raw : raw.places;

const missing = [];
let featured = 0;
for (const p of places) {
  const onShelf = p.featuredOrder != null;
  const isPick = !!p.pick;
  if (!onShelf && !isPick) continue;
  featured++;
  const why = [onShelf && "New & hot shelf", isPick && "Pick"].filter(Boolean).join(" + ");
  if (!p.image) {
    missing.push(`${p.name} (${p.id}) [${why}]: no image set`);
  } else if (!/^https?:\/\//.test(p.image) && !existsSync(join(root, "public", p.image))) {
    missing.push(`${p.name} (${p.id}) [${why}]: image file not found at public/${p.image}`);
  }
}

if (missing.length) {
  console.error(`\nFeatured places without a working photo (${missing.length} of ${featured}):`);
  for (const m of missing) console.error(`  - ${m}`);
  console.error("\nEvery place featured on the homepage must have a photo. Get one through the site-photo flow");
  console.error("(la-gueras-guide/site-photos/README.md in the private repo), or take the place off the shelf.\n");
  process.exit(1);
}
console.log(`featured photos OK: all ${featured} homepage-featured places have a working photo`);
