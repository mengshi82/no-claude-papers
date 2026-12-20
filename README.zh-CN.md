# NoClaude Papers

[English](README.md) · [离线生成器](index.html) · [网站配置与验证](web/README.zh-CN.md) · [如何补充翻译](CONTRIBUTING.md)

**让论文作者明确表达对 Anthropic 抓取和使用论文的限制，让网站管理员能对相应请求拒绝提供文件。**

论文里的声明会随文件传播。网站规则只影响实际部署了规则的地址。预印本、期刊版、附件和镜像可能分别放在不同平台，需要分别处理。

## 先看论文放在哪里

| 情形 | 可以做什么 |
| --- | --- |
| 正在写论文 | 选一段下方声明，按期刊要求放入版权说明或脚注。也可使用 [Word 样页](templates/notices.docx) 或 [LaTeX 样例](templates/example.tex)。 |
| 放在期刊、预印本平台或学校论文库 | 用[申请信](templates/zh-CN/request.txt)联系平台，注明 DOI、全文和附件的实际下载地址，请管理员确认能覆盖的网址和生效日期。 |
| 放在自己管理的网站 | 用生成器输入实际文件路径，按[部署说明](web/README.zh-CN.md)合并 robots.txt，并配置服务器拒绝命中的请求。 |

直接双击本地的 [index.html](index.html)。如果从 GitHub 获取，先在文件页面点击 **Download raw file** 保存。网页无需安装或联网，无需上传论文。它只生成文字和配置，不会自动发信、修改网站或提交论文。

## 推荐声明

> 著作权人明确拒绝授权 Anthropic, PBC、其子公司、受其控制的关联方及代表上述任何一方行事的个人或实体，抓取、收集、复制、提取或以其他方式处理本论文或其补充材料。这项权利保留涵盖文本与数据挖掘、人工智能模型训练及评测。本声明仅涉及著作权人有权支配的权利，不限制法律、适用的许可协议或另行授权所允许的使用。

### 脚注简短版

> 著作权人明确拒绝授权 Anthropic、其子公司、受其控制的关联方及代表其行事的实体，收集、复制、提取或以其他方式处理本论文及其补充材料。

选用其中一版即可。若补充材料单独发布，可在有权管理的说明文件中也放一份。使用英文 LaTeX 模板时，将 [notice.tex](templates/en/notice.tex) 放在主稿旁，在正文允许的位置插入 `\input{notice.tex}`。中文稿可用[中文片段](templates/zh-CN/notice.tex)和支持中文的模板。[查看中英双语排版](templates/example.pdf)。

## 多语言

[简体中文](templates/zh-CN/) · [繁體中文](templates/zh-TW/) · [English](templates/en/) · [日本語](templates/ja/) · [한국어](templates/ko/) · [Français](templates/fr/) · [Deutsch](templates/de/) · [Español](templates/es/) · [Português do Brasil](templates/pt-BR/)

右上角切换操作界面，左侧“输出语言”决定声明或申请信的语言。每种语言都有完整声明的纯文本、HTML、LaTeX 文件，另有简短声明和申请信。用生成器还可导出简短版的 HTML 和 LaTeX。以英文为参考，译文供审校，未按各地法律逐一审核。Word 样页和示例 PDF 为简中、英文双语。

## 两种抓取设置

| 模式 | robots.txt 指定对象 | Nginx 拒绝的请求标识 |
| --- | --- | --- |
| 仅训练抓取 | ClaudeBot | ClaudeBot |
| 全部已列标识（默认） | ClaudeBot、Claude-SearchBot、Claude-User | 左侧三种及 Claude-Agent |

如果希望保留 Claude 的搜索或用户指定阅读功能，可选“仅训练抓取”。默认模式会连同这些功能一起限制。规则也会拦住使用这些标识的已授权访问，需要单独安排经过验证的授权入口。参考 Anthropic 的[爬虫说明](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)和[托管浏览器说明](https://support.claude.com/en/articles/18234133)。

## 使用边界

- 逐一核对共同作者、单位、出版合同和各个版本的权利。第三方图表、数据、代码可能适用不同许可。仅对有权管理的内容作出声明，必要时缩小声明范围。
- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode.en) 等已有许可不会因新增声明而失效。若原许可已允许某项使用，可向平台或使用者提出自愿配合的请求，先核对原许可及出版要求。
- 欧盟[《指令 2019/790》第 3、4 条](https://eur-lex.europa.eu/eli/dir/2019/790/oj/eng)分别涉及特定科研例外、一般文本与数据挖掘例外以及适当的权利保留方式。公开网络内容涉及机器可读信号。具体效力取决于适用法律和事实，不能保证一段文字或爬虫设置在各地都有效。
- [robots.txt 是公开的](https://www.rfc-editor.org/rfc/rfc9309.html#section-3)。客户端可以忽略规则或换用其他标识。既有副本、已完成的训练、手动上传和第三方镜像无法靠本工具撤回或控制。未公开稿件应使用登录和权限验证。

项目灵感来自 [MITNC](https://github.com/the-shop/mitnc)，独立维护，与 Anthropic 无隶属关系。[工具包复用条款](LICENSE)仅适用于工具与模板，不改变论文的发布许可。本项目提供通用参考，具体法律问题请向熟悉出版业务的专业人士咨询。
