# Ardian Mehaj portfolio

Static React portfolio for a junior software candidate working with AI coding assistants. It retains the existing Archivo typography, paper surfaces, orange and cobalt accents, keyboard navigation and restrained motion.

The home page opens with a short, skippable motion sequence on every full page load, including browser reloads. It waits briefly for local fonts, has a firm timeout, and is omitted for reduced-motion preferences. The underlying portfolio and its no-JavaScript links remain available.

## Reading order

The homepage and both CVs lead with Ardoise X288. The v2.3.0 table compares nova with the adapted vector controller on Qwen3-8B. The 256-token follow-up reuses 12 prompts and is separate from the 64-prompt comparison. The three CV demos are API Contract Guard, Retail Data Platform and EvidenceDesk. The project index links to eight demos. Retail and Procurement read files in the browser. EvidenceDesk displays recorded results, including the failed E4 evaluation.

The PostgreSQL comparison uses three fictional invoices. The separate six-invoice CLI rehearsal and older browser report have their own results and limits. Synthévia checks saved workspace responses with the same validator as the offline React sample. Keep the two copies of validate.mjs in sync when changing the contract.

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
