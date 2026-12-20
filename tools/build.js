// Node 20+ only. All paths are relative to the repository. No third-party packages.
const fs = require("node:fs");
const path = require("node:path");
const paper = require("../src/policy.js");
const base = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(base, file), "utf8").replaceAll("\r\n", "\n");
const check = process.argv.includes("--check");
function write(file, data) {
  const target = path.join(base, file);
  if (check) {
    if (read(file) !== data) throw Error("Out of date: " + file);
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
  }
}
const rules = paper.rules(paper.defaults);
write("web/robots.txt.example", rules.robots);
write("web/nginx-http.conf", rules.http);
write("web/nginx-server.conf", rules.server);
for (const [lang, data] of Object.entries(paper.locales)) {
  for (const format of ["txt", "tex", "html"]) {
    write("templates/" + lang + "/notice." + format, paper.manuscript(lang, "full", format) + "\n");
  }
  write("templates/" + lang + "/short.txt", data.short + "\n");
  write("templates/" + lang + "/request.txt", paper.letter(lang) + "\n");
}
const page = read("src/page.html");
const values = JSON.stringify(paper.locales).replaceAll("<", "\\u003c");
const script = read("src/policy.js") + "\nconst Papers = createPapers(" + values + ");\n" + read("src/app.js");
if (/<\/script/i.test(script) || !page.includes("/* INLINE POLICY */")) throw Error("Unsafe or missing script placeholder");
write("index.html", page.replace("/* INLINE POLICY */", () => script));
console.log(check ? "Generated files match sources." : "Generated page, templates and website examples.");
