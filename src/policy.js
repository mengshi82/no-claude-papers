// Shared by the downloadable page, the build script and the tests.
// No network access. Keep paths literal in Nginx and URI-encode the robots rules.
function createPapers(locales) {
  "use strict";
  function locale(tag) {
    if (!Object.hasOwn(locales, tag)) throw Error("Unknown language: " + tag);
    return locales[tag];
  }
  function chooseLanguage(tags) {
    for (const tag of tags) {
      if (Object.hasOwn(locales, tag)) return tag;
      if (/^zh-(TW|HK|MO|Hant)(-|$)/i.test(tag)) return "zh-TW";
      const base = tag.toLowerCase().split("-")[0];
      const match = Object.keys(locales).find(k => k.toLowerCase().split("-")[0] === base);
      if (match) return match;
    }
    return "en";
  }
  function forTex(text) {
    const commands = {"\\": "\\textbackslash{}", "^": "\\textasciicircum{}", "~": "\\textasciitilde{}"};
    return text.replace(/[\\#%&$_{}~^]/g, char => commands[char] || "\\" + char);
  }
  const defaults = "/papers/\n/supplements/";
  const bots = ["ClaudeBot", "Claude-SearchBot", "Claude-User"];
  function manuscript(lang, version, format) {
    if (!["full", "short"].includes(version)) throw Error("Invalid notice version");
    const text = locale(lang)[version];
    if (format === "txt") return text;
    if (format === "tex") return "\\par\\noindent " + forTex(text) + "\\par";
    if (format === "html") {
      const safe = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return '<p lang="' + lang + '" class="rights-notice">\n  ' + safe + '\n</p>';
    }
    throw new Error("Invalid manuscript format");
  }
  function parsePaths(input) {
    const lines = input.split(/\r?\n/).map(p => p.trim()).filter(Boolean);
    const paths = [...new Set(lines.map(line => {
      if (!line.startsWith("/") || /%2f/i.test(line)) throw new Error("path");
      try { return decodeURIComponent(line); } catch { throw new Error("path"); }
    }))];
    if (!paths.length || paths.length > 30) throw new Error("count");
    for (const p of paths) {
      if (p.length > 240 || !/^\/[\p{L}\p{M}\p{N}._~/-]+$/u.test(p) ||
          p.includes("//") || p.split("/").some(x => x === "." || x === "..") ||
          /^\/robots\.txt(?:\/|$)/i.test(p)) throw new Error("path");
    }
    return paths;
  }
  function rules(input, mode = "all") {
    const paths = parsePaths(input);
    if (!["all", "training"].includes(mode)) throw new Error("mode");
    const agents = mode === "all" ? bots : bots.slice(0, 1);
    const tokens = mode === "all" ? agents.concat("Claude-Agent") : agents;
    const disallow = [];
    const patterns = [];
    for (const p of paths) {
      const dir = p.endsWith("/");
      const stem = dir ? p.slice(0, -1) : p;
      const encoded = encodeURI(stem);
      if (dir) disallow.push("Disallow: " + encoded + "/");
      // Match the bare directory or file, with or without a query string.
      disallow.push("Disallow: " + encoded + "$", "Disallow: " + encoded + "?");
      patterns.push("    ~^" + stem.replaceAll(".", "[.]") + (dir ? "(?:/|$)" : "$") + " 1;");
    }
    const robots = agents.map(a => "User-agent: " + a + "\n" + disallow.join("\n")).join("\n\n") + "\n";
    const http = [
      "# Include once inside http {}. Apply the server check only to the intended host.",
      "map $http_user_agent $ncp_client {",
      "    default 0;",
      "    ~*(?:^|[^a-z0-9_-])(?:" + tokens.join("|") + ")(?:[^a-z0-9_-]|$) 1;",
      "}",
      "map $uri $ncp_path {",
      "    default 0;",
      "    /robots.txt 0;",
      ...patterns,
      "}",
      'map "$ncp_client:$ncp_path" $ncp_deny {',
      "    default 0;",
      '    "1:1" 1;',
      "}", ""
    ].join("\n");
    const server = [
      "# Include in the target server {} before redirects or rewrites.",
      "# Requires the matching http-level maps.",
      "if ($ncp_deny) { return 403; }", ""
    ].join("\n");
    return { robots, http, server };
  }
  function letter(lang, {title = "", url = "", extra = ""} = {}) {
    const clean = s => s.replace(/[\x00-\x1F\x7F]+/g, " ").trim();
    const {full, ui, mail} = locale(lang);
    const name = clean(title) || "[" + ui.title + "]";
    const link = clean(url) || "[" + ui.url + "]";
    const supplement = clean(extra);
    return [
      mail.subject.replace("{title}", () => name),
      "", mail.greeting, "", mail.intro,
      name, link, supplement ? ui.extra + " — " + supplement : null,
      "", mail.request, "", full, "", mail.controls,
      "", mail.confirm, "", mail.thanks, "[" + mail.signature + "]"
    ].filter(line => line !== null).join("\n");
  }
  return { locales, defaults, bots, manuscript, parsePaths, rules, letter, chooseLanguage };
}
if (typeof module !== "undefined" && module.exports) module.exports = createPapers(require("./locales.js"));
