import { responses } from "./records.mjs";
import { isWorkspace } from "./validate.mjs";

const examples = {
  ...responses,
  malformed: { status: 200, body: { ...responses.found.body, document_count: -1 } },
};
const choice = document.querySelector("#workspace-case");

function render() {
  const { status, body } = examples[choice.value];
  const valid = status === 200 && isWorkspace(body);
  document.querySelector("#workspace-state").textContent = valid ? body.name : "Workspace unavailable";
  document.querySelector("#workspace-message").textContent = valid
    ? [body.account_email, body.document_count + " documents", "Simulated activity"].join(" · ")
    : status === 404 ? "No workspace matches this ID." : "Rejected. The document count must be a non-negative integer.";
  document.querySelector("#workspace-http").textContent = "HTTP " + status +
    (choice.value === "malformed" ? " · Modified example" : " · Saved response");
  document.querySelector("#workspace-record").textContent = JSON.stringify(body, null, 2);
}

choice.addEventListener("change", render);
render();
