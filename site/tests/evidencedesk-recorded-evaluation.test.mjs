import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { renderEvaluation, validateEvaluation, loadRecordedEvaluation } from '../public/projects/evidencedesk/recorded-evaluation.js';

const page = await readFile(new URL('../public/projects/evidencedesk/index.html', import.meta.url), 'utf8');

// Synthetic test fixture only. These values are not measurements or public evaluation results.
function fixture() {
  const result = (status, answer, excerpt) => ({ status, answer, citations: excerpt ? [{ document_name: 'sample-contract.txt', page: 2, excerpt }] : [] });
  return {
    evaluation: {
      id: 'synthetic-test', scope: 'Synthetic test corpus', baseline_commit: '1234567', candidate_commit: 'abcdef0',
      verdict: 'test only', note: 'Fixture data for unit tests, not measured results.',
      links: [
        { label: 'Repository', url: 'https://github.com/LuxuriantTech/evidencedesk' },
        { label: 'Unsafe', url: 'javascript:alert(1)' },
      ],
    },
    metrics: {
      baseline: { answerable_correct: 1, answerable_total: 2, abstention_correct: 1, abstention_total: 2, citation_precision: 0.5, citation_recall: 0.25 },
      candidate: { answerable_correct: 2, answerable_total: 2, abstention_correct: 2, abstention_total: 2, citation_precision: 1, citation_recall: 0.75 },
    },
    cases: [
      { id: 'case-1', question: 'Which fee is recorded?', kind: 'answerable', baseline: result('wrong', 'The fee was €1.', 'The recorded fee was €2.'), candidate: result('correct', 'The fee was €2.', 'The recorded fee was €2.') },
      { id: 'case-2', question: 'What is the secret?', kind: 'unanswerable', baseline: result('answered', 'Not in the text.', ''), candidate: result('abstained', 'No supporting passage.', '') },
    ],
  };
}

class FakeElement {
  constructor(tag = 'div') { this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.hidden = false; this.value = ''; }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return [this._text ?? '', ...this.children.map((child) => child.textContent ?? '')].join(''); }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
}

function harness() {
  const selectors = ['#follow-up-status', '#follow-up-content', '#follow-up-summary', '#follow-up-metrics', '#follow-up-case', '#follow-up-case-output', '#follow-up-links'];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, new FakeElement(selector === '#follow-up-case' ? 'select' : 'div')]));
  Object.assign(elements, {
    status: elements['#follow-up-status'], content: elements['#follow-up-content'], summary: elements['#follow-up-summary'],
    metrics: elements['#follow-up-metrics'], selector: elements['#follow-up-case'], caseOutput: elements['#follow-up-case-output'], links: elements['#follow-up-links'],
  });
  const document = {
    location: { href: 'https://portfolio.test/projects/evidencedesk/' },
    querySelector: (selector) => elements[selector],
    createElement: (tag) => new FakeElement(tag),
    createTextNode: (text) => ({ textContent: String(text), nodeType: 3 }),
  };
  return { document, elements };
}

test('places an explicitly pending recorded comparison before the unchanged historical v7 result', async () => {
  const section = page.indexOf('id="follow-up-evaluation"');
  const historic = page.indexOf('A concrete frozen v7 error');
  assert.ok(section >= 0 && section < historic);
  assert.match(page, /Recorded evaluation; no live model or backend call/i);
  assert.match(page, /synthetic corpus/i);
  assert.match(page, /36%/);
  assert.match(page, /9\/25 correct/);
  assert.doesNotMatch(page, /Recorded data format/);
  const source = await readFile(new URL('../public/projects/evidencedesk/recorded-evaluation.js', import.meta.url), 'utf8');
  assert.match(source, /\.\/evaluation-followup\.json/);
});

test('renders before/after metrics, selected case, citations and only approved links', () => {
  const { document, elements } = harness();
  assert.equal(renderEvaluation({ data: fixture(), document, elements }), true);
  assert.equal(elements['#follow-up-content'].hidden, false);
  assert.match(elements['#follow-up-metrics'].textContent, /Baseline: 1\/2 \(50%\)/);
  assert.match(elements['#follow-up-metrics'].textContent, /Candidate: 2\/2 \(100%\)/);
  assert.match(elements['#follow-up-case-output'].textContent, /Which fee is recorded\?/);
  assert.match(elements['#follow-up-case-output'].textContent, /The recorded fee was €2\./);
  assert.equal(elements['#follow-up-links'].children.length, 1);
  elements['#follow-up-case'].value = 'case-2';
  elements['#follow-up-case'].listeners.change();
  assert.match(elements['#follow-up-case-output'].textContent, /What is the secret\?/);
  assert.match(elements['#follow-up-case-output'].textContent, /No cited sources recorded/);
});

