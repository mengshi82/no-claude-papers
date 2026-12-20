# Maintaining NoClaude Papers

[Overview](README.md) · [中文说明](README.zh-CN.md)

## Add or revise a translation

1. Copy [src/locales/en.json](src/locales/en.json) to a new file named with a canonical language tag, such as `it.json`. Set `name` to the language's own name. New files appear automatically after a build.
2. Translate every value. Keep the keys, the single `{title}` marker in the subject, all client tokens, product names and configuration syntax intact. Use plain text. The renderer escapes HTML and LaTeX.
3. Check the scope of the English wording, including controlled affiliates, representatives, supplements, existing permissions and statutory exceptions. Ask a fluent reviewer to check the result. Describe any differences in the change request. Do not submit manuscripts or private URLs as examples.
4. Rebuild, run the tests and review the new language on narrow and wide screens. Try a different interface language from the output language. Check line breaks, the subject, the full notice, the short version and the downloaded file. Update both overview files.

## Local verification

With Node.js 20 or later, no package installation is required.

```sh
node tools/build.js
node tools/build.js --check
node --test tests/policy.test.js
```

The build embeds [the interface](src/page.html), [interaction code](src/app.js), [policy logic](src/policy.js) and all dictionaries in the single offline file `index.html`. It also writes the language folders under `templates/` and the example server files. Edit sources, then commit the generated files together. Always review the changes before distribution.

For an optional end-to-end test with an installed Nginx executable, run the following from the repository. Pass the full executable path as the last argument if it is not on PATH. The test uses a temporary prefix, a random loopback port, simulated headers and test data. It does not alter existing Nginx services.

```sh
node tests/requests.js
```

The HTML generator works without Node.js. To refresh the bilingual Word sheet after editing the Chinese or English text, use Python with `python-docx`. To refresh the example PDF, use XeLaTeX with ctex, Arphic (gbsn00lp.ttf) and TeX Gyre fonts. From the repository root, run the following and review both rendered documents.

```sh
python tools/make_word.py
cd templates
xelatex -no-shell-escape example.tex
xelatex -no-shell-escape example.tex
```

## 中文维护说明

1. 复制 [en.json](src/locales/en.json)，用规范的语言标签命名，例如 `it.json`。只翻译值，保留字段名、主题中的 `{title}`、客户端标识和配置语法。
2. 请母语审校者逐项核对关联方、代行主体、补充材料、既有许可和法定例外。不要在问题报告或测试里附上未公开稿件或私密链接。
3. 在项目根目录运行上面的构建与测试命令。页面和模板由源文件生成，直接编辑生成结果会在下次构建时丢失。新增语言需要同步更新中英文首页。
4. 检查手机和桌面显示，交叉选择界面与输出语言，核对邮件主题、复制内容和下载文件。变更中英文文本后，重新生成并查看 Word 和 PDF 样页。
