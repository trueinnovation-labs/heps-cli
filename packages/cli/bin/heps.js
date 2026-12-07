#!/usr/bin/env node
// PREVIEW. One internal command table on node:util.parseArgs.
import { main } from "../lib/cli.js";
main(process.argv.slice(2)).then((code) => process.exit(code ?? 0));
