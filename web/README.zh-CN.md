# 在自建网站限制论文抓取

[English](README.md) · [项目说明](../README.zh-CN.md)

这些文件是示例，只有部署到论文实际所在的主机才会生效。仅能编辑论文或项目仓库时，请向[平台管理员申请](../templates/zh-CN/request.txt)，不要把本目录的文件当成已经生效的网站设置。

## 1　确认路径和模式

先在测试站点操作，保存原配置和一份原始访问结果。用[离线生成器](../index.html)的“网站规则”填写同一主机上需要保护的路径，每行一条。

```text
/papers/2026/lee/
/supplements/lee-data.zip
/论文/正文.pdf
```

- 末尾有斜杠表示目录，自动覆盖下级文件及无斜杠入口。无斜杠表示单个路径，也覆盖附带查询参数的请求。路径区分大小写。
- 允许文字、组合标记、数字及 `._~-/`。也可粘贴 UTF-8 百分号编码的路径。不要输入域名、查询字符串、通配符或空格。仅靠查询参数区分论文的下载接口，例如 `/download?id=12`，应在应用中按文章编号控制。不要误拦整个接口。
- 默认文件覆盖 `/papers/` 和 `/supplements/`。请按实际位置替换。不要遗漏全文 HTML、PDF、补充材料、历史版本、另一个域名的附件或 CDN 缓存。
- 仅训练模式限制 ClaudeBot。全部模式另限制搜索及用户代读，并在 Nginx 层限制 Claude-Agent。该设置不会改变论文声明文字，选择时请核对两者范围。

## 2　合并爬虫规则

将 [robots.txt.example](robots.txt.example) 或生成的规则合并到每个站点根目录的 `/robots.txt`。以 UTF-8 纯文本公开提供，返回 HTTP 200。保留原来的 Sitemap、其他爬虫和访问规则，避免出现更具体的 Allow 覆盖限制。新建专属组时，检查原先的 `User-agent: *` 限制是否需同时写入专属组。

[Anthropic 的爬虫说明](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)列出三种爬虫，另有[托管浏览器](https://support.claude.com/en/articles/18234133)。规则需要保留对 robots.txt 本身的访问。[RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) 还说明了路径匹配和缓存，修改可能不会立即被所有爬虫看到。请勿把保密路径写入公开文件。

## 3　让服务器拒绝匹配的请求

从同一组设置导出两份配置。以 Linux 为例，把 [nginx-http.conf](nginx-http.conf) 和 [nginx-server.conf](nginx-server.conf) 放在 `/etc/nginx/ncp/`。把以下两行分别放入对应的现有配置块，切勿将两个 include 粘贴在同一层。请勿将整个项目目录放入 Nginx 自动加载配置的目录。

```nginx
# Inside the existing http block, once
include /etc/nginx/ncp/nginx-http.conf;

# Inside the relevant server block, before redirects or rewrites
include /etc/nginx/ncp/nginx-server.conf;
```

第一个文件只在 http 层加载一次，定义匹配规则。第二个文件只用于应当执行该规则的 server。多个虚拟主机若使用不同路径集合，需要分别命名映射变量并相应修改检查。运行 `nginx -t`，通过后按站点原有方式重新加载。安装前请阅读 [map](https://nginx.org/en/docs/http/ngx_http_map_module.html) 和 [return](https://nginx.org/en/docs/http/ngx_http_rewrite_module.html#return) 文档。

若 CDN 能直接返回缓存内容，请在缓存查询之前设置相同限制，确认不会把拒绝结果缓存给正常读者。规则不能判断是否另有授权，也无法识别伪装成普通浏览器的请求。授权访问可另设经身份验证的入口。保密材料应先做登录鉴权。

## 4　验证和撤销

把下列示例中的域名和路径换成你管理的测试站地址。Windows PowerShell 可用 `curl.exe`。模拟请求仅验证规则行为，不能证明真实请求来自哪家公司。

```sh
curl -sS -A "ClaudeBot/1.0" https://papers.example.org/robots.txt
curl -sSI -A "ClaudeBot/1.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "Claude-User/1.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "Mozilla/5.0" https://papers.example.org/papers/sample.pdf
curl -sSI -A "ClaudeBot/1.0" https://papers.example.org/about
```

预期依次为爬虫可读的规则、403、全部模式下 403（仅训练模式下保持原响应）、原有读者响应、原有非论文页响应。另测附件、带参数的 GET、缓存命中和其他文件域名。若普通读者也受影响，恢复原文件，重新检查和加载，核查 CDN 配置。日志仅保存必要信息，避免记录带签名的下载链接。
