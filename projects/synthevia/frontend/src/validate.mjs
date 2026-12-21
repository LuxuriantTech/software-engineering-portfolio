export function isWorkspace(value) {
  return value !== null && typeof value === "object" &&
    value.id === "demo-workspace-01" &&
    typeof value.name === "string" && value.name.trim().length > 0 &&
    typeof value.account_email === "string" && value.account_email.trim().length > 0 &&
    Number.isSafeInteger(value.document_count) && value.document_count >= 0 &&
    value.financial_activity === "simulated" && value.storage === "in-memory-sqlite";
}