test('rejects missing or malformed structure without revealing a result', () => {
  assert.equal(validateEvaluation(null), false);
  const invalid = fixture();
  invalid.metrics.candidate.citation_precision = 1.5;
  assert.equal(validateEvaluation(invalid), false);
  const { document, elements } = harness();
  assert.equal(renderEvaluation({ data: null, document, elements }), false);
  assert.equal(elements['#follow-up-content'].hidden, true);
  assert.match(elements['#follow-up-status'].textContent, /invalid format/i);
});

test('missing JSON reports pending state with no synthetic fallback', async () => {
  const { document, elements } = harness();
  const result = await loadRecordedEvaluation({ document, fetchImpl: async () => ({ ok: false }) });
  assert.equal(result, false);
  assert.equal(elements['#follow-up-content'].hidden, true);
  assert.match(elements['#follow-up-status'].textContent, /not available yet/i);
  assert.equal(elements['#follow-up-metrics'].children.length, 0);
});

test('untrusted question and citation text remain literal text, not parsed markup', () => {
  const data = fixture();
  data.cases[0].question = '<img src=x onerror=alert(1)>';
  data.cases[0].candidate.answer = '<script>alert(1)</script>';
  data.cases[0].candidate.citations[0].excerpt = '<b>untrusted passage</b>';
  const { document, elements } = harness();
  renderEvaluation({ data, document, elements });
  const descendants = [];
  const visit = (element) => { descendants.push(element); for (const child of element.children ?? []) if (child instanceof FakeElement) visit(child); };
  visit(elements['#follow-up-case-output']);
  assert.equal(descendants.some((element) => ['IMG', 'SCRIPT', 'B'].includes(element.tagName)), false);
  assert.match(elements['#follow-up-case-output'].textContent, /<script>alert\(1\)<\/script>/);
});

test('empty cases render a clear state and citations can be empty', () => {
  const data = fixture();
  data.cases = [];
  const { document, elements } = harness();
  assert.equal(renderEvaluation({ data, document, elements }), true);
  assert.match(elements['#follow-up-case-output'].textContent, /No cases were included/);
});

test('deep links open a relevant group, preserve the selected case, and let the reader return to all 28', async () => {
  const data = JSON.parse(await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url), 'utf8'));
  const { document, elements } = harness();
  elements.filter = new FakeElement('select');
  elements.count = new FakeElement('span');
  const baseUrl = 'https://portfolio.test/projects/evidencedesk/?group=withheld&case=e4-a14';
  assert.equal(renderEvaluation({ data, document, elements, baseUrl }), true);
  assert.equal(elements.selector.children.length, 5);
  assert.equal(elements.selector.value, 'e4-a14');
  assert.match(elements.caseOutput.textContent, /nitrate/);
  elements.filter.value = 'all';
  elements.filter.listeners.change();
  assert.equal(elements.selector.children.length, 28);
  assert.equal(elements.selector.value, 'e4-a14');
  elements.filter.value = 'uncertain';
  elements.filter.listeners.change();
  assert.equal(elements.selector.children.length, 10);
  assert.ok(elements.selector.value !== 'e4-a14');
  assert.match(elements.count.textContent, /10 of 28/);
});

test('rejects duplicate case ids so a selector can never show the wrong record', () => {
  const f = fixture();
  f.cases[1].id = f.cases[0].id;
  assert.equal(validateEvaluation(f), false);
});

