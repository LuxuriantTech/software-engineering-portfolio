import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { comparisons } from "../src/study.js";
import { PROJECTS } from "../src/siteData.js";

const json = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

test("E4 chart uses the recorded scoring population and preserves the negative result", async () => {
  const { cases, metrics, evaluation } = await json("../public/projects/evidencedesk/evaluation-followup.json");
  assert.equal(evaluation.verdict, "Baseline FAIL / candidate FAIL");
  assert.equal(cases.length, 28);
  const answerable = cases.filter(c => c.kind === "answerable");
  assert.equal(answerable.filter(c => c.baseline.status === "answered" && c.candidate.status === "abstained").length, 5);
  for (const [i, version] of ["baseline", "candidate"].entries()) {
    const row = metrics[version];
    const citations = answerable.flatMap(c => c[version].citations).length;
    const [correct, denominator] = comparisons[0].counts[i];
    assert.equal(denominator, citations);
    assert.equal(correct / denominator, row.citation_precision);
    assert.deepEqual(comparisons[1].counts[i], [row.answerable_correct, answerable.length]);
    assert.deepEqual(comparisons[2].counts[i], [row.abstention_correct, cases.length - answerable.length]);
  }
});

test("every additional project has a filter and a trusted source or local demo", () => {
  for (const project of PROJECTS.filter(p => !p.featured)) {
    assert.ok(["Software", "Applied AI", "Data science"].includes(project.topic));
    if (project.demoUrl) assert.match(project.demoUrl, /^(https:\/\/|\/projects\/)/);
  }
});

test("public deployment keeps active code local, blocks embedding and excludes referrers", async () => {
  const config = await json("../vercel.json");
  assert.equal(config.outputDirectory, "dist/client");
  const rules = Object.fromEntries(config.headers.find(r => r.source === "/(.*)").headers.map(h => [h.key, h.value]));
  const csp = rules["Content-Security-Policy"].split("; ");
  for (const directive of ["script-src 'self'", "script-src-attr 'none'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "connect-src 'self'"]) {
    assert.ok(csp.includes(directive));
  }
  assert.equal(rules["Referrer-Policy"], "no-referrer");
  assert.equal(rules["X-Content-Type-Options"], "nosniff");
  assert.equal(rules["X-Frame-Options"], "DENY");
});
