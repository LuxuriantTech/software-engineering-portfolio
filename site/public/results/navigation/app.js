"use strict";
const $ = id => document.getElementById(id);

async function loadMaps(file, size) {
  const response = await fetch(file);
  if (!response.ok) throw Error("Map file unavailable");
  const maps = await response.json();
  if (!Array.isArray(maps) || maps.length !== size) throw Error("Wrong map count");
  for (const map of maps) {
    if (!Array.isArray(map.pairs) || map.pairs.length !== 10) throw Error("Invalid routes");
    map.pairs.forEach((_, i) => readCase(JSON.stringify(fromMap(map, i))));
  }
  return maps;
}

function mount([initial, extra]) {
  const maps = initial.concat(extra);
  const report = compareAll(initial);
  const repeat = compareAll(extra);
  const names = ["Plan figé", "Après choc", "Voisinage", "Exploration"];
  const explain = [
    "Il suit le plan initial, même après un choc.",
    "Un mur touché est ajouté à sa carte. Une nouvelle ouverture reste invisible.",
    "Il vérifie les quatre cases voisines avant chaque déplacement.",
    "Sans passage connu, il cherche un mur à vérifier près du but."
  ];
  const pad = n => String(n).padStart(2, "0");
  const pretty = n => n.toLocaleString("fr-FR");
  const col = p => p % W, row = p => Math.floor(p/W);
  const x = p => col(p)*48 + 24, y = p => row(p)*48 + 24;
  const posName = p => `colonne ${col(p)+1}, ligne ${row(p)+1}`;
  const coord = p => `${x(p)},${y(p)}`;
  let mapId = 6, pairId = 1, data, runs, selected = 2, frame = 0;
  let memory = false, editing = false, timer = null, historyStack = [], imported = false;
  let challenge = false, cursor = 0;
  const active = () => runs[selected];

  function draw() {
    const run = active(), f = run.frames[frame];
    const cells = memory ? f.known : data.real.join("");
    const plan = data.plan.join("");
    const start = run.frames[0].pos, end = data.end*W+W-2;
    const title = `${names[selected]}, ${memory?"mémoire":"carte réelle"}. Départ ${posName(start)}. But ${posName(end)}. Position ${posName(f.pos)}. ${f.hits} choc(s).`;
    const svg = [`<title id="mapText">${title}</title>
      <defs>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#d3d8d1" stroke-width="1.5"/>
          <circle cx="24" cy="24" r="1.55" fill="#cacfc9"/>
        </pattern>
        <pattern id="stripe" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke="#4b5255" stroke-width="1.4"/>
        </pattern>
      </defs><rect width="624" height="432" fill="url(#grid)"/>`];
    for (let p = 0; p < N; p++) {
      const changed = cells[p] !== plan[p];
      if (cells[p] === "#") {
        svg.push(`<rect x="${x(p)-23}" y="${y(p)-23}" width="46" height="46" fill="#292f36"/>`);
        svg.push(`<rect x="${x(p)-23}" y="${y(p)-23}" width="46" height="46" fill="url(#stripe)"/>`);
      }
      if (changed) {
        svg.push(`<rect x="${x(p)-19}" y="${y(p)-19}" width="38" height="38" fill="${cells[p]==="#"?"none":"#fff0d9"}" stroke="${cells[p]==="#"?"#ffab60":"#bb4b05"}" stroke-dasharray="6 4" stroke-width="3"/>`);
      }
    }
    if (selected >= 2 && frame < run.actions) {
      for (const p of adjacent[f.pos])
        svg.push(`<rect x="${x(p)-22}" y="${y(p)-22}" width="44" height="44" fill="#285cff" fill-opacity=".12"/>`);
    }
    const path = run.frames.slice(0, frame+1).map(s => coord(s.pos)).join(" ");
    svg.push(`<polyline points="${path}" fill="none" stroke="#1743d7" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x(start)}" cy="${y(start)}" r="10" stroke="#1743d7" stroke-width="4" fill="white"/>
      <path d="M0 -16L16 0L0 16L-16 0Z" transform="translate(${coord(end)})" fill="#181915" stroke="white" stroke-width="2"/>`);
    if (f.bump >= 0) svg.push(`<path d="M-9 -9L9 9M-9 9L9 -9" transform="translate(${coord(f.bump)})" stroke="#ffac59" stroke-width="5"/>`);
    const angle = frame ? Math.atan2(y(f.pos)-y(run.frames[frame-1].pos),x(f.pos)-x(run.frames[frame-1].pos))*180/Math.PI : 0;
    svg.push(`<g transform="translate(${coord(f.pos)}) rotate(${angle})"><circle r="${f.pos===end?10:15}" fill="#1743d7" stroke="white" stroke-width="3"/>
      <path d="M-4 -5L5 0L-4 5Z" fill="white"/></g>`);
    $("map").innerHTML = svg.join("");
  }

  function describe(run, f) {
    const last = frame === run.actions;
    const text = last ? (run.ok ? "But atteint" : "Budget épuisé") :
      f.bump >= 0 ? "Collision" : f.changes.length ? "Carte corrigée" :
      f.rescue ? "Exploration" : frame === 0 ? "Point de départ" : "En chemin";
    $("headline").textContent = text;
    $("position").textContent = `C${col(f.pos)+1} · L${row(f.pos)+1}`;
    let why = explain[selected];
    if (last && run.ok)
      why = `Arrivée en ${run.actions} actions sur ${run.limit}. ${explain[selected]}`;
    else if (last && !run.ok)
      why = f.hits && selected===0 ? `Le robot répète la même tentative contre un mur. Il a perdu ${f.hits} actions en collisions.` :
        f.rescue ? "Le robot n’a plus de passage connu vers le but. Il explore encore quand le temps s’écoule." :
        "Le robot a consommé toutes ses actions avant d’atteindre le but.";
    else if (f.bump >= 0)
      why = `Obstacle en ${posName(f.bump)}. ${selected===0?"Il conserve son plan.":"Il inscrit ce mur sur sa carte."}`;
    else if (f.changes.length)
      why = f.changes.map(p => `${f.known[p]==="#" ? "Mur repéré" : "Passage découvert"} en ${posName(p)}.`).join(" ");
    else if (f.rescue)
      why = selected === 3 ? explain[3] : "Sans chemin connu, il vise la case accessible la plus proche qu’il n’a pas encore visitée.";
    $("event").textContent = why;
  }

  function view() {
    const run = active(), last = frame === run.actions;
    $("step").max = run.actions;
    $("step").value = frame;
    $("count").textContent = `${frame} / ${run.actions}`;
    $("play").textContent = timer ? "Pause" : last ? "Rejouer" : "Lire";
    $("back").disabled = frame === 0;
    $("next").disabled = last;
    $("world").setAttribute("aria-pressed", !memory);
    $("memory").setAttribute("aria-pressed", memory);
    $("source").textContent = memory ? "Mémoire" : "Carte réelle";
    describe(run,run.frames[frame]);
    draw();
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }
  function seek(t) {
    pause();
    frame = Math.min(active().actions,Math.max(0,t));
    view();
  }
  function play() {
    if (timer) { pause(); view(); return; }
    if (frame === active().actions) frame=0;
    timer = setInterval(() => {
      frame++;
      if (frame >= active().actions) pause();
      view();
    }, 350);
    view();
  }
  // Only built-in routes belong in a shareable URL. Edits and imported files stay local.
  function syncRoute() {
    const url = new URL(location.href);
    const query = url.searchParams;
    if (imported || historyStack.length || (mapId === 6 && pairId === 1 && selected === 2)) {
      for (const name of ["map", "route", "robot"]) query.delete(name);
    } else {
      query.set("map", mapId < initial.length ? pad(mapId+1) : "B"+pad(mapId+1-initial.length));
      query.set("route", pad(pairId+1));
      query.set("robot", keys[selected]);
    }
    if (url.href !== location.href) history.replaceState(null,"",url);
  }

  function select(k) {
    const ended = frame === active().actions;
    selected = k;
    syncRoute();
    for (let i=0;i<keys.length;i++)
      $("agent"+i).setAttribute("aria-pressed", k===i);
    seek(ended ? active().actions : frame);
  }

  function showCase() {
    pause();
    $("message").textContent = $("importStatus").textContent = "";
    runs = keys.map(k => simulate(data,k));
    $("budget").textContent = `Budget · ${active().limit} actions`;
    runs.forEach((run,i) => {
      const strategy = $("agent"+i);
      strategy.innerHTML = `<span class="line">${names[i]}<span>${run.ok?"✓ Arrivée":"× Échec"}</span></span>
        <span class="stats">${run.actions} actions · ${run.hits} choc${run.hits>1?"s":""}</span>
        <span class="meter" aria-hidden="true"><i></i></span>`;
      strategy.querySelector(".meter i").style.width = (100 * run.actions / run.limit) + "%";
      strategy.setAttribute("aria-pressed", selected===i);
    });
    const custom = imported || historyStack.length>0;
    syncRoute();
    $("mapIndex").value = custom ? "custom" : mapId;
    $("pairIndex").disabled = custom;
    $("pairIndex").value = imported ? "custom" : pairId;
    $("undo").disabled = !historyStack.length;
    for(const [i,el] of [...$("chart").children].entries())
      el.setAttribute("aria-pressed",!custom && i===mapId);
    let result = "";
    if (challenge) {
      const changes = data.real.join("").split("").filter((v,i)=>v!==maps[13].real.join("")[i]);
      if (changes.length === 1 && changes[0]==="." && runs[2].ok)
        result = `Défi réussi. Une case ouverte, ${runs[2].actions} actions sur ${runs[2].limit}. Exporte ton trajet pour le retrouver.`;
      else if (changes.length > 1 || changes[0]==="#")
        result = "Pour ce défi, retire un seul mur. Annule la dernière modification ou recommence.";
      else if (changes.length) result = "Cette ouverture ne suffit pas. Reviens en arrière et essaie une autre case.";
      else result = "Défi en cours. Examine le trajet bleu, puis retire un seul mur.";
    }
    $("challengeResult").textContent = result;
    $("editorStatus").textContent = result;
    if (editing) updateGrid();
    seek(active().actions);
  }

  function loadPair(i,j,asChallenge=false) {
    imported=false;
    historyStack=[];
    mapId=i;
    pairId=j;
    data=fromMap(maps[i],j);
    challenge=asChallenge;
    memory=false;
    if (asChallenge) selected=2;
    setEdit(asChallenge);
    showCase();
  }
  function changeWall(p) {
    const real = data.real.slice(), line = real[row(p)].split("");
    line[col(p)] = line[col(p)] === "." ? "#" : ".";
    real[row(p)] = line.join("");
    try {
      const next = readCase(JSON.stringify({...data,real}));
      historyStack.push(data);
      data = next;
      memory = false;
      showCase();
    } catch(e) { $("message").textContent = e.message; }
  }
  function updateGrid() {
    const cells = data.real.join("");
    for (const [i,el] of [...$("cells").children].entries()) {
      el.tabIndex = i === cursor ? 0 : -1;
      const label = i===1+data.start*W?"Départ":i===W-2+data.end*W?"But":cells[i]==="#"?"Mur":"Libre";
      el.setAttribute("aria-label", label+", "+posName(i));
    }
  }
  function setEdit(enabled) {
    editing=enabled;
    if (enabled) memory=false;
    $("edit").textContent = enabled?"Terminer":"Modifier les murs";
    $("edit").setAttribute("aria-pressed",enabled);
    $("message").textContent = "";
    $("editorStatus").hidden=$("editor").hidden=$("cells").hidden=!enabled;
    $("memory").disabled=enabled;
    if (enabled) updateGrid();
  }

  function save(name, value, type="text/plain") {
    const a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(new Blob([value], {type:type+";charset=utf-8"}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function focusLab() {
    $("atelier").scrollIntoView();
    $("play").focus({preventScroll:true});
  }

  function fillReport() {
    report.scores.forEach((s,k) => {
      const tr = $("metrics").insertRow();
      tr.innerHTML = `<th scope="row">${names[k]}</th><td>${s.wins}</td><td>${pretty(s.hits)}</td><td>${pretty(s.actions)}</td>`;
    });
    const [a,b,c] = report.scores;
    const delta = other => ((c.wins-other.wins)/3).toLocaleString("fr-FR",{maximumFractionDigits:1});
    $("finding").textContent = `Le voisinage gagne ${delta(a)} points de réussite sur le plan figé et ${delta(b)} sur le robot qui réagit au choc. Les ${report.failed.length} échecs du voisinage se concentrent sur la carte 14. Exploration retrouve les cinq sorties sans modifier le budget ni le capteur.`;
    report.byMap.forEach((scores,i) => {
      const btn = document.createElement("button");
      const text = `Carte ${i+1}. Sur dix trajets, ${scores.map((v,k)=>names[k]+" "+v).join(", ")}.`;
      btn.innerHTML = `<span class="bars">${scores.map(()=>"<i></i>").join("")}</span>${pad(i+1)}`;
      btn.querySelectorAll(".bars i").forEach((bar, k) => {
        bar.style.height = (10 * scores[k]) + "%";
      });
      btn.setAttribute("aria-label", text);
      btn.title=text;
      btn.onfocus = btn.onmouseenter = () => { $("chartLabel").textContent=text; };
      btn.onclick=()=>{ loadPair(i,0); focusLab(); };
      $("chart").append(btn);
    });
    for (const [i,j] of report.failed) {
      const button = document.createElement("button");
      button.textContent = pad(i+1)+" / "+pad(j+1);
      button.setAttribute("aria-label",`Carte ${i+1}, trajet ${j+1}`);
      button.onclick=()=>{ selected=2; loadPair(i,j); focusLab(); };
      $("fails").append(button);
    }
    const [,,sensor,explorer] = repeat.scores;
    $("replication").textContent = `Sur 600 trajets, Exploration réussit ${explorer.wins} fois en ${pretty(explorer.actions)} actions et Voisinage ${sensor.wins} fois en ${pretty(sensor.actions)} actions. Les deux utilisent le même capteur.`;
    for (const [i,j] of repeat.failed) {
      const button=document.createElement("button");
      button.textContent="B"+pad(i+1)+" / "+pad(j+1);
      button.onclick=()=>{selected=3;loadPair(i+initial.length,j);focusLab();};
      $("failsB").append(button);
    }
  }

  function init() {
    fillReport();
    for (const [id,size] of [["mapIndex",maps.length],["pairIndex",10]]) {
      for (let i=0;i<size;i++) {
        const label = i < initial.length ? pad(i+1) : "B"+pad(i+1-initial.length);
        $(id).add(new Option(label, i));
      }
      const other = new Option("Perso", "custom");
      other.disabled=true;
      $(id).add(other);
    }
    keys.forEach((k,i)=>{
      const choice = document.createElement("button");
      choice.className="choice";
      choice.id="agent"+i;
      choice.onclick=()=>select(i);
      $("strategies").append(choice);
    });
    for (let i=0;i<N;i++) {
      const btn=document.createElement("button");
      btn.onclick=()=>{cursor=i;changeWall(i);};
      btn.onkeydown=e=>{
        const delta={ArrowDown:W,ArrowUp:-W,ArrowRight:1,ArrowLeft:-1}[e.key];
        if (!delta) return;
        e.preventDefault();
        if (!adjacent[i].includes(i+delta)) return;
        cursor=i+delta;
        updateGrid();
        $("cells").children[cursor].focus();
      };
      $("cells").append(btn);
    }
    $("mapIndex").onchange=e=>loadPair(+e.target.value,0);
    $("pairIndex").onchange=e=>loadPair(mapId,+e.target.value);
    $("edit").onclick=()=>{setEdit(!editing);seek(frame);};
    $("done").onclick=()=>{setEdit(false);$("edit").focus();};
    $("undo").onclick=()=>{if(historyStack.length){data=historyStack.pop();showCase();}};
    $("play").onclick=play;
    $("back").onclick=()=>seek(frame-1);
    $("next").onclick=()=>seek(frame+1);
    $("step").oninput=e=>seek(+e.target.value);
    $("reset").onclick=()=>loadPair(mapId,pairId,challenge);
    for (const id of ["memory","world"]) {
      $(id).onclick=()=>{
        memory=id==="memory";
        view();
        if (innerWidth<=800) $("canvas").scrollIntoView({block:"center"});
      };
    }
    $("solve").onclick=()=>{selected=3;loadPair(13,2);focusLab();};
    $("csvB").onclick=()=>save("resultats-B.csv", repeat.csv, "text/csv");
    $("challenge").onclick=()=>{loadPair(13,2,true);focusLab();};
    $("csv").onclick=()=>save("resultats.csv",report.csv,"text/csv");
    $("download").onclick=()=>save("trajet.json",JSON.stringify(data,null,2)+"\n","application/json");
    $("load").onclick=()=>$("file").click();
    $("file").onchange=async e=>{
      const file=e.target.files[0];
      e.target.value="";
      if (!file) return;
      try {
        if (file.size>8192) throw Error("Fichier trop volumineux.");
        const next = readCase(await file.text());
        data=next;
        imported=true; challenge=false; memory=false; historyStack=[];
        setEdit(false);
        showCase();
        $("importStatus").textContent="Trajet importé. Rétablir ramène au dernier exemple du carnet.";
      } catch (error) {
        $("importStatus").textContent="Import refusé. "+error.message;
      }
    };
    const requested = new URL(location.href).searchParams;
    const map = requested.get("map") || "";
    const route = requested.get("route") || "";
    const idx = Number(map.replace(/^B/, "")) - 1;
    const offset = map.startsWith("B") ? initial.length : 0;
    const valid = /^B?\d{1,2}$/.test(map) && idx >= 0 &&
      idx < (offset ? extra : initial).length && /^(?:0?[1-9]|10)$/.test(route);
    const robot = keys.indexOf(requested.get("robot"));
    if (valid && robot >= 0) selected = robot;
    loadPair(valid ? offset + idx : mapId, valid ? Number(route)-1 : pairId);
  }
  init();
  $("simulation").hidden = $("serie").hidden = $("series-link").hidden = false;
  $("notice").hidden = true;
  if (location.hash === "#serie" || location.hash === "#methode") {
    $(location.hash.slice(1)).scrollIntoView();
  }
}

$("notice").textContent = "Calcul des trajets…";
Promise.all([loadMaps("./cartes.json", 30), loadMaps("./extra.json", 60)])
  .then(mount)
  .catch(() => {
    $("notice").textContent = "Simulation indisponible. Recharge la page ou télécharge les cartes dans la section Méthode.";
  });
