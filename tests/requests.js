// Local integration test. Run with: node tests/requests.js /path/to/nginx
// No access to a live site or to the machine's normal nginx configuration.
const { spawn, execFileSync } = require("node:child_process");
const { once } = require("node:events");
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: sleep } = require("node:timers/promises");
const assert = require("node:assert/strict");
const paper = require("../src/policy.js");
const exe = process.argv[2] ? path.resolve(process.argv[2]) : "nginx";
const loopback = "127.0.0.1";

async function availablePort() {
  const server = net.createServer();
  server.listen(0, loopback);
  await once(server, "listening");
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function run(mode) {
  const parent = path.resolve(os.tmpdir());
  const root = mkdtempSync(path.join(parent, "paper-check-"));
  if (path.dirname(root) !== parent || !/^paper-check-[a-zA-Z0-9]{6}$/.test(path.basename(root))) throw Error("Unexpected temporary directory");
  const args = ["-p", root.replaceAll("\\", "/") + "/", "-c", "nginx.conf"];
  const config = paper.rules(paper.defaults + "\n/file.v1.pdf\n/论文/\n/étude.pdf\n/資料/付録.pdf\n/연구/", mode);
  const port = await availablePort();
  let proc, count = 0;
  const request = (uri, ua, method = "GET", headers = {}) => new Promise((resolve, reject) => {
    const req = http.request({
      hostname: loopback, port, path: uri, method, agent: false,
      headers: { "User-Agent": ua, ...headers }, timeout: 2000
    }, res => {
      let body = "";
      res.on("data", chunk => { body += chunk; });
      res.on("end", () => resolve({ status: res.statusCode, body }));
      res.on("error", reject);
    });
    req.on("error", reject);
    req.on("timeout", () => req.destroy(new Error("Test timed out")));
    req.end();
  });
  async function expect(uri, ua, code, method, headers) {
    const result = await request(uri, ua, method, headers);
    assert.equal(result.status, code, mode + " " + ua + " " + uri);
    if (uri === "/robots.txt") assert.equal(result.body, config.robots);
    if (code === 403) assert.doesNotMatch(result.body, /SAMPLE_CONTENT/);
    count++;
  }
  try {
    mkdirSync(path.join(root, "logs"));
    mkdirSync(path.join(root, "temp"));
    const put = (name, text) => writeFileSync(path.join(root, name), text);
    put("robots.txt", config.robots);
    put("nginx-http.conf", config.http);
    put("nginx-server.conf", config.server);
    put("nginx.conf", [
      "daemon off;", "master_process off;", "pid logs/nginx.pid;", "error_log logs/error.log;",
      "events {}", "http {",
      "  client_body_temp_path temp/body;", "  proxy_temp_path temp/proxy;",
      "  fastcgi_temp_path temp/fcgi;", "  uwsgi_temp_path temp/uwsgi;", "  scgi_temp_path temp/scgi;",
      "  access_log off;", "  include nginx-http.conf;", "  server {",
      "    listen 127.0.0.1:" + port + ";", "    include nginx-server.conf;",
      "    location = /robots.txt { root .; default_type text/plain; }",
      "    location / { return 200 'SAMPLE_CONTENT'; }",
      "  }", "}"
    ].join("\n"));
    const opts = { cwd: root, windowsHide: true, stdio: ["ignore", "ignore", "pipe"] };
    execFileSync(exe, args.concat("-t"), { ...opts, timeout: 8000 });
    proc = spawn(exe, args, opts);
    proc.stderr.pipe(process.stderr);
    for (let attempt = 0; attempt < 50; attempt++) {
      try { await request("/", "test"); break; }
      catch (error) {
        if (proc.exitCode !== null || attempt === 49) throw error;
        await sleep(60);
      }
    }
    const cases = ["ClaudeBot/1.0", "Mozilla/5.0 (compatible; Claude-SearchBot/1.0)",
      "claude-user", "Mozilla/5.0 (Claude-Agent/1.0) Safari/537.36", "cLaUdEbOt"];
    for (const token of cases) {
      const denied = mode === "all" || /claudebot/i.test(token);
      for (const uri of ["/papers/1.pdf", "/papers", "/papers?x=1", "/supplements/data.zip",
        "/papers/sub/2.html?download=1", "/file.v1.pdf?download=1", "/%70apers/1.pdf",
        ...["/论文/正文.pdf", "/étude.pdf?download=1", "/資料/付録.pdf", "/연구/원문.pdf"].map(encodeURI)]) {
        await expect(uri, token, denied ? 403 : 200);
      }
      await expect("/papers/1.pdf", token, denied ? 403 : 200, "HEAD");
      if (denied) await expect("/papers/1.pdf", token, 403, "GET", {Range: "bytes=0-9"});
      for (const uri of ["/robots.txt", "/about", "/papers-old/x.pdf", "/fileXv1.pdf", "/file.v1.pdf.bak"])
        await expect(uri, token, 200);
    }
    for (const other of ["Mozilla/5.0", "Googlebot/2.1", "OtherClaudeBot", "ClaudeBot-Mirror", ""]) {
      await expect("/papers/1.pdf", other, 200);
      await expect("/supplements/data.zip", other, 200);
    }
    console.log(mode + ": " + count + " local HTTP checks passed");
  } finally {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const closed = once(proc, "close");
      proc.kill();
      await closed;
    }
    rmSync(root, { recursive: true, force: true, maxRetries: 3 });
  }
}
run("all").then(() => run("training")).catch(error => { console.error(error); process.exitCode = 1; });
