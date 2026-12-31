#!/usr/bin/env node
// Usage: node src/cli.js "task description" [--limit N] [--min-stars N] [--lang X] [--json]

import { shop, toMarkdown } from "./index.js";

const args = process.argv.slice(2);
const task = args.find(a => !a.startsWith("--"));
if (!task) {
  console.error('Usage: go-shopping "task description" [--limit N] [--min-stars N] [--lang X] [--json]');
  process.exit(1);
}

function opt(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const asJson = args.includes("--json");
const candidates = await shop(task, {
  limit: parseInt(opt("limit", "10"), 10),
  minStars: parseInt(opt("min-stars", "0"), 10),
  language: opt("lang", ""),
  token: process.env.GITHUB_TOKEN || "",
});

if (asJson) {
  console.log(JSON.stringify(candidates, null, 2));
} else {
  console.log(toMarkdown(candidates));
}

// drx G1 probe: code change to exercise the LLM engine
export function drxG1Probe(x) { return x + 1; }

// drx G1 probe 2: model-pin fix

// drx G1 probe 3: retrigger after workflow model-pin fix
