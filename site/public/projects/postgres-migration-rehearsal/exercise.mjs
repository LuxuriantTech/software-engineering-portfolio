import { compare, original, samples } from "./reconcile.mjs";

const choice = document.querySelector("#invoice-case");
function render() {
  const result = compare(original, samples[choice.value]);
  const rows = document.querySelector("#invoice-rows");
  rows.replaceChildren();
  for (const { id, old, next, status } of result.rows) {
    const row = rows.insertRow();
    for (const value of [id, old.join(" + ") || "—", next.join(" + ") || "—", status]) {
      row.insertCell().textContent = value;
    }
  }
  const outcome = result.issues ? result.issues + " IDs need review." : "All invoices match.";
  document.querySelector("#invoice-status").textContent =
    "Total before " + result.before + "¢ · After " + result.after + "¢ · " + outcome;
}

choice.addEventListener("change", render);
render();
