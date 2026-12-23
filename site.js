(() => {
  "use strict";
  const c = window.MPK_RELEASE || {};
  const safeUrl = (s) => {
    try { const u = new URL(s); return u.protocol === "https:" ? u.href : ""; }
    catch { return ""; }
  };
  const verified = c.verified === true;
  let n = 0;
  for (const key of ["android", "windows", "linux"]) {
    const a = document.getElementById(key + "-link");
    const info = c[key] || {};
    const url = verified ? safeUrl(info.url) : "";
    if (typeof info.detail === "string" && info.detail)
      document.getElementById(key + "-detail").textContent = info.detail;
    if (!url) continue;
    a.href = url;
    a.removeAttribute("aria-disabled");
    a.removeAttribute("tabindex");
    a.querySelector("span").textContent = "Download";
    n++;
  }
  const releases = verified ? safeUrl(c.releasesUrl) : "";
  if (releases) {
    const a = document.getElementById("releases-link");
    a.href = releases;
    a.hidden = false;
  }
  const checksum = verified ? safeUrl(c.checksumUrl) : "";
  if (checksum) {
    const a = document.getElementById("checksums-link");
    a.href = checksum;
    a.hidden = false;
  }
  if (n) {
    const summary = document.getElementById("release-summary");
    summary.textContent = (c.version ? "Release " + c.version + " · " : "") +
      (n === 1 ? "One platform build available." : n + " platform builds available.") +
      " See release notes before installing.";
    const supported = [...document.querySelectorAll(".faq-list details")].find(x => x.querySelector("summary").textContent.includes("operating systems"));
    if (supported) supported.querySelector("p").textContent =
      safeUrl(c.linux?.url) ? "Android, Windows and Linux beta builds are available. iOS is planned. See the download section and release notes for current platform support." :
      "Android and Windows beta builds are available; Linux availability is listed in the downloads and iOS is planned. See the download section for current platform support.";
  }
  if (verified && c.proLive && typeof c.proDescription === "string" && c.proDescription) {
    document.getElementById("pro-status").textContent = "AVAILABLE";
    document.getElementById("pro-description").textContent = c.proDescription;
    document.getElementById("pro-note").textContent = c.proNote || "See current terms in the application before purchasing.";
  }
  // Physical carousel: each card retains its own wallpaper and moves through foreground and rear positions.
  const themeDemo = document.getElementById("theme-demo");
  if (themeDemo) {
    const themes = {"coastal-drift":"Coastal Drift","event-horizon":"Event Horizon","moonlit-surf":"Moonlit Surf"};
    const chips = [...themeDemo.querySelectorAll("[data-theme-choice]")];
    const cards = [...themeDemo.querySelectorAll(".theme-card")];
    let selected = "event-horizon", animating = false, pending = null;
    document.documentElement.dataset.siteTheme = selected;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function selectTheme(key) {
      if (!themes[key]) return;
      if (animating) { pending = key; return; }
      if (key === selected) return;
      const center = cards.find(card => card.dataset.pos === "main");
      const incoming = cards.find(card => card.dataset.look === key);
      const from = incoming.dataset.pos;
      const other = cards.find(card => card !== center && card !== incoming);
      if (!center || !incoming || !other || from === "main") return;
      const destination = from === "left" ? "right" : "left";
      selected = key;
      themeDemo.dataset.selected = key;
      document.documentElement.dataset.siteTheme = key;
      chips.forEach(chip => chip.setAttribute("aria-pressed", String(chip.dataset.themeChoice === key)));
      document.getElementById("theme-demo-status").textContent = themes[key] + " theme selected.";
      if (!reduced()) { animating = true; other.classList.add(from === "left" ? "wrap-left" : "wrap-right"); }
      center.dataset.pos = destination;
      incoming.dataset.pos = "main";
      other.dataset.pos = from;
      if (animating) setTimeout(() => {
        other.classList.remove("wrap-left","wrap-right");
        animating = false;
        if (pending !== null) { const next = pending; pending = null; selectTheme(next); }
      }, 650);
    }
    cards.forEach(card => card.addEventListener("click", () => selectTheme(card.dataset.look)));
    chips.forEach((chip,index) => {
      chip.addEventListener("click",()=>selectTheme(chip.dataset.themeChoice));
      chip.addEventListener("keydown",event=>{
        if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
        event.preventDefault();
        const next=event.key==="Home"?0:event.key==="End"?chips.length-1:(index+(event.key==="ArrowRight"?1:-1)+chips.length)%chips.length;
        chips[next].focus(); selectTheme(chips[next].dataset.themeChoice);
      });
    });
  }
  // Appearance is website-only, independent from carousel wallpaper selection.
  const appearanceChoices=[...document.querySelectorAll("[data-appearance-choice]")];
  function setAppearance(choice,remember=false) {
    document.documentElement.dataset.appearance=choice;
    appearanceChoices.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.appearanceChoice===choice)));
    const themeMeta=document.querySelector('meta[name="theme-color"]');
    if(themeMeta)themeMeta.content=choice==="light"?"#edf3f4":"#0a0b0d";
    if(remember){try{localStorage.setItem("mpk-appearance",choice)}catch(e){}}
  }
  setAppearance(document.documentElement.dataset.appearance==="light"?"light":"dark");
  appearanceChoices.forEach(button=>button.addEventListener("click",()=>setAppearance(button.dataset.appearanceChoice,true)));
  // Game-like visual-only demos; no receiver or permission request is made.
  document.querySelectorAll(".companion-switch").forEach(button=>button.addEventListener("click",()=>{
    const next=button.getAttribute("aria-checked")!=="true";
    button.setAttribute("aria-checked",String(next));
    button.querySelector(".mock-switch").classList.toggle("off",!next);
  }));
  // Native button semantics keep click/tap/Enter/Space available without sending a command.
  document.querySelectorAll("button.demo-key").forEach(key=>{
    let releaseTimer;
    key.addEventListener("click",()=>{
      clearTimeout(releaseTimer);
      key.classList.add("is-pressed");
      releaseTimer=setTimeout(()=>key.classList.remove("is-pressed"),165);
    });
    key.addEventListener("blur",()=>{clearTimeout(releaseTimer);key.classList.remove("is-pressed");});
  });
  // Each spotlight only tracks motion inside its own selected card. No page-global mouse handler.
  const canSpotlight=window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  document.querySelectorAll(".feature,.download-card,.theme-showcase-inner,.keys-showcase-inner").forEach(card=>{
    let frame=0,x=0,y=0;
    const stop=()=>{
      cancelAnimationFrame(frame); frame=0;
      card.classList.remove("spotlight-active");
    };
    card.addEventListener("pointermove",evt=>{
      if(!canSpotlight.matches || evt.pointerType!=="mouse")return;
      x=evt.clientX; y=evt.clientY;
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const r=card.getBoundingClientRect();
        card.style.setProperty("--mx",(x-r.left)+"px");
        card.style.setProperty("--my",(y-r.top)+"px");
        card.classList.add("spotlight-active");
      });
    },{passive:true});
    card.addEventListener("pointerleave",stop,{passive:true});
    card.addEventListener("pointercancel",stop,{passive:true});
  });
  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
