export const original = [["A",1200], ["B",875], ["C",3600]];
export const samples = {
  offset: [["A",1217], ["B",858], ["C",3600]],
  duplicate: [["A",1200], ["B",875], ["B",3600]],
  restored: [...original].reverse(),
};

function index(rows) {
  const values = new Map();
  let total = 0;
  for (const [id, cents] of rows) {
    if (!Number.isSafeInteger(cents) || !Number.isSafeInteger(total + cents)) {
      throw new RangeError("Expected whole cents within the safe integer range");
    }
    if (!values.has(id)) values.set(id, []);
    values.get(id).push(cents);
    total += cents;
  }
  return { values, total };
}

export function compare(before, after) {
  const left = index(before);
  const right = index(after);
  const ids = new Set([...left.values.keys(), ...right.values.keys()]);
  const rows = [...ids].map(id => {
    const old = left.values.get(id) ?? [];
    const next = right.values.get(id) ?? [];
    let status = "Match";
    if (old.length > 1 || next.length > 1) status = "Duplicate";
    else if (!old.length) status = "Added";
    else if (!next.length) status = "Missing";
    else if (old[0] !== next[0]) status = "Changed";
    return { id, old, next, status };
  });
  return { before: left.total, after: right.total, rows,
    issues: rows.filter(row => row.status !== "Match").length };
}
