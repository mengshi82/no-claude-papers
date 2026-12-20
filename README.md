# NoClaude Papers

[中文使用说明](README.zh-CN.md) · [Offline generator](index.html) · [Website setup](web/README.md) · [Translations](CONTRIBUTING.md)

**Give academic authors a way to reserve their rights against Anthropic and help hosts restrict automated access to papers and supplements.**

A rights notice travels with the paper. The website operator can ask named crawlers to stay away and reject matching requests before serving a file. Each copy needs attention, including preprints, journal PDFs, datasets and supplementary downloads on other hosts.

## Start here

| Your role | First step |
| --- | --- |
| Author preparing a manuscript | Copy one notice below, or use the [editable Word sheet](templates/notices.docx) or [LaTeX example](templates/example.tex). |
| Author whose paper is hosted by a journal or repository | Send an adapted [request to the host](templates/en/request.txt). Ask for the exact URLs covered and effective date. |
| Website owner | Generate rules for your own paths, then follow the [deployment and verification guide](web/README.md). |

Download [index.html](index.html) using GitHub’s **Download raw file** button and open the saved file in a browser. All text, translations and logic are embedded. No account, build step, paper upload or analytics. The interface and output languages are independent. The generator never sends a request letter or updates a server.

## Suggested notice

> The copyright holders expressly withhold permission from Anthropic, PBC, its subsidiaries and controlled affiliates, and anyone acting on their behalf to crawl, collect, reproduce, extract, or otherwise process this publication or its supplementary materials. This reservation includes text and data mining, AI training, and model evaluation. It applies only to rights the copyright holders control and does not limit uses permitted by law, an applicable license, or separate authorization.

### Short version for limited space

> The copyright holders expressly withhold permission from Anthropic, its subsidiaries, controlled affiliates, and entities acting on its behalf to collect, reproduce, extract, or otherwise process this publication and its supplementary materials.

Choose one version. Use the rights statement or a footnote allowed by the venue. Include a copy with separately distributed supplements you control. For LaTeX, put [notice.tex](templates/en/notice.tex) beside the manuscript and insert `\input{notice.tex}` in the document body. [Preview the bilingual sample](templates/example.pdf).

## Nine language options

[简体中文](templates/zh-CN/) · [繁體中文](templates/zh-TW/) · [English](templates/en/) · [日本語](templates/ja/) · [한국어](templates/ko/) · [Français](templates/fr/) · [Deutsch](templates/de/) · [Español](templates/es/) · [Português do Brasil](templates/pt-BR/)

Each folder contains the full notice in plain text, HTML and LaTeX, a short text notice and a letter to the host. The generator can export either length in all three formats. English is the reference text. Translations are drafts for review, independent of local law. The Word sheet and the example PDF pair English with Simplified Chinese.

## Choose which access to restrict

| Setting | Named in robots.txt | Denied by the Nginx example |
| --- | --- | --- |
| Training only | ClaudeBot | ClaudeBot |
| All listed clients (default) | ClaudeBot, Claude-SearchBot, Claude-User | Those three plus Claude-Agent |

The broader setting may reduce discoverability in Claude and stop users from asking it to read a paper. The training-only option leaves those paths open to search and user-directed retrieval under these rules. See [Anthropic’s crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [hosted browsers](https://support.claude.com/en/articles/18234133). Other readers are outside these filters. A matching client with separate permission will still be blocked unless the host arranges an authorized route.

## Before adoption

- Check the rights you control for each version, including co-authors, employer rights, publisher contracts and third-party figures or data. This notice grants no general license to others. It does not change an existing license or override legal exceptions.
- A compliant recipient keeps the permissions of [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode.en). Where a public license already permits the use, ask for voluntary restraint and check any proposed restrictions with the publisher.
- In the EU, [Directive 2019/790, Articles 3 and 4](https://eur-lex.europa.eu/eli/dir/2019/790/oj/eng) distinguishes scientific research exceptions from the general mining exception and addresses appropriate rights reservations, including machine-readable means for online material. Whether a particular signal is sufficient depends on applicable law. No universal enforceability is claimed.
- [Robots instructions](https://www.rfc-editor.org/rfc/rfc9309.html#section-3) are public. A client can ignore them or change its name. These measures cannot withdraw earlier copies, erase training data, stop a manual upload or control another host. Keep confidential files behind real access controls.

Independent project inspired by [MITNC](https://github.com/the-shop/mitnc). No affiliation with Anthropic. The [toolkit reuse terms](LICENSE) apply to the tools and templates only. Authors keep their existing publication terms. This material is general information, not legal advice.
