"use strict";

function render(rows) {
  if (!Array.isArray(rows) || rows.length !== 24 || !rows.every((r,i) =>
    r.case === i+1 && [r.question,r.expected,r.document].every(v => typeof v === "string") &&
    [r.before,r.after].every(side => typeof side?.ok === "boolean" &&
       typeof side.answer === "string" && Array.isArray(side.quotes) &&
       side.quotes.every(q => typeof q === "string" && r.document.includes(q))))) {
    throw Error("Invalid case data");
  }
  const before = rows.map(r => ({...r, ...r.before}));
  const after = rows.map(r => ({...r, ...r.after}));
  const byId=id=>document.getElementById(id);
  function add(parent,tag,text){
   const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
  }
  const names={abstained:"S’abstenir",ambiguous:"Signaler le conflit",value:"Donner la valeur"};
  const group=row=>Object.hasOwn(names,row.expected)?row.expected:"value";
  for(const key of ["value","abstained","ambiguous"]){
   const total=add(byId("totals"),"div","");
   const count=rows=>rows.filter(r=>group(r)===key&&r.ok).length;
   add(total,"dt",names[key]);
   const score=add(total,"dd",String(count(before)));
   add(score,"span"," → ");add(score,"b",count(after));add(score,"span"," / "+after.filter(r=>group(r)===key).length);
  }
  const menu=byId("cases");
  for(const r of after)menu.add(new Option(String(r.case).padStart(2,"0")+" · "+names[group(r)],String(r.case)));
  function display(side,title,row){
   const box=byId(side);box.replaceChildren();
   const header=add(box,"header","");
   add(header,"h3",title);
   const status=add(header,"output",row.ok?"Réussi":"Échec");
   status.dataset.ok=String(row.ok);
   const answer = add(box,"p",row.answer);
   if(row.result !== "answered") answer.lang="en";
   if(row.quotes.length){
    add(box,"small",row.quotes.length>1?"Extraits cités":"Extrait cité");
    for(const quote of row.quotes)add(box,"blockquote",quote);
   }else add(box,"small","Aucun extrait cité");
  }
  function selectCase(index,update=true){
   if(update){
     byId("notice").hidden = true;
     const url=new URL(location.href);
     url.searchParams.set("case", index+1);
     history.replaceState(null,"",url);
   }
   menu.selectedIndex=index;
   byId("prev").disabled=index===0;byId("next").disabled=index===after.length-1;
   const r=after[index];
   byId("question").textContent=r.question;
   byId("question").lang=/^Quel/.test(r.question) ? "fr" : "en";
   byId("doc").textContent=r.document;
   byId("expected").textContent=names[r.expected]||r.expected;
   display("before","Avant",before[index]);display("after","Après",r);
  }
  menu.onchange=()=>selectCase(menu.selectedIndex);
  byId("next").onclick=()=>selectCase(menu.selectedIndex+1);
  byId("prev").onclick=()=>selectCase(menu.selectedIndex-1);
  const query = new URL(location.href).searchParams.get("case");
  const index = rows.findIndex(r => String(r.case) === query);
  selectCase(index < 0 ? 10 : index, false);
  byId("sample").hidden = false;
  byId("notice").hidden = true;
  if (index < 0 && query !== null) {
    byId("notice").textContent = "Cas inconnu. Le cas 11 est affiché.";
    byId("notice").hidden = false;
  }
}

const notice = document.getElementById("notice");
notice.textContent = "Chargement des 24 cas…";
fetch("./data.json").then(response => {
  if (!response.ok) throw Error("Missing cases");
  return response.json();
}).then(render).catch(() => {
  notice.textContent = "Les comparaisons sont indisponibles. Recharge la page ou consulte l’étude E4.";
});
