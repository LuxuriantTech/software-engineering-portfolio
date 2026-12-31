import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stat } from "node:fs/promises";
import test from "node:test";
import {
  CV_CONTENT,
  CV_FR_CONTENT,
  DOCUMENTS,
  LETTER_CONTENT,
  documentById,
} from "../src/documentData.js";
import {
  CAPABILITY_GROUPS,
  CONTACT,
  NAV_ITEMS,
  PROJECTS,
  ROOT_REPOSITORY_URL,
  WORKFLOW_STEPS,
  projectFromHash,
} from "../src/siteData.js";

test("publishes eight bounded project stories", () => {
  assert.equal(PROJECTS.length, 8);
  assert.equal(new Set(PROJECTS.map(({ id }) => id)).size, 8);
  assert.equal(new Set(PROJECTS.map(({ number }) => number)).size, 8);
  assert.equal(PROJECTS.filter(({ featured }) => featured).length, 3);
  assert.deepEqual(PROJECTS.filter(({ featured }) => featured).sort((a, b) => a.number.localeCompare(b.number)).map(({ id }) => id), ["api-contract-guard", "retail-data-platform", "evidencedesk"]);

  for (const project of PROJECTS) {
    assert.match(project.number, /^(0[1-9]|1[0-3])$/);
    assert.ok(project.summary.length > 70);
    assert.ok(project.stack.length > 15);
    assert.ok(project.scope.length > 15);
    assert.ok(project.url.startsWith("https://github.com/LuxuriantTech/") || project.url.startsWith("/projects/"));
  }
});

test("gives every featured project a complete decision dossier", () => {
  const fields = ["intention", "contribution", "works", "proof", "limit"];

  for (const project of PROJECTS.filter(({ featured }) => featured)) {
    for (const field of fields) {
      assert.equal(typeof project[field], "string");
      assert.ok(project[field].length > 55, `${project.name} is missing ${field}`);
    }
  }
});

test("uses dedicated public repositories for the featured projects", () => {
  for (const project of PROJECTS.filter(({ featured }) => featured)) {
    assert.equal(project.url, `https://github.com/LuxuriantTech/${project.id}`);
    assert.equal(project.demoUrl.split("#")[0], `/projects/${project.id}/`);
    assert.ok(project.repositoryEvidenceUrl?.startsWith(project.url));
    assert.ok(project.repositorySourceUrl?.startsWith(project.url));
    assert.ok(project.repositoryTestUrl?.startsWith(project.url));
    assert.ok(project.localCommand?.length > 10);
  }
});

test("keeps EvidenceDesk's positive and negative evaluation together", () => {
  const project = PROJECTS.find(({ id }) => id === "evidencedesk");
  const publicCopy = JSON.stringify(project);

  assert.match(project.proof, /100%/);
  assert.match(project.proof, /Recall@5/);
  assert.match(project.proof, /25 of 25 answerable synthetic v7 cases/);
  assert.match(project.limit, /did not pass/i);
  assert.match(project.limit, /36% answerable-case accuracy/);
  assert.match(project.limit, /45\.67% extraction F1/);
  assert.match(publicCopy, /synthetic data only/i);
  assert.match(project.proof, /2\/18/);
  assert.match(project.proof, /Both versions receive FAIL/);
  assert.match(project.limit, /same two correct citations and no recall gain/);
});

test("separates new development proofs from frozen historical results", async () => {
  const evidence = await readFile(new URL("../public/projects/evidencedesk/index.html", import.meta.url), "utf8");
  const pmr = await readFile(new URL("../public/projects/postgres-migration-rehearsal/index.html", import.meta.url), "utf8");
  assert.match(evidence, /Both versions failed\. Answer accuracy stays at 2\/18/);
  assert.match(evidence, /Recorded evaluation; no live model or backend call/);
  assert.match(evidence, /v7 was not rerun or rescored/i);
  assert.match(evidence, /recorded comparison file|recorded-evaluation\.js/);
  assert.match(pmr, /PMR-DEMO-20261022-v2/);
  assert.match(pmr, /historical browser image and Phase B record unchanged/i);
});

