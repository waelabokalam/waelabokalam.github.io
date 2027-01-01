// Browser build of https://github.com/waelabokalam/fitcircle-booking-assistant/tree/3ce785c4392dc0c931734bb7c8cc4f99d24c6cf2/src
// Local booking logic only; no provider, server or session storage.
"use strict";
const fitBooking = (() => {
const modules = {};
modules['types'] = (() => {
const FIELDS = ['sport','area','date','start_time','duration','number_of_players']         ;

return {FIELDS};
})();
modules['time'] = (() => {

const ZONE = 'Asia/Damascus';
const MIN_DURATION_MINUTES = 15;
const formatter = new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function localParts(now     ) {
  const p = Object.fromEntries(formatter.formatToParts(now).map(x=>[x.type,x.value]));
  return {date:`${p.year}-${p.month}-${p.day}`, minute:Number(p.hour)*60+Number(p.minute), second:Number(p.second)};
}
function addDays(date       ,n       )        {
  const d=new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10);
}
function dayDistance(a       ,b       )        {return (Date.parse(`${a}T00:00:00Z`)-Date.parse(`${b}T00:00:00Z`))/86400000;}
function hhmm(m       )        {return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;}
function digits(s       )        {return s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));}
function normalizeText(s       )        {return digits(s).normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').trim();}
const DAYS = [ /\bsunday\b|الاحد/, /\bmonday\b|الاثنين|الاثنين/, /\btuesday\b|الثلاثاء|التلاتا/, /\bwednesday\b|الاربعاء/, /\bthursday\b|الخميس/, /\bfriday\b|الجمعة|الجمعه/, /\bsaturday\b|السبت/ ];
function resolveDate(raw            ,now     )             {
  if(!raw) return null;
  const t=normalizeText(raw), today=localParts(now).date;
  if(/^\d{4}-\d{2}-\d{2}$/.test(t)){const d=new Date(`${t}T00:00:00Z`);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===t?t:null;}
  if(/day after (?:tomorrow|tmw|tmr|2moro)|بعد\s*(?:بكرا|بكره|بكرة|غد)/.test(t))return addDays(today,2);
  if(/\b(?:tomorrow|tmw|tmr|2moro)\b|بكرا|بكره|بكرة|غد/.test(t))return addDays(today,1);
  if(/\byesterday\b|امبارح|مبارح|البارحة|امس/.test(t))return addDays(today,-1);
  if(/\btoday\b|\btonight\b|اليوم|هالليلة|الليلة/.test(t))return today;
  const m=t.match(/(?:\bin\s+(\d+)\s+days?\b|بعد\s+(\d+)\s+(?:ايام|يوم))/); if(m){const n=Number(m[1]??m[2]);return n<=365?addDays(today,n):null;}
  const weekday=DAYS.findIndex(x=>x.test(t));
  if(weekday>=0){const current=new Date(`${today}T00:00:00Z`).getUTCDay();let offset=(weekday-current+7)%7;if(/\bnext\b|الجاي|القادم/.test(t)&&offset===0)offset=7;return addDays(today,offset);}
  return null;
}
const AM = /\ba\.?m\.?\b|in the morning|الصبح|صباح|صبح/;
const PM = /\bp\.?m\.?\b|in the evening|tonight|المسا|مساء|مسا|عشية|بالليل|الليل/;
function clockReading(text       ) {
  // An ISO date is not a clock reading, even when a model quotes a whole clause.
  const m=text.replace(/\b\d{4}-\d{2}-\d{2}\b/g,'').match(/(?:^|[^\d:])(\d{1,2})(?::(\d{2}))?(?![\d:])/);
  if(!m)return null;
  const hour=Number(m[1]), minute=Number(m[2]??0);
  return {hour,minute,uses24HourForm:m[1].startsWith('0')||m[1].length===2&&m[2]!==undefined};
}
function ambiguousClock(raw            )                                  {
  if(!raw)return null;
  const t=normalizeText(raw), reading=clockReading(t);
  if(!reading||reading.hour<1||reading.hour>12||reading.minute>59||reading.uses24HourForm||AM.test(t)||PM.test(t))return null;
  return {hour:reading.hour,minute:reading.minute};
}
function timePeriod(raw       )                {
  const t=normalizeText(raw).replace(/[.!?؟]+$/,'');
  if(/^(?:a\.?m|الصبح|صباحا?|صبح|بالصبح)$/.test(t))return 'am';
  if(/^(?:p\.?m|المسا|مساء|مسا|بالليل|الليل|بالمسا)$/.test(t))return 'pm';
  return null;
}
function resolveTime(raw            )                  {
  if(!raw)return null;const t=normalizeText(raw);
  const pm=PM.test(t), am=AM.test(t), reading=clockReading(t);
  if(pm&&am)return null;
  if(reading){
    const {hour,minute}=reading;
    if(hour>23||minute>59)return null;
    if(pm||am){
      if(hour<1||hour>12)return null;
      return {kind:'exact',minute:(hour%12+(pm?12:0))*60+minute};
    }
    if(ambiguousClock(t))return null;
    return {kind:'exact',minute:hour*60+minute};
  }
  if(/evening|tonight|المسا|مساء|بالليل|الليل/.test(t))return {kind:'window',start:17*60,end:23*60};
  if(/morning|الصبح|صباح/.test(t))return {kind:'window',start:8*60,end:12*60};
  if(/afternoon|بعد الظهر|العصر/.test(t))return {kind:'window',start:12*60,end:17*60};
  if(/any time|anytime|اي وقت/.test(t))return {kind:'window',start:0,end:1440};
  if(/\bnoon\b|الظهر/.test(t))return {kind:'exact',minute:720};
  return null;
}
function resolveDuration(raw            )             {
  if(!raw)return null;const t=normalizeText(raw);let v            =null;
  if(/ساعة ونص|ساعه ونص|ساعة ونصف|an hour and a half/.test(t))v=90;
  else if(/نص ساعة|نصف ساعة|half an hour/.test(t))v=30;
  else if(/ساعتين|ساعتان|two hours/.test(t))v=120;
  else {const m=t.match(/(-?\d+(?:\.\d+)?)\s*(hours?|hrs?|h\b|ساع(?:ة|ه|ات)|minutes?|mins?|m\b|دقيق(?:ة|ه)|دقائق|دقايق)/);if(m)v=Number(m[1])*(/^(h|ساع)/.test(m[2])?60:1);else if(/an hour|one hour|لمدة ساعة|لمده ساعه|ساعة|ساعه/.test(t))v=60;}
  return v!==null&&Number.isInteger(v)&&v>=MIN_DURATION_MINUTES&&v<=240?v:null;
}
function resolvePlayers(raw            )             {
  if(!raw)return null;
  const t=normalizeText(raw), n=t.match(/-?\d+(?:\.\d+)?/);
  const words                      ={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,واحد:1,اتنين:2,اثنين:2,تنين:2,ثلاثة:3,تلاتة:3,اربعة:4,اربع:4,خمسة:5,ستة:6,سبعة:7,ثمانية:8,تمانية:8,تسعة:9,عشرة:10};
  const word=t.split(/[^\p{L}]+/u).find(token=>Object.hasOwn(words,token));
  const value=n?Number(n[0]):word===undefined?undefined:words[word];
  return value!==undefined&&Number.isInteger(value)&&value>=1&&value<=100?value:null;
}

return {ZONE,MIN_DURATION_MINUTES,localParts,addDays,dayDistance,hhmm,digits,normalizeText,resolveDate,ambiguousClock,timePeriod,resolveTime,resolveDuration,resolvePlayers};
})();
modules['intent'] = (() => {
const {FIELDS} = modules['types'];

const {normalizeText, resolveDuration, resolvePlayers, resolveTime, timePeriod} = modules['time'];
const SPORTS                  =[['padel',/\b(?:padel|padle|paddle)\b|بادل|باديل|بـادل/iu],['football',/\bfootball\b|\bsoccer\b|كرة\s*قدم|كورة\s*قدم|فوتبول|ملعب\s*قدم/iu],['basketball',/\bbasketball\b|كرة\s*سلة|كرة\s*السلة|باسكت|سلة/iu],['tennis',/\btennis\b|تنس/iu]];
const AREAS                =[['mezzeh',/\b(?:mezzeh|mazzeh|mezze|mazze|mezzeh)\b|(?:بال|ال)?مز[ةه]/iu],['malki',/\b(?:al[ -]?)?malki\b|(?:بال|ال)?مالكي/iu],['abu_rummaneh',/\b(?:abu|abo|abou)\s*r[ou]mm?an(?:eh|ah|a|e)\b|[اأإ]بو\s*رم[اأ]ن[ةه]/iu],['kafr_souseh',/\bkafr\s*s[ou]+s(?:eh|ah|a)\b|كفر\s*سوس[ةه]/iu],['dummar',/\b(?:dummar|damar|dummer)\b|دمر/iu],['baramkeh',/\b(?:baramkeh|baramke|baramika)\b|برامك[ةه]/iu],['adawi',/\b(?:adawi|aadawi|addawi)\b|(?:بال|ال)?عدوي/iu],['al_wahda',/\b(?:al[ -]?)?wahd[ae](?:\s+sports\s+club)?\b|(?:نادي\s*)?الوحدة/iu],['any',/\b(?:any area|anywhere|any neighborhood)\b|[اأ]ي\s*(?:منطقة|مكان)|وين\s*ما\s*كان/iu]];
function sportOf(raw            )            {return raw?SPORTS.find(([,r])=>r.test(raw))?.[0]??null:null;}
function areaOf(raw            )           {
  if(!raw)return null;
  if(/^(?:any|اي)$/.test(normalizeText(raw)))return 'any';
  return AREAS.find(([,r])=>r.test(raw))?.[0]??null;
}
function languageOf(message       )          {const ar=/[\u0621-\u064a]/.test(message);const en=/[a-z]/i.test(message);return ar&&en?'mixed':ar?'ar':'en';}
function arabicReply(message       )         {const ar=message.match(/[\u0621-\u064a]+/g)?.length??0;const en=message.match(/[a-z]+/gi)?.length??0;return ar>0&&ar>=en;}
function emptyRaw()           {return Object.fromEntries(FIELDS.map(k=>[k,null]))             ;}
const NUMERALS='0-9٠-٩۰-۹';
const N=`[${NUMERALS}]`;
const CLOCK_EDGE=`[${NUMERALS}:]`;
const PERIOD='(?:a\\.?m\\.?|p\\.?m\\.?|in the morning|in the evening|tonight|بالمسا|المسا|مساء|مسا|بالصبح|الصبح|صباح|بالليل)(?![a-z])';
const patterns                                               ={
  date:[new RegExp(`${N}{4}-${N}{2}-${N}{2}`,'u'), /day after (?:tomorrow|tmw|tmr|2moro)|بعد\s*(?:بكرا|بكره|بكرة|غد)/iu,new RegExp(`(?:in\\s+${N}+\\s+days?\\b|بعد\\s+${N}+\\s+(?:[اأإ]يام|يوم))`,'iu'),/\b(?:tomorrow|tmw|tmr|2moro|today|yesterday|tonight|(?:this |next )?weekend|next week)\b|بكرا|بكره|بكرة|غد[اً]?|اليوم|هالليلة|الليلة|مبارح|امبارح|[اأ]مس|البارحة|نهاية الأسبوع|الأسبوع الجاي/iu,/(?:\b(?:next|this)\s+)?\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|(?:ال[اأ]حد|ال[اإ]ثنين|الثلاثاء|التلاتا|ال[اأ]ربعاء|الخميس|الجمع[ةه]|السبت)(?:\s+(?:الجاي|القادم))?/iu],
  start_time:[
    new RegExp(`(?:\\bat\\s+|الساعة\\s*|الساعه\\s*|ع\\s*)${N}{1,2}(?::${N}{2})?(?:\\s*${PERIOD})?(?!${CLOCK_EDGE})`,'iu'),
    new RegExp(`(?<!${CLOCK_EDGE})${N}{1,2}:${N}{2}(?:\\s*${PERIOD})?(?!${CLOCK_EDGE})`,'iu'),
    new RegExp(`(?<!${CLOCK_EDGE})${N}{1,2}\\s*${PERIOD}`,'iu'),
    /\b(?:evening|morning|afternoon|tonight|noon|any time|anytime)\b|بعد الظهر|العصر|المسا|مساء|الصبح|صباح|بالليل|الظهر|[اأ]ي وقت/iu
  ],
  duration:[/ساعة ونص(?:ف)?|ساعه ونص|نص ساعة|نصف ساعة|an hour and a half|half an hour|ساعتين|ساعتان|\btwo hours\b/iu,new RegExp(`-?${N}+(?:[.]${N}+)?\\s*(?:hours?\\b|hrs?\\b|h\\b|minutes?\\b|mins?\\b|m\\b|ساع(?:ة|ه|ات)|دقيق(?:ة|ه)|دقائق|دقايق)`,'iu'),/\b(?:an|one) hour\b|(?:ل?مد[ةه]|مدتها)\s*ساع[ةه]|لساعة(?!\s*[0-9٠-٩۰-۹])/iu],
  number_of_players:[new RegExp(`(?:(?:نحنا|نحن|احنا|إحنا|عددنا|عدد اللاعبين|we are|we're)\\s*-?${N}+(?:\\.${N}+)?|(?<!${N})-?${N}+(?:\\.${N}+)?\\s*(?:people|players?|persons?|ppl|اشخاص|[اأ]شخاص|لاعب(?:ين|ون)?|شباب|أفراد|افراد))`,'iu'),/\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:people|players?)\b|(?:نحنا|نحن|احنا)\s*(?:اربعة|أربعة|اربع|اتنين|اثنين|تنين|ثلاثة|تلاتة|خمسة|ستة|سبعة|تمانية|تسعة|عشرة)/iu]
};
const FIELD_PATTERNS                        = {
  sport:SPORTS.map(([,pattern])=>pattern),
  area:AREAS.map(([,pattern])=>pattern),
  ...patterns
};
const CORRECTION = /\b(?:actually|instead(?!\s+of)|rather|make it|change|switch to|correction|sorry)\b|خلينا|خلّينا|خليني|غي[ّ]?ر|قصدي|بدل ما|(?:^|[\s،,])لا[،,\s]/giu;
const FRESH_BOOKING = /\b(?:(?:new|another) (?:booking|reservation)|book (?:another|again)|start (?:over|a new booking)|reset(?: chat)?)\b|حجز (?:جديد|تاني|ثاني)|[اأإ]?حجز (?:كمان|من جديد)|نبلش من جديد|نبدأ من جديد/iu;
function isCorrection(message       )         {return message.search(CORRECTION)>=0;}
function startsNewBooking(message       )         {return FRESH_BOOKING.test(message);}
function opensBooking(message       )         {
  return /\b(?:book|reserve|reservation|booking)\b|احجز|أحجز|حجز/iu.test(message);
}

function shortEvidence(field      , phrase       )             {
  const clean=phrase.trim().replace(/[.!?؟]+$/u,'');
  const normalized=normalizeText(clean);
  if(field==='area' && /^(?:any|اي)$/.test(normalized))return clean;
  if(field==='number_of_players' && /^(?:\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|واحد|اتنين|اثنين|تنين|ثلاثة|تلاتة|اربعة|اربع|خمسة|ستة|سبعة|ثمانية|تمانية|تسعة|عشرة)$/.test(normalized))return clean;
  if(field==='duration' && /^(?:\d{1,3}|ساعة|ساعه)$/.test(normalized))return clean;
  if(field==='start_time' && /^\d{1,2}(?::\d{2})?$/.test(normalized))return clean;
  return null;
}

function valueKey(field      ,value       )        {
  const normalized=normalizeText(value);
  switch(field){
    case 'sport': return sportOf(value)??normalized;
    case 'area': return areaOf(value)??normalized;
    case 'date': return /^(?:tomorrow|tmw|tmr|2moro|بكرا|بكره|بكرة|غد[ا]?)$/.test(normalized)?'tomorrow':normalized;
    case 'start_time': return JSON.stringify(resolveTime(value)??normalized);
    case 'duration': return String(resolveDuration(value)??normalized);
    case 'number_of_players': return String(resolvePlayers(value)??normalized);
  }
}

function recognizeTurn(message       ,context                   ) {
  const raw=emptyRaw();
  const ambiguous        =[];
  const revisions=[...message.matchAll(CORRECTION)];
  const lastRevision=revisions.at(-1);
  const correctionEnd=lastRevision ? lastRevision.index+lastRevision[0].length : 0;
  const choices=message.split(/\s+(?:or|أو|او|ولا)\s+/iu);
  const candidates                                              = {sport:[],area:[],date:[],start_time:[],duration:[],number_of_players:[]};
  for(const field of FIELDS){
    const spans                                         =[];
    // More specific patterns come first, e.g. “day after tomorrow” before “tomorrow”.
    for(const pattern of FIELD_PATTERNS[field]){
      for(const match of message.matchAll(new RegExp(pattern.source,pattern.flags+'g'))){
        const start=match.index, end=start+match[0].length;
        if(match[0].length<=160 && !spans.some(span=>start<span.end && end>span.start))spans.push({value:match[0],start,end});
      }
    }
    candidates[field]=spans;
  }
  const numericFields=['start_time','duration','number_of_players']         ;
  const numericHints=numericFields.filter(field=>candidates[field].length>0);
  const shortField=numericHints.length===1 ? numericHints[0] : context?.pendingField;
  if(shortField && (choices.length>1 || !candidates[shortField].length)){
    let offset=0;
    for(const choice of choices){
      const start=message.indexOf(choice,offset);
      offset=start+choice.length;
      const answer=shortEvidence(shortField,choice) ??
        (shortField==='start_time' && choices.length>1 && timePeriod(choice) ? choice.trim() : null);
      if(answer && answer.length<=160)candidates[shortField].push({value:answer,start});
    }
  }
  for(const field of FIELDS){
    const values=candidates[field];
    const revised=values.filter(({start})=>start>=correctionEnd);
    const current=revised.length ? revised : values;
    const supported=current.filter(({start})=>!/(?:\b(?:not|except|instead of|don't want)\s+|(?:مو|مش|بدون)\s+)(?:(?:at|in|on|for)\s+)?$/iu.test(message.slice(0,start)));
    if(current.length && (!supported.length || new Set(supported.map(({value})=>valueKey(field,value))).size>1)){
      ambiguous.push(field);
    }else if(supported.length){
      raw[field]=supported[0].value;
    }
  }
  return {raw,ambiguous};
}
const localExtractor          =async (message,context)=>({raw:recognizeTurn(message,context).raw,source:'local'});
function validateEvidence(input        ,message       )           {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Invalid extraction object');
  const obj=input                          ;
  if(Object.keys(obj).length!==FIELDS.length||Object.keys(obj).some(k=>!FIELDS.includes(k         )))throw new Error('Unexpected extraction fields');
  const raw=emptyRaw();
  for(const key of FIELDS){const v=obj[key];if(v===null)continue;if(typeof v!=='string'||!v.trim()||v.length>160||!message.includes(v))throw new Error(`Unsupported evidence: ${key}`);raw[key]=v;}
  // Prevent the model from treating the Arabic clock marker as a duration.
  if(raw.duration && raw.start_time && normalizeText(raw.start_time).includes(normalizeText(raw.duration)))raw.duration=null;
  return raw;
}

return {sportOf,areaOf,languageOf,arabicReply,emptyRaw,isCorrection,startsNewBooking,opensBooking,recognizeTurn,localExtractor,validateEvidence};
})();
modules['court-guide'] = (() => {

const origin='https://www.fitcircleapp.com';
const sports={padel:['Padel','بادل'],football:['Football','كرة قدم'],basketball:['Basketball','باسكت']}         ;

const neighborhoods={
  mezzeh:['Mezzeh','المزة'],dummar:['Dummar','دمر'],adawi:['Adawi','العدوي'],al_wahda:['Al Wahda Sports Club','نادي الوحدة']
}         ;

// Public links from FitCircle's sport directories. Availability is read on the linked pages.
const FITCIRCLE_COURTS                 =[
  {name:'Top Academy Courts',slug:'top-academy-courts',sports:['padel','football','basketball'],area:'mezzeh',location:['Madinat Al Shabab, Mezzeh','مدينة الشباب، المزة']},
  {name:'Trio Padel Arena',slug:'trio-padel-arena',sports:['padel'],area:'dummar',location:['Mashrou Dummar, Uptown Parking','مشروع دمر، موقف أبتاون']},
  {name:'G.M Padel',slug:'g-m-padel',sports:['padel'],area:'adawi',location:['Adawi, Military Sports Union','العدوي، الاتحاد الرياضي العسكري']},
  {name:"Let's Padel",slug:'let-s-padel',sports:['padel'],area:'adawi',location:['Adawi Highway','أوتوستراد العدوي']},
  {name:'Ace Padel',slug:'ace-padel',sports:['padel'],area:'al_wahda',location:['Al Wahda Sports Club','نادي الوحدة الرياضي']}
];

function supported(sport           )                         {
  return sport!==null&&Object.hasOwn(sports,sport);
}

function linksFor(sport               ,area          ,date            ,ar        )             {
  return FITCIRCLE_COURTS.filter(court=>court.sports.includes(sport)&&(!area||area==='any'||court.area===area)).map(court=>{
    const url=new URL(`/padel/${court.slug}`,origin);
    if(date)url.searchParams.set('date',date);
    if(sport!=='padel')url.searchParams.set('sport',sport);
    return {name:court.name,location:court.location[ar?1:0],url:url.href};
  });
}

function guideCourts(request        ,today       ,ambiguous        ,ar        )       {
  const {sport,area,date}=request;
  const language=ar?1:0;
  if(!supported(sport)){
    const suggestions=Object.values(sports).map(labels=>labels[language]);
    const links=[{name:ar?'دليل ملاعب FitCircle':'FitCircle court directory',url:`${origin}/courts`}];
    const question=ar?'شو الرياضة اللي بتحب تلعبها؟':'Which sport would you like to play?';
    const reply=sport===null?question:ar
      ? `دليل FitCircle فيه ملاعب بادل وكرة قدم وباسكت. ${question}`
      : `FitCircle’s court directory lists padel, football, and basketball. ${question}`;
    return {status:'NEEDS_INFO',reply,field:'sport',links,suggestions};
  }

  const past=date!==null&&date<today;
  const selectedDate=past?null:date;
  const venueLinks=linksFor(sport,area,selectedDate,ar);
  const directory={
    name:ar?`دليل ملاعب ${sports[sport][language]} على FitCircle`:`All FitCircle ${sports[sport][language].toLowerCase()} courts`,
    url:`${origin}/courts/${sport}`
  };
  const links=[...venueLinks,directory];
  if(!selectedDate){
    const question=ar?'لأي يوم بدك تشوف المواعيد؟':'Which day would you like to check?';
    const reply=past?(ar?`اختار اليوم أو يوم بعده. ${question}`:`Choose today or a later date. ${question}`):question;
    return {status:past?'OUT_OF_RANGE':'NEEDS_INFO',reply,field:'date',links};
  }

  if(!venueLinks.length){
    const reply=ar?'افتح دليل FitCircle لتشوف الملاعب والمواعيد المتاحة.':'Open the FitCircle directory to find courts and check live times.';
    return {status:'COURTS',reply,field:null,links};
  }

  const choices=(!area||area==='any')?FITCIRCLE_COURTS.filter(court=>court.sports.includes(sport)).map(court=>
    neighborhoods[court.area][language]):[];
  const unique=[...new Set(choices)];
  const suggestions=unique.length>1?unique:undefined;
  if(ambiguous.includes('area')){
    const reply=ar?'بأي منطقة بتحب تلعب؟':'Which area would you like to play in?';
    return {status:'NEEDS_INFO',reply,field:'area',links,suggestions};
  }

  const reply=ar?`افتح صفحة الملعب على FitCircle لتشوف مواعيد ${selectedDate}.`:
    `Open a court on FitCircle to check live times for ${selectedDate}.`;
  const filterHint=ar?' فيك كمان تختار منطقة.':' You can also choose a neighborhood to narrow the list.';
  return {status:'COURTS',reply:suggestions?reply+filterHint:reply,field:null,links,suggestions};
}

return {FITCIRCLE_COURTS,guideCourts};
})();
modules['availability'] = (() => {

const {addDays,dayDistance,hhmm,localParts,MIN_DURATION_MINUTES} = modules['time'];
const {FITCIRCLE_COURTS} = modules['court-guide'];

function mockCourt(slug       ,sport                                 ,capacity       ,intervals                   )       {
  const court=FITCIRCLE_COURTS.find(entry=>entry.slug===slug&&entry.sports.includes(sport));
  if(!court)throw new Error(`Missing FitCircle venue fixture reference: ${slug} (${sport})`);
  const id=sport==='padel'?slug:`${slug}-${sport}`;
  return {id,name:court.name,name_ar:court.name,area:court.area,sport,capacity,intervals};
}

// The catalog provides names and locations only. Every interval and capacity below is synthetic.
const VENUES        =[
  mockCourt('top-academy-courts','padel',4,[[540,720],[1080,1320]]),
  mockCourt('trio-padel-arena','padel',4,[[600,840],[1020,1200]]),
  mockCourt('g-m-padel','padel',4,[[600,840],[1020,1320]]),
  mockCourt('let-s-padel','padel',4,[[570,720],[840,1020]]),
  mockCourt('ace-padel','padel',4,[[600,720],[1050,1260]]),
  mockCourt('top-academy-courts','football',16,[[960,1080],[1140,1380]]),
  mockCourt('top-academy-courts','basketball',10,[[600,780],[1020,1260]])
];
// Synthetic neighborhood adjacency, not measured road distance.
const neighbors                                                  ={mezzeh:['kafr_souseh','dummar','malki'],malki:['abu_rummaneh','mezzeh','baramkeh'],abu_rummaneh:['malki','baramkeh','mezzeh'],kafr_souseh:['mezzeh','baramkeh'],dummar:['mezzeh'],baramkeh:['abu_rummaneh','malki','kafr_souseh'],adawi:[],al_wahda:[]};
function areaDistance(a     ,b                    )       {return a==='any'||a===b?0:neighbors[a].includes(b)?1:2;}
function freeIntervals(venue      ,date       )                   {
  // A fixed weekly pattern ensures reproducibility without an external DB.
  // Synthetic gaps on Tuesday evening for padel and Thursday evening for football.
  const weekday=new Date(`${date}T00:00:00Z`).getUTCDay();
  if(venue.id==='top-academy-courts'&&weekday===2)return venue.intervals.filter(([s])=>s<720);
  if(venue.id==='top-academy-courts-football'&&weekday===4)return [[960,1080],[1200,1380]];
  return venue.intervals.map(([s,e])=>[s,e]);
}
function nextStart(p                              ,now     )        {
  return p.minute+(p.second>0||now.getMilliseconds()>0?1:0);
}
function availabilitySnapshot(now     ,venues=VENUES) {
  const p=localParts(now);const earliest=nextStart(p,now);
  return Array.from({length:7},(_,i)=>{const date=addDays(p.date,i);return {date,venues:venues.map(v=>({venue_id:v.id,venue:v.name,area:v.area,sport:v.sport,capacity:v.capacity,free:freeIntervals(v,date).map(([s,e])=>[i===0?Math.max(s,earliest):s,e]).filter(([s,e])=>s<e).map(([s,e])=>({start:hhmm(s),end:hhmm(e)}))}))};});
}

function draftOpenings(request        ,time                 ,now     ) {
  const {sport,area,date,number_of_players:players}=request;
  const p=localParts(now);
  if(!date||date<p.date||date>addDays(p.date,6))return [];
  const duration=request.duration_minutes??MIN_DURATION_MINUTES;
  const firstFutureMinute=date===p.date?nextStart(p,now):0;
  const requestedStart=time?.kind==='window'?time.start:0;
  const requestedEnd=time?.kind==='window'?time.end:1440;

  return VENUES.filter(venue=>
    (!sport||venue.sport===sport) &&
    (!area||area==='any'||venue.area===area) &&
    (!players||venue.capacity>=players)
  ).flatMap(venue=>freeIntervals(venue,date).flatMap(([from,to])=>{
    const earliest=Math.max(from,firstFutureMinute,requestedStart);
    const start=time?.kind==='exact'?time.minute:earliest;
    const end=Math.min(to,requestedEnd);
    if(start<earliest||start+duration>end)return [];
    return [{sport:venue.sport,area:venue.area,start,end}];
  }));
}

function timeDistance(t            ,start       ,duration       )        {if(t.kind==='exact')return Math.abs(start-t.minute);return Math.max(0,t.start-start,start+duration-t.end);}

function toSlot({venue,date,start}          ,duration       )      {
  return {
    venue_id:venue.id,venue:venue.name,venue_ar:venue.name_ar,area:venue.area,sport:venue.sport,
    date,start_time:hhmm(start),end_time:hhmm(start+duration),capacity:venue.capacity
  };
}

function findSlots(request        ,time            ,now     ,venues=VENUES)                                       {
  const {sport,area,date,duration_minutes:duration,number_of_players:players}=request;
  if(!sport||!area||!date||!duration||!players)return {match:null,alternatives:[]};
  const local=localParts(now);
  const earliest=nextStart(local,now);
  const eligible=venues.filter(venue=>venue.sport===sport&&venue.capacity>=players)
    .map(venue=>({venue,areaPenalty:areaDistance(area,venue.area)*180}));
  const candidates            =[];

  for(let dayIndex=0;dayIndex<7;dayIndex++){
    const day=addDays(local.date,dayIndex);
    const dayPenalty=Math.abs(dayDistance(day,date))*1440;
    const firstFutureMinute=dayIndex===0?earliest:0;
    for(const {venue,areaPenalty} of eligible){
      const baseScore=dayPenalty+areaPenalty;
      for(const [opens,closes] of freeIntervals(venue,day)){
        const from=Math.max(opens,firstFutureMinute);
        const lastStart=closes-duration;
        for(let start=Math.ceil(from/30)*30;start<=lastStart;start+=30){
          candidates.push({venue,date:day,dayIndex,start,score:baseScore+timeDistance(time,start,duration)});
        }
        // A customer can still ask for an exact start between the suggested half-hour times.
        if(time.kind==='exact'&&day===date&&time.minute%30!==0&&time.minute>=from&&time.minute<=lastStart){
          candidates.push({venue,date:day,dayIndex,start:time.minute,score:baseScore});
        }
      }
    }
  }

  candidates.sort((a,b)=>a.score-b.score||a.dayIndex-b.dayIndex||a.start-b.start||a.venue.id.localeCompare(b.venue.id));
  if(candidates[0]?.score===0)return {match:toSlot(candidates[0],duration),alternatives:[]};

  // Avoid filling the three recommendations with nearly identical times at one venue.
  const selected            =[];
  for(const candidate of candidates){
    if(selected.length===3)break;
    if(!selected.some(other=>other.venue.id===candidate.venue.id&&other.dayIndex===candidate.dayIndex))selected.push(candidate);
  }
  for(const candidate of candidates){
    if(selected.length===3)break;
    if(!selected.includes(candidate))selected.push(candidate);
  }
  return {match:null,alternatives:selected.map(candidate=>toSlot(candidate,duration))};
}

return {VENUES,areaDistance,freeIntervals,availabilitySnapshot,draftOpenings,findSlots};
})();
modules['clarification'] = (() => {
const {draftOpenings} = modules['availability'];
const {addDays,hhmm,localParts} = modules['time'];

const sports                              ={
  padel:['بادل','padel'],
  football:['كرة قدم','football'],
  basketball:['باسكت','basketball'],
  tennis:['تنس','tennis']
};
const areas                                            ={
  mezzeh:['المزة','Mezzeh'],
  malki:['المالكي','Malki'],
  abu_rummaneh:['أبو رمانة','Abu Rummaneh'],
  kafr_souseh:['كفر سوسة','Kafr Souseh'],
  dummar:['دمر','Dummar'],
  baramkeh:['البرامكة','Baramkeh'],
  adawi:['العدوي','Adawi'],
  al_wahda:['نادي الوحدة','Al Wahda Sports Club']
};
const englishList=new Intl.ListFormat('en');
const arabicList=new Intl.ListFormat('ar');

function availabilityGuidance(field      ,request        ,time                 ,now     ,ar        )                                         {
  const {date,sport,area}=request;
  if(!date||!['sport','area','start_time'].includes(field))return null;
  const openings=draftOpenings(request,time,now);
  if(!openings.length)return null;

  const language=ar?0:1;
  const list=ar?arabicList:englishList;
  const today=localParts(now).date;
  const when=date===today?(ar?'اليوم':'today'):
    date===addDays(today,1)?(ar?'بكرا':'tomorrow'):(ar?`بيوم ${date}`:`on ${date}`);

  if(field==='sport'){
    const starts=new Map              ();
    for(const opening of openings){
      starts.set(opening.sport,Math.min(starts.get(opening.sport)??opening.start,opening.start));
    }
    const examples=list.format([...starts].map(([name,start])=>
      ar?`${sports[name][language]} الساعة ${hhmm(start)}`:`${sports[name][language]} at ${hhmm(start)}`));
    const suggestions=[...starts.keys()].map(name=>{
      const label=sports[name][language];
      return ar?label:label[0].toUpperCase()+label.slice(1);
    });
    const hint=ar?`من المواعيد التجريبية المتاحة ${when}: ${examples}.`:`Mock openings ${when} include ${examples}.`;
    return {hint,suggestions};
  }

  if(field==='area' && sport){
    const suggestions=[...new Set(openings.map(opening=>areas[opening.area][language]))];
    const names=list.format(suggestions);
    const label=sports[sport][language];
    const hint=ar?`في مواعيد تجريبية للعب ${label} ${when} بـ${names}.`:`For ${label}, there are mock openings ${when} in ${names}.`;
    return {hint,suggestions};
  }

  if(field==='start_time'){
    const location=area && area!=='any'?areas[area][language]:null;
    const windows=new Map(openings.map(opening=>{
      const start=hhmm(opening.start);
      const hours=`${start}-${hhmm(opening.end)}`;
      const label=location?hours:`${areas[opening.area][language]} ${hours}`;
      return [label,start]         ;
    }));
    const shown=[...windows].slice(0,4);
    const examples=list.format(shown.map(([label])=>label));
    const suggestions=[...new Set(shown.map(([,start])=>start))].sort();
    const hint=ar
      ? `المواعيد التجريبية ${when}${location?` بـ${location}`:''}: ${examples}.`
      : `Mock openings ${when}${location?` in ${location}`:''} include ${examples}.`;
    return {hint,suggestions};
  }
  return null;
}

return {availabilityGuidance};
})();
modules['service'] = (() => {

const {FIELDS} = modules['types'];
const {arabicReply, areaOf, isCorrection, languageOf, localExtractor, opensBooking, recognizeTurn, sportOf, startsNewBooking, validateEvidence} = modules['intent'];
const {addDays, ambiguousClock, hhmm, localParts, normalizeText, resolveDate, resolveDuration, resolvePlayers, resolveTime, timePeriod, ZONE} = modules['time'];
const {findSlots} = modules['availability'];
const {availabilityGuidance} = modules['clarification'];
const {guideCourts} = modules['court-guide'];

const questions                              ={
  sport:['شو الرياضة اللي بدك تحجز إلها؟','Which sport would you like to book?'],
  area:['بأي منطقة بدك تحجز؟','Which area would you prefer?'],
  date:['لأي يوم بدك الحجز؟','Which day would you like to book?'],
  start_time:['أي ساعة بدك الحجز، الصبح ولا المسا؟','What time would you like, including AM or PM?'],
  duration:['قديش بدك مدة الحجز؟','How long would you like to book for?'],
  number_of_players:['قديش عدد اللاعبين؟','How many players will be joining?']
};

function emptyDraft(message       )              {
  return {
    request:{sport:null,area:null,date:null,start_time:null,duration_minutes:null,number_of_players:null,language:languageOf(message),time_window:null},
    time:null,ambiguousTime:null,arabic:arabicReply(message),pendingField:null,lastStatus:null
  };
}

function describe(slot     ,ar        ){
  return `${ar?slot.venue_ar:slot.venue}, ${slot.date}, ${slot.start_time}-${slot.end_time}`;
}

function askTimePeriod({hour,minute}                                           ,ar        ){
  const time=minute?`${hour}:${String(minute).padStart(2,'0')}`:String(hour);
  return ar?`قصدك الساعة ${time} الصبح ولا المسا؟`:`Did you mean ${time} AM or ${time} PM?`;
}

function neutralReply(message       )         {
  return /^(?:[\d\s:.,]+(?:\s*(?:am|pm))?|a\.?m\.?|p\.?m\.?|padel|padle|paddle|tmw|tmr|2moro)[.!?؟]*$/.test(normalizeText(message));
}

function mergeEvidence(draft             , raw          , ambiguous        , now     ) {
  const {request,pendingField}=draft;
  const has=(field      )=>raw[field]!==null || ambiguous.includes(field);
  if(has('sport'))request.sport=sportOf(raw.sport);
  if(has('area'))request.area=areaOf(raw.area);
  if(has('date'))request.date=resolveDate(raw.date,now);
  if(has('duration')){
    const duration=normalizeText(raw.duration??'');
    const evidence=pendingField==='duration' && /^\d+$/.test(duration)?`${duration} minutes`:raw.duration;
    request.duration_minutes=resolveDuration(evidence);
  }
  if(has('number_of_players'))request.number_of_players=resolvePlayers(raw.number_of_players);
  if(has('start_time')){
    const period=raw.start_time?timePeriod(raw.start_time):null;
    if(pendingField==='start_time' && draft.ambiguousTime && period){
      const {hour,minute}=draft.ambiguousTime;
      draft.time=resolveTime(`${hhmm(hour*60+minute)} ${period}`);
      draft.ambiguousTime=null;
    }else{
      draft.time=resolveTime(raw.start_time);
      draft.ambiguousTime=ambiguousClock(raw.start_time);
    }
    request.start_time=draft.time?.kind==='exact'?hhmm(draft.time.minute):null;
    request.time_window=draft.time?.kind==='window'?{start:hhmm(draft.time.start),end:hhmm(draft.time.end)}:null;
  }
}

function modelEvidence(field      ,value            ,context                   )             {
  // A bare quantity can only answer the question that gives it a unit or meaning.
  if(value && /^\d+(?:[.:]\d+)?$/.test(normalizeText(value))){
    if(field==='duration' || field==='number_of_players')return context?.pendingField===field?value:null;
    if(field==='start_time' && !normalizeText(value).includes(':'))return context?.pendingField===field?value:null;
  }
  return value;
}

async function processTurn(message       ,extractor          ,now     ,mode                          ,previous              ) {
  if(typeof message!=='string'||!message.trim()||message.length>2000)throw new Error('Message must contain 1-2000 characters');
  const conversational=mode!=='single';
  const today=localParts(now).date;
  const correction=isCorrection(message);
  const ended=previous?.lastStatus==='MATCH'||previous?.lastStatus==='ALTERNATIVES'||previous?.lastStatus==='NO_AVAILABILITY';
  const mentionedSport=sportOf(message);
  const changedSport=Boolean(previous?.request.sport && mentionedSport && mentionedSport!==previous.request.sport);
  const opens=opensBooking(message);
  const newRequest=(opens && changedSport) || (ended && (previous?.lastStatus==='MATCH' || opens || changedSport));
  const fresh=startsNewBooking(message) || (!correction && newRequest);
  const draft=previous && !fresh?{...previous,request:{...previous.request}}:emptyDraft(message);
  if(conversational && !neutralReply(message)){
    draft.arabic=arabicReply(message);
    draft.request.language=languageOf(message);
  }
  const {request,arabic:ar}=draft;
  const context=conversational?{pendingField:draft.pendingField,needsTimePeriod:draft.ambiguousTime!==null}:undefined;
  const trace                ={source:'unavailable',timezone:ZONE,reference_date:today,checks:[],evidence:null};
  const finish=(status                 ,reply       ,match          =null,alternatives       =[],field           =null,suggestions          )=>{
    draft.pendingField=field;
    draft.lastStatus=status;
    const result       ={status,request,reply,match,alternatives,clarification_field:field,trace};
    if(suggestions)result.suggestions=suggestions;
    return {result,draft};
  };

  const local=recognizeTurn(message,context);
  const raw=local.raw;
  try{
    if(extractor===localExtractor){
      trace.source='local';
    }else{
      const extracted=await extractor(message,context);
      if(extracted.source!=='local' && extracted.source!=='gemini')throw new Error('Invalid extraction source');
      const model=validateEvidence(extracted.raw,message);
      for(const field of FIELDS)raw[field]??=modelEvidence(field,model[field],context);
      trace.source=extracted.source;
    }
    trace.checks.push('Extraction evidence validated');
  }catch{
    trace.checks.push('Extraction unavailable or invalid');
    if(!conversational){
      return finish('EXTRACTION_ERROR',ar?'ما قدرت افهم الطلب هلأ، فيك تعيد صياغته؟':'I couldn’t read that request right now. Could you rephrase it?');
    }
    trace.source='local-fallback';
    trace.checks.push('Used bounded local recognition');
  }
  for(const field of local.ambiguous)raw[field]=null;
  if(context?.pendingField==='start_time' && context.needsTimePeriod && message.trim().length<=160 && timePeriod(message)){
    raw.start_time=message.trim();
  }
  trace.evidence=validateEvidence(raw,message);
  const updated=FIELDS.some(field=>raw[field]!==null) || local.ambiguous.length>0;
  mergeEvidence(draft,trace.evidence,local.ambiguous,now);
  if(mode==='directory'){
    const guide=guideCourts(request,today,local.ambiguous,ar);
    trace.checks.push('Prepared official FitCircle court links');
    const turn=guide.status==='COURTS' && draft.ambiguousTime
      ? finish('NEEDS_INFO',askTimePeriod(draft.ambiguousTime,ar),null,[],'start_time',ar?['الصبح','المسا']:['AM','PM'])
      : finish(guide.status,guide.reply,null,[],guide.field,guide.suggestions);
    turn.result.court_links=guide.links;
    return turn;
  }
  trace.checks.push('Date, time, duration and capacity normalized in code');

  const lastDay=addDays(today,6);
  if(request.date && (request.date<today || request.date>lastDay)){
    trace.checks.push('Date outside seven-day horizon');
    return finish('OUT_OF_RANGE',ar?`الحجوزات التجريبية من ${today} لـ ${lastDay}. أي يوم بناسبك ضمن هالفترة؟`:`Mock availability covers ${today} through ${lastDay}. Which day in that range works for you?`,null,[],'date');
  }

  const missing                  =[['sport',request.sport],['date',request.date],['area',request.area],['start_time',draft.time],['duration',request.duration_minutes],['number_of_players',request.number_of_players]];
  const field=local.ambiguous[0]??missing.find(([,value])=>value===null)?.[0];
  if(field){
    trace.checks.push(`Clarification needed: ${field}`);
    let reply=questions[field][ar?0:1];
    let suggestions                   ;
    if(conversational && field==='area')reply=ar?'بأي منطقة بتحب تلعب؟':'Where would you like to play?';
    if(conversational && field==='duration')reply=ar?'قديش بدك مدة الحجز بالدقايق؟':'How many minutes would you like to book for?';
    if(conversational && field==='start_time' && draft.ambiguousTime){
      reply=askTimePeriod(draft.ambiguousTime,ar);
    }else if(conversational && !local.ambiguous.includes(field)){
      const guidance=availabilityGuidance(field,request,draft.time,now,ar);
      if(guidance){
        if(field==='start_time')reply=ar?'أي ساعة بتحب تبلّش؟':'What time would you like to start?';
        reply=`${guidance.hint}\n${reply}`;
        suggestions=guidance.suggestions;
        trace.checks.push('Suggested openings from mock inventory');
      }
    }
    return finish('NEEDS_INFO',reply,null,[],field,suggestions);
  }
  if(conversational && !updated){
    trace.checks.push('No clear update to the draft');
    return finish('NEEDS_INFO',ar?'شو حابب تغيّر بالحجز؟':'What would you like to change about the booking?');
  }

  const {match,alternatives}=findSlots(request,draft.time ,now);
  trace.checks.push('Sport, capacity, full interval, horizon and past times checked');
  if(match){
    trace.checks.push('Exact area/date/time constraint satisfied');
    return finish('MATCH',ar?`تمام! متوفر ${describe(match,true)} لـ ${request.number_of_players} لاعبين. هاد تأكيد توفر تجريبي، مو حجز فعلي.`:`Good news! ${describe(match,false)} is available for ${request.number_of_players} players. This confirms mock availability, not a real reservation.`,match);
  }
  if(alternatives.length){
    trace.checks.push('Alternatives ranked and diversified');
    const options=alternatives.map(slot=>describe(slot,ar)).join(ar?'؛ ':'; ');
    if(conversational){
      return finish('ALTERNATIVES',ar?`ما في موعد مطابق بالتوفر التجريبي. أقرب الخيارات هي ${options}. شو اليوم أو الساعة أو المنطقة اللي بتحب تغيّرها؟`:`The mock inventory has no exact match. The closest options are ${options}. Which date, time or area would you like to change?`,null,alternatives);
    }
    return finish('ALTERNATIVES',ar?`ما في موعد مطابق بالتوفر التجريبي. أقرب الخيارات: ${options}. أي واحد بناسبك؟`:`No exact match in the mock schedule. The closest options are ${options}. Which works for you?`,null,alternatives);
  }
  trace.checks.push('No eligible venue/interval in seven days');
  return finish('NO_AVAILABILITY',ar?'ما في موعد مناسب لهالرياضة والمدة وعدد اللاعبين بالجدول التجريبي. فيك تغير عدد اللاعبين أو المدة؟':'The mock schedule has no slot that fits that sport, duration and group size. Could you change the group size or duration?');
}

async function book(message       ,extractor          ,clock         =()=>new Date())                 {
  return (await processTurn(message,extractor,clock(),'single')).result;
}

function bookingTurn(message       ,extractor          ,now     ,previous              ,mode                 ='directory') {
  return processTurn(message,extractor,now,mode,previous);
}

return {book,bookingTurn};
})();
const {localExtractor} = modules.intent;
return (message, draft, now = new Date()) => modules.service.bookingTurn(message, localExtractor, now, draft, 'mock');
})();
if (typeof module !== 'undefined') module.exports = fitBooking;
