# Restrict access on a site you control

[中文](README.zh-CN.md) · [Overview](../README.md)

A file in a project repository has no effect on a journal, DOI resolver or storage provider. If another party serves the files, adapt the [host request](../templates/en/request.txt).

## Select the actual paths

Start in staging. Back up existing rules and record the normal response for a reader. Download and open [index.html](../index.html), then choose **Website rules**. Enter one path per line for a single host.

```text
/papers/2026/lee/
/supplements/lee-data.zip
/论文/正文.pdf
```

- A final slash covers a directory, its descendants and the bare directory URL. Without it the rule targets that exact path, including requests with query strings. Matching is case-sensitive.
- Use Unicode letters, combining marks, numbers and `._~-/`. UTF-8 percent-encoded paths are also accepted. Leave out full URLs, query strings, wildcards and spaces. If a download handler selects articles with `/download?id=12`, filter by ID in the application. Blocking the endpoint may affect other articles.
- The bundled examples use `/papers/` and `/supplements/`. Change them to cover the actual HTML, PDF, data, alternate URLs and versions. Repeat the process on each separate origin, including storage hosts and CDNs.
- Training mode targets ClaudeBot. The default also addresses search, user-directed retrieval and the hosted browser. This choice changes the website rules independently of the notice.

## Merge robots.txt

Merge [robots.txt.example](robots.txt.example) or the generated snippet into the existing root `/robots.txt` on every relevant host. Serve it as public UTF-8 plain text with HTTP 200. Keep existing sitemap entries and protections. Check more specific Allow rules. A named group may displace the wildcard group, so carry over any necessary wildcard restrictions.

See [Anthropic’s instructions](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) for the three crawler names and the [hosted browser guidance](https://support.claude.com/en/articles/18234133) for Claude-Agent. Keep the robots file readable. [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) describes matching, caching and security limitations. Never list confidential locations in a public file.

## Configure HTTP refusals

Download both Nginx files from the same settings. For example, on Linux put [nginx-http.conf](nginx-http.conf) and [nginx-server.conf](nginx-server.conf) under `/etc/nginx/ncp/`. Insert the following directives **in different contexts**. Keep the snippets outside directories whose contents are automatically included.

```nginx
# Inside the existing http block, once
include /etc/nginx/ncp/nginx-http.conf;

# Inside the relevant server block, before redirects or rewrites
include /etc/nginx/ncp/nginx-server.conf;
```

Load the [maps](https://nginx.org/en/docs/http/ngx_http_map_module.html) once. Enable the [return check](https://nginx.org/en/docs/http/ngx_http_rewrite_module.html#return) only on intended virtual hosts. If hosts have different path sets, give their maps distinct variable names and update the server checks accordingly. Run `nginx -t` before the normal reload procedure.

Apply equivalent checks before shared caches and prevent a cached denial from reaching readers. A client’s name cannot establish identity, motive or prior permission. Arrange authenticated access for exceptions and require it for confidential files.

## Verify and roll back

Replace these sample URLs with a staging site you manage. Use `curl.exe` in Windows PowerShell. These simulate headers and do not establish that real traffic came from Anthropic.

```sh
curl -sS -A "ClaudeBot/1.0" https://papers.example.org/robots.txt
curl -sSI -A "ClaudeBot/1.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "Claude-User/1.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "Mozilla/5.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "ClaudeBot/1.0" https://papers.example.org/about
```

Expect a readable robots file, 403, 403 in full mode (normal response in training mode), normal reader response and normal response outside the protected paths. Also test actual GETs, supplements, query strings, cached downloads and each alternate host. If access regresses, restore the backup, recheck, reload and verify the CDN rules. Keep signed URLs out of logs.
