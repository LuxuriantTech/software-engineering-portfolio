import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const compiled = await build({
  entryPoints: [fileURLToPath(new URL("../src/App.jsx", import.meta.url))],
  bundle: true,
  packages: "external",
  platform: "node",
  format: "cjs",
  jsx: "automatic",
  write: false,
});
const compiledModule = { exports: {} };
new Function("require", "module", "exports", compiled.outputFiles[0].text)(
  createRequire(import.meta.url), compiledModule, compiledModule.exports,
);
const html = renderToStaticMarkup(React.createElement(compiledModule.exports.App));

test("initial page exposes content and actions without an intro gate", () => {
  assert.match(html, /Ardian Mehaj<br\/><span>Backend, AI &amp; data/);
  assert.match(html, /View my CV/);
  assert.match(html, /mailto:mehajardian@gmail.com/);
  assert.doesNotMatch(html, /\binert(?:=|\s|>)/);
  assert.doesNotMatch(html, /role="dialog"|portfolio-intro/);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
});

test("project shortcuts lead to demos while implementation detail stays optional", () => {
  const shortcuts = html.match(/<nav[^>]+aria-label="Selected projects"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(shortcuts);
  for (const slug of ["api-contract-guard", "retail-data-platform", "evidencedesk"]) {
    assert.ok(shortcuts.includes(`href="/projects/${slug}/`));
  }
  assert.equal((html.match(/<details class="project-checks">/g) ?? []).length, 3);
  assert.equal((html.match(/<summary>Design, role and validation<\/summary>/g) ?? []).length, 3);
  assert.match(html, /AI assistance/);
  assert.match(html, /recorded|saved/i);
  assert.doesNotMatch(html, /ToolCall Replay and Entity Resolution show prepared/);
});

test("E4 opens with the unchanged fact score and a link to the five lost attempts", () => {
  const study = html.match(/<section class="research"[\s\S]*?<\/section>/)?.[0];
  assert.ok(study);
  assert.match(study, /2 of 18/);
  assert.match(study, /2 of 10/);
  assert.match(study, /2 of 5/);
  assert.match(study, /3 of 10/);
  assert.match(study, /5 of 10/);
  assert.match(study, /\?group=withheld/);
});

test("X288 opens the portfolio with measured single-stream results and evidence", () => {
  assert.match(html, /href="#x288"/);
  const study = html.match(/<section id="x288"[\s\S]*?<\/section>/)?.[0];
  assert.ok(study && html.indexOf(study) < html.indexOf('id="work"'));
  for (const item of ["Ardoise X288", "81.02", "91.08", "12.41%", "13.13%", "RTX 4070 Ti", "64 prompts", "Qwen3-8B", "results/summary-2.3.json", "X288-v2.3.0-EN.pdf", "48 tokens", "80.61", "3.2375"]) {
    assert.ok(study.includes(item), item);
  }
});
