// Recorded from the local FastAPI sample in projects/synthevia.
export const responses = {
  "found": {
    "status": 200,
    "body": {
      "id": "demo-workspace-01",
      "name": "Northstar Demo",
      "account_email": "alex@example.com",
      "document_count": 2,
      "financial_activity": "simulated",
      "storage": "in-memory-sqlite"
    }
  },
  "missing": {
    "status": 404,
    "body": {
      "detail": "Synthetic workspace not found"
    }
  }
};
