// The file name is the BCP 47 language tag. The offline build embeds these JSON files.
const fs = require("node:fs");
const path = require("node:path");
const folder = path.join(__dirname, "locales");
const files = fs.readdirSync(folder).filter(name => name.endsWith(".json"));
const priority = ["zh-CN", "zh-TW", "en", "ja", "ko", "fr", "de", "es", "pt-BR"];
const locales = Object.create(null);
for (const tag of new Set([...priority, ...files.map(f => f.slice(0, -5))])) {
  if (Intl.getCanonicalLocales(tag)[0] !== tag) throw Error("Invalid locale name: " + tag);
  locales[tag] = JSON.parse(fs.readFileSync(path.join(folder, tag + ".json"), "utf8"));
}
module.exports = locales;
