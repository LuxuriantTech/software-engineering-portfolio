import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = file => readFileSync(new URL("../public/results/" + file, import.meta.url), "utf8");

test("Visitors can reach both studies and use them under the site's CSP", () => {
  for (const project of ["evidencedesk", "navigation"]) {
    const page = read(project + "/index.html");
    assert.ok(read("../../src/App.jsx").includes("/results/" + project + "/"));
    assert.ok(page.includes('href="/#research"'));
    assert.doesNotMatch(page, /<style\b|\sstyle=|\son\w+=|<script(?![^>]*\bsrc=)|unsafe-inline/i);
    assert.doesNotMatch(read(project + "/app.js"), /\sstyle=["']/i);
    for (const [,file] of page.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) assert.ok(read(project + "/" + file));
  }
});

test("Recorded answers and excerpts support the exact criteria in all 24 development examples", () => {
  const cases = JSON.parse(read("evidencedesk/data.json"));
  assert.deepEqual(cases.map(row=>row.case),Array.from({length:24},(_,i)=>i+1));
  for (const side of ["before","after"]) {
    const counts = {value:0,abstained:0,ambiguous:0};
    for (const {document,expected,[side]:result} of cases) {
      const type = ["abstained","ambiguous"].includes(expected) ? expected : "value";
      const ok = type === "value"
        ? result.result==="answered" && result.answer===expected && result.quotes.some(q=>q.includes(expected))
        : result.result === expected;
      assert.equal(ok,result.ok);
      for (const quote of result.quotes) assert.ok(document.includes(quote));
      if(ok)counts[type]++;
    }
    assert.deepEqual(counts,side === "before" ? {value:0,abstained:4,ambiguous:0} : {value:14,abstained:7,ambiguous:3});
  }
  assert.equal(cases.filter(r=>r.before.answer.includes(r.expected) && r.after.result==="answered").length,10);
});

test("Replaying all four policies reproduces both navigation series", () => {
  const {compareAll,readCase} = runInNewContext(read("navigation/engine.js") + "\n({compareAll,readCase})");
  for (const [file,size,vision,explore] of [["cartes.json",30,295,300],["extra.json",60,589,600]]) {
    const maps=JSON.parse(read("navigation/" + file));
    assert.equal(maps.length,size);
    assert.ok(maps.every(m => m.pairs.length===10));
    const {scores,failed,csv}=compareAll(maps);
    assert.equal(scores[2].wins,vision);
    assert.equal(scores[3].wins,explore);
    assert.equal(failed.length,explore-vision);
    assert.equal(csv.trim().split("\n").length,40*size+1);
  }
  assert.throws(()=>readCase("{}"));
  assert.throws(()=>readCase(" ".repeat(8193)));
});

test("Vite resolves both study directories and keeps shared case parameters", async () => {
  const { default: config } = await import("../vite.config.mjs");
  const indexes = config.plugins.find(plugin => plugin.name === "project-demo-indexes");
  let middleware;
  indexes.configureServer({ middlewares: { use(handler) { middleware = handler; } } });
  for (const slug of ["evidencedesk", "navigation"]) {
    const directory = "/results/" + slug + "/";
    for (const query of ["", "?case=15", "?map=14&route=03&robot=explore"]) {
      const request = { url: directory + query };
      let calls = 0;
      middleware(request, {}, () => { calls++; });
      assert.equal(calls, 1);
      assert.equal(request.url, directory + "index.html" + query);
    }
    const asset = { url: directory + "app.js" };
    middleware(asset, {}, () => {});
    assert.equal(asset.url, directory + "app.js");
  }
});

test("Directory links keep their selected case and resolve scripts relative to the demo", async () => {
  const hosting = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(hosting.trailingSlash, true);
  const { default: config } = await import("../vite.config.mjs");
  const indexes = config.plugins.find(plugin => plugin.name === "project-demo-indexes");
  for (const configure of [indexes.configureServer, indexes.configurePreviewServer]) {
    let middleware;
    configure({ middlewares: { use(handler) { middleware = handler; } } });
    for (const path of ["/projects", "/projects/evidencedesk", "/projects/retail-data-platform", "/projects/procurement-ai-copilot", "/projects/synthevia", "/results/evidencedesk", "/results/navigation"]) {
      for (const query of ["", "?case=15", "?group=withheld&case=e4-a14", "?map=14&route=03&robot=explore&label=a%2Fb?c"]) {
        const response = {
          writeHead(status, headers) { this.status = status; this.headers = headers; },
          end() { this.ended = true; },
        };
        middleware({ url: path + query }, response, () => assert.fail("Missing directory redirect"));
        assert.equal(response.status, 308);
        assert.equal(response.headers.Location, path + "/" + query);
        assert.equal(response.ended, true);
      }
    }
    for (const url of ["/", "/results/navigation/engine.js", "/results/unknown", "//other.test", "/projects/retail-data-platform/sample.csv"]) {
      const request = { url };
      let calls = 0;
      middleware(request, {}, () => { calls++; });
      assert.equal(calls, 1);
      assert.equal(request.url, url);
    }
  }
});
