(() => {
  "use strict";
  const c = window.MPK_RELEASE || {};
  const safeUrl = (s) => {
    try { const u = new URL(s); return u.protocol === "https:" ? u.href : ""; }
    catch { return ""; }
  };
  let n = 0;
  for (const key of ["android", "windows", "linux"]) {
    const a = document.getElementById(key + "-link");
    const info = c[key] || {};
    const url = safeUrl(info.url);
    if (typeof info.detail === "string" && info.detail)
      document.getElementById(key + "-detail").textContent = info.detail;
    if (!url) continue;
    a.href = url;
    a.removeAttribute("aria-disabled");
    a.removeAttribute("tabindex");
    a.querySelector("span").textContent = "Download";
    if (key === "linux") document.getElementById("linux-card").hidden = false;
    n++;
  }
  const releases = safeUrl(c.releasesUrl);
  if (releases) {
    const a = document.getElementById("releases-link");
    a.href = releases;
    a.hidden = false;
  }
  if (n) {
    const summary = document.getElementById("release-summary");
    summary.textContent = (c.version ? "Release " + c.version + " · " : "") +
      (n === 1 ? "One platform build available." : n + " platform builds available.") +
      " See release notes before installing.";
    if (c.windows && safeUrl(c.windows.url)) {
      const supported = [...document.querySelectorAll(".faq-list details")].find(x => x.querySelector("summary").textContent.includes("operating systems"));
      if (supported) supported.querySelector("p").textContent =
        "Android phones and Windows 10/11 x64 or Linux x64 (X11/Xorg, glibc 2.39+, Ubuntu 24.04 or compatible; Mint 22 family intended) are supported beta targets. Both desktop betas focus on Wi-Fi mouse, keyboard, shortcuts and text clipboard. Bluetooth, Wayland, full files, terminal and companion tools are not included in these releases. Real phone-to-PC hardware testing is still needed. iOS is planned.";
    }
  }
  if (c.proLive && typeof c.proDescription === "string" && c.proDescription) {
    document.getElementById("pro-status").textContent = "AVAILABLE";
    document.getElementById("pro-description").textContent = c.proDescription;
    document.getElementById("pro-note").textContent = c.proNote || "See current terms in the application before purchasing.";
  }
  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
