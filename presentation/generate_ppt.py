"""
Generate the IP Ethics in Computing PowerPoint presentation.
Run: python generate_ppt.py
Output: Ethics_in_Computing_IP_Presentation.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import copy

# ── Brand Colors ──────────────────────────────────────────────────────────────
NAVY      = RGBColor(0x1A, 0x2A, 0x4A)   # deep navy – title / headers
GOLD      = RGBColor(0xD4, 0xAF, 0x37)   # gold accent
WHITE     = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_BG  = RGBColor(0xF0, 0xF4, 0xF8)   # near-white slide background
DARK_TEXT = RGBColor(0x1A, 0x1A, 0x2E)
MID_BLUE  = RGBColor(0x16, 0x21, 0x3E)
ACCENT    = RGBColor(0x0F, 0x3C, 0x78)

prs = Presentation()
prs.slide_width  = Inches(13.33)
prs.slide_height = Inches(7.5)

BLANK_LAYOUT = prs.slide_layouts[6]   # completely blank


# ── Low-level helpers ─────────────────────────────────────────────────────────

def add_rect(slide, l, t, w, h, fill_rgb=None, line_rgb=None, line_width_pt=0):
    shape = slide.shapes.add_shape(1, Inches(l), Inches(t), Inches(w), Inches(h))
    shape.line.fill.background()
    if fill_rgb:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_rgb
    else:
        shape.fill.background()
    if line_rgb and line_width_pt:
        from pptx.util import Pt as _Pt
        shape.line.color.rgb = line_rgb
        shape.line.width = _Pt(line_width_pt)
    else:
        shape.line.fill.background()
    return shape


def add_text_box(slide, text, l, t, w, h,
                 font_size=18, bold=False, color=DARK_TEXT,
                 align=PP_ALIGN.LEFT, italic=False, wrap=True):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    txBox.word_wrap = wrap
    tf = txBox.text_frame
    tf.word_wrap = wrap
    para = tf.paragraphs[0]
    para.alignment = align
    run = para.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return txBox


def add_bullet_frame(slide, items, l, t, w, h,
                     font_size=15, color=DARK_TEXT, bold_first=False,
                     bullet_char="▸ "):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    txBox.word_wrap = True
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        para = tf.add_paragraph() if i > 0 else tf.paragraphs[0]
        para.space_before = Pt(3)
        run = para.add_run()
        run.text = bullet_char + item
        run.font.size = Pt(font_size)
        run.font.color.rgb = color
        if bold_first and i == 0:
            run.font.bold = True
    return txBox


def bg_fill(slide, color=LIGHT_BG):
    add_rect(slide, 0, 0, 13.33, 7.5, fill_rgb=color)


def header_bar(slide, title, subtitle=""):
    add_rect(slide, 0, 0, 13.33, 1.35, fill_rgb=NAVY)
    add_rect(slide, 0, 1.35, 13.33, 0.06, fill_rgb=GOLD)
    add_text_box(slide, title,
                 0.35, 0.12, 12.5, 0.72,
                 font_size=28, bold=True, color=WHITE)
    if subtitle:
        add_text_box(slide, subtitle,
                     0.35, 0.80, 12.5, 0.45,
                     font_size=14, color=GOLD, italic=True)


def footer(slide, text="Ethics in Computing: IP, Ownership & Legal Responsibilities  |  Group Research Presentation"):
    add_rect(slide, 0, 7.15, 13.33, 0.35, fill_rgb=NAVY)
    add_text_box(slide, text,
                 0.2, 7.17, 12.9, 0.28,
                 font_size=9, color=RGBColor(0xAA, 0xBB, 0xCC),
                 align=PP_ALIGN.CENTER)


def section_card(slide, title, items, l, t, w, h, accent=NAVY):
    add_rect(slide, l, t, w, h, fill_rgb=WHITE,
             line_rgb=accent, line_width_pt=1.5)
    add_rect(slide, l, t, w, 0.38, fill_rgb=accent)
    add_text_box(slide, title,
                 l + 0.12, t + 0.05, w - 0.2, 0.32,
                 font_size=13, bold=True, color=WHITE)
    add_bullet_frame(slide, items,
                     l + 0.15, t + 0.45, w - 0.25, h - 0.55,
                     font_size=11, color=DARK_TEXT)


# ═══════════════════════════════════════════════════════════════════════════════
#  SLIDES
# ═══════════════════════════════════════════════════════════════════════════════

# ── 1. TITLE SLIDE ────────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
add_rect(slide, 0, 0, 13.33, 7.5, fill_rgb=NAVY)
add_rect(slide, 0, 0, 4.5, 7.5, fill_rgb=MID_BLUE)
add_rect(slide, 4.5, 3.1, 8.83, 0.05, fill_rgb=GOLD)

add_text_box(slide,
             "ETHICS IN COMPUTING",
             4.7, 0.5, 8.4, 0.8,
             font_size=13, bold=True, color=GOLD,
             align=PP_ALIGN.LEFT, italic=True)

add_text_box(slide,
             "Intellectual Property,\nOwnership & Legal\nResponsibilities\nin the Digital World",
             4.7, 1.15, 8.3, 2.9,
             font_size=32, bold=True, color=WHITE,
             align=PP_ALIGN.LEFT)

add_text_box(slide,
             "Social Issues and Professional Practices in Computing\nGroup Research and Presentation  |  50 Points",
             4.7, 4.15, 8.3, 0.9,
             font_size=13, color=RGBColor(0xCC, 0xDD, 0xEE),
             align=PP_ALIGN.LEFT)

add_text_box(slide,
             "June 2026",
             4.7, 5.1, 3.5, 0.45,
             font_size=12, color=GOLD, italic=True)

# Left decorative panel content
for i, label in enumerate([
    "Copyright Law", "Plagiarism", "Trademark",
    "Ownership", "Royalties & Licensing",
    "Employee Rules", "Patents"
]):
    add_text_box(slide, f"  {label}",
                 0.15, 1.0 + i * 0.72, 4.1, 0.55,
                 font_size=12, color=RGBColor(0xCC, 0xDD, 0xFF),
                 bold=(i == 0))


# ── 2. TABLE OF CONTENTS ──────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Table of Contents", "What We Will Cover Today")
footer(slide)

toc_left = [
    "01  Introduction to IP in Computing",
    "02  Copyright Law (RA 8293)",
    "03  Plagiarism in Computing",
    "04  Trademark & Brand Protection",
    "05  Ownership of Digital Works",
]
toc_right = [
    "06  Royalty and Licensing",
    "07  Employee Ownership Rules",
    "08  Patent Application in the Philippines",
    "09  10 Local Philippine IP Cases",
    "10  Scenarios, Analysis & Conclusion",
]

add_bullet_frame(slide, toc_left, 0.6, 1.55, 5.9, 5.0,
                 font_size=16, color=DARK_TEXT, bullet_char="")
add_bullet_frame(slide, toc_right, 7.0, 1.55, 5.9, 5.0,
                 font_size=16, color=DARK_TEXT, bullet_char="")

add_rect(slide, 6.5, 1.6, 0.05, 4.8, fill_rgb=GOLD)


# ── 3. INTRODUCTION ───────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Introduction", "Why Intellectual Property Matters in Computing")
footer(slide)

intro_text = (
    "In today's digital world, computing professionals do far more than write code — "
    "they create, innovate, and build products that carry real economic and legal weight. "
    "Understanding Intellectual Property (IP) law is not optional; it is a core professional responsibility."
)
add_text_box(slide, intro_text, 0.6, 1.55, 12.1, 1.3,
             font_size=14, color=DARK_TEXT)

cards = [
    ("What is IP?",
     ["Creations of the mind", "Protected by law", "Includes software, designs,\ntrademarks, and inventions"]),
    ("Key Philippine Law",
     ["Republic Act No. 8293", "Intellectual Property Code\nof the Philippines", "Effective January 1, 1998"]),
    ("Who Oversees IP?",
     ["Intellectual Property\nOffice of the Philippines\n(IPOPHL)", "Issues patents, trademarks,\ncopyright certificates"]),
    ("Why It Matters",
     ["Protects creators' rights", "Promotes fair competition", "Prevents piracy & plagiarism",
      "Guides employment law"]),
]
positions = [(0.5, 3.0), (3.7, 3.0), (6.9, 3.0), (10.1, 3.0)]
for (title, items), (l, t) in zip(cards, positions):
    section_card(slide, title, items, l, t, 2.7, 3.9)


# ── 4. COPYRIGHT LAW ──────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Copyright Law", "Republic Act No. 8293 — Intellectual Property Code of the Philippines")
footer(slide)

add_text_box(slide, "Definition",
             0.5, 1.55, 5.8, 0.35, font_size=14, bold=True, color=NAVY)
add_text_box(slide,
             "Copyright is the exclusive right granted to the creator of an original work to reproduce, "
             "distribute, perform, or display that work. In the Philippines, copyright protection is "
             "automatic upon creation — no registration is required.",
             0.5, 1.85, 5.8, 1.2, font_size=13, color=DARK_TEXT)

add_text_box(slide, "Rights of Authors & Creators",
             0.5, 3.15, 5.8, 0.35, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Moral rights (attribution, integrity)",
    "Economic rights (reproduction, distribution)",
    "Right to create derivative works",
    "Lasts for lifetime + 50 years (RA 8293, Sec. 213)",
], 0.5, 3.5, 5.8, 2.5, font_size=12, color=DARK_TEXT)

add_rect(slide, 6.7, 1.55, 0.05, 5.6, fill_rgb=GOLD)

add_text_box(slide, "What Can Be Protected?",
             7.0, 1.55, 5.8, 0.35, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Literary and artistic works",
    "Computer programs / source code",
    "Musical compositions",
    "Audiovisual works (movies, games)",
    "Databases and compilations",
    "Architectural drawings",
], 7.0, 1.9, 5.8, 2.2, font_size=12, color=DARK_TEXT)

add_text_box(slide, "Copyright Infringement in Computing",
             7.0, 4.2, 5.8, 0.35, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Copying software without a license",
    "Distributing pirated digital content",
    "Using code without attribution (open-source violations)",
    "Re-publishing someone's program as your own",
], 7.0, 4.55, 5.8, 2.1, font_size=12, color=DARK_TEXT)


# ── 5. PLAGIARISM IN COMPUTING ────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Plagiarism in Computing",
           "Ethical and Academic Integrity in Code and Digital Content")
footer(slide)

add_text_box(slide, "What is Plagiarism?",
             0.5, 1.55, 12.3, 0.4, font_size=15, bold=True, color=NAVY)
add_text_box(slide,
             "Plagiarism is the act of presenting someone else's work, ideas, or code as your own without "
             "proper acknowledgment. In computing, this extends to copying source code, algorithms, "
             "documentation, and digital designs.",
             0.5, 1.95, 12.3, 1.0, font_size=13, color=DARK_TEXT)

types_items = [
    "Direct Plagiarism — copy-pasting code verbatim",
    "Paraphrasing Plagiarism — rewording with minor changes",
    "Mosaic Plagiarism — mixing copied snippets from multiple sources",
    "Self-Plagiarism — resubmitting your own prior work without disclosure",
    "Accidental Plagiarism — failing to cite properly",
]
add_text_box(slide, "Types of Plagiarism",
             0.5, 3.1, 5.9, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, types_items, 0.5, 3.5, 5.9, 3.0, font_size=12, color=DARK_TEXT)

add_rect(slide, 6.7, 3.1, 0.05, 3.5, fill_rgb=GOLD)

add_text_box(slide, "Consequences & Prevention",
             7.0, 3.1, 5.9, 0.38, font_size=14, bold=True, color=NAVY)
cons_items = [
    "Academic: failing grade, expulsion",
    "Professional: termination, legal liability",
    "Reputational damage to individuals/firms",
    "Proper citation (APA, IEEE, etc.)",
    "Use plagiarism checkers (Turnitin, Moss for code)",
    "Write original code; understand before copying",
]
add_bullet_frame(slide, cons_items, 7.0, 3.5, 5.9, 3.0, font_size=12, color=DARK_TEXT)


# ── 6. TRADEMARK ──────────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Trademark", "Brand Identity Protection in the Digital and Software Industry")
footer(slide)

add_text_box(slide,
             "A trademark is any visible sign — word, name, symbol, logo, or combination — capable of "
             "distinguishing the goods or services of one enterprise from another (RA 8293, Sec. 121). "
             "The Philippine Supreme Court has emphasized that trademarks protect businesses AND consumers "
             "against confusion.",
             0.5, 1.55, 12.3, 1.15, font_size=13, color=DARK_TEXT)

cards2 = [
    ("Importance in Tech",
     ["Identifies software/app brands", "Prevents consumer confusion",
      "Builds brand equity", "Legally enforceable"]),
    ("Examples in Computing",
     ["App icons & logos", "Brand names (e.g., 'Windows')", "Domain names",
      "UI/UX trade dress"]),
    ("Trademark Disputes PH",
     ["Cyma Restaurant — bad faith registration (2023)", "Eat Bulaga (TVJ vs TAPE, 2023)",
      "Similar app names/logos conflict"]),
    ("Registration Process",
     ["File with IPOPHL", "Clearance search first",
      "10-year protection, renewable", "Use ™ (pending) or ® (registered)"]),
]
positions2 = [(0.5, 2.9), (3.7, 2.9), (6.9, 2.9), (10.1, 2.9)]
for (title, items), (l, t) in zip(cards2, positions2):
    section_card(slide, title, items, l, t, 2.7, 4.1, accent=ACCENT)


# ── 7. OWNERSHIP OF DIGITAL WORKS ────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Ownership of Digital Works",
           "Who Owns the Software, the Code, and the Creation?")
footer(slide)

add_text_box(slide,
             "Ownership of software or digital works is not always straightforward. "
             "Multiple parties — individual programmers, companies, co-authors — may have competing claims. "
             "Philippine IP law provides a framework for resolving these disputes.",
             0.5, 1.55, 12.3, 1.0, font_size=13, color=DARK_TEXT)

add_text_box(slide, "General Rule",
             0.5, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "The creator/author is the first owner of copyright",
    "Applies to software, digital art, system designs",
    "Moral rights cannot be waived or transferred",
], 0.5, 3.1, 5.8, 1.6, font_size=12, color=DARK_TEXT)

add_text_box(slide, "Collaborative & Company Works",
             0.5, 4.8, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Joint works: all authors share copyright equally",
    "Works made for hire: employer owns the IP",
    "Commissioned works: depends on the contract",
    "Open-source contributions: governed by license",
], 0.5, 5.2, 5.8, 2.2, font_size=12, color=DARK_TEXT)

add_rect(slide, 6.7, 2.7, 0.05, 4.3, fill_rgb=GOLD)

add_text_box(slide, "Key Scenario: Programmer & Employer",
             7.0, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_text_box(slide,
             "A programmer builds a mobile app while employed by a software firm. "
             "If the app falls within their job scope and uses company resources, "
             "the employer typically owns it — unless the contract says otherwise.",
             7.0, 3.1, 5.8, 1.3, font_size=12, color=DARK_TEXT)

add_text_box(slide, "Co-ownership Considerations",
             7.0, 4.5, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "All co-owners must consent to transfers",
    "Each may exploit the work without consent",
    "Profits shared proportionally",
    "Disputes resolved through courts or mediation",
], 7.0, 4.9, 5.8, 2.0, font_size=12, color=DARK_TEXT)


# ── 8. ROYALTY AND LICENSING ──────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Royalty and Licensing",
           "How Creators Earn From and Control Their Digital Works")
footer(slide)

royalty_text = (
    "A royalty is a payment made to the owner of an IP right in exchange for authorized use of that work. "
    "A license is the legal permission granted by the IP owner to another party to use, reproduce, or "
    "distribute the work under specified conditions."
)
add_text_box(slide, royalty_text, 0.5, 1.55, 12.3, 1.1, font_size=13, color=DARK_TEXT)

cards3 = [
    ("Types of Licenses",
     ["Exclusive — only one licensee", "Non-exclusive — multiple licensees",
      "Compulsory — required by law", "Open-source — free with conditions"]),
    ("Commercial vs Personal Use",
     ["Commercial: requires paid license", "Personal: often free or low-cost",
      "Freeware ≠ open-source", "Read the EULA always"]),
    ("Royalties in Practice",
     ["Software subscriptions (SaaS)", "Game asset marketplace cuts",
      "Music streaming payouts", "App store developer splits (30/70)"]),
    ("Philippine Context",
     ["RA 8293 governs licensing", "IPOPHL mediates disputes",
      "Compulsory licensing for public interest", "Moral rights always retained by author"]),
]
positions3 = [(0.5, 2.85), (3.7, 2.85), (6.9, 2.85), (10.1, 2.85)]
for (title, items), (l, t) in zip(cards3, positions3):
    section_card(slide, title, items, l, t, 2.7, 4.1, accent=ACCENT)


# ── 9. EMPLOYEE OWNERSHIP RULES ───────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Employee Ownership Rules",
           "Work-for-Hire Doctrine and IP Created on the Job")
footer(slide)

add_text_box(slide,
             "Under Philippine IP law, the ownership of a work may depend on whether it was created as "
             "part of the employee's regular duties, using company time and resources. "
             "The Work-for-Hire doctrine significantly affects programmer rights.",
             0.5, 1.55, 12.3, 1.0, font_size=13, color=DARK_TEXT)

add_text_box(slide, "Work-for-Hire Doctrine",
             0.5, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Works created in the course of employment → employer owns IP",
    "Works commissioned under a contract → ownership by agreement",
    "Moonlighting projects (outside work hours, own resources) → employee owns",
    "Key factor: Was it part of regular duties?",
], 0.5, 3.1, 5.8, 2.2, font_size=12, color=DARK_TEXT)

add_text_box(slide, "Best Practices for Employees",
             0.5, 5.4, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Read your employment contract carefully",
    "Document personal vs. work projects",
    "Seek written agreements for side projects",
], 0.5, 5.8, 5.8, 1.3, font_size=12, color=DARK_TEXT)

add_rect(slide, 6.7, 2.7, 0.05, 4.3, fill_rgb=GOLD)

add_text_box(slide, "Company IP Policies",
             7.0, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Most tech companies require IP assignment clauses",
    "Use of company computers may transfer ownership",
    "Trade secrets are separately protected",
    "Non-disclosure agreements (NDAs) supplement IP law",
    "Violating these can result in civil and criminal liability",
], 7.0, 3.1, 5.8, 2.2, font_size=12, color=DARK_TEXT)

add_text_box(slide, "Applicable Philippine Law",
             7.0, 5.4, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "RA 8293, Sec. 178 — Ownership by Employers",
    "Labor Code provisions on conditions of employment",
    "Civil Code on contracts and obligations",
], 7.0, 5.8, 5.8, 1.3, font_size=12, color=DARK_TEXT)


# ── 10. PATENT APPLICATION ────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Patent Application in the Philippines",
           "Protecting Inventions Through the Intellectual Property Office (IPOPHL)")
footer(slide)

add_text_box(slide,
             "A patent is an exclusive right granted for an invention — a product or process that "
             "provides a new way of doing something, or offers a new technical solution to a problem. "
             "In the Philippines, patents are governed by RA 8293 and administered by IPOPHL.",
             0.5, 1.55, 12.3, 1.0, font_size=13, color=DARK_TEXT)

add_text_box(slide, "Requirements for Patentability",
             0.5, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Novelty — not previously disclosed to the public",
    "Inventive Step — not obvious to a person skilled in the field",
    "Industrial Applicability — useful in industry",
    "Software patents: must have a technical character",
], 0.5, 3.1, 5.8, 2.0, font_size=12, color=DARK_TEXT)

add_text_box(slide, "What Cannot Be Patented",
             0.5, 5.2, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
add_bullet_frame(slide, [
    "Discoveries, scientific theories, math methods",
    "Mental acts, business methods as such",
    "Aesthetic creations (use copyright instead)",
], 0.5, 5.6, 5.8, 1.5, font_size=12, color=DARK_TEXT)

add_rect(slide, 6.7, 2.7, 0.05, 4.3, fill_rgb=GOLD)

add_text_box(slide, "Steps to Apply for a Patent in the Philippines",
             7.0, 2.7, 5.8, 0.38, font_size=14, bold=True, color=NAVY)
steps = [
    "1. Conduct a patent search at IPOPHL",
    "2. Prepare a written description and claims",
    "3. File the application at IPOPHL (online or in-person)",
    "4. Pay the filing and examination fees",
    "5. Undergo formal & substantive examination",
    "6. Publication in the Official Gazette",
    "7. Grant of Letters Patent (valid 20 years)",
]
add_bullet_frame(slide, steps, 7.0, 3.1, 5.8, 3.6, font_size=11, color=DARK_TEXT)


# ── 11. PHILIPPINE CASES (Part 1) ─────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Local Philippine IP Cases — Part 1",
           "Landmark Decisions Under RA 8293 | Cases 1–5")
footer(slide)

cases1 = [
    ("1. La Concepcion College\nvs. Catabijan (2013)",
     ["IPV No. 10-2009-00009", "Copyright infringement of\neducational workbooks",
      "School fined ₱608,450", "Banned from reproducing\nauthor's materials"]),
    ("2. Cyma Restaurant\nTrademark Case (2023)",
     ["G.R. No. 205699", "Partner filed trademark\nin bad faith",
      "SC: Applications tainted\nwith bad faith are void ab initio",
      "Prior use governs ownership"]),
    ("3. Kho vs. Court\nof Appeals (2002)",
     ["G.R. No. 115758", "Cosmetics trademark,\ncopyright, patent dispute",
      "SC: Trademark, copyright\n& patent are DISTINCT rights",
      "Cannot use one protection\ninterchangeably for another"]),
    ("4. Pearl & Dean vs.\nShoemart (2003)",
     ["G.R. No. 148222", "Light box advertising displays",
      "Copyright of drawings does\nnot cover the object itself",
      "Separate patent needed\nfor industrial articles"]),
    ("5. Jessie Ching vs.\nWilliam Salinas (2005)",
     ["G.R. No. 161295", "Leaf spring eye bushing\nfor automobiles",
      "Utility models → protected\nby patent, NOT copyright",
      "Clarified overlap between\ncopyright and patent scope"]),
]
pos1 = [(0.3, 1.5), (2.95, 1.5), (5.6, 1.5), (8.25, 1.5), (10.9, 1.5)]
for (title, items), (l, t) in zip(cases1, pos1):
    section_card(slide, title, items, l, t, 2.4, 5.6, accent=NAVY)


# ── 12. PHILIPPINE CASES (Part 2) ─────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Local Philippine IP Cases — Part 2",
           "Landmark Decisions Under RA 8293 | Cases 6–10")
footer(slide)

cases2 = [
    ("6. Phil Pharmawealth\nvs. Pfizer (2010)",
     ["G.R. No. 167715", "Patent on Sulbactam\nAmpicillin (Unasyn)",
      "Injunction cannot extend\nbeyond patent expiry",
      "SC: Forum shopping is\nprohibited"]),
    ("7. Godines vs.\nCourt of Appeals (1993)",
     ["G.R. No. 97343", "Patented power tiller design",
      "Established 2 tests:\n(a) Literal infringement\n(b) Doctrine of Equivalents",
      "Godines' tiller found\nsubstantially similar"]),
    ("8. Creser Precision\nSystems vs. CA (1998)",
     ["G.R. No. 118708", "Aerial fuze for Armed Forces",
      "Only patentees or\nassignees may sue\nfor infringement",
      "Unpatented inventor has\nno cause of action"]),
    ("9. TVJ vs. TAPE Inc.\n(Eat Bulaga, 2023)",
     ["IPOPHL BLA Decision", "Ownership of 'Eat Bulaga!'\ntrademark",
      "Registration ≠ ownership;\nprior use governs",
      "TAPE's trademark cancelled;\nTVJ as original creators"]),
    ("10. EdCrisch vs.\nUPFA (2020)",
     ["Makati RTC Decision", "90% of textbook content\ncopied from UPFA publication",
      "Court awarded ₱9.3 million\nin damages",
      "Ordered to cease publication\n& distribution"]),
]
pos2 = [(0.3, 1.5), (2.95, 1.5), (5.6, 1.5), (8.25, 1.5), (10.9, 1.5)]
for (title, items), (l, t) in zip(cases2, pos2):
    section_card(slide, title, items, l, t, 2.4, 5.6, accent=ACCENT)


# ── 13. SCENARIOS ─────────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Real-World Scenarios & Ethical Analysis",
           "Applying IP Law to Everyday Computing Situations")
footer(slide)

scenarios = [
    ("Scenario 1\nMobile App Ownership",
     ["A programmer builds an app\nduring employment",
      "App falls within job scope\n→ Employer owns it",
      "Lesson: Read your contract;\nnegotiate IP clauses"]),
    ("Scenario 2\nGame Asset Copyright",
     ["Developer uses copyrighted\nmusic without permission",
      "Copyright infringement\neven if 'just a game'",
      "Lesson: Use Creative\nCommons or licensed assets"]),
    ("Scenario 3\nSoftware Piracy",
     ["Organization installs\nunlicensed software on 50 PCs",
      "Civil & criminal liability\nunder RA 8293",
      "Lesson: Use genuine\nor open-source alternatives"]),
    ("Scenario 4\nTrademark Conflict",
     ["Two startups file apps with\nidentical names/logos",
      "Prior user has priority;\nbad faith denied",
      "Lesson: Search IPOPHL\nbefore branding"]),
    ("Scenario 5\nStudent Code Plagiarism",
     ["Student copies GitHub code\nand submits as original",
      "Academic dishonesty +\npossible IP violation",
      "Lesson: Cite sources;\nwrite original code"]),
    ("Scenario 6\nPatenting an AI System",
     ["Team creates AI attendance\nmonitoring system",
      "File with IPOPHL if novel,\ninventive & applicable",
      "Lesson: Document creation\nprocess from the start"]),
]
pos_s = [
    (0.3, 1.55), (2.55, 1.55), (4.8, 1.55),
    (7.05, 1.55), (9.3, 1.55), (11.55, 1.55),
]
for (title, items), (l, t) in zip(scenarios, pos_s):
    section_card(slide, title, items, l, t, 2.0, 5.55, accent=NAVY)


# ── 14. ETHICAL ANALYSIS ──────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Ethical Analysis",
           "Critical Thinking on IP Ethics in the Computing Profession")
footer(slide)

add_text_box(slide,
             "Intellectual property ethics goes beyond legal compliance — it is about respect for human "
             "creativity, fair compensation, and professional integrity.",
             0.5, 1.55, 12.3, 0.8, font_size=13, color=DARK_TEXT)

section_card(slide,
             "Ethical Obligations of Computing Professionals",
             ["Attribute all borrowed code, algorithms, and designs",
              "Do not distribute pirated software — even internally",
              "Honor licensing agreements regardless of enforcement risk",
              "Disclose conflicts of interest in collaborative work",
              "Advocate for open-source where appropriate"],
             0.5, 2.55, 5.8, 4.55, accent=NAVY)

section_card(slide,
             "AI, Open Source & Emerging Issues",
             ["AI-generated code: who owns it — user, developer, or nobody?",
              "Training data copyright: is scraping websites lawful?",
              "Open-source licenses (MIT, GPL) carry legal obligations",
              "Game mods and fan art exist in legal gray zones",
              "Data privacy intersects with IP (personal data as property)"],
             6.65, 2.55, 5.8, 4.55, accent=ACCENT)

add_rect(slide, 6.3, 2.55, 0.05, 4.55, fill_rgb=GOLD)


# ── 15. CONCLUSION & REFLECTION ───────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "Conclusion & Reflection",
           "Becoming Responsible and Ethical Computing Professionals")
footer(slide)

add_text_box(slide,
             "As aspiring computing professionals, understanding Intellectual Property is not just an "
             "academic exercise — it is a lifelong professional responsibility.",
             0.5, 1.55, 12.3, 0.85, font_size=14, color=DARK_TEXT)

key_takeaways = [
    "Copyright protects creative expression — automatically, from the moment of creation.",
    "Trademarks protect brand identity and prevent consumer confusion.",
    "Patents protect technical inventions — but require formal application with IPOPHL.",
    "Ownership depends on context: employee works often belong to the employer.",
    "Licenses and royalties are the economic backbone of the software industry.",
    "Plagiarism in any form — code, text, or design — carries real consequences.",
    "Philippine courts have consistently upheld IP rights through landmark rulings.",
    "Ethics demands MORE than just following the law — it demands respect for creators.",
]

add_text_box(slide, "Key Takeaways",
             0.5, 2.55, 12.3, 0.38, font_size=15, bold=True, color=NAVY)
add_bullet_frame(slide, key_takeaways,
                 0.5, 2.95, 12.3, 3.5,
                 font_size=13, color=DARK_TEXT)

add_rect(slide, 0.5, 6.5, 12.3, 0.05, fill_rgb=GOLD)
add_text_box(slide,
             '"The measure of a computing professional is not only the quality of their code, '
             'but the integrity with which they create it."',
             0.5, 6.55, 12.3, 0.55,
             font_size=12, italic=True, color=NAVY, align=PP_ALIGN.CENTER)


# ── 16. REFERENCES ────────────────────────────────────────────────────────────
slide = prs.slides.add_slide(BLANK_LAYOUT)
bg_fill(slide)
header_bar(slide, "References",
           "Sources and Legal Citations")
footer(slide)

refs_left = [
    "Republic Act No. 8293 — Intellectual Property Code of the Philippines (1997)",
    "IPOPHL Official Website — ipophil.gov.ph",
    "G.R. No. 148222 — Pearl & Dean vs. Shoemart (Aug. 15, 2003)",
    "G.R. No. 115758 — Kho vs. Court of Appeals (Mar. 19, 2002)",
    "G.R. No. 161295 — Jessie Ching vs. William Salinas (Jun. 29, 2005)",
    "G.R. No. 167715 — Phil Pharmawealth vs. Pfizer (Nov. 17, 2010)",
    "G.R. No. 97343 — Godines vs. Court of Appeals (Sep. 13, 1993)",
    "G.R. No. 118708 — Creser Precision Systems vs. CA (Feb. 2, 1998)",
]
refs_right = [
    "G.R. No. 205699 — Cyma Trademark Case (Jan. 23, 2023)",
    "IPV No. 10-2009-00009 — La Concepcion College vs. Catabijan (Feb. 28, 2013)",
    "IPOPHL BLA — TVJ vs. TAPE Inc. (Dec. 4, 2023)",
    "Makati RTC — EdCrisch vs. UPFA (Nov. 2020)",
    "WIPO Lex Philippines — wipo.int/wipolex",
    "SC Official Website — sc.judiciary.gov.ph",
    "Supreme Court E-Library — elibrary.judiciary.gov.ph",
    "Wikipedia — Copyright law of the Philippines",
]

add_bullet_frame(slide, refs_left, 0.5, 1.6, 6.1, 5.5,
                 font_size=10.5, color=DARK_TEXT, bullet_char="• ")
add_bullet_frame(slide, refs_right, 6.9, 1.6, 6.1, 5.5,
                 font_size=10.5, color=DARK_TEXT, bullet_char="• ")

add_rect(slide, 6.55, 1.6, 0.05, 5.5, fill_rgb=GOLD)


# ── SAVE ──────────────────────────────────────────────────────────────────────
output = "Ethics_in_Computing_IP_Presentation.pptx"
prs.save(output)
print(f"✓  Saved: {output}")