test("keeps API Contract Guard bounded and reproducible", () => {
  const project = PROJECTS.find(({ id }) => id === "api-contract-guard");
  const publicCopy = JSON.stringify(project);

  assert.match(publicCopy, /GET \/orders/);
  assert.match(publicCopy, /five supported breaking-change categories/i);
  assert.match(publicCopy, /fail closed/i);
  assert.match(project.scope, /bounded compatibility checks/i);
  assert.match(project.limit, /does not claim complete OpenAPI compatibility/i);
});

test("keeps all secondary project limits visible", () => {
  const secondaryCopy = PROJECTS
    .map(({ scope }) => scope)
    .join(" ");

  assert.match(secondaryCopy, /Public React\/FastAPI\/SQLite sample · Private product separate/);
  assert.match(secondaryCopy, /synthetic data only/i);
  assert.match(secondaryCopy, /fictional quotes/i);
  assert.doesNotMatch(secondaryCopy, /Internal R&D|Paper-only|Current runtime unverified/);
});

test("distinguishes prepared walkthroughs from computed browser replay", () => {
  const toolcall = PROJECTS.find(({ id }) => id === "toolcall-replay");
  assert.match(toolcall.scope, /computed browser replay/i);
  assert.match(toolcall.works, /editable rules and traces/i);
  assert.match(toolcall.shortLimit, /never executes tools/i);
  const entity = PROJECTS.find((candidate) => candidate.id === "entity-resolution-workbench");
  assert.match(entity.scope, /editable browser pair calculator/i);
  assert.match(entity.works, /separate Python matcher/i);
  assert.match(entity.limit, /does not invoke the Python matcher/i);
  for (const id of ["postgres-migration-rehearsal"]) {
    const project = PROJECTS.find((candidate) => candidate.id === id);
    assert.ok(project);
    assert.equal(project.demoUrl, `/projects/${id}/`);
    assert.equal(project.url, `https://github.com/LuxuriantTech/${id}`);
    assert.match(project.scope, /browser walkthrough/i);
  }
});

test("distinguishes prepared walkthroughs from the live API demo without promoting the rejected reel", async () => {
  const index = await readFile(new URL("../public/projects/index.html", import.meta.url), "utf8");
  const demo = await readFile(new URL("../public/projects/demo.js", import.meta.url), "utf8");
  const css = await readFile(new URL("../public/projects/site.css", import.meta.url), "utf8");

  assert.match(index, /Editable browser demos/);
  assert.match(index, /API Contract Guard computes a comparison from editable inputs/);
  assert.match(index, /ToolCall Replay evaluates editable rules and JSONL traces/);
  assert.match(demo, /Prepared illustration based on a synthetic document excerpt/);
  assert.doesNotMatch(index, /<video|portfolio-reel\.mp4/);
  assert.match(css, /\.reel\s+video/);
  for (const asset of ["portfolio-reel.mp4", "portfolio-reel-poster.png", "portfolio-reel-source.zip", "portfolio-reel-transcript.md"]) {
    await assert.rejects(stat(new URL(`../public/projects/assets/${asset}`, import.meta.url)), { code: "ENOENT" });
    const file = await stat(new URL(`../archive/reel/${asset}`, import.meta.url));
    assert.ok(file.size > 1_000, `${asset} should be preserved with the walkthrough`);
  }
});

test("describes AI-assisted work without pretending manual authorship", async () => {
  const appSource = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");

  assert.deepEqual(WORKFLOW_STEPS.map(({ title }) => title), [
    "Frame",
    "Direct",
    "Verify",
    "Explain",
  ]);
  assert.match(appSource, /Ardian Mehaj<br \/><span>Backend, AI &amp; data/);
  assert.match(appSource, /I use coding assistants for implementation/i);
  assert.match(appSource, /continuing to develop independent programming skills/i);
  assert.match(appSource, /inspect what changed, run the result/i);
});

