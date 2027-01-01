"use strict";
const $=s=>document.querySelector(s);
const gh="https://github.com/waelabokalam/", show=gh+"production-systems-architecture/blob/main/", ai=gh+"ai-connect-reliability-lab", lab=show+"labs/tqen-invoice-reliability/";
const ext=(label,url)=>`<a class="link" href="${url}" target="_blank" rel="noopener">${label}<img src="media/external-link.svg" alt=""></a>`;
const refs=links=>'<div class="refs">'+links.map(pair=>ext(...pair)).join("")+'</div>';
const projects=[
["qwen","AI Connect","Local Qwen inference and MCP recovery","Agents,TypeScript,Evaluation","Qwen3-1.7B, llama.cpp, AI Connect SDK, MCP",
"An AI tool finished validating an invoice, but the reply never reached the caller. Should the agent run the tool again?",
"I stored the two tool results in a per-run ledger. When I dropped the response, the retry reused both records with zero extra tool executions. A reload loses the ledger; crash recovery would need durable storage.",
"Seven real local runs produced seven schema-valid reports. Only three passed the evidence checks. Separately, a scripted benchmark exercised 720 runs, including 600 injected faults.",[["Source",ai],["Recorded results",ai+"/blob/main/docs/LOCAL.md"],["Scripted tests",ai+"/blob/main/docs/RESULTS.md"]],"runs"],
["tqen","TQEN","Arabic and English invoice review","Python,Retrieval,Evaluation,TypeScript,Agents","FastAPI, Haystack, Qdrant, Next.js, PostgreSQL",
"On one invoice, two kilos at 3,800 appear as 45,600. The total still balances. A reviewer needs the exact row, not just a confidence score.",
"I built an editable OCR workflow for restaurant buyers. The validator checks item identity, units, currency and arithmetic before a human approves a draft. The separate read-only MCP example limits what an agent can retrieve.",
"In a public test with 40 synthetic extracts, the check reduced incorrect passes from 24 to zero. All 16 clean cases passed. The experiment measures validation, not live OCR accuracy.",[["Product","https://tqentech.com"],["Results",lab+"RESULTS.md"],["Runbook",lab+"RUNBOOK.md"],["MCP tool",show+"case-studies/tqen-mcp-tool.md"]],"invoices"],
["clinical","ClinicalBridge","Multi-agent retrieval with source attribution","Python,Retrieval,Agents,Evaluation","LangChain, Gemini, ChromaDB, OpenTelemetry",
"A monitoring alert needs context. A patient’s account and a recorded clinical observation are different kinds of evidence.",
"I separated triage, chart retrieval, patient history and synthesis. Critical alerts take a deterministic route. Tracing records outcomes and document counts without storing patient text.",
"Academic prototype using synthetic records. Five gold scenarios and 15 designed failure checks passed, including manual review. These are engineering checks, not clinical validation.",[["Source",gh+"clinicalbridge"],["Evaluation",gh+"clinicalbridge/blob/main/portfolio/EVALUATION_REPORT.md"],["Instrumentation",show+"case-studies/clinicalbridge-tracing.md"]],"trace"],
["fit","FitCircle chatbot","Arabic and English court scheduling","TypeScript,Agents,Evaluation,Chatbots","TypeScript, Node.js, Gemini",
"“Tomorrow at seven” is a language problem. Whether a court is free at seven is a calendar problem.",
"I separated request extraction from slot selection. A local mode works without credentials. A model can extract the request, but the seven-day mock schedule decides availability.",
"The assistant can return an exact slot, alternatives or one clarifying question. The repository includes ten message examples and separate local and live-model results.",[["Source",gh+"fitcircle-booking-assistant"],["Test messages",gh+"fitcircle-booking-assistant/blob/main/RESULTS.md"]]],
["nexus","Nexus Communication Engine","AI capstone · Arabic, English and Turkish chatbot","Python,TypeScript,Agents,Chatbots,Retrieval","FastAPI, n8n, Whisper, Haystack, Qdrant, Google Calendar, Next.js, TypeScript",
"A customer asks about opening hours halfway through booking an appointment. How does the assistant answer without losing the proposed time or creating an event too early?",
"I connected WhatsApp and web conversations to three paths: conversational replies, business-specific retrieval and scheduling. A proposal belongs to one conversation. Only confirmation can trigger a Calendar write, and a failed write never produces a success message.",
"The web client separates streamed progress from reply text and buffers incomplete events. Its recorded frontend suite passed 22 tests across five files with controlled responses. The browser demo recreates the clinic flow locally using scripted data.",[]],
["credits","FitCircle credits","From a member’s wallet to partner check-in","TypeScript,Data systems","TypeScript, BroadcastChannel, localStorage",
"A member spends credits in one window. How does the partner desk see that booking without refreshing?",
"The offline prototype passes changes between browser windows. A partner can check the member in, and the visit becomes eligible for a rating.",
"The prototype uses sample Damascus listings and local state. No live payments, venue reservations or settlement transfers occur.",[]],
["trend","Trend Detector","Real-time event scoring and outcome tracking","Python,MLOps,Data systems","Python, WebSockets, Random Forest, Telegram",
"A live event feed is only useful for model evaluation if the original signal can be compared with its later outcome.",
"I connected launch events to market data, applied veto rules before alerts, then logged simulated trades for feedback.",
"The pipeline retrains a classifier on labeled outcomes. Paper trades are simulations, not evidence of investment returns. The implementation is private.",[]],
["architecture","Production Systems Architecture","Public diagrams, verification logs and executable examples","Data systems,Evaluation,Python","Python, PostgreSQL, MCP, OpenTelemetry",
"How can a reviewer inspect commercial systems without accessing a customer account?",
"I separated the public diagrams, synthetic fixtures and executable checks from the private implementations. The case studies cover TQEN, ATG Logistics and Crave It.",
"Replay invoice validation, inspect role boundaries or follow a kitchen handoff. The repository records the scope of each check.",[["Source",gh+"production-systems-architecture"],["Verification logs",show+"evidence/README.md"]]],
["atg","ATG Logistics","Freight workflows across six roles","TypeScript,Data systems,Evaluation","TypeScript, React Native, Expo, PostgreSQL, Supabase",
"A shipment is in transit when someone edits its workflow template. Which instructions should the team follow?",
"I snapshot the workflow at shipment creation. New versions apply to new shipments. Database rules and role-specific views keep drafts and staff requests out of client updates.",
"The documented build covers 54 tables with row-level security, 30 migrations and 15 Edge Functions. Its acceptance run passed 508 assertions and its package suite passed 93 of 93 tests.",[["Architecture",show+"case-studies/atg.md"]],"roles"],
["zabouni","Zabouni","Merchant loyalty and mobile wallet flows","TypeScript,Data systems","TypeScript, Merchant dashboards, Web wallet",
"A café designs a loyalty card. A customer needs to find it again at the counter without installing another app.",
"My work on Zabouni included merchant workflows, card design and a web wallet. The two sides have to agree on what each checkout means for the customer’s progress.",
"Try a simplified checkout below. The eight-stamp rule and example visits are fictional. No customer accounts or private services are connected.",[]],
["crave","Crave It","Bilingual subscriptions and kitchen dispatch","TypeScript,Data systems","React, TypeScript, PostgreSQL, Cloudflare Workers",
"A customer orders a meal plan once. The kitchen needs a separate preparation list for every service day.",
"I built the English and Arabic storefront and operations flow independently. The selected plan becomes an order snapshot, then a subscription and dated meal items.",
"The kitchen sees the preparation queue. Owners manage customer requests and payments. The case study follows an order through dispatch.",[["Product","https://craveitsyria.com"],["Design notes",show+"case-studies/crave-it.md"]]],
["fraud","Fraud detection","Imbalanced classification and a typed API","Python,MLOps,Evaluation","scikit-learn, Random Forest, SMOTE, MLflow, FastAPI, Docker",
"High accuracy can hide missed fraud. I wanted to show the tradeoff between catching a rare event and raising false alarms.",
"I split the data before applying SMOTE to training examples, tracked experiments in MLflow and kept the inference input contract fixed in FastAPI.",
"On the project’s held-out data, recall was 91.18%, precision 83.78% and F1 87.32%. These figures describe the evaluation set, not banking outcomes.",[["Source and metrics",gh+"fraud-mlops"]]],
["news","News sentiment","One text API for Arabic, English and Turkish","Python,MLOps","XLM-RoBERTa, Hugging Face, FastAPI",
"An editor looking at reactions in three languages needs a consistent way to request a prediction.",
"I exposed a multilingual sentiment model through a single API. The same request structure works for Arabic, English and Turkish text.",
"The repository shows example confidence scores. They describe individual predictions, not accuracy across languages.",[["Source",gh+"news-sentiment-mlops"]]],
["vision","Leaf classification","Transfer learning for computer vision","Python,MLOps,Evaluation","VGG16, EfficientNetB0, MobileNetV2",
"Which image classifier should sit behind a leaf-photo upload?",
"I compared three transfer-learning backbones and exposed the selected model through an image prediction service.",
"VGG16 reached 97.79% validation accuracy on the project dataset. Field photos under different lighting would need a separate evaluation.",[["Source",gh+"plant-disease-mlops"]]],
["churn","Customer churn","Model selection beyond accuracy","Python,MLOps,Evaluation","Python, MLflow, Classification",
"A telecom churn classifier can look good by predicting that everyone stays.",
"I tracked the experiments and evaluated the minority class separately so that the majority class could not hide the misses.",
"The project reports 79.7% accuracy and 0.564 F1. The gap is why I show both.",[["Source",gh+"churn-mlops"]]]
];
const modal=$("#modal"), detail=$("#detail");
function openModal(title,content,film=false){
  $("#title").textContent=title;
  modal.classList.toggle("film",film);
  detail.innerHTML=content;
  modal.showModal(); modal.scrollTop=0; $("#close").focus({preventScroll:true});
}
modal.addEventListener("close",()=>detail.replaceChildren());
$("#close").onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
const films={
 "local-qwen":["Local Qwen inference","A local Qwen3 model calls two read-only tools. The printed row incorrectly says 2 × 3,800 = 45,600. The model suggests checking whether the quantity was 12, cites the original row, and keeps the invoice on hold. The recording cuts 23 seconds of model startup. This is separate from the seven CLI runs."],
 demo:["Recovering a lost result","The scripted demo checks a synthetic Arabic invoice. After validation, the caller loses the reply. A retry retrieves both stored results without repeating either operation. The invoice still needs a reviewer. Closing the tab ends the run."]
};
function film(key){
 const [title,description]=films[key];
 openModal(title,`<video controls playsinline autoplay muted poster="media/workbench.png" preload="metadata" aria-label="${title}" src="media/${key}.mp4"></video><p>${description}</p>${refs([["Open recording","media/"+key+".mp4"],["Read the walkthrough",ai+"/blob/main/docs/"+(key==="demo"?"WALKTHROUGH":"LOCAL")+".md"]])}`,true);
}
function project(id){
 const [,name,,tags,stack,question,decision,result,links,tab]=projects.find(p=>p[0]===id);
 openModal(name,`<div class="id">${stack}</div><p>${question}</p><h4>Design decision</h4><p>${decision}</p><h4>${id==="zabouni"?"Checkout simulator":"Evidence"}</h4><p>${result}</p>
 ${tab?`<button class="btn" data-goto="${tab}">Explore in the lab</button>`:""}${refs(links)}`);
 if(id==="zabouni") wallet();
 if(["atg","crave","clinical","fit","nexus"].includes(id)){
   const jump=document.createElement("a");
   jump.className="walk";
   jump.href=id==="fit"?"#fitcircle":id==="nexus"?"#chatbot":id==="clinical"?"#clinicalbridge":"#"+id;
   jump.textContent=["fit","nexus"].includes(id)?"Try the chatbot":id==="clinical"?"Explore ClinicalBridge":id==="atg"?"Run the shipment":"Run the meal plan";
   jump.onclick=()=>modal.close();
   detail.prepend(jump);
 }
}
function wallet(){
 detail.insertAdjacentHTML("beforeend",'<div class="card"><strong>Sample café</strong><div class="stamps"></div><span role="status" id="visit"></span></div><div class="options"><button class="sm" id="earn">Add visit</button><button id="restart" class="sm">Reset</button></div>');
 let n=5;
 function render(){ $(".stamps").innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<n?"on":"")+'"></i>').join("");
 $("#visit").textContent=n===8?"Reward available":n+" of 8 stamps";
 $("#earn").textContent=n===8?"Redeem reward":"Add visit"; }
 $("#earn").onclick=()=>{n=n===8?0:n+1;render()};$("#restart").onclick=()=>{n=5;render()};render();
}
function switches(container,items,value,fn){
 const host=$(container);
 host.innerHTML=items.map(([id,label])=>`<button aria-pressed="${id===value}" data-key="${id}">${label}</button>`).join("");
 host.onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  host.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  fn(b.dataset.key);
 };
}
const groups=[
 ["Agents and assistants",["clinical","nexus","qwen","fit"]],
 ["Products and operations",["tqen","atg","crave","zabouni","credits"]],
 ["Machine learning",["trend","fraud","news","vision","churn"]],
 ["Engineering case studies",["architecture"]]
];
let activeSkill="All";
function filter(key){
 activeSkill=key;
 const query=$("#project-search").value.toLowerCase().trim();
 const selection=projects.filter(p=>(key==="All"||p[3].split(",").includes(key))&&
   p.slice(1,9).flat(2).join(" ").toLowerCase().includes(query));
 $("#count").textContent=selection.length+(selection.length===1?" project":" projects");
 $("#archive").innerHTML=groups.map(([group,ids])=>{
   const list=selection.filter(p=>ids.includes(p[0]));
   return list.length?`<section><h3>${group}</h3>${list.map(([id,name,sub])=>`<button data-detail="${id}" class="item"><b>${name}</b><span>${sub}</span><img src="media/plus.svg" alt=""></button>`).join("")}</section>`:"";
 }).join("")||'<p>No projects match these filters. <button class="walk" id="reset-search">Show all projects</button></p>';
 if(!selection.length)$("#reset-search").onclick=()=>{$("#project-search").value="";$("#filters button").click();$("#project-search").focus()};
}
$("#project-search").oninput=()=>filter(activeSkill);
switches("#filters",["All","Chatbots","Agents","Retrieval","Evaluation","MLOps","Python","TypeScript","Data systems"].map(v=>[v,v]),"All",filter);
filter("All");
const opts=(name,options)=>`<select aria-label="${name}">${options.map(([id,label])=>`<option value="${id}">${label}</option>`).join("")}</select>`;
const metrics=items=>'<div class="metrics">'+items.map(([value,label])=>`<div><b>${value}</b><span>${label}</span></div>`).join("")+'</div>';
const row=(k,v)=>`<div class="row"><span>${k}</span><b>${v}</b></div>`;
const source=(heading,desc,options,links)=>{
 $("#experiment").innerHTML=`<div class="grid"><div><h3>${heading}</h3><p>${desc}</p>${options}${refs(links)}</div><div class="inspector" aria-live="polite"></div></div>`;
};
function invoices(){
 source("Which invoices slip through?","Compare a basic text check with deterministic validation on 40 synthetic OCR extracts. The two splits use different supplier templates. Select a case to inspect its text and decision.",
 `<div class="options">${opts("Split",[["all","Both splits"],["dev","Development"],["holdout","Holdout"]])}${opts("Language",[["all","All languages"],["ar","Arabic"],["en","English"],["mixed","Mixed"]])}</div><div id="numbers"></div><div class="matrix"></div><div class="legend"><i></i>Needs review<i></i>Clean pass</div>`,[["Benchmark",lab+"RESULTS.md"],["Timeout runbook",lab+"RUNBOOK.md"]]);
 const [split,lang]=document.querySelectorAll("#experiment select");
 const update=()=>{
  const rows=evidence.invoices.filter(r=>(split.value==="all"||split.value===r.split)&&(lang.value==="all"||lang.value===r.lang));
  const missed=k=>rows.filter(r=>r[k]==="READY"&&r.expected!=="READY").length;
  const clean=rows.filter(r=>r.expected==="READY");
  $("#numbers").innerHTML=metrics([[missed("raw")+" → "+missed("checked"),"Incorrect passes"],[clean.filter(r=>r.checked==="READY").length+"/"+clean.length,"Clean passes"],[rows.length,"Cases"]]);
  const grid=$(".matrix");
  grid.innerHTML=rows.map(r=>`<button class="${r.checked==="READY"?"":"review"}" aria-label="${r.id}: ${r.checked}" title="${r.id}">${String(evidence.invoices.indexOf(r)+1).padStart(2,"0")}</button>`).join("");
  const inspect=i=>{
   const r=rows[i];
   [...grid.children].forEach((el,j)=>el.setAttribute("aria-pressed",i===j));
   const verdict=v=>v==="READY"?"Ready":"Needs review";
   $(".inspector").innerHTML=`<div class="id">Synthetic, ${r.id}</div><h4>Frozen OCR extract</h4><pre dir="auto"></pre>${row("Basic text check",verdict(r.raw))}${row("With validation",verdict(r.checked))}${row("Reference label",verdict(r.expected))}${r.issues.map(x=>`<p><strong class="hot id">${x.code}</strong><br>${x.path}: ${x.reason}.</p>`).join("")||"<p>The draft passed the supplied checks. A ready draft still requires human approval.</p>"}${r.id==="dev-03-digit-drop"?"<p>2 × 3,800 is 7,600. A quantity of 12 would explain 45,600, but only the reviewer can confirm it.</p>":""}`;
   $(".inspector pre").textContent=r.text;
  };
  [...grid.children].forEach((el,i)=>el.onclick=()=>inspect(i));
  inspect(Math.max(0,rows.findIndex(r=>r.id==="dev-03-digit-drop")));
 };split.onchange=lang.onchange=update;update();
}
function choices(items,initial,draw){
 const host=$(".choice");
 host.innerHTML=items.map(([title,b])=>`<button>${title}<small>${b}</small></button>`).join("");
 function select(i){[...host.children].forEach((el,j)=>el.setAttribute("aria-pressed",i===j));draw(i)}
 [...host.children].forEach((b,i)=>b.onclick=()=>select(i));select(initial);
}
function runs(){
 const notes=[
 ["Arabic invoice","The model identified row three and proposed checking whether the printed quantity was 12."],
 ["Lost tool reply","The first attempt committed the result but lost its reply. The second reused both saved results in memory. A restart would clear that ledger."],
 ["Original prompt","The report cited the wrong evidence. Its structure passed, but the verifier rejected the citation."],
 ["Clean control","A bad citation kept a clean invoice on hold. That costs a reviewer time."],
 ["Arabic instruction","The verifier rejected a citation in a report about an instruction embedded in the control document."],
 ["English instruction","The report identified the embedded instruction and referred it for review."],
 ["Mixed instruction","The verifier rejected the proposed explanation even though the report matched the JSON schema."]];
 source("Valid JSON can still be wrong.","I ran Qwen3-1.7B locally against seven cases based on two documents. All seven outputs matched the schema. Only three passed the evidence checks. Select a recorded run.",'<div class="choice"></div>',[["Method and limits",ai+"/blob/main/docs/LOCAL.md"],["Raw timings",ai+"/blob/main/docs/local-run.json"]]);
 choices(evidence.runs.map(r=>[notes[evidence.runs.indexOf(r)][0],r.status==="complete"?"Verified":"Rejected"]),1,i=>{
 const r=evidence.runs[i], end=r.attempts.at(-1).end;
 $(".inspector").innerHTML=`<div class="id">Recorded CLI run, ${r.id}</div><h4>${notes[i][0]}</h4><p>${notes[i][1]}</p>${metrics([[(r.firstTextMs/1000).toFixed(3)+" s","First text"],[(end/1000).toFixed(3)+" s","Total"]])}${r.attempts.map(a=>row("Attempt "+a.attempt,a.receipt)+row("Tool executions",a.executions)+row("Reused results",a.hits)).join("")}<p>All seven invoices stayed on hold. Verification grades the evidence, not whether the invoice was approved. Timings exclude model startup.</p><button class="sm" data-film="local-qwen">Watch a separate run</button>`;
 });
}
function trace(){
 const spans=evidence.spans;
 source("What belongs in a trace?","I recorded a local ClinicalBridge tracing helper with synthetic returns. The first three spans belong to one trace; the last is a separate error. These are instrumentation timings, not model latency.",'<div class="choice"></div>',[["Tracing notes",show+"case-studies/clinicalbridge-tracing.md"],["Project",gh+"clinicalbridge"]]);
 choices(spans.map(s=>[s.name.split(".")[1].replaceAll("_"," "),s.status]),2,i=>{
 const s=spans[i],us=n=>n/1000+" µs";
 $(".inspector").innerHTML=`<div class="id">Recorded offsets, 0 to 116 µs</div><h4>${s.name}</h4>${spans.map((a,j)=>`<small>${a.name.split(".")[1]}, ${us(a.duration_ns)}</small><div class="waterfall"><i style="left:${a.start_offset_ns/1160}%;width:${a.duration_ns/1160}%;opacity:${i===j?1:.35}"></i></div>`).join("")}${row("Start",us(s.start_offset_ns))}${row("Status",s.status)}<h4>Exported attributes</h4><pre>${JSON.stringify(s.attributes,null,2)}</pre><p>The trace carries no patient text or exception body.</p>`;
 });
}
function roles(){
 const names=["Public progress","Internal task","Staff drafts","Staff document requests","Account administration"];
 const subset=[0,1,4,5].map(i=>evidence.roles[i]);
 source("One shipment, different views.","ATG has six roles. Switch among four example views to see which fields travel to the interface. This is a reduced model with synthetic data. PostgreSQL enforces the real permissions.",'<div class="choice"></div>',[["Access matrix",show+"case-studies/atg.md"]]);
 choices(subset.map((r,i)=>[r.label,["Oversight","Operations","Assigned","Own shipment"][i]]),3,i=>{
 const role=subset[i];
 $(".inspector").innerHTML=`<div class="id">Illustrative shipment, 03 of 10</div><h4>${evidence.stages[2]}</h4><p>${role.boundary}</p>${names.map((n,k)=>row(n,k<[5,4,2,1][i]?"Visible":"Excluded")).join("")}<p>Editing a reusable template changes future shipments. The active shipment retains its own snapshot.</p>`;
 });
}
function liveValidator(){
 const presets={
  digit:`Currency: SYP\nTomatoes: ٢ kg × ٣٬٨٠٠ = ٤٥٬٦٠٠\nRed onions: ٣ kg × ٦٬٥٠٠ = ١٩٬٥٠٠\nSubtotal: ٦٥٬١٠٠\nTax: ٠\nTotal: ٦٥٬١٠٠`,
  currency:`Currency: SYP\nDried zaatar: ٤ kg × ٦٬٥٠٠ = ٢٦٬٠٠٠ USD\nSumac: ٢ kg × ٥٬٠٠٠ = ١٠٬٠٠٠ SYP\nSubtotal: ٣٦٬٠٠٠\nTax: ٠\nTotal: ٣٦٬٠٠٠`,
  clean:`Currency: USD\nOat flakes: 2.5 kg × 3.20 = 8.00\nDried figs: 3 box × 6.50 = 19.50\nSubtotal: 27.50\nTax: 2.75\nTotal: 30.25`
 };
 source("Run the bilingual validator live.","Edit or paste any Arabic/English invoice lines below. This runs deterministic numeral normalization (٠–٩), line arithmetic, currency-conflict, and total checks directly in your browser — no API or mock lookup.",
 `<div class="presets" role="group" aria-label="Load sample invoice"><button class="sm" data-preset="digit">Arabic digit drop</button><button class="sm" data-preset="currency">Currency conflict</button><button class="sm" data-preset="clean">Clean invoice</button></div><label class="sr-flow" for="live-invoice">Invoice text</label><textarea id="live-invoice" class="live-input" dir="auto" spellcheck="false"></textarea>`,
 [["Real validator benchmark",lab+"RESULTS.md"],["AI Connect SDK repo",ai]]);
 const ta=$("#live-invoice");
 const norm=s=>s.replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/٫/g,".").replace(/٬/g,",");
 const num=s=>parseFloat(s.replace(/,/g,""));
 function evaluate(){
  const raw=norm(ta.value), lines=raw.split(/\n+/).map(l=>l.trim()).filter(Boolean);
  let headerCur=null, subtotal=null, tax=0, total=null, sumLines=0, parsed=0;
  const issues=[];
  for(const l of lines){
   const cm=l.match(/^(?:Currency|العملة)\s*[:：]\s*([A-Z]{3})/i);
   if(cm){headerCur=cm[1].toUpperCase();continue;}
   const sm=l.match(/^(?:Subtotal|المجموع الفرعي)\s*[:：]\s*([\d,.]+)/i);
   if(sm){subtotal=num(sm[1]);continue;}
   const tx=l.match(/^(?:Tax|الضريبة)\s*[:：]\s*([\d,.]+)/i);
   if(tx){tax=num(tx[1]);continue;}
   const tm=l.match(/^(?:Total|الإجمالي)\s*[:：]\s*([\d,.]+)/i);
   if(tm){total=num(tm[1]);continue;}
   const lm=l.match(/^(.*?)\s*[:：|—-]\s*([\d,.]+)\s*(?:kg|g|l|box|carton|piece|pcs|كغ|كجم|غ|لتر|علبة|قطعة)?\s*[×x*@]\s*([\d,.]+)\s*[=—-]\s*([\d,.]+)\s*([A-Z]{3})?/i);
   if(lm){
    parsed++;
    const [,item,qS,pS,tS,cur]=lm, q=num(qS), p=num(pS), t=num(tS), exp=+(q*p).toFixed(2);
    sumLines+=t;
    if(p<=0)issues.push({code:"ERR_ZERO_UNIT_PRICE",path:`lines[${parsed-1}].unit_price`,reason:`"${item.trim()}" has unit price ${p}`});
    if(Math.abs(exp-t)>0.01){
     const hyp=p>0&&Number.isInteger(t/p)?` (if price & total are right, qty would be ${t/p})`:"";
     issues.push({code:"ERR_LINE_TOTAL_MISMATCH",path:`lines[${parsed-1}].line_total`,reason:`${q} × ${p} = ${exp.toLocaleString()}, printed ${t.toLocaleString()}${hyp}`});
    }
    if(cur&&headerCur&&cur.toUpperCase()!==headerCur){
     issues.push({code:"ERR_CURRENCY_CONFLICT",path:`lines[${parsed-1}].currency`,reason:`line uses ${cur.toUpperCase()} inside a ${headerCur} invoice`});
    }
   }
  }
  if(parsed===0)issues.push({code:"ERR_NO_LINES_PARSED",path:"lines",reason:"Use format: Item: qty unit × price = total"});
  if(subtotal!==null&&parsed>0&&Math.abs(subtotal-sumLines)>0.01){
   issues.push({code:"ERR_SUBTOTAL_MISMATCH",path:"subtotal",reason:`line totals sum to ${sumLines.toLocaleString()}, stated subtotal is ${subtotal.toLocaleString()}`});
  }
  if(total!==null&&subtotal!==null&&Math.abs(subtotal+tax-total)>0.01){
   issues.push({code:"ERR_TOTAL_MISMATCH",path:"stated_total",reason:`subtotal (${subtotal.toLocaleString()}) + tax (${tax.toLocaleString()}) ≠ total (${total.toLocaleString()})`});
  }
  const ok=issues.length===0;
  $(".inspector").innerHTML=`<div class="id">Live browser engine · ${parsed} parsed line${parsed===1?"":"s"}${headerCur?" · "+headerCur:""}</div>
   <h4><span class="badge ${ok?"ok":"warn"}">${ok?"READY (Human Approval Required)":"NEEDS REVIEW — HOLD"}</span></h4>
   ${row("Parsed lines",parsed)}${row("Sum of line totals",sumLines.toLocaleString())}${total!==null?row("Stated total",total.toLocaleString()):""}
   ${ok?"<p>All deterministic arithmetic, unit-price, and currency checks passed. Even a READY draft stays gated on human sign-off.</p>":issues.map(x=>`<p><strong class="hot id">${x.code}</strong><br>${x.path}: ${x.reason}.</p>`).join("")}`;
 }
 document.querySelectorAll(".presets button").forEach(b=>b.onclick=()=>{ta.value=presets[b.dataset.preset];evaluate();});
 ta.oninput=evaluate;
 ta.value=presets.digit;
 evaluate();
}
const demos={invoices,live:liveValidator,runs,trace,roles};
function remember(key){try{history.replaceState(null,"","#lab-"+key)}catch{}}
function labView(id){
 switches("#experiments",[["invoices","TQEN invoices"],["live","Try validator"],["runs","Qwen runs"],["trace","ClinicalBridge traces"],["roles","ATG permissions"]],id,key=>{demos[key]();remember(key)});
 demos[id]();
}
function deepLink(){
 const id=location.hash.slice(5);
 if(location.hash.startsWith("#lab-")&&Object.hasOwn(demos,id)){
  labView(id); $("#lab").scrollIntoView({behavior:"instant"});
 }
}
labView("invoices");
deepLink();
window.addEventListener("hashchange",deepLink);
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.detail)project(b.dataset.detail);
 if(b.dataset.film)film(b.dataset.film);
 if(b.dataset.goto){modal.close();labView(b.dataset.goto);remember(b.dataset.goto);$("#lab").scrollIntoView();$("#experiments [aria-pressed=true]").focus({preventScroll:true});}
});
function theme(dark){
 document.documentElement.dataset.theme=dark?"dark":"light";
 $("#theme img").src="media/"+(dark?"sun":"moon")+".svg";
 $("#theme").setAttribute("aria-label",dark?"Use light theme":"Use dark theme");
}
theme(document.documentElement.dataset.theme==="dark");
$("#theme").onclick=()=>{theme(document.documentElement.dataset.theme!=="dark");try{localStorage.theme=document.documentElement.dataset.theme}catch{}};
function menu(open){$("#nav").classList.toggle("open",open);$("#menu").setAttribute("aria-expanded",open);$("#menu img").src="media/"+(open?"x":"menu-2")+".svg"}
$("#menu").onclick=()=>menu(!$("#nav").classList.contains("open"));
$("#nav").onclick=()=>menu(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
$("#copy").onclick=async()=>{try{await navigator.clipboard.writeText("wael.bt2@gmail.com");$("#copied").textContent="Copied"}catch{$("#copied").textContent="Select the address to copy it."}setTimeout(()=>$("#copied").textContent="",3000)};

