// HEPS Prism developer documentation — Docusaurus site.
// Local build: http://localhost:3000. Public site: GitHub Pages of this repository (`npm run docs:deploy`,
// which sets HEPS_SITE_URL / HEPS_BASE_URL and pushes the build to the gh-pages branch).
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { themes as prismThemes } from "prism-react-renderer";

// Build stamp in the footer, all read from the actual build: the tool versions it documents (the CLI of this repository,
// the heps-core the build resolved), when it was built (UTC) and from which commit of this repository.
const cliVersion = JSON.parse(readFileSync(new URL("../packages/cli/package.json", import.meta.url), "utf8")).version;
const { version: coreVersion } = await import("@trueinnovation/heps-core");   // as the Component Explorer generator reads it
const builtAt = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
let commit = "";
try { commit = execSync("git rev-parse HEAD", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* not a git checkout */ }
const buildStamp = `heps-cli ${cliVersion} · heps-core ${coreVersion} · built ${builtAt}`
  + (commit ? ` from commit <a href="https://github.com/trueinnovation-labs/heps-cli/commit/${commit}">${commit.slice(0, 8)}</a>` : "");

/** @type {import('@docusaurus/types').Config} */
export default {
  title: "HEPS Prism",
  tagline: "",
  favicon: "img/favicon.svg",
  url: process.env.HEPS_SITE_URL || "http://localhost:3000",
  baseUrl: process.env.HEPS_BASE_URL || "/",
  organizationName: "trueinnovation-labs",
  projectName: "heps-cli",
  deploymentBranch: "gh-pages",
  trailingSlash: false,
  onBrokenLinks: "throw",
  onBrokenAnchors: "throw",
  markdown: { mermaid: true, hooks: { onBrokenMarkdownLinks: "throw" } },
  i18n: { defaultLocale: "en", locales: ["en"] },
  themes: [
    "@docusaurus/theme-mermaid",
    ["@easyops-cn/docusaurus-search-local", {
      hashed: true,
      indexBlog: false,
      indexPages: false,
      docsRouteBasePath: "/",
      docsDir: "../docs",
      highlightSearchTermsOnTargetPage: true,
      searchResultLimits: 10,
    }],
  ],
  presets: [
    ["classic", {
      docs: { path: "../docs", routeBasePath: "/", sidebarPath: "./sidebars.js", exclude: ["**/_*/**", "**/_*"] },
      blog: false,
      theme: { customCss: "./src/css/custom.css" },
    }],
  ],
  themeConfig: {
    colorMode: { defaultMode: "light", respectPrefersColorScheme: true },
    announcementBar: {
      id: "prototype",
      content: "HEPS Prism 1.2 — preview documentation. See the installation guide for published tool versions; Preview notes distinguish current behaviour from the target contract.",
      isCloseable: false,
    },
    navbar: {
      logo: { alt: "HEPS Prism", src: "img/heps-prism-light.svg", srcDark: "img/heps-prism-dark.svg", height: 32 },
      items: [
        { type: "docSidebar", sidebarId: "getStarted", label: "Get started", position: "left" },
        { type: "docSidebar", sidebarId: "architecture", label: "Architecture", position: "left" },
        { type: "docSidebar", sidebarId: "design", label: "Design", position: "left" },
        { type: "docSidebar", sidebarId: "develop", label: "Develop", position: "left" },
        { type: "docSidebar", sidebarId: "components", label: "Components", position: "left" },
        { type: "docSidebar", sidebarId: "reference", label: "Reference", position: "left" },
        // GitHub repository (icon only; the label is for screen readers and the tooltip)
        { href: "https://github.com/trueinnovation-labs/heps-cli", position: "right", className: "header-github-link", "aria-label": "GitHub repository", title: "GitHub repository" },
      ],
    },
    footer: {
      style: "light",
      links: [{ items: [{ label: "GitHub repository", href: "https://github.com/trueinnovation-labs/heps-cli" }] }],
      copyright: `HEPS Prism · prototype documentation · ${buildStamp}`,
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula, additionalLanguages: ["bash", "yaml", "json"] },
    mermaid: { theme: { light: "neutral", dark: "dark" } },
    docs: { sidebar: { hideable: true } },
  },
};
