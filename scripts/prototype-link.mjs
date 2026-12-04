// Prototype only: @heps/core is not on npm yet. Copy the local core archive into ./.prototype (git-ignored),
// so that `npm install` can resolve it. Archives come from HEPS_PROTOTYPE_HOME (default ~/.heps-prototype).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
const home = process.env.HEPS_PROTOTYPE_HOME || join(homedir(), ".heps-prototype");
const file = "heps-core-0.9.0.tgz";
if (!existsSync(join(home, file))) {
  console.error(`✗ ${file} not found in ${home}. Set HEPS_PROTOTYPE_HOME to the folder with the prototype archives.`);
  process.exit(2);
}
mkdirSync(".prototype", { recursive: true });
copyFileSync(join(home, file), join(".prototype", file));
console.log(`✓ .prototype/${file} (from HEPS_PROTOTYPE_HOME) — now run: npm install`);