test("avoids unconfirmed education and inflated claims", async () => {
  const appSource = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const publicCopy = JSON.stringify({ PROJECTS, appSource });
  const rejectedLanguage = [
    /degree completed/i,
    /production[- ]grade/i,
    /fully secure/i,
    /profitable trading system/i,
    /fluent English/i,
    /cutting-edge/i,
    /seamless/i,
    /revolutionary/i,
  ];

  for (const pattern of rejectedLanguage) assert.doesNotMatch(publicCopy, pattern);
  assert.match(appSource, /BSc \(Hons\) Computer Science at OPIT began in September 2026/i);
  assert.match(appSource, /EF SET C2 overall \(77\/100, 18 September 2026\)/i);
  assert.doesNotMatch(appSource, /self-assessed English at B2 level/i);
});



test("keeps navigation and capability copy concise", () => {
  assert.deepEqual(NAV_ITEMS.map(({ label }) => label), [
    "Work",
    "Research",
    "Method",
    "Skills",
    "Certificates",
    "Documents",
    "About",
  ]);
  assert.equal(new Set(NAV_ITEMS.map(({ href }) => href)).size, 7);
});

test("keeps recruiter-ready contact and skill information", () => {
  assert.equal(CONTACT.email, "mehajardian@gmail.com");
  assert.match(CONTACT.github, /github\.com\/LuxuriantTech$/);
  assert.match(CONTACT.linkedin, /linkedin\.com\/in\/ardian-mehaj/);
  assert.equal(CAPABILITY_GROUPS.length, 4);
  assert.ok(CAPABILITY_GROUPS.some(({ items }) => items.includes("Python")));
  assert.ok(CAPABILITY_GROUPS.some(({ items }) => items.includes("FastAPI")));
  assert.ok(CAPABILITY_GROUPS.some(({ items }) => items.includes("Playwright")));
});

test("resolves known hashes and safely falls back", () => {
  assert.equal(projectFromHash("#strategy-lab").id, "api-contract-guard");
  assert.equal(projectFromHash("#api-contract-guard").id, "api-contract-guard");
  assert.equal(projectFromHash("#unknown").id, "api-contract-guard");
  assert.equal(projectFromHash("").id, "api-contract-guard");
});

