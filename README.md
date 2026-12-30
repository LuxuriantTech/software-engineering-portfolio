# Ardian Mehaj · Software engineering portfolio

I study computer science online at OPIT and live in Brussels, Belgium. I use Python and TypeScript to check how applications handle missing records, bad input and changes to an API.

[Portfolio](https://ardianmehaj.dev/) · [English CV](https://ardianmehaj.dev/documents/Ardian_Mehaj_Public_CV_EN.pdf) · [CV français](https://ardianmehaj.dev/documents/Ardian_Mehaj_Public_CV_FR.pdf)

## Featured project · [Ardoise X288](https://ardianmehaj.dev/#x288)

Ardoise X288 v2.3.0 serves four Qwen3 models locally. I compared the new decoder with the v2.2 controller adapted to the same Qwen3-8B weights on one RTX 4070 Ti. Across 64 prompts run three times, decode speed rose from 81.02 to 91.08 tokens/s (+12.41%) and GPU energy per output token fell from 3.7268 to 3.2375 J (−13.13%). Only 4 of 64 replies reached an end marker within 48 tokens. The [longer follow-up](https://github.com/LuxuriantTech/X288/blob/v2.3.0/results/long23-8B.json) used a subset of 12 prompts.

[Source](https://github.com/LuxuriantTech/X288) · [Technical report](https://github.com/LuxuriantTech/X288/blob/v2.3.0/docs/X288-v2.3.0-EN.pdf) · [Measurements](https://github.com/LuxuriantTech/X288/blob/v2.3.0/results/summary-2.3.json)

## Three demos from my CV

- [API Contract Guard](https://ardianmehaj.dev/projects/api-contract-guard/) compares OpenAPI contracts. Try removing an endpoint, then compare a required parameter with an optional one.
- [Retail Data Platform](https://ardianmehaj.dev/projects/retail-data-platform/) checks a sales file in the browser. The [pipeline tests](https://github.com/LuxuriantTech/retail-data-platform) cover a separate import into PostgreSQL and recovery after an interruption.
- [EvidenceDesk](https://ardianmehaj.dev/projects/evidencedesk/#follow-up-evaluation) lets you compare recorded answers and citations. Both versions failed the evaluation. Each produced two correct, supported answers on 18 answerable questions.

## Five more browser exercises

- [ToolCall Replay](https://ardianmehaj.dev/projects/toolcall-replay/) checks the effect of granting or denying approval in a simulated trace.
- [Entity Resolution Workbench](https://ardianmehaj.dev/projects/entity-resolution-workbench/) compares two candidate records against one reference.
- [PostgreSQL Migration Rehearsal](https://ardianmehaj.dev/projects/postgres-migration-rehearsal/) shows how incorrect invoices can have the correct total.
- [Procurement AI Copilot](https://ardianmehaj.dev/projects/procurement-ai-copilot/) lets you exclude an offer and inspect the remaining options.
- [Synthévia](https://ardianmehaj.dev/projects/synthevia/) checks saved workspace responses from a [local FastAPI sample](projects/synthevia/README.md).

## Education and certificates

I study Computer Science at OPIT online, alongside my search for a first software
development role. I completed the certificates below through Coursera.

| Certificate | Issuer | Issued |
|---|---|---|
| [IBM Data Science Professional Certificate](https://coursera.org/verify/professional-cert/N32U47MIOPT8) | IBM | 21 October 2026 |
| [IBM RAG and Agentic AI Professional Certificate](https://coursera.org/verify/professional-cert/6US6D34EP5HH) | IBM | 20 October 2026 |
| [HBR Guide to Generative AI for Managers Specialization](https://coursera.org/verify/specialization/L63FZRUUHWZO) | Harvard Business Review | 16 October 2026 |
| [Strengthen Your Business Savvy Specialization](https://coursera.org/verify/specialization/8U4BHMJ3Q7OJ) | Harvard Business Review | 16 October 2026 |
| [Google AI Professional Certificate](https://coursera.org/verify/professional-cert/OHRKXV88PT8R) | Google | 13 May 2026 |

[Public CV in English](https://ardianmehaj.dev/documents/Ardian_Mehaj_Public_CV_EN.pdf) · [Public CV in French](https://ardianmehaj.dev/documents/Ardian_Mehaj_Public_CV_FR.pdf)

## Verify the repository

Prerequisites: Python 3.12 or newer, [uv](https://docs.astral.sh/uv/), Node.js
24 and npm 11. The first installation requires package-index access.

```bash
./scripts/verify_all.sh
```

That command installs each locked dependency set, runs lint and selected tests,
runs strict type checking where configured, audits the frontend dependencies,
regenerates the four bundled synthetic demo outputs, validates the Synthevia frontend
and the Project Atlas site, then checks local Markdown links. It does not
contact a private API, exchange, Discord, Telegram, production server or real
database.

For a shorter review, open a project README and run only its documented demo.

## Boundaries of this public edition

This repository was rebuilt with a new Git history. Complete source trees for
EvidenceDesk and API Contract Guard are linked separately. ToolCall Replay,
Entity Resolution Workbench and PostgreSQL Migration Rehearsal provide bounded
public source snapshots in their own repositories. Credentials, real
user or community data, private infrastructure, deployment configuration,
live execution paths, proprietary strategies and parameters, logs, dumps and
operational findings are excluded.

The examples demonstrate selected contracts, decisions and failure paths. They
do not prove commercial traction, current deployment, production maturity,
complete security, trading profitability or readiness to use capital.

## Development process

I use coding assistants when they are useful, but I remain responsible for the requirements,
review, tests and final publication. The examples keep failure cases and limits visible instead of
claiming results they do not prove.

## Private technical review

The complete repositories behind the four bundled samples remain private because
they include proprietary implementation and operational configuration.
EvidenceDesk and API Contract Guard publish complete source and evidence separately at
[LuxuriantTech/evidencedesk](https://github.com/LuxuriantTech/evidencedesk) and
[LuxuriantTech/api-contract-guard](https://github.com/LuxuriantTech/api-contract-guard).
The [ToolCall Replay](https://github.com/LuxuriantTech/toolcall-replay),
[Entity Resolution Workbench](https://github.com/LuxuriantTech/entity-resolution-workbench)
and [PostgreSQL Migration Rehearsal](https://github.com/LuxuriantTech/postgres-migration-rehearsal)
repositories publish bounded clean source snapshots with local run instructions.

## Contact

Ardian Mehaj, Brussels, Belgium  
mehajardian@gmail.com

## License

The repository is published for portfolio review under the terms in [LICENSE.md](LICENSE.md).
