import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compare, original, samples } from "../public/projects/postgres-migration-rehearsal/reconcile.mjs";
import { responses } from "../public/projects/synthevia/records.mjs";
import { isWorkspace } from "../public/projects/synthevia/validate.mjs";

test("equal totals alone miss changed, missing and duplicate invoices", () => {
  for (const kind of ["offset", "duplicate"]) {
    const result = compare(original, samples[kind]);
    assert.equal(result.before, 5675);
    assert.equal(result.before, result.after);
    assert.equal(result.issues, 2);
    assert.deepEqual(result.rows.map(row => row.status), kind === "offset" ?
      ["Changed","Changed","Match"] : ["Match","Duplicate","Missing"]);
  }
  assert.equal(compare(original, samples.restored).issues, 0);
  assert.equal(compare([], original).issues, 3);
  assert.throws(() => compare(original, [["D",0.5]]), RangeError);
});

test("saved workspace examples use the React client's runtime validation", async () => {
  const read = path => readFile(new URL(path, import.meta.url), "utf8");
  assert.equal(await read("../public/projects/synthevia/validate.mjs"),
    await read("../../projects/synthevia/frontend/src/validate.mjs"));
  assert.equal(isWorkspace(responses.found.body), true);
  assert.equal(isWorkspace(responses.missing.body), false);
  assert.equal(isWorkspace({...responses.found.body, document_count:-1}), false);
});

import { load as sales } from "../public/projects/retail-data-platform/engine.mjs";
import stationery from "../public/projects/retail-data-platform/practice.mjs";
import initialSales from "../public/projects/retail-data-platform/sample.mjs";
import { load as offers, compare as match, invoice } from "../public/projects/procurement-ai-copilot/engine.mjs";
import quotes from "../public/projects/procurement-ai-copilot/sample.mjs";

test("the dashboard and stationery download reproduce the totals shown to visitors", async () => {
  const sample = sales(initialSales);
  assert.deepEqual([sample.rows.length, sample.issues.length, sample.revenue], [8, 1, 500610]);
  const csv = await readFile(new URL("../public/projects/retail-data-platform/papeterie.csv", import.meta.url), "utf8");
  assert.equal(csv, stationery);
  const result = sales(csv);
  assert.deepEqual([result.rows.length, result.issues.length, result.revenue, result.margin], [4, 1, 12420, 4000]);
  assert.equal(result.rows[0].alert, "Rupture");
  assert.equal(result.rows[1].margin, -240);
});

test("only the same format and variant are eligible for the quote comparison", () => {
  const { rows } = offers(quotes);
  const eligible = rows.filter(row => match(rows[0], row).difference !== undefined);
  assert.deepEqual(eligible.map(row => row.id), ["b1"]);
  assert.equal(invoice(eligible[0], "12", "54,00"), 360);
});

import recoveryReport from "../public/projects/retail-data-platform/recovery-sample.mjs";
import { inspectRecovery } from "../public/projects/retail-data-platform/recovery.mjs";

test("the Retail demo reconciles the recorded replay and rejects a conflicting report", () => {
  const report = JSON.parse(recoveryReport);
  assert.deepEqual(inspectRecovery(report), {
    saved: 2, remaining: 3, accepted: 5008, rejected: 3, replayed: 5011,
  });
  report.after_replay.counts.raw_events++;
  assert.throws(() => inspectRecovery(report), /compteurs/);
});