test("renders semantic core sections, direct links and one h1 per rendered branch", async () => {
  const appSource = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");

  for (const id of [
    "main-content",
    "work",
    "method",
    "skills",
    "documents",
    "about",
    "contact",
  ]) {
    assert.match(appSource, new RegExp(`id="${id}"`));
  }
  assert.equal((appSource.match(/<h1/g) ?? []).length, 2);
  assert.match(appSource, /handoffProject \? \([\s\S]*?<RepositoryHandoff[\s\S]*?: \([\s\S]*?<PortfolioExperience/);
  assert.match(appSource, /<main id="main-content" tabIndex="-1">/);
  assert.match(appSource, /className="skip-link" href="#main-content"/);
  assert.match(appSource, /label="Primary navigation"/);
  assert.match(appSource, /label="Mobile navigation"/);
  assert.match(appSource, /target="_blank"/);
  assert.match(appSource, /rel="noopener noreferrer"/);
});

test("keeps responsive, touch and keyboard-accessible rules", async () => {
  const styleSource = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

  assert.match(styleSource, /a:focus-visible/);
  assert.match(styleSource, /button:focus-visible/);
  assert.match(styleSource, /summary:focus-visible/);
  assert.match(styleSource, /outline:\s*3px solid var\(--focus\)/);
  assert.match(styleSource, /@media \(max-width: 900px\)/);
  assert.match(styleSource, /\.mobile-menu summary \{[\s\S]*?min-height:\s*44px/);
  assert.match(styleSource, /@media \(max-width: 680px\)/);
  assert.match(styleSource, /@media \(max-width: 380px\)/);
  assert.match(styleSource, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styleSource, /animation:\s*none !important/);
  assert.doesNotMatch(styleSource, /min-width:\s*320px/);
  assert.doesNotMatch(styleSource, /scrollbar[^\n]*display:\s*none/);
  assert.doesNotMatch(styleSource, /\.mobile-panel\s*\{[\s\S]*?position:\s*fixed/);
});


test("bundles the two selected font families locally", async () => {
  const packageConfig = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  const mainSource = await readFile(new URL("../src/main.jsx", import.meta.url), "utf8");

  assert.equal(packageConfig.dependencies["@fontsource-variable/archivo"], "5.3.0");
  assert.equal(packageConfig.dependencies["@fontsource/ibm-plex-mono"], "5.3.0");
  assert.equal(packageConfig.dependencies["@fontsource-variable/newsreader"], undefined);
  assert.match(mainSource, /@fontsource-variable\/archivo/);
  assert.match(mainSource, /@fontsource\/ibm-plex-mono\/latin-400\.css/);
  assert.match(mainSource, /@fontsource\/ibm-plex-mono\/latin-500\.css/);
});

test("Vercel serves only the static build with restrictive headers", async () => {
  const packageConfig = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));

  assert.equal(packageConfig.scripts.build, "vite build");
  assert.equal(config.outputDirectory, "dist/client");
  assert.equal(config.framework, "vite");
  assert.equal(config.git.deploymentEnabled, true);

  const headers = Object.fromEntries(
    config.headers[0].headers.map(({ key, value }) => [key.toLowerCase(), value]),
  );
  assert.match(headers["content-security-policy"], /default-src 'self'/);
  assert.match(headers["content-security-policy"], /form-action 'none'/);
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["cross-origin-opener-policy"], "same-origin");
});

test("publishes light-theme search and social metadata without tracking", async () => {
  const htmlSource = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(htmlSource, /Junior Software Developer/i);
  assert.match(htmlSource, /name="color-scheme" content="light"/);
  assert.match(htmlSource, /name="theme-color" content="#f4f1e8"/);
  assert.match(htmlSource, /property="og:title"/);
  assert.match(htmlSource, /rel="canonical"/);
  assert.match(htmlSource, /rel="icon" href="\/favicon\.svg"/);
  assert.doesNotMatch(htmlSource, /google-analytics|googletagmanager|segment\.com/i);
  assert.match(ROOT_REPOSITORY_URL, /software-engineering-portfolio$/);
});

test("publishes three local, public-safe career documents", async () => {
  assert.deepEqual(DOCUMENTS.map(({ id }) => id), ["cv", "cv-fr", "letter"]);
  assert.equal(documentById("letter").shortLabel, "Letter");
  assert.equal(documentById("unknown").shortLabel, "CV (EN)");

  const publicCopy = JSON.stringify({ DOCUMENTS, CV_CONTENT, CV_FR_CONTENT, LETTER_CONTENT });
  // Keep this list category-based. Never put a real address, benefit provider,
  // school, phone number or other private value in a test committed publicly.
  for (const pattern of [
    /\+32\s*\d/i,
    /\b(?:street|avenue|road|boulevard|lane|rue|chaussée)\b.{0,80}\b\d{1,5}\b/iu,
    /\b\d{1,5}\b.{0,80}\b(?:street|avenue|road|boulevard|lane|rue|chaussée)\b/iu,
    /\b(?:EUR|USD|GBP)\s?\d+(?:[.,]\d{2})?\b/i,
    /[€$£]\s?\d+(?:[.,]\d{2})?/u,
    /\b(?:benefit|allowance|welfare|social assistance|income|savings|debt)\b/i,
    /\b(?:citizen(?:ship)?|nationality|passport|national register)\b/i,
    /\b(?:currently enrolled|current student)\b/i,
    /\bfluent English\b/i,
  ]) {
    assert.doesNotMatch(publicCopy, pattern);
  }

  assert.match(CV_CONTENT.profile, /AI coding assistants/i);
  assert.match(CV_FR_CONTENT.profile, /assistants IA/i);
  const projects = [
    ["Ardoise X288", "X288"],
    ["API Contract Guard", "api-contract-guard"],
    ["Retail Data Platform", "retail-data-platform"],
    ["EvidenceDesk", "evidencedesk"],
  ];
  for (const cv of [CV_CONTENT, CV_FR_CONTENT]) {
    assert.deepEqual(cv.projects.map(({ name, url }) => [name, url]), projects.map(
      ([name, slug]) => [name, "https://github.com/LuxuriantTech/" + slug],
    ));
    assert.deepEqual(cv.projects.map(({ demoUrl }) => demoUrl), [
      "https://github.com/LuxuriantTech/X288/blob/v2.3.0/docs/X288-v2.3.0-EN.pdf",
      "https://ardianmehaj.dev/projects/api-contract-guard/",
      "https://ardianmehaj.dev/projects/retail-data-platform/",
      "https://ardianmehaj.dev/projects/evidencedesk/#follow-up-evaluation",
    ]);
    assert.ok(cv.projects.every(({ demoLabel }) => demoLabel.trim().length > 0));
    assert.match(cv.availability, /Belgique|Belgium/);
    const [flagship, contract, retail, evidence] = cv.projects;
    assert.match(flagship.meta, /CUDA/);
    assert.match(flagship.meta, /v2\.3\.0/);
    assert.doesNotMatch(JSON.stringify(flagship), /47[.,]3 ?%|FP32|v1\.0/);
    for (const proof of [/Qwen3-8B/, /RTX 4070 Ti/, /81[.,]02/, /91[.,]08/, /13[.,]13 ?%/, /64/]) {
      assert.match(flagship.detail, proof);
    }
    assert.doesNotMatch(JSON.stringify(cv.projects.slice(1)), /Qwen|RTX/);
    assert.match(contract.detail, /GET \/orders/);
    assert.match(contract.detail, /JSON/);
    assert.match(retail.detail, /synthetic|synthétiques/);
    assert.match(retail.detail, /duplicate|doublon/);
    assert.match(evidence.detail, /28/);
    assert.match(evidence.detail, /20 ?%.*40 ?%/);
    assert.match(evidence.detail, /2 (?:of|sur|out of) 18/);
    assert.match(evidence.detail, /correct answer with a matching citation|réponses justes et bien sourcées/);
    assert.doesNotMatch(JSON.stringify(cv), /Synthévia|\b10[23] (automated )?tests/i);
    assert.deepEqual(cv.experience.map((entry) => entry.name), [cv === CV_CONTENT ? "Volunteer tutor" : "Tutorat bénévole"]);
  }
  assert.match(JSON.stringify(CV_CONTENT.education[0]), /OPIT/);
  assert.match(CV_CONTENT.education[0].meta, /September 2026–June 2029 \(expected\)/);
  assert.match(CV_FR_CONTENT.education[0].meta, /septembre 2026–juin 2029 \(prévu\)/);
  const originalGrades = [100, 98.5, 98.33, 97.5, 92.86];
  const average = (originalGrades.reduce((sum, score) => sum + score, 0) / originalGrades.length).toFixed(2);
  for (const cv of [CV_CONTENT, CV_FR_CONTENT]) {
    const scores = Array.from(cv.education[0].detail.matchAll(/([0-9]+(?:[.,][0-9]+)?) ?%/g), m => m[1].replace(",", "."));
    assert.deepEqual(scores, [average]);
  }
  assert.match(CV_CONTENT.education[0].detail, /provisional/i);
  assert.match(CV_CONTENT.education[0].detail, /unweighted.*five courses/i);
  assert.match(CV_FR_CONTENT.education[0].detail, /provisoire/i);
  assert.match(CV_FR_CONTENT.education[0].detail, /moyenne simple.*cinq cours/i);
  assert.doesNotMatch(JSON.stringify({ CV_CONTENT, CV_FR_CONTENT, LETTER_CONTENT }), /classes start|starting on 21 September|début des cours le 21 septembre/i);
  assert.match(JSON.stringify(CV_CONTENT.education), /CESS/);
  assert.match(JSON.stringify(CV_FR_CONTENT.education), /CESS/);
  assert.match(CV_CONTENT.languages, /EF SET 77\/100, C2 overall/);
  assert.match(CV_FR_CONTENT.languages, /EF SET 77\/100, C2 global/);
  assert.doesNotMatch(CV_CONTENT.languages + CV_FR_CONTENT.languages, /B2/);
  assert.match(LETTER_CONTENT.paragraphs.join(" "), /These personal projects/i);

  for (const document of DOCUMENTS) {
    assert.match(document.pdfPath, /^\/documents\/Ardian_Mehaj_.+\.pdf$/);
    const pdf = await stat(new URL(`../public${document.pdfPath}`, import.meta.url));
    assert.ok(pdf.size > 20_000, `${document.fileName} should be a real generated PDF`);
  }
});

test("renders documents inside the portfolio with native accessible controls", async () => {
  const appSource = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");

  assert.match(appSource, /<dialog/);
  assert.match(appSource, /aria-labelledby="document-viewer-title"/);
  assert.match(appSource, /role="tablist"/);
  assert.match(appSource, /role="tabpanel"/);
  assert.match(appSource, /aria-selected=/);
  assert.match(appSource, /download={activeDocument\.fileName}/);
  assert.match(appSource, /prefers-reduced-motion: reduce/);
  assert.match(appSource, /finalizeDocumentViewerClose\(/);
  assert.doesNotMatch(appSource, /<iframe|<embed|<object/i);
  assert.doesNotMatch(appSource, /adobe|docs\.google|drive\.google/i);
});

test("uses restrained CSS 3D and transform-only document motion", async () => {
  const styleSource = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");

  assert.match(styleSource, /\.document-deck[\s\S]*?perspective:\s*1200px/);
  assert.match(styleSource, /transform-style:\s*preserve-3d/);
  assert.match(styleSource, /@keyframes letter-drift/);
  assert.match(styleSource, /@keyframes page-unfold/);
  assert.match(styleSource, /\.document-viewer-canvas[\s\S]*?overflow-y:\s*auto/);
  assert.match(styleSource, /@media \(max-width: 680px\)[\s\S]*?\.document-page-header[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.doesNotMatch(styleSource, /animation[^;]*(left|right|top|bottom|width|height)/i);
});








test("keeps project access immediate and retains native document controls", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  assert.match(app, /<Intro onOpenDocument={openDocument} \/>\s*<Flagship \/>\s*<Work \/>/);
  assert.doesNotMatch(app, /SessionIntro|ProjectTransition|WorkPortal|onClickCapture/);
  assert.doesNotMatch(app, /href=\{`\?repository=/);
  assert.match(app, /href=\{project.url\}/);
  assert.doesNotMatch(app, /IntersectionObserver|usePortfolioIntro|inert=\{/);
});

test("ships actual project previews in full and mobile sizes", async () => {
  for (const name of ["evidencedesk", "synthevia"]) {
    for (const suffix of ["", "-720"]) {
      const image = await readFile(new URL(`../public/images/${name}${suffix}.webp`, import.meta.url));
      assert.equal(image.toString("ascii", 0, 4), "RIFF");
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
      assert.ok(image.length < 180_000);
    }
  }
});

test("PDF generator and reader share the same career content", async () => {
  const shared = JSON.parse(await readFile(new URL("../src/careerContent.json", import.meta.url), "utf8"));
  assert.deepEqual(CV_CONTENT, shared.cv);
  assert.deepEqual(CV_FR_CONTENT, shared.cv_fr);
  assert.deepEqual(LETTER_CONTENT, shared.letter);
  const generator = await readFile(new URL("../scripts/build_public_documents.py", import.meta.url), "utf8");
  assert.match(generator, /careerContent.json/);
  assert.match(generator, /entry\["url"\]/);
  assert.match(JSON.stringify(shared), /OPIT/);
  assert.doesNotMatch(JSON.stringify(shared), /institution not yet finalised|enrolment pending/);
});
