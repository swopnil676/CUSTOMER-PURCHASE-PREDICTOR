const API_BASE = "http://127.0.0.1:8000"; // same origin. Set to e.g. "https://your-app.onrender.com" only if the UI is hosted elsewhere.
const BASELINE = 0.1563; // share of purchase sessions in the training data

const MONTHS = ["Jan","Feb","Mar","Apr","May","June","Jul","Aug","Sep","Oct","Nov","Dec"];
const codes = n => Array.from({length:n}, (_, i) => [i + 1, "Code " + (i + 1)]);
const DEFAULTS = {Administrative:0,Administrative_Duration:0,Informational:0,Informational_Duration:0,ProductRelated:8,ProductRelated_Duration:300,BounceRates:2,ExitRates:4,SpecialDay:0,Month:"Nov",VisitorType:"Returning_Visitor",Weekend:false,OperatingSystems:2,Browser:2,Region:1,TrafficType:2};
const PRESETS = {
  browsing:{...DEFAULTS,Administrative:1,Administrative_Duration:20,ProductRelated:12,ProductRelated_Duration:420,BounceRates:3,ExitRates:6},
  buyer:{...DEFAULTS,Administrative:4,Administrative_Duration:120,Informational:1,Informational_Duration:40,ProductRelated:70,ProductRelated_Duration:3000,BounceRates:0.5,ExitRates:1.5,Month:"Nov"},
  bounce:{...DEFAULTS,ProductRelated:1,ProductRelated_Duration:0,BounceRates:20,ExitRates:20,VisitorType:"New_Visitor",Month:"Mar"}
};

const GROUPS = [
 {t:"Pages visited", s:"How much of the site this visitor looked at, and for how long (seconds).", f:[
  {k:"ProductRelated",l:"Product pages",n:[0,100,1],h:"Pages showing products"},
  {k:"ProductRelated_Duration",l:"Time on product pages (s)",n:[0,4000,10]},
  {k:"Administrative",l:"Account pages",n:[0,20,1],h:"Login, cart, settings"},
  {k:"Administrative_Duration",l:"Time on account pages (s)",n:[0,1000,5]},
  {k:"Informational",l:"Info pages",n:[0,10,1],h:"Help, shipping, about"},
  {k:"Informational_Duration",l:"Time on info pages (s)",n:[0,800,5]}]},
 {t:"Engagement", s:"Signals of whether the visitor stayed or left.", f:[
  {k:"BounceRates",l:"Bounce rate (%)",n:[0,20,0.1],h:"Visits that left after one page"},
  {k:"ExitRates",l:"Exit rate (%)",n:[0,20,0.1],h:"How often this page ends a visit"},
  {k:"SpecialDay",l:"Closeness to a special day",o:[[0,"Not near one"],[0.2,"Slightly near"],[0.4,"Fairly near"],[0.6,"Near"],[0.8,"Very near"],[1,"On the day"]],h:"e.g. Valentine’s or Mother’s Day"}]},
 {t:"Visitor and context", s:"Who is visiting, when, and from where. Codes match your dataset’s numbering.", f:[
  {k:"VisitorType",l:"Visitor type",o:[["Returning_Visitor","Returning"],["New_Visitor","New"],["Other","Other"]]},
  {k:"Month",l:"Month",o:MONTHS.map(m=>[m,m])},
  {k:"OperatingSystems",l:"Operating system",o:codes(8)},
  {k:"Browser",l:"Browser",o:codes(13)},
  {k:"Region",l:"Region",o:codes(9)},
  {k:"TrafficType",l:"Traffic source",o:codes(20)},
  {k:"Weekend",l:"Weekend visit",w:true}]}
];

const fill = r => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
const form = document.getElementById("form");
const $ = id => document.getElementById(id);
const els = {};

