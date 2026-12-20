const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const p = require("../src/policy.js");
const folder = path.join(__dirname, "..");
const tags = Object.keys(p.locales);
const en = p.locales.en;
const keys = obj => Object.keys(obj).sort();

test("English short notice stays verbatim", () => {
  assert.equal(en.short, "The copyright holders expressly withhold permission from Anthropic, its subsidiaries, controlled affiliates, and entities acting on its behalf to collect, reproduce, extract, or otherwise process this publication and its supplementary materials.");
});
test("Language selection handles regions and falls back to English", () => {
  for (const tag of tags) assert.equal(p.chooseLanguage([tag]), tag);
  for (const [user, lang] of [["zh-HK", "zh-TW"], ["zh-Hant-TW", "zh-TW"], ["zh-SG", "zh-CN"],
    ["pt-PT", "pt-BR"], ["fr-CA", "fr"], ["ja-JP", "ja"], ["ko-KR", "ko"], ["en-GB", "en"]]) {
    assert.equal(p.chooseLanguage([user]), lang);
  }
  assert.equal(p.chooseLanguage(["xx", "de"]), "de");
  assert.equal(p.chooseLanguage(["xx"]), "en");
  assert.throws(() => p.manuscript("constructor", "full", "txt"));
  assert.throws(() => p.manuscript("en", "anything", "txt"));
});
for (const tag of tags) {
  test(tag + " covers the UI, paper and host letter", () => {
    const item = p.locales[tag];
    for (const section of ["ui", "mail"]) {
      assert.deepEqual(keys(item[section]), keys(en[section]));
      for (const text of Object.values(item[section])) assert.ok(text.trim());
    }
    for (const variant of ["full","short"]) {
      const text = p.manuscript(tag, variant, "txt");
      assert.match(text, /Anthropic/);
      assert(p.manuscript(tag, variant, "html").includes('lang="' + tag + '"'));
      assert(p.manuscript(tag, variant, "tex").startsWith("\\par\\noindent "));
      assert(!text.includes("undefined"));
    }
    assert.match(item.full, /Anthropic, PBC/);
    assert.equal(item.mail.subject.split("{title}").length, 2);
    const mail = p.letter(tag, {title: "α $&\nβ", url: "10.0000/xyz", extra: "/data.zip"});
    assert(mail.startsWith(item.mail.subject.replace("{title}", () => "α $& β")));
    assert(mail.includes(item.full) && mail.includes("10.0000/xyz") && mail.includes("/data.zip"));
    for (const ua of p.bots.concat("Claude-Agent")) assert(mail.includes(ua));
  });
}
test("Only expected clients are named in each mode", () => {
  const all = p.rules(p.defaults);
  const training = p.rules(p.defaults, "training");
  assert.equal(all.robots.match(/User-agent:/g).length, 3);
  assert.equal(training.robots.match(/User-agent:/g).length, 1);
  assert.match(all.http, /Claude-Agent/);
  assert.doesNotMatch(all.robots, /Claude-Agent/);
  assert.doesNotMatch(training.http, /Claude-(Agent|SearchBot|User)/);
  assert.doesNotMatch(all.robots, /User-agent: \*/);
  assert.throws(() => p.rules("/file.pdf","unknown"));
});
test("Exact files, directories and non-ASCII URLs use the correct representations", () => {
  assert.deepEqual(p.parsePaths(" /papers/\r\n/papers/\n\n/document.pdf"), ["/papers/", "/document.pdf"]);
  const result = p.rules("/paper.v1.pdf\n/论文/\n/méthode.pdf\n/연구/");
  assert(result.robots.includes("Disallow: /paper.v1.pdf$"));
  assert(result.robots.includes("Disallow: /paper.v1.pdf?"));
  assert(result.http.includes("~^/paper[.]v1[.]pdf$"));
  for (const raw of ["/论文/", "/méthode.pdf", "/연구/"]) {
    assert.deepEqual(p.rules(encodeURI(raw)), p.rules(raw));
    assert(result.robots.includes(encodeURI(raw)));
  }
  assert(result.http.includes("~^/论文(?:/|$)"));
});
test("Reject dangerous input or accidental site-wide changes", () => {
  for (const value of ["/", "", "/robots.txt", "/ROBOTS.TXT", "/a/../b", "./pdf", "/a//b", "/a?b",
    "https://example.org/paper.pdf", "/a#b", "/a;$host", "/test\\", "/file*", "/%0aAllow",
    "/%2f", "/%252f", "/%2e%2e/private", "/%0a", "/%24", "/%ZZ", "/a b", "/x\u202ey",
    "/" + "x".repeat(240), Array.from({length:31},(_,i)=>"/f"+i).join("\n")]) {
    assert.throws(() => p.rules(value), value);
  }
});
test("No external scripts or outbound form actions", () => {
  const html = fs.readFileSync(path.join(folder, "index.html"),"utf8");
  assert.doesNotMatch(html, /<script\s+src=|<iframe|<form|<img\s+src=|<link\s+rel=/i);
  assert.match(html, /default-src 'none'/);
  assert.match(html, /form-action 'none'/);
});
