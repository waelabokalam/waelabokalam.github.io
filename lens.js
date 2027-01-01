"use strict";
// Draw a short, local particle scan through the instrument. The JPEG always
// remains the source of truth; no image reads, network services or GPU library.
(() => {
  const stage = document.querySelector(".instrument");
  const canvas = stage.querySelector("canvas");
  const art = stage.querySelector(".preview-art");
  const source = stage.querySelector(".sculpture img");
  const links = document.querySelector(".shortcuts");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let token = 0, frame = 0, field, target, progress = 0;
  function preview(link) {
    const request = ++token;
    if (!link) { art.hidden = true; return; }
    const image = new Image();
    image.onload = () => {
      if (request !== token) return;
      art.src = image.src;
      art.hidden = false;
    };
    image.src = "media/" + link.dataset.art + ".webp";
  }
  for (const link of links.children) {
    link.addEventListener("mouseenter", () => preview(link));
    link.addEventListener("focus", () => preview(link));
    link.addEventListener("click", () => preview(null));
  }
  links.addEventListener("mouseleave", () => preview(null));
  links.addEventListener("focusout", () => preview(null));
  art.onerror = () => { art.hidden = true; };

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width = 900, h = canvas.height = 600;
  function scan(t) {
    frame = 0;
    ctx.clearRect(0,0,w,h);
    if (reduced.matches || document.hidden || !art.hidden || !target) return;
    const age = Math.max(0,t-target.time);
    const fade = Math.max(0,1-age/650);
    if (!fade) return;
    const x = target.sweep ? w*(t-progress)/1280 : target.x;
    const y = target.sweep ? h/2 : target.y;
    const rx = target.sweep ? 120 : 142, ry = target.sweep ? h : 145;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    ctx.fillStyle = field;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    const from = Math.max(0, Math.floor((x-rx)/7)*7);
    for(let i=from;i<Math.min(x+rx,w);i+=7) {
      for(let j=Math.max(0,Math.floor((y-ry)/7)*7);j<Math.min(y+ry,h);j+=7){
        const d = Math.hypot((i-x)/rx,(j-y)/ry);
        if (d>=1) continue;
        const f=(1-d)*fade;
        const wave = Math.sin(i*.027+j*.018+t*.004);
        const bend = Math.cos(i*.021-j*.03+t*.005);
        const r = 1+2*f;
        ctx.globalAlpha = Math.min(1,f*2.35);
        ctx.fillStyle = wave + bend > .48 ? "#ed480e" : "#23211f";
        ctx.fillRect(i+f*36*bend,j+f*52*wave,r,r);
      }
    }
    ctx.globalAlpha = 1;
    frame = requestAnimationFrame(scan);
  }
  function begin(next) {
    if (reduced.matches) return;
    target=next;
    if (!frame) frame=requestAnimationFrame(scan);
  }
  field=ctx.createRadialGradient(0,0,0,0,0,1);
  field.addColorStop(0,"rgba(255,255,255,.98)");
  field.addColorStop(.52,"rgba(255,255,255,.83)");
  field.addColorStop(1,"rgba(255,255,255,0)");
  stage.addEventListener("pointermove", e => {
    if(e.pointerType!=="mouse")return;
    const box = stage.getBoundingClientRect();
    begin({x:w*(e.clientX-box.x)/box.width,y:h*(e.clientY-box.y)/box.height,time:performance.now()});
  });
  function reveal() {
    if(location.hash && location.hash!=="#top")return;
    progress=performance.now();
    begin({time:progress+1040,sweep:true});
  }
  if (source.complete) reveal();
  else source.addEventListener("load",reveal,{once:true});
})();