function build(){
  GROUPS.forEach(g => {
    const fs = document.createElement("fieldset");
    fs.style.setProperty("--i", form.children.length); fs.innerHTML = `<legend>${g.t}</legend><p class="sub2">${g.s}</p><div class="grid"></div>`;
    const grid = fs.querySelector(".grid");
    g.f.forEach(f => {
      const d = document.createElement("div"); d.className = "f";
      const hint = f.h ? `<span class="hint">${f.h}</span>` : "";
      if (f.n) {
        d.innerHTML = `<label for="${f.k}">${f.l}</label><div class="row"><input type="range" min="${f.n[0]}" max="${f.n[1]}" step="${f.n[2]}" aria-hidden="true" tabindex="-1"><input type="number" id="${f.k}" min="${f.n[0]}" step="${f.n[2]}"></div>${hint}`;
        const [r, n] = d.querySelectorAll("input");
        r.oninput = () => { n.value = r.value; fill(r); changed(); };
        n.oninput = () => { r.value = n.value; fill(r); changed(); };
        els[f.k] = {get:() => n.value === "" ? NaN : +n.value, set:v => { n.value = v; r.value = v; fill(r); }};
      } else if (f.o) {
        d.innerHTML = `<label for="${f.k}">${f.l}</label><select id="${f.k}">${f.o.map(o => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>${hint}`;
        const s = d.querySelector("select"); s.onchange = changed;
        const num = typeof f.o[0][0] === "number";
        els[f.k] = {get:() => num ? +s.value : s.value, set:v => s.value = v};
      } else {
        d.innerHTML = `<label>${f.l}</label><label class="sw"><input type="checkbox" id="${f.k}"><span>Visit happened on a weekend</span></label>`;
        const c = d.querySelector("input"); c.onchange = changed;
        els[f.k] = {get:() => c.checked, set:v => c.checked = v};
      }
      grid.appendChild(d);
    });
    form.appendChild(fs);
  });
}

function load(v){ Object.keys(v).forEach(k => els[k].set(v[k])); changed(); }

function payload(){
  const p = {};
  for (const k in els) p[k] = els[k].get();
  p.BounceRates = p.BounceRates / 100;
  p.ExitRates = p.ExitRates / 100;
  return p;
}

let seq = 0;
const box = () => document.querySelector(".box");
function changed(){ if ($("pct").textContent !== "–") box().classList.add("stale"); }

async function predict(){
  const body = payload();
  if (Object.values(body).some(v => typeof v === "number" && isNaN(v))) return showError("Fill in every number field to get a prediction.");
  const my = ++seq;
  box().classList.remove("stale"); $("predict").disabled = true; $("predict").textContent = "Predicting…";
  try {
    const res = await fetch(API_BASE + "/predict", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
    const data = await res.json();
    if (my !== seq) return;
    if (!res.ok) {
      const d = Array.isArray(data.detail) ? data.detail.map(e => e.loc.slice(-1) + ": " + e.msg).join("; ") : (data.detail || "Request failed");
      return showError("The API rejected these values — " + d);
    }
    show(data);
  } catch (e) {
    showError("Can’t reach the prediction API. If it was idle, wait a few seconds and try again.");
  }
}

function done(){ $("predict").disabled = false; $("predict").textContent = "Predict purchase"; }

let shown = 0;
function countTo(target){
  const from = shown, t0 = performance.now();
  (function tick(t){
    const k = Math.min((t - t0) / 900, 1), e = 1 - Math.pow(1 - k, 3);
    $("pct").textContent = (from + (target - from) * e).toFixed(1) + "%";
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
  shown = target;
}

function show(d){
  const p = d.purchase_probability;
  $("err").hidden = true;
  done();
  countTo(p * 100);
  $("ring").style.strokeDasharray = `${Math.max(p * 100, 0.8)} 100`;
  $("ring").style.stroke = p >= 0.5 ? "#ffd54a" : p >= BASELINE ? "#f5b800" : "#ff7a4a";
  const v = $("verdict");
  v.textContent = d.result;
  v.className = "verdict " + (d.purchase_prediction ? "yes" : "no");
  void v.offsetWidth; v.classList.add("pop");
  const b = box(); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
  const x = p / BASELINE;
  $("compare").textContent = x >= 1.1 ? `${x.toFixed(1)}× the average session` : x <= 0.9 ? `${(1 / Math.max(x, 0.01)).toFixed(1)}× less likely than the average session` : "About the same as the average session";
  if (matchMedia("(max-width:900px)").matches) b.scrollIntoView({behavior:"smooth", block:"center"});
}

function showError(msg){
  done();
  $("err").textContent = msg; $("err").hidden = false;
}

function placeBaseline(){}

async function health(){
  const s = $("status");
  try {
    const r = await fetch(API_BASE + "/health"); if (!r.ok) throw 0;
    s.className = "status ok"; s.lastChild.textContent = "Model online";
  } catch { s.className = "status bad"; s.lastChild.textContent = "API offline"; }
}

build(); placeBaseline(); health();
document.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => load(PRESETS[b.dataset.preset]));
$("reset").onclick = () => { load(DEFAULTS); $("err").hidden = true; };
$("predict").onclick = predict;
load(DEFAULTS);

addEventListener("pointermove", e => {
  document.documentElement.style.setProperty("--mx", e.clientX + "px");
  document.documentElement.style.setProperty("--my", e.clientY + "px");
});
form.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); predict(); } });
