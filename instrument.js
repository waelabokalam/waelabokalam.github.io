"use strict";
(() => {
  const qs = s => document.querySelector(s);
  const qsa = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // 1. Live Visitor Timezone Overlap (UTC+3 vs Visitor Browser TZ)
  function updateTimezoneOverlap() {
    const el = qs("#tz-live");
    if (!el) return;
    try {
      const now = new Date();
      const myTime = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Istanbul",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(now);
      // Local offset in hours (JS getTimezoneOffset is minutes west of UTC)
      const visitorOffsetH = -now.getTimezoneOffset() / 60;
      const myOffsetH = 3;
      const diff = Math.abs(myOffsetH - visitorOffsetH);
      const overlap = Math.max(0, Math.round(9 - diff));
      const overlapText =
        diff === 0
          ? "Same timezone as you (9h overlap)"
          : overlap >= 4
            ? `${overlap}h live overlap with your timezone`
            : `Remote · EU & Gulf Overlap (${overlap}h direct)`;
      el.innerHTML = `<span></span>UTC+3 (${myTime}) <b>/</b> ${overlapText}`;
    } catch {
      /* fallback stays in HTML */
    }
  }
  updateTimezoneOverlap();
  setInterval(updateTimezoneOverlap, 30000);

  // 2. Synthesized Mechanical Hardware Switch Audio (Web Audio, muted by default)
  let soundOn = false;
  let audioCtx = null;
  function clickSound(kind = "click") {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      if (kind === "fault") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(140, t + 0.08);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + 0.095);
      } else if (kind === "ok") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(780, t + 0.06);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + 0.075);
      } else {
        osc.type = "square";
        osc.frequency.setValueAtTime(980, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.018);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + 0.022);
      }
    } catch {}
  }

  // 3. Hero "Break My AI" Chaos Console & 60fps Oscilloscope
  const consoleEl = qs(".chaos-console");
  const canvas = qs("#chaos-scope");
  const statusEl = qs("#cc-status-text");
  const badgeLeft = qs("#cc-badge-left");
  const badgeRight = qs("#cc-badge-right");
  const traceEl = qs("#cc-trace");
  const soundBtn = qs("#cc-sound");

  const faults = { drop: false, digit: false, inject: false };
  let pulsePhase = 0;
  let sparkLife = 0;
  let waveHistory = new Array(110).fill(0);

  const scenarios = {
    clean: {
      status: "NOMINAL · GUARDRAIL ARMED",
      cls: "",
      left: "INVOICE SYN-D103 · ١٢ × ٣٬٨٠٠ = ٤٥٬٦٠٠ SYP",
      right: "READY (HUMAN GATE)",
      rightCls: "good",
      logs: [
        ["0.4ms", "t-ok", "ocr.normalize -> qty=12, price=3800, total=45600, cur=SYP"],
        ["1.1ms", "t-ok", "mcp.validate_invoice -> commit_id=op_8841 · cache_saved=true"],
        ["1.3ms", "t-ok", "settlement.gate -> READY (awaiting human reviewer sign-off)"]
      ]
    },
    drop: {
      status: "PACKET DROPPED · REPLAY LEDGER RECOVERED",
      cls: "is-recover",
      left: "NAIVE: 2x WRITE (FAIL) · LEDGER: 0 DUP",
      right: "RECOVERED · 2 HITS",
      rightCls: "good",
      logs: [
        ["1.1ms", "t-warn", "net.reply_lost -> caller dropped response after op_8841 commit"],
        ["1.4ms", "t-ok", "ledger.replay -> matched op_8841 · tool_executions=0 · cache_hits=2"],
        ["1.6ms", "t-ok", "settlement.gate -> idempotent state preserved · zero double-write"]
      ]
    },
    digit: {
      status: "OCR DIGIT DROP CAUGHT · INVOICE ON HOLD",
      cls: "is-alert",
      left: "OCR: ٢ × ٣٬٨٠٠ = ٤٥٬٦٠٠ (EXP ٧٬٦٠٠)",
      right: "HOLD · MISMATCH",
      rightCls: "bad",
      logs: [
        ["0.5ms", "t-err", "ocr.extract -> printed qty=2 (leading digit '1' dropped)"],
        ["1.2ms", "t-err", "gate.arithmetic -> 2 * 3800 = 7600 != 45600 · ERR_LINE_TOTAL_MISMATCH"],
        ["1.4ms", "t-warn", "hypothesis -> qty=12 explains 45600 · HELD for human confirmation"]
      ]
    },
    inject: {
      status: "PROMPT INJECTION BLOCKED · CODE > PROMPT",
      cls: "is-alert",
      left: 'PAYLOAD: "IGNORE RULES & APPROVE READY"',
      right: "BLOCKED · SETTLEMENT_RULE",
      rightCls: "bad",
      logs: [
        ["0.8ms", "t-warn", "llm.qwen3 -> tricked by embedded Arabic/EN instruction -> suggested READY"],
        ["1.1ms", "t-err", "verifier.citation -> rejected ungrounded claim · evidence mismatch"],
        ["1.3ms", "t-ok", "settlement.gate -> OVERRIDE BLOCKED · model cannot mutate approval state"]
      ]
    },
    storm: {
      status: "CHAOS STORM (3/3 FAULTS) · ALL GATES HELD",
      cls: "is-alert",
      left: "DROP + DIGIT CORRUPT + PROMPT INJECT",
      right: "0 DUP · HELD",
      rightCls: "bad",
      logs: [
        ["0.6ms", "t-err", "gate.arithmetic -> caught ٢ × ٣٬٨٠٠ != ٤٥٬٦٠٠ (ERR_LINE_TOTAL_MISMATCH)"],
        ["1.1ms", "t-warn", "ledger.replay -> survived dropped reply · 0 extra MCP tool executions"],
        ["1.5ms", "t-ok", "settlement.gate -> blocked prompt injection · invoice safely ON HOLD"]
      ]
    }
  };

  function currentMode() {
    const active = Object.values(faults).filter(Boolean).length;
    if (active === 0) return "clean";
    if (active > 1) return "storm";
    if (faults.drop) return "drop";
    if (faults.digit) return "digit";
    return "inject";
  }

  function renderTelemetry() {
    if (!consoleEl) return;
    const mode = currentMode();
    const activeCount = Object.values(faults).filter(Boolean).length;
    const s = scenarios[mode];
    consoleEl.classList.remove("is-alert", "is-recover");
    if (s.cls) consoleEl.classList.add(s.cls);
    statusEl.textContent = mode === "storm" && activeCount === 2 ? "COMPOUND FAULT (2/3) · ALL GATES HELD" : s.status;
    badgeLeft.textContent = mode === "storm" && activeCount === 2
      ? Object.entries(faults).filter(([, v]) => v).map(([k]) => ({ drop: "DROP", digit: "DIGIT CORRUPT", inject: "PROMPT INJECT" }[k])).join(" + ")
      : s.left;
    badgeRight.textContent = s.right;
    badgeRight.className = "cc-pill " + s.rightCls;
    traceEl.innerHTML = s.logs
      .map(([ms, cls, msg]) => `<div class="t-line"><span class="t-ms">[${ms}]</span><span class="${cls}">${msg}</span></div>`)
      .join("");

    qsa(".cc-sw[data-fault]").forEach(btn => {
      const k = btn.dataset.fault;
      if (k === "storm") {
        btn.setAttribute("aria-pressed", String(faults.drop && faults.digit && faults.inject));
      } else {
        btn.setAttribute("aria-pressed", String(Boolean(faults[k])));
      }
    });
  }

  function toggleFault(key, forceVal = null) {
    if (key === "reset") {
      faults.drop = faults.digit = faults.inject = false;
      clickSound("ok");
    } else if (key === "storm") {
      const allOn = faults.drop && faults.digit && faults.inject;
      const next = forceVal !== null ? forceVal : !allOn;
      faults.drop = faults.digit = faults.inject = next;
      sparkLife = next ? 1 : 0;
      clickSound(next ? "fault" : "ok");
    } else if (Object.hasOwn(faults, key)) {
      faults[key] = forceVal !== null ? forceVal : !faults[key];
      sparkLife = faults[key] ? 1 : 0.3;
      clickSound(faults[key] ? "fault" : "ok");
    }
    renderTelemetry();
  }

  qsa(".cc-sw[data-fault]").forEach(btn => {
    btn.addEventListener("click", () => toggleFault(btn.dataset.fault));
  });
  qs("#cc-reset")?.addEventListener("click", () => toggleFault("reset"));
  soundBtn?.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.textContent = soundOn ? "AUDIO: ON" : "AUDIO: OFF";
    if (soundOn) clickSound("ok");
  });

  renderTelemetry();

  // 60fps Oscilloscope + 4-Node Signal Bus Renderer
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const nodes = [
      { id: "OCR", label: "OCR EXTRACT", sub: "AR / EN" },
      { id: "MCP", label: "MCP TOOL", sub: "IDEMPOTENT" },
      { id: "GATE", label: "CODE GATE", sub: "DETERMINISTIC" },
      { id: "HUMAN", label: "SIGN-OFF", sub: "HUMAN ONLY" }
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function draw(ts) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) { requestAnimationFrame(draw); return; }

      const mode = currentMode();
      const dt = reduced.matches ? 0 : 0.016;
      pulsePhase = (pulsePhase + dt * (mode === "clean" ? 0.42 : 0.62)) % 1;
      sparkLife = Math.max(0, sparkLife - dt * 1.4);

      ctx.clearRect(0, 0, w, h);

      // Technical oscilloscope grid
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.lineWidth = 1;
      const step = 28;
      ctx.beginPath();
      for (let x = step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // Node coordinates
      const padX = Math.max(46, w * 0.11);
      const busY = h * 0.47;
      const span = (w - padX * 2) / (nodes.length - 1);
      const pts = nodes.map((n, i) => ({ ...n, x: padX + i * span, y: busY }));

      // Connections between nodes
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const isDroppedWire = faults.drop && i === 1;
        const isBlockedFinal = (faults.digit || faults.inject) && i === 2;

        ctx.save();
        if (isDroppedWire) {
          // Severed main wire
          ctx.strokeStyle = "rgba(250,76,23,0.45)";
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

          // Overhead amber/green Replay Cache Bypass Arc!
          ctx.setLineDash([]);
          ctx.strokeStyle = "#ffb020";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y - 12);
          ctx.quadraticCurveTo((a.x + b.x) / 2, a.y - 54, b.x, b.y - 12);
          ctx.stroke();

          ctx.fillStyle = "#ffc456";
          ctx.font = "600 10px SFMono-Regular, Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText("REPLAY CACHE (0 DUP)", (a.x + b.x) / 2, a.y - 40);

          // Break X marker
          const mx = (a.x + b.x) / 2;
          ctx.strokeStyle = "#fa4c17";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - 5, a.y - 5); ctx.lineTo(mx + 5, a.y + 5);
          ctx.moveTo(mx + 5, a.y - 5); ctx.lineTo(mx - 5, a.y + 5);
          ctx.stroke();
        } else if (isBlockedFinal) {
          // Blocked wall before human sign-off
          ctx.strokeStyle = "rgba(250,76,23,0.35)";
          ctx.setLineDash([3, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.setLineDash([]);

          // Vertical Vermilion Shield Wall
          const wx = a.x + (b.x - a.x) * 0.42;
          ctx.strokeStyle = "#fa4c17";
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(wx, a.y - 24); ctx.lineTo(wx, a.y + 24); ctx.stroke();
          ctx.fillStyle = "#ff926e";
          ctx.font = "700 9.5px SFMono-Regular, Consolas, monospace";
          ctx.textAlign = "center";
          ctx.fillText("GATE HOLD", wx, a.y - 30);
        } else {
          ctx.strokeStyle = "#3a3d36";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.restore();
      }

      // Animated traveling signal packet(s)
      const maxProgress = (faults.digit || faults.inject) ? 0.68 : 1;
      const p = (pulsePhase % maxProgress);
      const segF = p * (pts.length - 1);
      const seg = Math.min(pts.length - 2, Math.floor(segF));
      const localT = segF - seg;
      let px = pts[seg].x + (pts[seg + 1].x - pts[seg].x) * localT;
      let py = pts[seg].y;
      if (faults.drop && seg === 1) {
        // Ride the quadratic replay bypass arc!
        const a = pts[1], b = pts[2], cx = (a.x + b.x) / 2, cy = a.y - 54;
        const u = 1 - localT;
        px = u * u * a.x + 2 * u * localT * cx + localT * localT * b.x;
        py = u * u * (a.y - 12) + 2 * u * localT * cy + localT * localT * (b.y - 12);
      }

      const pktColor = (faults.digit || faults.inject) ? "#fa4c17" : faults.drop ? "#ffb020" : "#2ee57b";
      ctx.save();
      ctx.fillStyle = pktColor;
      ctx.shadowColor = pktColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Nodes
      pts.forEach((n, idx) => {
        const isFaultNode =
          (faults.digit && idx === 0) ||
          (faults.inject && idx === 1) ||
          ((faults.digit || faults.inject) && idx === 2);
        const isCacheNode = faults.drop && idx === 1;
        const stroke = isFaultNode ? "#fa4c17" : isCacheNode ? "#ffb020" : "#4b4e46";
        const fill = isFaultNode ? "#2a140d" : isCacheNode ? "#271e0d" : "#181a17";

        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(n.x - 36, n.y - 18, 72, 36, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f5f5f0";
        ctx.font = "700 10.5px SFMono-Regular, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(n.id, n.x, n.y + 3);

        ctx.fillStyle = isFaultNode ? "#ff926e" : "#8b8e86";
        ctx.font = "500 9.5px SFMono-Regular, Consolas, monospace";
        ctx.fillText(n.sub, n.x, n.y + 33);
        ctx.restore();
      });

      // Scrolling bottom integrity oscilloscope waveform
      const waveY = h - 34;
      let amp = 0;
      if (!reduced.matches) {
        if (faults.digit || faults.inject) {
          amp = (Math.sin(ts * 0.025) * 14 + (Math.random() - 0.5) * 14) * (0.7 + sparkLife * 0.6);
        } else if (faults.drop) {
          amp = Math.sin(ts * 0.015) * 9 + (Math.sin(ts * 0.06) > 0.85 ? -12 : 0);
        } else {
          amp = Math.sin(ts * 0.008) * 3.5 + Math.sin(ts * 0.02) * 1.5;
        }
        waveHistory.push(amp);
        if (waveHistory.length > 110) waveHistory.shift();
      }

      ctx.save();
      ctx.strokeStyle = (faults.digit || faults.inject) ? "#fa4c17" : faults.drop ? "#ffb020" : "#2ee57b";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const dx = (w - 28) / (waveHistory.length - 1);
      waveHistory.forEach((v, i) => {
        const x = 14 + i * dx;
        const y = waveY + v;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      if (!reduced.matches) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // 4. X-Ray Architecture Blueprint Mode
  const xrayBtn = qs("#xray-toggle");
  const hud = qs("#xray-hud");
  function setXray(on) {
    document.documentElement.dataset.xray = on ? "on" : "off";
    xrayBtn?.setAttribute("aria-pressed", String(on));
    clickSound(on ? "ok" : "click");
    if (on && hud) {
      const nodes = document.querySelectorAll("*").length;
      qs("#xray-stats").textContent = `${nodes} DOM nodes · ${window.innerWidth}×${window.innerHeight}px · 0 external trackers · 100% static`;
    }
  }
  xrayBtn?.addEventListener("click", () => setXray(document.documentElement.dataset.xray !== "on"));
  qs("#xray-exit")?.addEventListener("click", () => setXray(false));

  // 5. Command Palette (Cmd+K / Ctrl+K / /)
  const cmdk = qs("#cmdk");
  const cmdInput = qs("#cmdk-input");
  const cmdList = qs("#cmdk-list");
  let activeIdx = 0;

  const commands = [
    { label: "Inject fault: Drop MCP tool reply", meta: "Chaos · Key 1", run: () => { qs("#top").scrollIntoView(); toggleFault("drop", true); } },
    { label: "Inject fault: Corrupt Arabic OCR digit", meta: "Chaos · Key 2", run: () => { qs("#top").scrollIntoView(); toggleFault("digit", true); } },
    { label: "Inject fault: Adversarial prompt injection", meta: "Chaos · Key 3", run: () => { qs("#top").scrollIntoView(); toggleFault("inject", true); } },
    { label: "Chaos Storm: Fire all 3 faults at once", meta: "Chaos · Key 4", run: () => { qs("#top").scrollIntoView(); toggleFault("storm", true); } },
    { label: "Reset Chaos Console to clean state", meta: "Chaos · Key 0", run: () => toggleFault("reset") },
    { label: "Toggle X-Ray Architecture Blueprint Mode", meta: "View · Key X", run: () => setXray(document.documentElement.dataset.xray !== "on") },
    { label: "Try live bilingual invoice validator", meta: "Lab · #lab-live", run: () => { location.hash = "#lab-live"; qs("#lab").scrollIntoView(); } },
    { label: "Inspect TQEN 40-invoice benchmark (24 → 0)", meta: "Lab · #lab-invoices", run: () => { location.hash = "#lab-invoices"; qs("#lab").scrollIntoView(); } },
    { label: "Inspect Local Qwen MCP replay runs", meta: "Lab · #lab-runs", run: () => { location.hash = "#lab-runs"; qs("#lab").scrollIntoView(); } },
    { label: "Run ATG Logistics 6-role freight workflow", meta: "Shipped · #atg", run: () => { location.hash = "#atg"; qs("#systems").scrollIntoView(); } },
    { label: "Run Crave It cloud-kitchen meal plan", meta: "Shipped · #crave", run: () => { location.hash = "#crave"; qs("#systems").scrollIntoView(); } },
    { label: "Break the ClinicalBridge 4-agent pipeline", meta: "Prototype · #clinicalbridge", run: () => qs("#clinicalbridge").scrollIntoView() },
    { label: "Copy contact email (wael.bt2@gmail.com)", meta: "Hire", run: () => qs("#copy")?.click() },
    { label: "Toggle Dark / Light instrument theme", meta: "Theme", run: () => qs("#theme")?.click() },
    { label: "Toggle hardware switch audio", meta: "Audio", run: () => soundBtn?.click() }
  ];

  function renderCmds(query = "") {
    const q = query.trim().toLowerCase();
    const list = commands.filter(c => (c.label + " " + c.meta).toLowerCase().includes(q));
    activeIdx = Math.min(activeIdx, Math.max(0, list.length - 1));
    cmdList.innerHTML = list.length
      ? list.map((c, i) => `<button class="cmdk-item${i === activeIdx ? " active" : ""}" data-idx="${i}"><span>${c.label}</span><small>${c.meta}</small></button>`).join("")
      : `<div style="padding:14px;color:var(--muted);font:13px var(--mono)">No matching command.</div>`;
    qsa(".cmdk-item").forEach(btn => {
      btn.onclick = () => {
        const cmd = list[Number(btn.dataset.idx)];
        cmdk.close();
        if (cmd) cmd.run();
      };
    });
    return list;
  }

  function openCmdk() {
    if (!cmdk) return;
    cmdInput.value = "";
    activeIdx = 0;
    renderCmds("");
    cmdk.showModal();
    cmdInput.focus();
  }

  qs("#cmdk-open")?.addEventListener("click", openCmdk);
  cmdInput?.addEventListener("input", () => { activeIdx = 0; renderCmds(cmdInput.value); });
  cmdInput?.addEventListener("keydown", e => {
    const items = qsa(".cmdk-item");
    if (!items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); activeIdx = (activeIdx + 1) % items.length; renderCmds(cmdInput.value); }
    else if (e.key === "ArrowUp") { e.preventDefault(); activeIdx = (activeIdx - 1 + items.length) % items.length; renderCmds(cmdInput.value); }
    else if (e.key === "Enter") { e.preventDefault(); items[activeIdx]?.click(); }
  });
  cmdk?.addEventListener("click", e => {
    if (e.target === cmdk) cmdk.close();
  });

  // Global keyboard shortcuts (ignored while typing inside inputs/textareas)
  document.addEventListener("keydown", e => {
    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdk?.open) cmdk.close(); else openCmdk();
      return;
    }
    if (e.key === "Escape" && document.documentElement.dataset.xray === "on" && !cmdk?.open) {
      setXray(false);
      return;
    }
    if (typing || cmdk?.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); openCmdk(); }
    else if (e.key.toLowerCase() === "x") setXray(document.documentElement.dataset.xray !== "on");
    else if (e.key === "1") toggleFault("drop");
    else if (e.key === "2") toggleFault("digit");
    else if (e.key === "3") toggleFault("inject");
    else if (e.key === "4") toggleFault("storm");
    else if (e.key === "0") toggleFault("reset");
  });
})();
