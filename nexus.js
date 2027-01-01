"use strict";
// Scripted browser companion to the Nexus capstone. No real reservations or stored messages.
const NexusDemo = (() => {
  const starts = ["Book a dental checkup next week", "شو أوقات الدوام؟", "Randevu almak istiyorum"];
  const copy = {
    en: {
      slots:["Tuesday 10:30","Thursday 15:00"], actions:["Confirm","Cancel"], hours:"What are your hours?",
      open:"The clinic takes appointments Monday to Friday, with start times from 10:00 to 17:00, Istanbul time.",
      choose:"Which one-hour checkup works next week? These are the two sample openings in Istanbul time.",
      check:"Confirm this one-hour checkup for next week (Istanbul time)?",
      cancel:"I dropped the proposal. Nothing was booked.", fail:"Calendar didn’t confirm the request. Nothing was booked. Turn off the outage and choose a time to try again.",
      done:"Confirmed on the demo calendar", already:"Already booked in this demo. I haven’t created another event.",
      none:"There’s no pending time to confirm. Pick a slot first.", unknown:"I can show the clinic’s hours or help you book a sample checkup."
    },
    ar: {
      slots:["الثلاثاء ١٠:٣٠","الخميس ١٥:٠٠"], actions:["نعم","إلغاء"], hours:"شو أوقات الدوام؟",
      open:"العيادة بتستقبل مواعيد من الاثنين للجمعة، من الساعة ١٠ صباحاً لحد ٥ المسا بتوقيت إسطنبول.",
      choose:"أي موعد بناسبك الأسبوع الجاي؟ مدة الفحص ساعة والمواعيد بتوقيت إسطنبول.",
      check:"أكّد موعد الفحص للأسبوع الجاي؟ المدة ساعة بتوقيت إسطنبول.",
      cancel:"ألغيت الطلب، ما تم أي حجز.", fail:"تعذّر تأكيد الموعد من التقويم. ما تم الحجز. أوقف محاكاة العطل واختار الموعد من جديد.",
      done:"تم الحجز بالتقويم التجريبي", already:"الموعد محجوز بالتقويم التجريبي. ما كرّرت الحجز.",
      none:"ما في موعد بانتظار التأكيد. اختار الوقت أولاً.", unknown:"فيني أعطيك أوقات الدوام أو ساعدك بحجز موعد فحص تجريبي."
    },
    tr: {
      slots:["Salı 10:30","Perşembe 15:00"], actions:["Evet","İptal"], hours:"Çalışma saatleriniz nedir?",
      open:"Klinikte hafta içi randevular İstanbul saatiyle 10:00 ile 17:00 arasında başlar.",
      choose:"Gelecek hafta hangi saat uygun? Muayene bir saat sürüyor. Saatler İstanbul saatidir.",
      check:"Gelecek hafta için bir saatlik randevuyu onaylıyor musunuz? Saat İstanbul saatidir.",
      cancel:"İsteği iptal ettim. Randevu oluşturulmadı.", fail:"Takvim onay vermedi. Randevu oluşturulmadı. Kesinti simülasyonunu kapatıp tekrar bir saat seçin.",
      done:"Demo takviminde onaylandı", already:"Demo randevusu zaten kayıtlı. İkinci bir kayıt oluşturmadım.",
      none:"Onay bekleyen bir saat yok. Önce bir saat seçin.", unknown:"Kliniğin çalışma saatlerini gösterebilir veya örnek bir randevu oluşturabilirim."
    }
  };
  function turn(message, prior={}, outage=false) {
    const raw=message.trim().replace(/[.!؟?،,]+$/u,"").trim();
    const text=raw.toLowerCase().replace(/i\u0307/g,"i").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
    const lang=/[\u0621-\u064a]/.test(text)?"ar":/randevu|evet|iptal|saat|merhaba|hayır|onay|salı|perşembe|[şğıçüö]/.test(text)?"tr":
      /[a-z]/.test(text)?"en":prior.lang||"en";
    const c=copy[lang], state={status:"idle",slot:null,...prior,lang,turns:(prior.turns||0)+1};
    const pending=state.status==="awaiting_confirmation", created=state.status==="created";
    const confirm=/^(yes|confirm|yes please|نعم|تأكيد|اي|تمام|evet|onaylıyorum)$/.test(text);
    const cancel=/^(cancel|no|no thanks|إلغاء|الغاء|لا|iptal|hayır)$/.test(text);
    const hours=/hours|open|close|دوام|أوقات|اوقات|saatler/.test(text);
    const slot=[/^(?:(?:tuesday|الثلاثاء|salı) )?10:30(?: am)?$/, /^(?:(?:thursday|الخميس|perşembe) )?(?:15:00|3(?::00)?\s*pm)(?: please)?$/].findIndex(re=>re.test(text));
    const schedule=/book|checkup|appointment|randevu|حجز|موعد|احجز|tuesday|thursday/.test(text);
    let intent="casual_chat",reply=c.unknown;
    if(hours){
      intent="knowledge_query";reply=c.open;
    }else if(created){
      intent="scheduling";reply=c.already;
    }else if(cancel){
      intent="scheduling";state.status="cancelled";state.slot=null;reply=c.cancel;
    }else if(confirm && pending){
      intent="scheduling";
      if(outage){state.status="failed";state.slot=null;reply=c.fail}
      else{state.status="created";reply=c.done+": "+c.slots[state.slot]+"."}
    }else if(slot>=0){
      intent="scheduling";state.slot=slot;state.status="awaiting_confirmation";reply=c.slots[slot]+"\n"+c.check;
    }else if(confirm || schedule || /\d/.test(text)){
      intent="scheduling";state.status="awaiting_details";state.slot=null;reply=confirm?c.none:c.choose;
    }
    const suggestions=state.status==="awaiting_confirmation"?[...c.actions,c.hours]:
      state.status==="created"?[c.hours]:state.status==="idle"&&hours?[starts[0],starts[2]]:c.slots;
    const events=["request.started","request.validated","memory.loaded","intent.detected"];
    if(intent==="knowledge_query")events.push("retrieval.started","retrieval.completed");
    events.push("response.started","response.delta","response.completed");
    return {state,intent,reply,suggestions,events,writes:Number(state.status==="created"),slot:copy.en.slots[state.slot]||null};
  }
  return {starts,turn};
})();
if(typeof module!=="undefined") module.exports=NexusDemo;
