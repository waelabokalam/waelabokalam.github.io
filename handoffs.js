"use strict";
// Reduced, local examples of the published workflows. No client data or service calls.
const Handoffs = (() => {
  function start(kind) {
    if (kind === "atg") return { phase: "draft", template: 1, pinned: 1, returns: 0, notices: 0 };
    return { phase: "plan", arabic: false, quantity: 1, days: [], day: 0 };
  }
  const transitions = {
    draft: { assign: "assigned" }, assigned: { submit: "review" },
    review: { correct: "correction", approve: "approved" },
    correction: { resubmit: "review" }, approved: { notify: "retry" },
    retry: { retry: "sent" }
  };
  const kitchen = {
    scheduled: ["prepare","preparing"], preparing: ["ready","ready"],
    ready: ["dispatch","transit"], transit: ["deliver","delivered"]
  };
  function step(kind, s, action) {
    if (action === "reset") return start(kind);
    if (kind === "atg") {
      if (action === "publish" && s.template === 1) return {...s, template:2};
      const next = transitions[s.phase]?.[action];
      if (!next) return s;
      return {...s, phase:next, returns:s.returns + Number(action === "correct"),
        notices:action === "notify" ? 1 : s.notices};
    }
    if (action === "language") return {...s,arabic:!s.arabic};
    if (s.phase === "plan") {
      if (action === "portions") return {...s,quantity:s.quantity===1?2:1};
      if (action === "request") return {...s,phase:"pending"};
    }
    if (s.phase === "pending") {
      if (action === "reject") return {...s,phase:"rejected"};
      if (action === "accept") return {...s,phase:"active", days:["scheduled","scheduled","scheduled"]};
    }
    if (s.phase !== "active") return s;
    if (/^day[0-2]$/.test(action)) return {...s,day:Number(action[3])};
    const move=kitchen[s.days[s.day]];
    if (!move || action !== move[0]) return s;
    return {...s,days:s.days.map((state,i)=>i===s.day?move[1]:state)};
  }
  // Replay uses the manual transitions, including correction and delivery retries.
  function advance(kind,s) {
    if(kind==="atg") return ({
      draft:"assign",assigned:"submit",review:s.returns?"approve":"correct",
      correction:"resubmit",approved:"notify",retry:"retry"
    })[s.phase];
    if(s.phase==="plan")return "request";
    if(s.phase==="pending")return "accept";
    if(s.phase!=="active")return;
    const remaining=s.days.findIndex(d=>d!=="delivered");
    return kitchen[s.days[s.day]]?.[0] || (remaining>=0?"day"+remaining:undefined);
  }
  function publicView(kind,s){
    if(kind==="atg")return {shipment:"AT-047",
      clearance:["approved","retry","sent"].includes(s.phase)?"Complete":"Pending",
      notices:s.notices};
    return {plan:"CI-082", portions:s.quantity, status:s.phase, service:s.days.slice()};
  }
  const chapters={
    atg:["Assign","Proof","Review","Approval","Retry"],
    crave:["Order","Review","Prep","Dispatch","Delivery"]
  };
  function chapter(kind,s){
    return kind==="atg"
      ? ({draft:0,assigned:1,review:2,correction:1,approved:3,retry:4,sent:4})[s.phase]
      : ({plan:0,pending:1,rejected:1,scheduled:2,preparing:2,ready:3,transit:4,delivered:4})[s.days[s.day]||s.phase];
  }
  // Replay a fictional record through the same guards as manual actions.
  // Scrubbing back into a service day rewinds only that ticket.
  function seek(kind,s,target){
    if(!Number.isInteger(target)||target<0||target>=chapters[kind].length)return s;
    const from=chapter(kind,s);
    if(target===from)return s;
    let next=s;
    if(target<from || s.phase==="rejected"){
      if(kind==="atg")next={...start(kind),template:s.template};
      else if(target>=2 && s.phase==="active"){
        next={...s,days:s.days.map((d,i)=>i===s.day?"scheduled":d)};
      }else next={...start(kind),quantity:s.quantity,arabic:s.arabic};
    }
    for(let i=0;i<10 && chapter(kind,next)!==target;i++){
      const action=advance(kind,next);
      if(!action)break;
      next=step(kind,next,action);
    }
    return chapter(kind,next)===target?next:s;
  }
  function ledger(kind,s){
    if(kind==="atg"){
      const visible=publicView(kind,s);
      const attempts=s.phase==="sent"?2:s.notices;
      return [
        ["Field team",({draft:"Unassigned",assigned:"Proof requested",review:"Under review",correction:"Page missing"})[s.phase]||"Proof approved"],
        ["Client milestone",visible.clearance],
        ["Push attempts",attempts],["Inbox notices",visible.notices]
      ];
    }
    const labels={scheduled:"Scheduled",preparing:"Preparing",ready:"Ready",transit:"In transit",delivered:"Delivered"};
    return [["Meal plan",s.quantity*3+" meals"],...["Monday","Wednesday","Friday"].map((day,i)=>[day,labels[s.days[i]]||"No ticket"])];
  }
  return {start,step,advance,publicView,chapters,chapter,seek,ledger};
})();
if (typeof module !== "undefined") module.exports=Handoffs;

