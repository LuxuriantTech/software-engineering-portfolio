import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { PROJECTS } from "../src/siteData.js";
import { CV_CONTENT, CV_FR_CONTENT } from "../src/documentData.js";

const dir = new URL("../public/projects/", import.meta.url);
const retired = /skill[- ]studio|gargantua|glxbot|strategy[- ]lab|mytradingbot|spacex/i;
test("eight live demos with the same three featured demos following X288 on both CVs", async () => {
  const sorted = [...PROJECTS].sort((a,b) => a.number.localeCompare(b.number));
  assert.deepEqual(sorted.map(p => p.number), ["01","02","03","04","05","06","07","08"]);
  for (const cv of [CV_CONTENT,CV_FR_CONTENT]) {
    assert.deepEqual(sorted.filter(p=>p.featured).map(p=>p.name),cv.projects.slice(1).map(p=>p.name));
  }
  assert.doesNotMatch(JSON.stringify(sorted), retired);
  const index = await readFile(new URL("index.html",dir),"utf8");
  for (const p of sorted) {
    assert.equal(p.demoUrl.split("#")[0],"/projects/"+p.id+"/");
    assert.ok(index.includes('href="'+p.id+'/'));
    const html = await readFile(new URL(p.id+"/index.html",dir),"utf8");
    assert.match(html, /href="\/(?:#work)?"/);
  }
  for (const name of await readdir(dir,{recursive:true})) {
    assert.doesNotMatch(name, retired);
    if (/\.(?:html|css|m?js)$/.test(name)) assert.doesNotMatch(await readFile(new URL(name,dir),"utf8"),retired);
  }
});

test("the retired directory and its nested pages both lead to the index", async () => {
  const { redirects, trailingSlash } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(trailingSlash, true);
  for (const suffix of ["/", "/:path*"]) {
    const route = redirects.find(rule => rule.source === "/projects/skill-studio" + suffix);
    assert.equal(route?.destination, "/projects/");
    assert.equal(route.permanent, false);
  }
});
