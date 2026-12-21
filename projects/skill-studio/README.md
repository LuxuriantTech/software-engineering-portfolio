# Skill Studio

The archived Skill Studio page is a prepared instruction editor. You can edit the
instruction, inspect a text diff, reset it and export Markdown. The displayed
synthetic response does not rerun after an edit; the page does not call a model,
save versions or build a ZIP package.

The broader private workshop is still in development. Its model execution,
saved versions and package workflows are outside this public edition. The
[recorded evaluation and limits](../../site/archive/skill-studio/evaluation.html)
do not show a systematic gain over using no additional instructions.

## Inspect and verify

The [archived HTML, CSS and JavaScript](../../site/archive/skill-studio/)
use synthetic examples. From `site/`, run `npm ci --ignore-scripts`, then
`npm run check` for the site checks. The files are excluded from the live site.
The [guide](../../site/archive/skill-studio/guide.html)
explains the public controls and private boundary.

AI assistance contributed to the code, tests and documentation. No custom
training of a model or general quality improvement is claimed.