if (typeof document !== "undefined") (() => {
 const demo = document.querySelector("#handoff");
 const notes = document.querySelector("#flow-notes");
 const state = {atg:Handoffs.start("atg"),crave:Handoffs.start("crave")};
 let current = "atg";
 const play=document.querySelector("#roll");
 const histories={atg:[],crave:[]};
 let timer=null, inspectClient=false;
 const control = (id,label,primary=false)=>`<button data-event="${id}" class="${primary?"btn":"sm"}">${label}</button>`;
 const pane = (icon,title,main,fields,active=false)=>`<section class="view${active?" active-view":""}">
   <div class="view-label"><img src="media/${icon}.svg" alt="">${title}</div>
   <h4>${main}</h4>
   <dl>${fields.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join("")}</dl>
 </section>`;
 function scene(name,lead,actions,panels,log,tools){
   const freight=current==="atg",s=state[current],story=freight?"ATG Logistics":"Crave It";
   const actor=name.split(" / ")[1];
   return `<div class="cinema ${current}">
    <div class="story-left">
      <div><h3>${story}</h3><div class="scene-caption">${freight?"Freight clearance in Syria":"Meal subscriptions in Damascus"}</div></div>
      <div class="cue"><span class="scene-role">${name}</span><h4>${lead}</h4>
      <div class="options">${actions}${["draft","plan"].includes(s.phase)?`<button class="scene-jump" data-jump="${freight?4:3}">${freight?"Try a failed push":"Jump to dispatch"}</button>`:""}</div></div>
    </div>
    <div class="device">${freight?freightScreen(s,actor):foodScreen(s,actor)}</div>
   </div>
   <div class="deck">
    <div class="trail">${timeline(s)}</div>
    <dl class="ledger" aria-label="${freight?"Shipment and delivery counters":"Service tickets by day"}">${Handoffs.ledger(current,s).map(([field,value])=>`<div><dt>${field}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <div class="event-log">${log}</div>
    <div class="options flow-tools">${tools}</div>
   </div>
   <details class="compare"><summary>Compare all three interfaces</summary>
    <div class="views">${panels.join("")}</div>
    <div class="projection"><div><strong>Customer response</strong><p>${freight?"The client receives the milestone and inbox count. Staff notes and corrections stay internal.":"Each kitchen ticket belongs to a service day. Finishing one leaves the others untouched."}</p></div><pre>${JSON.stringify(Handoffs.publicView(current,s),null,2)}</pre></div>
   </details>
   <p class="disclosure">Interactive reconstruction with fictional records and illustrated scenes.</p>`;
 }
 const row=(k,v)=>`<div class="slip-row"><span>${k}</span><b>${v}</b></div>`;
 const phone=(title,body,switchText,ar=false)=>`<section class="phone" aria-labelledby="device-heading">
   <div class="earpiece"></div><div class="handset" dir="${ar?"rtl":"ltr"}" lang="${ar?"ar":"en"}">
   <div class="phone-head" id="device-heading">${title}</div>${body}</div>
   <button class="alternate" data-view="swap">${switchText}</button></section>`;
 function freightScreen(s,actor) {
   const client=Handoffs.publicView("atg",s),done=client.clearance==="Complete",p=s.phase;
   const pending=p==="draft",review=p==="review",returned=p==="correction";
   const n=s.returns+Number(review||done);
   if(inspectClient!==(actor==="Client"))return phone("Client app",
    `<h5>My shipment</h5><div class="phone-photo truck"></div>
     ${row("Reference",client.shipment)}${row("Clearance",client.clearance)}${row("Inbox",client.notices)}
     <div class="receipt-note">${done?"Clearance complete. Your shipment can proceed.":"Clearance in progress. No action needed."}</div>`,
    "View staff record");
   const title=done?"Notification worker":actor==="Manager"?"Manager portal":"Employee app";
   return phone(title,done?
    `<h5>Delivery log</h5>
     <div class="dispatch-mark">${p==="sent"?"Delivered":p==="retry"?"Retry due":"Queued"}</div>
     ${row("Event","AT-047")}${row("Inbox writes",s.notices)}${row("Push attempts",p==="sent"?2:s.notices)}
     <div class="receipt-note">${p==="retry"?"Push failed. Reuse this inbox entry.":p==="sent"?"Retry delivered. No second notice.":"The event and approval are saved together."}</div>`:
    `<h5>${pending?"Clearance desk":returned?"Correction":"Proof of cargo"}</h5>
     <div class="paper">
       <div class="paper-id">AT-047 &nbsp; / &nbsp; LATTAKIA</div>
       <strong>Packing list</strong>
       ${row("Olive oil","24 cases")}${row("Dried figs","12 cases")}${row("Manifest","36 cases")}
       <div class="stamp-doc">${pending?"Unassigned":returned?"Returned":review?"For review":s.returns?"Revised":"Assigned"}</div>
     </div>
     ${row("Submission",n||"None")}${row("Milestone","Locked")}
     <div class="receipt-note">${returned?"Staff only: attach the second page.":review&&s.returns?"Revised file received for review.":pending?"Assign the packing list to the field team.":review?"Check all pages before approval.":"Attach the packing list for review."}</div>`,
     "View as client");
 }
 function foodScreen(s,actor){
   const ar=s.arabic,days=["Monday","Wednesday","Friday"],localDays=["الاثنين","الأربعاء","الجمعة"];
   const tr=(en,arabic)=>ar?arabic:en;
   const ticket={scheduled:"Scheduled",preparing:"Preparing",ready:"Ready",transit:"In transit",delivered:"Delivered"};
   const arTicket={scheduled:"مجدول",preparing:"قيد التحضير",ready:"جاهز",transit:"في الطريق",delivered:"تم التوصيل"};
   const onCustomer=actor==="Customer";
   if(inspectClient!==onCustomer){
     return phone(tr("Crave It / Customer","كريف إت / العميل"),
      `<div class="phone-photo meal"></div><h5>${tr("Grilled chicken","دجاج مشوي")}</h5>
       ${s.days.length?s.days.map((d,i)=>row(ar?localDays[i]:days[i],(ar?arTicket:ticket)[d])).join("") :
        row(tr("Portions per day","الحصص يومياً"),s.quantity)+row(tr("Service days","أيام الخدمة"),3)+row(tr("Meals","الوجبات"),s.quantity*3)}
       <div class="receipt-note">${tr({plan:"Choose your portions, then send the request.",pending:"Waiting for owner approval.",rejected:"Request declined.",active:"Your three-day plan is active."}[s.phase],
       {plan:"اختر عدد الحصص ثم أرسل الطلب.",pending:"بانتظار الموافقة.",rejected:"تم رفض الطلب.",active:"اشتراكك لثلاثة أيام نشط."}[s.phase])}</div>`,
       "View kitchen ticket",ar);
   }
   const d=s.days[s.day];
   return phone(actor==="Owner"?"Owner console":"Kitchen and dispatch",
    `<h5>${d?days[s.day]:s.phase==="pending"?"New request":"Kitchen queue"}</h5>
     <div class="paper"><div class="paper-id">CRAVE IT / CI-082</div>
     <strong>${s.quantity} × Grilled chicken</strong>
     ${row("Plan",s.quantity*3+" meals")}${row("Tickets",s.days.length)}
     <div class="stamp-doc">${ticket[d]||"No ticket"}</div></div>
     ${s.days.map((v,i)=>row(days[i],ticket[v])).join("")||'<div class="receipt-note">Only an approved plan reaches the kitchen.</div>'}`,
    "View as customer");
 }
 function timeline(s){
   const pos=Handoffs.chapter(current,s);
   return `<ol aria-label="Jump to a story chapter">${Handoffs.chapters[current].map((label,i)=>`<li class="${i<pos?"passed":""}"><button data-chapter="${i}" ${pos===i?'aria-current="step"':""}>${label}${i===pos?'<span class="playhead"></span>':""}</button></li>`).join("")}</ol>
    <button data-back="true" ${histories[current].length?"":"disabled"}>Back one step</button>`;
 }
 function shipment(s) {
   const p=s.phase, done=["approved","retry","sent"].includes(p), file="Packing list";
   const table={
     draft:["Manager","Assign the clearance check","assign","Assign task","The admin portal has pinned this shipment to its original workflow. Assign the document check to unlock field work."],
     assigned:["Employee","Submit the packing list","submit","Submit proof","The task appears in the assigned employee’s app. The client sees the shipment milestone, not the internal task."],
     review:["Manager","Review the employee’s proof","approve","Approve proof","The employee submitted evidence. The next milestone stays locked until a manager approves it."],
     correction:["Employee","Replace the missing page","resubmit","Resubmit proof","The manager returned the document. The employee sees the correction request. The client’s public status has not changed."],
     approved:["Worker","Deliver the client update","notify","Simulate push failure","Approval unlocks the next milestone and saves an event in the same transaction. The client can see progress before push delivery."],
     retry:["Worker","Retry the notification","retry","Retry push","The inbox notice exists, but the simulated push failed. Retry delivery without reopening the task or duplicating the notice."],
     sent:["Client","One update, one inbox notice","reset","Run again","The push retry succeeded in this example. The approved document, shipment milestone and single inbox entry are unchanged."]
   };
   const [actor,headline,act,label,msg]=table[p];
   const task={draft:"Unassigned",assigned:"Proof required",review:"Awaiting review",correction:"Page missing"}[p]||"Approved";
   return scene("Shipment AT-047 / "+actor,headline,control(act,label,true)+(p==="review"?control("correct","Return proof"):""),[
     pane("device-desktop","Manager portal",task,[["Active shipment","Template "+s.pinned],["New shipments","Template "+s.template],["Corrections",s.returns]],actor==="Manager"),
     pane("device-mobile","Employee app",p==="draft"?"No assignment":file,[["Task",p==="draft"?"None":task],["Next milestone",done?"Unlocked":"Locked"],["Proof submissions",s.returns+Number(p==="review"||done)]],actor==="Employee"),
     pane("package","Client app",done?"Clearance complete":"Clearance pending",[["Staff notes","Not shared"],["Inbox notices",s.notices],["Push",p==="sent"?"Delivered":p==="retry"?"Retry due":done?"Queued":"None"]],done)
   ],msg,s.template===1?control("publish","Publish a new template")+"<span>Test a mid-shipment change.</span>":"<strong>Template 2 published.</strong> Only future shipments use it. AT-047 keeps template 1.");
 }
 function meal(s) {
   const d=s.days[s.day], key=d||s.phase, ar=s.arabic;
   const days=["Monday","Wednesday","Friday"], finished=s.days.filter(x=>x==="delivered").length;
   const stage={
     plan:["Customer","Build a three-day meal plan","request","Send request","Choose one or two portions per day. Switching the storefront to Arabic changes the language and reading direction, not the quantities."],
     pending:["Owner","Review the plan request","accept","Approve plan","The owner can approve or decline this pending request. It has not created any kitchen work yet."],
     rejected:["Customer","No kitchen work created","reset","Start again","The owner declined the request. No subscription or service days were created."],
     scheduled:["Kitchen","Prepare the selected day","prepare","Start prep","Approval created one subscription with three service days. Select a day to inspect its own work queue."],
     preparing:["Kitchen","Finish this meal","ready","Mark ready","The kitchen sees the dish, service day and quantity. It does not need the customer’s payment record."],
     ready:["Dispatch","Hand off to delivery","dispatch","Dispatch meal","The kitchen has finished. The meal is ready for dispatch, but the customer has not received it."],
     transit:["Delivery","Confirm the handoff","deliver","Confirm delivery","Delivery has started. The finished kitchen ticket stays ready while dispatch tracks the handoff."],
     delivered:["Owner",finished===3?"Three deliveries completed":"One service day completed",finished===3?"reset":"day"+s.days.findIndex(x=>x!=="delivered"),finished===3?"Run again":"Next unfinished day",finished===3?"All three days are complete. One plan produced three independent preparation and delivery records.":"This delivery is complete. Other days retain their own preparation and delivery states."]
   };
   const [actor,title,act,label,msg]=stage[key];
   const status={plan:"Draft",pending:"Pending",active:"Active",rejected:"Declined"}[s.phase];
   const localized=(en,arabic)=>ar?'<span lang="ar" dir="rtl">'+arabic+'</span>':en;
   const customer=pane("shopping-bag",localized("Storefront","واجهة الطلب"),localized("Grilled chicken","دجاج مشوي"),[
     [localized("Portions per day","الحصص يومياً"),s.quantity],[localized("Service days","أيام الخدمة"),3],
     [localized("Plan","الخطة"),localized(status,{plan:"مسودة",pending:"قيد المراجعة",active:"نشطة",rejected:"مرفوضة"}[s.phase])]
   ],actor==="Customer");
   const delivery={scheduled:"Scheduled",preparing:"Scheduled",ready:"Ready",transit:"Out for delivery",delivered:"Delivered"}[d]||"Not scheduled";
   const prep=d?["scheduled","preparing"].includes(d)?(d==="scheduled"?"Scheduled":"Preparing"):"Ready":"No ticket";
   const tools=control("language",ar?"English storefront":'<span lang="ar" dir="rtl">العربية</span>')+(s.phase==="plan"?control("portions",s.quantity===1?"Two portions per day":"One portion per day"):"")+
    (d?days.map((day,i)=>`<button class="sm" aria-pressed="${s.day===i}" data-event="day${i}">${day}</button>`).join(""):"");
   return scene("Plan CI-082 / "+actor,title,control(act,label,true)+(key==="pending"?control("reject","Decline plan"):""),[
     `<div class="store" dir="${ar?"rtl":"ltr"}">${customer}</div>`,
     pane("device-desktop","Owner console",status,[["Plan size",s.quantity*3+" meals"],["Service records",s.days.length],["Delivered",finished+" of "+s.days.length]],actor==="Owner"),
     pane("chef-hat","Kitchen and dispatch",d?days[s.day]:"No service day",[["Portions",d?s.quantity:0],["Kitchen",prep],["Delivery",delivery]],!!d)
   ],msg,tools);
 }
 function render(direction=0){
   const html=current==="atg"?shipment(state.atg):meal(state.crave);
   const oldX=demo.querySelector(".playhead")?.getBoundingClientRect().left;
   const moving=direction && !matchMedia("(prefers-reduced-motion: reduce)").matches;
   const timing={duration:220,easing:"cubic-bezier(.22,1,.36,1)"};
   if(!demo.querySelector(".cinema."+current)){
     demo.innerHTML=html;
   }else{
     const next=document.createElement("template");
     next.innerHTML=html;
     // Keep the photo, device, open comparison and unchanged controls mounted.
     for(const selector of [".cue",".phone",".trail",".ledger",".event-log",".flow-tools",".views",".projection"]){
       const before=demo.querySelector(selector), after=next.content.querySelector(selector);
       if(before.isEqualNode(after))continue;
       if(selector===".phone"){
         const record=before.querySelector(".handset");
         record.replaceWith(after.querySelector(".handset"));
         before.querySelector(".alternate").textContent=after.querySelector(".alternate").textContent;
         if(moving)before.querySelector(".handset").animate([
           {opacity:.55,transform:"translateX("+direction*10+"px)"},{opacity:1,transform:"none"}
         ],timing);
       }else before.replaceWith(after);
     }
   }
   const marker=demo.querySelector(".playhead");
   if(moving && oldX!=null){
     marker.getAnimations().forEach(a=>a.cancel());
     const offset=oldX-marker.getBoundingClientRect().left;
     if(offset)marker.animate([{transform:"translateX("+offset+"px)"},{transform:"none"}],timing);
   }
   const read=selector=>demo.querySelector(selector).textContent;
   const status=document.querySelector("#flow-speech");
   const role=document.createElement("span");
   role.textContent=read(".phone-head")+". ";
   role.lang=demo.querySelector(".handset").lang;
   status.replaceChildren(read(".scene-role")+". "+read(".cue h4")+". ",role,
     Handoffs.ledger(current,state[current]).map(pair=>pair.join(": ")).join(", ")+".");
   play.dataset.playing=String(!!timer);
   play.textContent=timer?"Pause story":Handoffs.advance(current,state[current])?"Play story":"Replay story";
 }
 function halt(){
   clearInterval(timer);timer=null;play.dataset.playing="false";
   play.textContent=Handoffs.advance(current,state[current])?"Play story":"Replay story";
 }
 function act(id,target){
   const before=state[current];
   const after=id==="seek"?Handoffs.seek(current,before,target):Handoffs.step(current,before,id);
   if(after===before)return;
   if(id==="reset") histories[current]=[];
   else histories[current].push(before);
   state[current]=after;
   if(id!=="language")inspectClient=false;
   const delta=Handoffs.chapter(current,after)-Handoffs.chapter(current,before);
   render(Math.sign(delta)||(id==="reset"?-1:1));
 }
 play.onclick=()=>{
   if(timer){halt();return}
   if(!Handoffs.advance(current,state[current]))act("reset");
   const tick=()=>{
     if(document.hidden||!Handoffs.advance(current,state[current])){halt();return}
     act(Handoffs.advance(current,state[current]));
     if(!Handoffs.advance(current,state[current])) halt();
   };
   timer=setInterval(tick,3400);
   tick();
 };
 document.addEventListener("visibilitychange",()=>{if(document.hidden)halt()});
 demo.addEventListener("focusin",()=>{if(timer)halt()});
 if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)halt();
 }).observe(demo);
 function showFlow(key,scroll=false){
   halt();inspectClient=false;
   current=key;
   document.querySelectorAll("[data-flow]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.flow===key));
   render();
   notes.innerHTML=key==="atg"?
    `<h3>One freight platform, six roles</h3>
     <p>I designed the mobile app and web administration portal around shared TypeScript contracts. An employee can submit assigned work, a manager can return it, and the client sees only permitted milestones.</p>
     ${metrics([["15+","Admin screens"],["54","RLS-protected tables"],["508","Backend assertions passed"],["93/93","Workflow tests passed"]])}
     <details><summary>Architecture and failure handling</summary>
     <p>React Native and Expo Web share validation. PostgreSQL checks the actor, assignment, object and version before it allows a change. The platform spans 30 migrations and 15 Edge Functions.</p>
     <p>Each shipment owns a snapshot of its milestones and task dependencies. Publishing or archiving a template does not change active work. A private vault tracks proof, correction and resubmission.</p>
     <p>One transaction records the approved change and its notification event. A separate worker resolves recipients, deduplicates inbox notices and tracks push retries.</p></details>
     ${refs([["Read the architecture",show+"case-studies/atg.md"]])}`:
    `<h3>From one order to daily service</h3>
     <p>I built Crave It from the Arabic and English storefront through owner review to kitchen preparation and delivery. A subscription stores the selected plan, not a pointer to a changing menu.</p>
     ${metrics([["2","Storefront languages"],["3","Preparation states"],["6","Delivery states"],["11","Focused checks passed"]])}
     <details><summary>Architecture and failure handling</summary>
     <p>React and TypeScript handle both reading directions. A Cloudflare Worker serves the application. Role checks and PostgreSQL policies separate commercial decisions from kitchen operations.</p>
     <p>Only an owner can approve a pending request. A database function produces dated meal items. Preparing and ready are kitchen states; delivery can also fail or be skipped independently.</p>
     <p>The published module checks cover translation parity, delivery times, owner permissions, request transitions and order snapshots. The example above shows the successful delivery path and a declined plan.</p></details>
     ${refs([["Visit Crave It","https://craveitsyria.com"],["Read the architecture",show+"case-studies/crave-it.md"]])}`;
   if(scroll){document.querySelector("#systems").scrollIntoView();document.querySelector("[data-flow][aria-pressed=true]").focus({preventScroll:true})}
 }
 function navigate(){
   const key=location.hash.slice(1);
   if(key==="atg"||key==="crave") showFlow(key,true);
 }
 document.querySelectorAll("[data-flow]").forEach(b=>b.onclick=()=>{
   showFlow(b.dataset.flow);
   if(location.hash!=="#"+current) history.pushState(null,"","#"+current);
 });
 document.addEventListener("click",e=>{
   const link=e.target.closest('a[href="#atg"],a[href="#crave"]');
   if(link&&link.hash===location.hash)navigate();
 });
 window.addEventListener("hashchange",navigate);
 demo.onclick=e=>{
   halt();
   const destination=e.target.closest("[data-chapter],[data-jump]");
   if(destination){
     const i=Number(destination.dataset.chapter??destination.dataset.jump);
     act("seek",i);
     const focus=destination.hasAttribute("data-jump")?".btn":'[data-chapter="'+i+'"]';
     demo.querySelector(focus).focus({preventScroll:true});return;
   }
   if(e.target.closest("[data-view]")){
     inspectClient=!inspectClient;render(inspectClient?1:-1);
     demo.querySelector("[data-view]").focus({preventScroll:true});return;
   }
   if(e.target.closest("[data-back]")&&histories[current].length){
     state[current]=histories[current].pop();inspectClient=false;render(-1);
     (demo.querySelector("[data-back]:enabled")||demo.querySelector("[aria-current]")).focus({preventScroll:true});return;
   }
   const btn=e.target.closest("[data-event]");
   if(!btn)return;
   const id=btn.dataset.event;
   act(id);
   const target=demo.querySelector('[data-event="'+id+'"]')||demo.querySelector(".btn");
   target.focus({preventScroll:true});
   const box=target.getBoundingClientRect();
   if(box.top<0||box.bottom>innerHeight) target.scrollIntoView({block:"center"});
 };
 document.querySelector("#restart-flow").onclick=()=>{halt();act("reset")};
 showFlow("atg");navigate();
})();

