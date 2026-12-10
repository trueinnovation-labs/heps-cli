// Deploys the documentation site to the gh-pages branch (`npm run docs:deploy`).
// The gh-pages commits are authored by the GitHub account that runs the deploy, with that account's GitHub noreply
// address: <id>+<login> at users.noreply.github.com, read from `gh api user`. The identity is never guessed — an earlier
// deploy fell back to the shared address noreply at users.noreply.github.com, which GitHub attributes to an unrelated
// account. Without a logged-in GitHub CLI the deploy stops before anything is built or pushed.
import { spawnSync } from "node:child_process";

const user = spawnSync("gh", ["api", "user", "--jq", '.id, .login'], { encoding: "utf8" });
const [id, login] = (user.status === 0 ? user.stdout : "").trim().split("\n");
if (!/^\d+$/.test(id ?? "") || !/^[A-Za-z0-9-]+$/.test(login ?? "")) {
  console.error("docs:deploy needs a logged-in GitHub CLI (`gh auth login`) to set the commit author of the gh-pages branch.");
  process.exit(1);
}
const env = {
  ...process.env,
  GIT_USER_NAME: login,
  GIT_USER_EMAIL: [`${id}+${login}`, "users.noreply.github.com"].join("@"),
  HEPS_SITE_URL: "https://trueinnovation-labs.github.io",
  HEPS_BASE_URL: "/heps-cli/",
  USE_SSH: "true",
};
console.log(`gh-pages commits are authored by ${login}`);
const r = spawnSync("npm", ["run", "deploy", "-w", "website"], { env, stdio: "inherit" });
process.exit(r.status ?? 1);
