// This UI reads no files and submits no data. Language choices are independent.
(() => {
"use strict";
const el = id => document.getElementById(id);
const state = {
  ui: Papers.chooseLanguage(navigator.languages || [navigator.language || "en"]),
  view: "notice", lang: "en", version: "full", format: "txt", mode: "all"
};
const t = key => Papers.locales[state.ui].ui[key];
for (const [tag, data] of Object.entries(Papers.locales)) {
  for (const menu of ["language", "locale"]) {
    const label = menu === "language" ? data.name.split(" (")[0] : data.name;
    const option = new Option(label, tag);
    option.lang = tag;
    el(menu).add(option);
  }
}
el("language").value = state.ui;
el("locale").value = state.lang;
el("paths").value = Papers.defaults;
let content = "", filename = "";

function translate() {
  const labels = Papers.locales[state.ui].ui;
  const named = {
    ...labels,
    extra: labels.extra + " (" + labels.optional + ")",
    frag: "1. robots.txt · " + labels.fragment,
    http: "2. Nginx · http " + labels.block,
    server: "3. Nginx · server " + labels.block
  };
  document.documentElement.lang = state.ui;
  document.querySelectorAll("[data-i18n]").forEach(f => { f.textContent = named[f.dataset.i18n]; });
  el("nav").setAttribute("aria-label", labels.tools);
  el("language").setAttribute("aria-label", labels.uiLanguage);
  document.querySelector(".controls").setAttribute("aria-label", labels.settings);
  document.querySelector(".output").setAttribute("aria-label", labels.preview);
}
function measure() {
  const box = el("preview"), button = el("expand");
  const expanded = box.classList.contains("expanded");
  button.hidden = !expanded && box.scrollHeight <= box.clientHeight + 1;
  button.textContent = t(expanded ? "less" : "more");
  button.setAttribute("aria-expanded", String(expanded));
}
el("expand").onclick = () => { el("preview").classList.toggle("expanded"); measure(); };
window.addEventListener("resize", measure);
function render() {
  const {view, lang, version, format, mode, ui} = state;
  const paper = view === "notice", web = view === "web", kind = el("kind").value;
  const out = el("preview");
  const full = version === "full";
  const code = web || (paper && format !== "txt");
  const wording = Papers.locales[lang].ui;
  document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
  document.querySelectorAll("[data-key] button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.value === state[b.parentElement.dataset.key])));
  el("langs").hidden = web;
  el("translation").hidden = web || lang === "en";
  el("noticeOptions").hidden = !paper;
  el("webOptions").hidden = !web;
  el("mailOptions").hidden = view !== "mail";
  el("status").textContent = "";
  el("paths").setAttribute("aria-invalid","false");
  el("copy").disabled = el("save").disabled = false;
  out.className = code ? "code" : (paper ? "" : "mail");
  out.lang = web ? "en" : lang;
  el("tag").lang = out.lang;
  const labels = (title, lead, tag, note, copy) => {
    el("title").textContent = t(title);
    el("lead").textContent = t(lead);
    el("tag").textContent = tag;
    el("note").textContent = t(note);
    el("copyLabel").textContent = t(copy);
    document.title = t(title) + " · NoClaude Papers";
  };
  if (paper) {
    labels("heading","description",wording.reservation,format === "tex" ? "texHint" : "note","copyNotice");
    el("variantHint").textContent = t(full ? "fullHint" : "shortHint");
    content = Papers.manuscript(lang, version, format);
    filename = (full ? "notice" : "short") + "." + lang + "." + format;
  } else if (web) {
    const robots = kind === "robots";
    labels("web","webLead",robots ? "Robots.txt" : "Nginx · " + kind,robots ? "robotsHint" : "nginxHint","copyRules");
    el("modeHint").textContent = t(mode === "all" ? "allHint" : "trainingHint");
    filename = robots ? "robots.txt.example" : "nginx-" + kind + ".conf";
    try { content = Papers.rules(el("paths").value, mode)[kind]; }
    catch (e) {
      el("paths").setAttribute("aria-invalid","true");
      el("copy").disabled = el("save").disabled = true;
      el("filename").textContent = "";
      out.className = "bad"; out.lang = ui;
      out.textContent = t(e.message === "count" ? "count" : "badPath");
      content = ""; filename = ""; measure();
      return;
    }
  } else {
    labels("mailHeading","mailLead",wording.draft,"mailHint","copyMail");
    filename = "request." + lang + ".txt";
    content = Papers.letter(lang, {title: el("paper").value, url: el("url").value, extra: el("extra").value});
  }
  el("filename").textContent = filename;
  out.textContent = content.trimEnd();
  out.scrollTop = 0;
  measure();
}
document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => { state.view = b.dataset.view; render(); });
document.querySelectorAll("[data-key] button").forEach(b => b.onclick = () => { state[b.parentElement.dataset.key] = b.dataset.value; render(); });
el("language").onchange = () => { state.ui = el("language").value; translate(); render(); };
el("locale").onchange = () => { state.lang = el("locale").value; render(); };
["paths","paper","url","extra"].forEach(k => el(k).oninput = render);
el("kind").onchange = render;
translate();
el("copy").onclick = async () => {
  if (!content) return;
  try {
    await navigator.clipboard.writeText(content);
    el("status").textContent = t("copied");
  } catch {
    el("preview").focus();
    const sel = window.getSelection();
    sel.selectAllChildren(el("preview"));
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    el("status").textContent = copied ? t("copied") : t("manual");
  }
};
el("save").onclick = () => {
  if (!content) return;
  const href = URL.createObjectURL(new Blob([content.trimEnd() + "\n"], {type:"text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = href; link.download = filename;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
  el("status").textContent = t("downloaded");
};
render();
})();
