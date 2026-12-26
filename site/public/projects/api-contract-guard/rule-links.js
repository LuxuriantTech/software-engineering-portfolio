const base = 'https://github.com/LuxuriantTech/api-contract-guard/blob/d98d397a5fbc99eca7c095f142256a0ab464f3df';

export const RULE_LINKS = Object.freeze({
  OPERATION_REMOVED: { source: `${base}/src/engine.ts#L325`, test: `${base}/tests/rules.test.ts#L6` },
  REQUIRED_PARAMETER_ADDED: { source: `${base}/src/engine.ts#L331`, test: `${base}/tests/rules.test.ts#L10` },
  REQUEST_REQUIRED_PROPERTY_ADDED: { source: `${base}/src/engine.ts#L126`, test: `${base}/tests/rules.test.ts#L38` },
  RESPONSE_REQUIRED_PROPERTY_REMOVED: { source: `${base}/src/engine.ts#L127`, test: `${base}/tests/rules.test.ts#L43` },
  ENUM_VALUE_REMOVED: { source: `${base}/src/engine.ts#L116`, test: `${base}/tests/rules.test.ts#L47` },
});
