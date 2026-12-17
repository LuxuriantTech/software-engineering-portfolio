# Ardian Mehaj portfolio

Static React portfolio for a junior software candidate working with AI coding assistants. It retains the existing Archivo typography, paper surfaces, orange and cobalt accents, keyboard navigation and restrained motion.

The home page opens with a short, skippable motion sequence on every full page load, including browser reloads. It waits briefly for local fonts, has a firm timeout, and is omitted for reduced-motion preferences. The underlying portfolio and its no-JavaScript links remain available.

## Reading order

API Contract Guard, ToolCall Replay and Entity Resolution Workbench are the three primary examples. Each explains the user problem, an observable example, a design choice, the contribution with AI assistance and the current limitation. Decision code, focused tests and local commands are linked beside each case; technical scope remains accessible in native disclosure controls.

All thirteen projects remain accessible. API Contract Guard computes a bounded report from editable fictional contracts in the browser. ToolCall Replay evaluates editable synthetic JSONL traces against seven supported rule types in a bounded browser-side implementation; it executes no tools or models. Its public source snapshot contains a separate local Python evaluator and selected tests. Entity Resolution computes descriptive field scores for two editable fictional product records in a bounded JavaScript browser demo; it makes no match decision or probability claim. Its public source snapshot contains a separate Python matcher and selected tests. PMR has a separate six-invoice CLI baseline, while its browser page shows historical prepared stages. The other browser pages describe their runtime limits. Synthévia's public product demo is separate from its smaller React/FastAPI/SQLite code sample.

EvidenceDesk's failed answer evaluation remains visible. Historical metrics have not been changed or rerun. PMR's separate CLI baseline does not resolve its historical browser reproducibility limits. MyTradingBot has no demonstrated profitability.

Every demo and the collection link back to the author, the English and French CVs, and public contact. Preview images link to demos instead of raw image files.

## Career content

The profile states that Ardian uses AI for implementation and is developing programming independence. Implementation, review and testing use AI assistance. The suggested first team task is an aspiration with mentoring and review, not a newly verified claim of independent competence.

The online BSc (Hons) Computer Science course at OPIT began in September 2026. No completed degree is claimed. Studies are planned alongside work; exact working hours can be discussed with an employer. The homepage targets remote junior roles and internships from Belgium.

The English/French CVs and English motivation letter share src/careerContent.json with the HTML document reader. They omit private address, phone, finances and application-specific identifiers. Never replace previously submitted application evidence with these newer files.

A personal narrated demonstration still requires Ardian's own recording. No synthetic voice or unverified personal demonstration is displayed. The rejected promotional reel is not promoted; historical media assets are preserved in archive/reel outside the published files.

## Run and verify

~~~sh
npm ci --ignore-scripts
npm run check
npm run dev -- --host 127.0.0.1
~~~

Regenerate all three documents with:

~~~sh
python -m pip install -r scripts/requirements-docs.txt
python scripts/build_public_documents.py
~~~

Review PDF text extraction and page rendering after edits. The reader supports English/French CV tabs, a letter tab, arrow keys, Escape, focus restoration and same-origin downloads. A no-JavaScript fallback links directly to the demo collection, CVs and contact.

## Delivery and provenance

vercel.json publishes only dist/client with restrictive headers. No environment file, credentials, analytics, remote font service or private backend connection is needed. This portfolio update changes the project presentation and career documents; the local demo engines retain their stated boundaries.

Publish through reviewed Git changes, verify CI, then verify actual public HTML, JavaScript, styles and PDFs. Local validation alone is not production verification.

See public/images/README.md for screenshot provenance. The design is original, without copying another site's code, branding or assets. Archivo and IBM Plex Mono are bundled under OFL-1.1; Octicons is the icon set.
