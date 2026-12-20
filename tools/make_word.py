"""Rebuild the editable bilingual sheet after node tools/build.js. Needs python-docx."""
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn

templates = Path(__file__).resolve().parents[1] / "templates"
doc = Document()
section = doc.sections[0]
section.page_width, section.page_height = Inches(8.5), Inches(11)
section.left_margin = section.right_margin = Inches(0.92)
section.top_margin, section.bottom_margin = Inches(.78), Inches(.78)
props = doc.core_properties
props.title = "学术论文与补充材料的权利声明"
props.subject = "Publication rights notices for academic papers"
props.author = "NoClaude Papers"
props.comments = ""
props.last_modified_by = "NoClaude Papers"

def style(key, latin, east, size, line, before=0, after=0, bold=False, color="000000"):
    s = doc.styles[key] if key in doc.styles else doc.styles.add_style(key, WD_STYLE_TYPE.PARAGRAPH)
    s.font.name, s.font.size, s.font.bold = latin, Pt(size), bold
    s.font.color.rgb = RGBColor.from_string(color)
    fonts = s.element.get_or_add_rPr().rFonts
    for attr in list(fonts.attrib):
        if "theme" in attr.lower():
            del fonts.attrib[attr]
    fonts.set(qn("w:eastAsia"), east)
    pr = s.element.get_or_add_pPr()
    for border in pr.findall(qn("w:pBdr")):
        pr.remove(border)
    fmt = s.paragraph_format
    fmt.space_before, fmt.space_after = Pt(before), Pt(after)
    fmt.line_spacing = Pt(line)
    fmt.keep_together = True
    fmt.keep_with_next = key in ("Title", "Heading 1", "Subtitle")
    fmt.widow_control = True

style("Normal", "Cambria", "SimSun", 11.5, 16.5, color="192726")
style("Title", "Georgia", "Microsoft YaHei", 21, 32, bold=True)
style("Subtitle", "Georgia", "Microsoft YaHei", 15, 23, after=9)
style("Heading 1", "Calibri", "Microsoft YaHei", 14, 21, before=15, after=5, bold=True)
style("CJK text", "Cambria", "SimSun", 11, 17.5, before=6, color="1C2927")
style("Guide", "Calibri", "Microsoft YaHei", 10.5, 16.5, color="455452")
def add(text, key="Normal"):
    return doc.add_paragraph(text, style=key)
def notice(name, zh=False):
    file = Path("zh-CN" if zh else "en") / (name + ".txt")
    add((templates / file).read_text(encoding="utf-8").strip(), "CJK text" if zh else "Normal")

add("学术论文与补充材料的权利声明", "Title")
add("Publication rights notices for academic papers", "Subtitle")
add("请先核对出版协议和附件的权利归属。选择与稿件语言一致的一段声明，复制到期刊允许的位置。", "Guide")
add("完整版    Full notice", "Heading 1")
notice("notice")
notice("notice", True)
add("简短版    Short notice", "Heading 1")
notice("short")
notice("short", True)
add("放置建议    Placement", "Heading 1")
add("可按期刊规定放入版权说明或脚注。补充材料单独发布时，可在其说明文件中附上声明。限制实际下载还需托管平台配合。", "Guide")
add("Use the rights section or a permitted footnote. If supplements are distributed separately, consider including the notice in their documentation. A notice alone cannot block downloads.", "Guide")
doc.save(templates / "notices.docx")
