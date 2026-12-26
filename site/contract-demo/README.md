# Editable API Contract Guard demonstration

The portfolio runs the comparison engine from upstream commit
`d98d397a5fbc99eca7c095f142256a0ab464f3df`. Six files are identical to this revision.
The bundled `engine.ts` also applies property visibility to nested comparisons,
checks hidden descendants for unsupported input and rejects contradictory flags.
`upstream.json` lists the original engine hash and all seven bundled hashes.

The build substitutes two browser-specific I/O adapters:

- `adapters/files.ts` supplies only the two pasted documents and memory-only
  reports. It rejects file references and never claims filesystem confinement,
  symlink protection, durable writes or disk access.
- `adapters/crypto.ts` precomputes real SHA-256 fingerprints with Web Crypto.
  It adapts the synchronous hash interface required by the upstream parser.

Comparison, schema validation, warnings, report construction, supported rules
and internal-reference resolution run in the bundled TypeScript engine. YAML uses the upstream
version, 2.9.0. No server, model, API key or remote inference is involved.

Each click creates an isolated worker, limited by the UI to five seconds and
200 KB per document. Editing either input cancels the worker and invalidates
the old report. The worker terminates after completion. There are no network
fetches, cookies, browser storage or analytics in this demonstration. As with
any website, page requests themselves reach the hosting provider.

## Reproduce

From `site/`, run `npm ci --ignore-scripts`, then `npm run check`.
`npm run dev` builds the worker and serves the page locally.

Tests bundle the original engine with its original Node filesystem code, then
compare its complete reports with the browser adapter's results on the same
fresh documents: five rules, identical contracts, a changed path, invalid YAML,
duplicate keys, unsupported schemas, internal/network references and HTML text.
This is parity evidence for those cases, not complete OpenAPI compatibility.

The original CLI remains the route for local multi-file inputs and consumer
manifests. The browser does not invoke the CLI or prove its filesystem safety.