test('sharing after changing the filter or question reopens the visible selection', async () => {
  const data = JSON.parse(await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url), 'utf8'));
  const { document, elements } = harness();
  elements.filter = new FakeElement('select');
  const baseUrl = 'https://portfolio.test/projects/evidencedesk/?group=withheld&case=e4-a14#follow-up-evaluation';
  document.location.href = baseUrl;
  const state = { retained: true };
  document.defaultView = { history: { state, replaceState(value, _, url) {
    assert.equal(value, state);
    document.location.href = String(url);
  } } };
  renderEvaluation({ data, document, elements, baseUrl });
  elements.filter.value = 'uncertain';
  elements.filter.listeners.change();
  let url = new URL(document.location.href);
  assert.equal(url.searchParams.get('group'), 'uncertain');
  assert.equal(url.searchParams.get('case'), elements.selector.value);
  elements.selector.value = elements.selector.children[3].value;
  elements.selector.listeners.change();
  url = new URL(document.location.href);
  assert.equal(url.searchParams.get('case'), elements.selector.value);
  elements.filter.value = 'all';
  elements.filter.listeners.change();
  url = new URL(document.location.href);
  assert.equal(url.searchParams.has('group'), false);
  assert.equal(url.searchParams.get('case'), elements.selector.value);
  assert.equal(url.hash, '#follow-up-evaluation');
  assert.equal(url.pathname, '/projects/evidencedesk/');
});

test('the published E4 view rejects incomplete or inconsistent records before showing a score', async () => {
  const recorded = JSON.parse(await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url), 'utf8'));
  assert.equal(validateEvaluation(recorded), true);
  for (const change of [
    data => { data.cases = []; },
    data => { data.cases.pop(); },
    data => { data.cases[0].kind = 'other'; },
    data => { data.cases[0].kind = 'ambiguous'; },
    data => { data.cases[0].candidate.status = 'other'; },
    data => { data.metrics.baseline.answerable_total = 17; },
    data => { data.metrics.candidate.abstention_total = 11; },
    data => { data.evaluation.id = 'different study'; },
  ]) {
    const data = structuredClone(recorded);
    change(data);
    const { document, elements } = harness();
    const fetchImpl = async () => ({ ok: true, json: async () => data });
    assert.equal(await loadRecordedEvaluation({ document, fetchImpl }), false, String(change));
    assert.equal(elements.content.hidden, true);
    assert.equal(elements.metrics.textContent, '');
    assert.match(elements.status.textContent, /invalid format/i);
  }
});

test('the frozen E4 cases, scores and provenance match the original public record', async () => {
  // A new study needs its own record. Normalize only Git checkout line endings.
  const source = await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url), 'utf8');
  const digest = createHash('sha256').update(source.replace(/\r\n/g, '\n')).digest('hex');
  assert.equal(digest, '1fcbb4459c41b3fcea9a895d218cdfe9a55e4723ff36e06b87010d3a2263da77');
});

test('recorded E4 filters separate supported answers and answers with citation failures', async () => {
  const data = JSON.parse(await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url), 'utf8'));
  const { document, elements } = harness();
  elements.filter = new FakeElement('select');
  const baseUrl = 'https://portfolio.test/projects/evidencedesk/?group=supported';
  assert.equal(renderEvaluation({ data, document, elements, baseUrl }), true);
  assert.deepEqual(elements.selector.children.map(option => option.value), ['e4-a09', 'e4-a16']);
  assert.equal(elements.caseOutput.textContent.match(/Correct answer with a matching citation/g).length, 2);
  elements.filter.value = 'unsupported-citation';
  elements.filter.listeners.change();
  assert.deepEqual(elements.selector.children.map(option => option.value),
    ['e4-a02', 'e4-a03', 'e4-a04', 'e4-a07', 'e4-a11']);
  assert.match(elements.caseOutput.textContent, /citation did not support/);
});

test('the first screen identifies the recorded reader before inviting a comparison', async () => {
  const page = await readFile(new URL('../public/projects/evidencedesk/index.html', import.meta.url), 'utf8');
  const lead = page.split('Compare recorded answers')[0];
  assert.ok(lead.length < page.length);
  assert.match(lead, /Interactive reader · Fictional data · Recorded E4 results/);
  assert.doesNotMatch(lead, /Full tool runs locally/i);
});

test('the published reader checks the actual file before displaying its recorded scores', async () => {
  const file = await readFile(new URL('../public/projects/evidencedesk/evaluation-followup.json', import.meta.url));
  const { document, elements } = harness();
  let integrity;
  const fetchImpl = async (_, options) => {
    integrity = options.integrity;
    return { ok: true, json: async () => JSON.parse(file) };
  };
  assert.equal(await loadRecordedEvaluation({ document, fetchImpl }), true);
  assert.equal(integrity, 'sha256-' + createHash('sha256').update(file).digest('base64'));
  assert.equal(elements.selector.children.length, 28);
});
