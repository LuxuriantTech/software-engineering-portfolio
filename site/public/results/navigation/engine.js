"use strict";
const W = 13, H = 9, N = W * H;
const keys = ["fixe", "contact", "vision", "explore"];
const adjacent = Array.from({length: N}, (_, i) =>
  [i+1, i-W, i+W, i-1].filter(j => j >= 0 && j < N && Math.abs(i%W - j%W) <= 1));

function fromMap(m, j) {
  return {plan: m.plan.slice(), real: m.real.slice(), start: m.pairs[j][0], end: m.pairs[j][1]};
}

// File de recherche en largeur. On conserve le premier pas de chaque chemin.
function search(grid, pos, goal, visited, probe=false) {
  const queue = [pos], depth = new Int16Array(N).fill(-1), step = new Uint8Array(N);
  let backup = -1, frontier = -1, best = Infinity;
  depth[pos] = 0;
  step[pos] = pos;
  for (let i=0; i<queue.length; i++) {
    const p = queue[i];
    if (p === goal) return {distance:depth[p], next:step[p]};
    if (visited && !visited[p] && backup === -1) backup = step[p];
    if (probe && !visited[p]) {
      const remaining = Math.abs(p % W - goal % W) + Math.abs(Math.floor(p/W) - Math.floor(goal/W));
      const score = depth[p] + 2 * remaining;
      if (score < best && adjacent[p].some(w =>
          grid[w] === "#" && adjacent[w].every(cell => !visited[cell]))) {
        frontier = step[p];
        best = score;
      }
    }
    for (const q of adjacent[p]) {
      if (depth[q] !== -1 || grid[q] === "#") continue;
      depth[q] = depth[p]+1;
      step[q] = p === pos ? q : step[p];
      queue.push(q);
    }
  }
  return {distance:-1, next:frontier >= 0 ? frontier : backup < 0 ? pos : backup};
}

function readCase(raw) {
  if (raw.length > 8192) throw Error("Fichier trop volumineux.");
  let data;
  try { data = JSON.parse(raw); }
  catch { throw Error("Le fichier doit contenir un trajet JSON."); }
  const {plan, real, start, end} = data || {};
  if (![start,end].every(y => Number.isInteger(y) && y >= 0 && y < H))
    throw Error("Le départ ou le but est invalide.");
  const a = start*W+1, b = end*W+W-2;
  for (const grid of [plan,real]) {
    if (!Array.isArray(grid) || grid.length !== H ||
        !grid.every(r => typeof r === "string" && r.length === W && !/[^.#]/.test(r)))
      throw Error("Le plan doit contenir neuf lignes de treize cases.");
    const cells = grid.join("");
    if (cells[a] === "#" || cells[b] === "#") throw Error("Garde le départ et le but libres.");
    if (search(cells,a,b).distance < 0) throw Error("Ce mur couperait tous les chemins. Modification annulée.");
  }
  return {plan,real,start,end};
}

function simulate(data, key, trace=true) {
  const real = data.real.join(""), known = data.plan.join("").split("");
  const visited = new Uint8Array(N), frames = [];
  let pos = data.start*W + 1, hits = 0, actions = 0, bump = -1;
  const goal = data.end*W + W-2;
  const limit = 3*search(real,pos,goal).distance;
  while (true) {
    visited[pos] = 1;
    const changes = [];
    if ((key === "vision" || key === "explore") && actions < limit && pos !== goal) {
      for (const q of adjacent[pos]) {
        if (known[q] !== real[q]) changes.push(q);
        known[q] = real[q];
      }
    }
    const route = search(known, pos, goal, visited, key === "explore");
    if (trace) frames.push({pos, hits, bump, changes, known:known.join(""), rescue:route.distance < 0});
    if (pos === goal || actions >= limit) break;
    bump = -1;
    if (real[route.next] === "#") {
      hits++;
      bump = route.next;
      if (key === "contact") known[bump] = "#";
    } else pos = route.next;
    actions++;
  }
  return {ok:pos === goal, limit, actions, hits, frames};
}

function compareAll(maps) {
  const rows = ["carte,trajet,depart,but,strategie,budget,arrivee,actions,chocs"];
  const scores = keys.map(() => ({wins:0, hits:0, actions:0}));
  const failed = [];
  const byMap = maps.map((m,i) => {
    const counts = keys.map(()=>0);
    m.pairs.forEach((pair,j) => {
      const data = fromMap(m,j);
      keys.forEach((key,k) => {
        const {ok,limit,actions,hits} = simulate(data,key,false);
        rows.push([i+1,j+1,pair[0]+1,pair[1]+1,key,limit,+ok,actions,hits].join(","));
        scores[k].hits += hits;
        scores[k].actions += actions;
        scores[k].wins += +ok;
        counts[k] += +ok;
        if (key === "vision" && !ok) failed.push([i,j]);
      });
    });
    return counts;
  });
  return {scores, byMap, failed, csv:rows.join("\n")+"\n"};
}

if (typeof module !== "undefined") module.exports = {simulate,compareAll,readCase,fromMap};
