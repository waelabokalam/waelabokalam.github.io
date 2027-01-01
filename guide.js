"use strict";
// Local retrieval only: answers are excerpts of the same reviewed project records as the catalog.
function guideMatches(question, records) {
  const aliases = {
    clinical:"clinical medical healthcare hospital patient charts rag retrieval multi-agent كلينيكال طب طبي",
    qwen:"reliability retries recovery mcp sdk local qwen3 tools",
    fit:"padel court booking sports scheduling بادل حجز",
    credits:"classpass credits partner check-in membership",
    nexus:"sse stream streaming retry multilingual chatbot Turkish support capstone whatsapp calendar clinic شات",
    architecture:"case studies diagrams logs production systems architecture",
    tqen:"rag ocr invoices receipt restaurant food arabic invoice فواتير مطعم",
    atg:"logistics workflow shipments freight rls permissions customs شحن",
    fraud:"smote fraud recall banking احتيال", vision:"plant disease vision image cnn leaf",
    crave:"meals kitchen deliveries subscriptions orders مطبخ", churn:"telecom churn",
    trend:"trading trends websocket telegram", news:"nlp arabic sentiment news اخبار",
    zabouni:"loyalty rewards stamps merchant cafe wallet"
  };
  const words = s => s.toLowerCase().match(/[\p{L}\d]+/gu) || [];
  const ignore = new Set(words("and for how all any are tell which what have does with work about from the that can has did show your you use uses built projects project make his into explain know was this stack why where proof tests results data"));
  const tokens = [...new Set(words(question).filter(w => w.length>1&&!ignore.has(w)))];
  return records.map(p=>{
    const title = words(p[1]), keys=words(aliases[p[0]]||""), meta=words(p.slice(2,5).join(" "));
    const featured=tokens.length===1 && tokens[0]==="chatbot" && p[0]==="nexus";
    const score=tokens.reduce((s,t)=>s+(title.includes(t)?9:keys.includes(t)?6:meta.includes(t)?3:0),featured?10:0);
    return {p,score};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
    .filter((x,i,ranked)=>x.score>=ranked[0].score*0.6).map(x=>x.p);
}
if(typeof module!=="undefined") module.exports=guideMatches;
if(typeof document!=="undefined") (()=>{
  const form=$("#chat-form"), input=$("#chat-input"), log=$("#chat-log"), suggestions=$("#chat-suggestions");
  const starters=[
    "بدي بادل بكرا بالمزة الساعة ٧ لمدة ساعة، نحنا ٤",
    "Book padel tomorrow at 7 pm in Mezzeh for 90 minutes, 4 players.",
    "Football in Malki tomorrow at 7 pm for 60 minutes, 10 players."
  ];
  const prompts=["How does ClinicalBridge handle failures?", "Show me Arabic OCR results", "Which projects use Python?"];
  let mode="nexus",draft,previous;
  const intro=$("#guide-intro").textContent;
  const originalLinks=$("#guide-links").innerHTML;
  function element(tag,text,cls){
    const node=document.createElement(tag);node.textContent=text;node.className=cls||"";return node;
  }
  function bubble(text,mine=false){
    const b=element("div",text,mine?"bubble mine":"bubble");
    b.dir="auto"; log.append(b);
    while(log.children.length>24)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
    return b;
  }
  function options(list){
    suggestions.replaceChildren();
    for(const text of list){
      const option=element("button",text);
      option.dir="auto";
      option.onclick=()=>["Start over","حجز جديد"].includes(text)?reset():send(text);
      suggestions.append(option);
    }
  }
  function reset(){
    draft=previous=undefined;
    input.value="";log.replaceChildren();
    $("#chat-debug").replaceChildren();$("#chat-inspector").hidden=true;$("#chat-inspector").open=false;
    $("#nx-fail").checked=false;
    if(mode==="nexus"){
      $("#nx-intent").textContent="Waiting for a message";
      $("#nx-memory").textContent="No pending request";
      $("#nx-calendar").textContent="0 simulated writes";
      bubble("Welcome to the clinic. Ask about our hours or choose a checkup time for next week.");
      options(NexusDemo.starts);
      return;
    }
    const book=mode==="book";
    bubble(book?"Which court are you looking for?\nشو حابب تلعب؟":"Ask about a project, language or tool. I’ll find the relevant project notes and links.");
    options(book?starters:prompts);
  }
  function change(next){
    const book=next==="book",nexus=next==="nexus";mode=next;
    for(const b of $("#guide-mode").children)b.setAttribute("aria-pressed",b.dataset.mode===mode);
    $("#guide-title").textContent=nexus?"Nexus chatbot":book?"FitCircle chatbot":"Ask about my work";
    $("#guide-intro").textContent=nexus?intro:book?"Ask for a court in Arabic or English. Try leaving out AM or PM and see what the assistant remembers.":"Search the engineering notes behind my projects. Ask about a design choice, a test result or a technology.";
    $("#nexus-route").hidden=!nexus;
    $("#guide-art").hidden=nexus;
    if(!nexus)$("#guide-art").src=book?"media/court.webp":"media/instrument.webp";
    $("#guide-art").alt=book?"A miniature glass padel court with an orange service box":"An exploded view of a layered instrument";
    $("#guide-links").innerHTML=nexus?originalLinks:book?'<a class="link" href="https://github.com/waelabokalam/fitcircle-booking-assistant">View source</a>':'<a class="link" href="#skills">All projects</a>';
    $("#guide-scope").textContent=nexus?"Interactive simulation with sample clinic data. No live AI or calendar access.":book?"Offline rules. Mock availability in Damascus. No reservations.":"Local keyword search over portfolio notes. No external model.";
    $("#chat-inspector summary").textContent=nexus?"Inspect the simulated event stream":"Inspect the booking decision";
    input.placeholder=nexus?"Message Nexus":book?"Type a booking request":"Ask about a project";
    reset();
  }
  function ask(text){
    const list=guideMatches(text,projects);
    const follow=/\b(it|its|more|stack|tests?|results?|evidence|built|architecture|why|how|tech)\b/i.test(text);
    if(!list.length && previous && follow)list.push(previous);
    if(!list.length){
      bubble("I couldn’t match that to a project. Try a name like Nexus, or a topic like MLOps.");
      options(prompts);return;
    }
    const p=previous=list[0];
    const field=/\b(stack|tech|technologies|frameworks?|languages?)\b/i.test(text)?4:/\b(results?|tests?|metrics?|evidence|accuracy|recall|proof|benchmark)\b/i.test(text)?7:6;
    const answer=bubble(list.length>1&&/\b(which|list|projects)\b/i.test(text)
      ?"Matching projects: "+list.map(item=>item[1]).join(", ")+"."
      :p[1]+": "+p[field]);
    const links=element("div","","guide-results");
    for(const [id,title] of list){
      const b=element("button",title,"walk");b.dataset.detail=id;links.append(b);
    }
    if(p[8].length){
      const reference=field===7&&p[8].find(([label])=>/results|evaluation|test messages|verification/i.test(label))||p[8][0];
      const a=element("a",reference[0],"walk");a.href=reference[1];a.target="_blank";a.rel="noopener";links.append(a);
    }
    answer.append(links);log.scrollTop=log.scrollHeight;
    options(["Stack","Results","How was it built?"].filter((_,i)=>[4,7,6][i]!==field));
  }
  async function send(text){
    text=text.trim();if(!text||input.disabled)return;
    input.value="";bubble(text,true);
    if(mode==="work"){ask(text);return}
    if(mode==="nexus"){
      const r=NexusDemo.turn(text,draft,$("#nx-fail").checked);
      draft=r.state;
      bubble(r.reply);options(r.suggestions);
      $("#nx-intent").textContent={casual_chat:"Conversation",knowledge_query:"Retrieval · Clinic hours",scheduling:"Scheduling"}[r.intent];
      $("#nx-memory").textContent="Turn "+draft.turns+" · "+(r.slot||"No selected time");
      $("#nx-calendar").textContent=({idle:"Idle",awaiting_details:"Choosing a time",awaiting_confirmation:"Awaiting confirmation",failed:"Write failed",cancelled:"Cancelled",created:"Confirmed"})[draft.status]+" · "+r.writes+" simulated write"+(r.writes?"":"s");
      $("#chat-inspector").hidden=false;
      $("#chat-debug").replaceChildren(element("pre",r.events.map(e=>e==="intent.detected"?e+" → "+r.intent:e).join("\n")));
      return;
    }
    input.disabled=true;
    try{
      const turn=await fitBooking(text,draft);
      if(mode!=="book")return;
      draft=turn.draft;
      const r=turn.result;
      bubble(r.reply);
      const short=draft.arabic;
      const extra=draft.ambiguousTime && r.clarification_field==="start_time"?
        (short?["الصبح","المسا"]:["AM","PM"]):r.suggestions?.length?r.suggestions:
        ({duration:["60","90"],number_of_players:["2","4"],sport:["Padel","Football"],area:["Mezzeh","Dummar"],date:["Tomorrow","Friday"],start_time:["7 pm","8 pm"]})[r.clarification_field];
      options(extra|| (short?["حجز جديد"]:["Start over"]));
      $("#chat-inspector").hidden=false;
      $("#chat-debug").replaceChildren(element("strong",r.status),element("pre",JSON.stringify({request:r.request,evidence:r.trace.evidence,checks:r.trace.checks},null,2)));
    }catch{
      bubble("That request didn’t parse. Try a shorter message or reset the conversation.");
      $("#chat-inspector").hidden=true;
    }finally{input.disabled=false}
  }
  form.onsubmit=async e=>{e.preventDefault();await send(input.value);input.focus({preventScroll:true})};
  $("#clear-chat").onclick=reset;
  for(const b of $("#guide-mode").children)b.onclick=()=>{
    if(mode===b.dataset.mode)return;
    change(b.dataset.mode);history.replaceState(null,"",mode==="nexus"?"#chatbot":"#ask");
  };
  function route(){
    const next={"#ask":"work","#chatbot":"nexus","#nexus":"nexus","#fitcircle":"book"}[location.hash];
    if(!next)return;
    if(mode!==next)change(next);
    $("#chatbot").scrollIntoView({block:"start"});
  }
  reset();route();window.addEventListener("hashchange",route);
  window.addEventListener("pageshow",route);
  document.addEventListener("click",e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link && link.hash===location.hash)route();
  });
})();
