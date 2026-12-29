from __future__ import annotations

import io
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from ..schemas.briefready import ProjectRecord, TBC_SENTINEL
from .validator_engine import normalize_tbc

# Tactile Hardware anodized silver-aluminum / matte graphite / safety vermilion palette
_C_ALUMINUM = colors.HexColor('#e2e4e6')
_C_PANEL = colors.HexColor('#f3f4f5')
_C_BORDER = colors.HexColor('#c7cbcf')
_C_GRAPHITE = colors.HexColor('#1e2124')
_C_SLATE = colors.HexColor('#43484f')
_C_MUTED = colors.HexColor('#666d76')
_C_VERMILION = colors.HexColor('#eb4924')
_C_EMERALD = colors.HexColor('#15803d')
_C_AMBER = colors.HexColor('#b45309')
_C_CRIMSON = colors.HexColor('#b91c1c')


def _safe(value: str | None) -> str:
    return escape(normalize_tbc(value))


def generate_a4_brief_pdf(project: ProjectRecord) -> bytes:
    """Layer 9: Branded A4 ReportLab PDF styled to BriefReady's Tactile Hardware system."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=16 * mm,
        rightMargin=16 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f'BriefReady — {project.title}',
        author='BriefReady (Team AstroHack_R45)',
    )

    styles = getSampleStyleSheet()
    mono_label = ParagraphStyle(
        'MonoLabel',
        parent=styles['Normal'],
        fontName='Courier-Bold',
        fontSize=7.5,
        leading=10,
        textColor=_C_MUTED,
    )
    title_style = ParagraphStyle(
        'TitleHardware',
        parent=styles['Title'],
        fontName='Helvetica-Bold',
        fontSize=19,
        leading=23,
        alignment=0,
        textColor=_C_GRAPHITE,
        spaceAfter=2,
    )
    section_style = ParagraphStyle(
        'SectionHardware',
        parent=styles['Heading2'],
        fontName='Courier-Bold',
        fontSize=9,
        leading=12,
        textColor=_C_GRAPHITE,
        spaceBefore=12,
        spaceAfter=5,
    )
    body_style = ParagraphStyle(
        'BodyHardware',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.7,
        leading=12.5,
        textColor=_C_SLATE,
    )
    quote_style = ParagraphStyle(
        'QuoteHardware',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=7.4,
        leading=10.5,
        textColor=_C_MUTED,
        leftIndent=8,
    )

    ov = project.brief.overview

    # Hardware-styled top bezel banner
    header_table = Table(
        [
            [
                Paragraph(
                    f'<font color="#eb4924">■</font> BRIEFREADY · UNIT BR-01 · TEAM ASTROHACK_R45<br/>'
                    f'<font size="15" color="#1e2124"><b>{escape(ov.project_name or project.title)}</b></font><br/>'
                    f'<font size="8" color="#43484f">Client: {_safe(ov.client_name)} &nbsp;|&nbsp; Revision: r{project.revision} &nbsp;|&nbsp; Status: {project.status.upper()}</font>',
                    body_style,
                ),
                Paragraph(
                    f'<font size="7" color="#666d76">READINESS</font><br/>'
                    f'<font size="18" color="#1e2124"><b>{project.readiness_score}%</b></font>',
                    ParagraphStyle('ScoreBox', parent=mono_label, alignment=2),
                ),
            ]
        ],
        colWidths=[138 * mm, 40 * mm],
    )
    header_table.setStyle(
        TableStyle(
            [
                ('BACKGROUND', (0, 0), (-1, -1), _C_PANEL),
                ('LINEABOVE', (0, 0), (-1, 0), 2.5, _C_VERMILION),
                ('BOX', (0, 0), (-1, -1), 0.75, _C_BORDER),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('TOPPADDING', (0, 0), (-1, -1), 10),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
                ('LEFTPADDING', (0, 0), (-1, -1), 11),
                ('RIGHTPADDING', (0, 0), (-1, -1), 11),
            ]
        )
    )

    story = [
        header_table,
        Spacer(1, 6),
        Paragraph('01 · PROJECT OVERVIEW &amp; COMMERCIAL PARAMETERS', section_style),
    ]

    def _fmt_cell(label: str, val: str) -> Paragraph:
        safe_val = _safe(val)
        if normalize_tbc(val) == TBC_SENTINEL:
            return Paragraph(
                f'<font name="Courier-Bold" size="7" color="#666d76">{label.upper()}</font><br/>'
                f'<font name="Courier" size="8" color="#b45309">[{TBC_SENTINEL}]</font>',
                body_style,
            )
        return Paragraph(
            f'<font name="Courier-Bold" size="7" color="#666d76">{label.upper()}</font><br/>'
            f'<font color="#1e2124">{safe_val}</font>',
            body_style,
        )

    ov_data = [
        [_fmt_cell('Objective', ov.objective), _fmt_cell('Target Audience', ov.target_audience)],
        [_fmt_cell('Deadline', ov.deadline), _fmt_cell('Budget', ov.budget)],
        [_fmt_cell('Page Count', ov.page_count), _fmt_cell('Content Owner', ov.content_owner)],
        [_fmt_cell('Technical Stack', ov.technical_stack), _fmt_cell('Definition of Done', ov.definition_of_done)],
    ]
    ov_table = Table(ov_data, colWidths=[89 * mm, 89 * mm])
    ov_table.setStyle(
        TableStyle(
            [
                ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                ('BOX', (0, 0), (-1, -1), 0.7, _C_BORDER),
                ('INNERGRID', (0, 0), (-1, -1), 0.45, _C_ALUMINUM),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(ov_table)

    def _add_req_block(heading: str, items: list, accent: colors.Color, empty_msg: str) -> None:
        story.append(Paragraph(heading, section_style))
        if not items:
            empty_box = Table(
                [[Paragraph(escape(empty_msg), quote_style)]],
                colWidths=[178 * mm],
            )
            empty_box.setStyle(
                TableStyle(
                    [
                        ('BACKGROUND', (0, 0), (-1, -1), _C_PANEL),
                        ('BOX', (0, 0), (-1, -1), 0.5, _C_BORDER),
                        ('TOPPADDING', (0, 0), (-1, -1), 6),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                        ('LEFTPADDING', (0, 0), (-1, -1), 8),
                    ]
                )
            )
            story.append(empty_box)
            return

        for item in items:
            rows = [
                [
                    Paragraph(
                        f'<b>{escape(item.title)}</b> &nbsp;<font name="Courier" size="7" color="#666d76">[{item.priority.upper()}]</font><br/>'
                        f'{escape(item.description)}',
                        body_style,
                    )
                ]
            ]
            if item.source_span:
                rows.append(
                    [
                        Paragraph(
                            f'QUOTE [{item.source_span.start_index}:{item.source_span.end_index}]: "{escape(item.source_span.quote)}"',
                            quote_style,
                        )
                    ]
                )
            if item.conflicting_span:
                rows.append(
                    [
                        Paragraph(
                            f'<font color="#b91c1c">CONFLICT [{item.conflicting_span.start_index}:{item.conflicting_span.end_index}]:</font> "{escape(item.conflicting_span.quote)}"',
                            quote_style,
                        )
                    ]
                )
            card = Table(rows, colWidths=[178 * mm])
            card.setStyle(
                TableStyle(
                    [
                        ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                        ('LINEBEFORE', (0, 0), (0, -1), 2.5, accent),
                        ('BOX', (0, 0), (-1, -1), 0.5, _C_BORDER),
                        ('TOPPADDING', (0, 0), (-1, -1), 4.5),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 4.5),
                        ('LEFTPADDING', (0, 0), (-1, -1), 8),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
                    ]
                )
            )
            story.append(card)
            story.append(Spacer(1, 3.5))

    reqs = project.brief.requirements
    confirmed = [r for r in reqs if r.category == 'confirmed']
    pending = [r for r in reqs if r.category in ('contradiction', 'unclear')]
    oos = [r for r in reqs if r.category == 'out_of_scope']

    _add_req_block(
        f'02 · CONFIRMED REQUIREMENTS ({len(confirmed)})',
        confirmed,
        _C_EMERALD,
        f'No confirmed requirements locked yet — {TBC_SENTINEL}.',
    )
    _add_req_block(
        f'03 · UNCLEAR ITEMS &amp; CONTRADICTIONS ({len(pending)})',
        pending,
        _C_AMBER,
        'No unresolved ambiguities or contradictions detected.',
    )
    _add_req_block(
        f'04 · OUT OF SCOPE — EXPLICIT EXCLUSIONS ONLY ({len(oos)})',
        oos,
        _C_MUTED,
        'No explicit exclusions stated in client request. Add confirmed exclusions manually or confirm with client.',
    )

    story.append(Paragraph(f'05 · DELIVERABLES CHECKLIST ({len(project.brief.deliverables)})', section_style))
    if not project.brief.deliverables:
        story.append(Paragraph(f'No confirmed deliverables committed yet — {TBC_SENTINEL}.', quote_style))
    else:
        del_data = [['DELIVERABLE', 'OWNER', 'DUE DATE', 'DEFINITION OF DONE']]
        for d in project.brief.deliverables:
            mark = '[x]' if d.completed else '[ ]'
            del_data.append(
                [
                    Paragraph(f'{mark} {escape(d.title)}', body_style),
                    Paragraph(_safe(d.owner), body_style),
                    Paragraph(_safe(d.due_date), body_style),
                    Paragraph(_safe(d.acceptance_criteria), body_style),
                ]
            )
        del_table = Table(del_data, colWidths=[64 * mm, 32 * mm, 28 * mm, 54 * mm])
        del_table.setStyle(
            TableStyle(
                [
                    ('BACKGROUND', (0, 0), (-1, 0), _C_GRAPHITE),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                    ('FONTNAME', (0, 0), (-1, 0), 'Courier-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 7.5),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, _C_PANEL]),
                    ('BOX', (0, 0), (-1, -1), 0.6, _C_BORDER),
                    ('INNERGRID', (0, 0), (-1, -1), 0.35, _C_ALUMINUM),
                    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                    ('TOPPADDING', (0, 0), (-1, -1), 5),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(del_table)

    if project.brief.clarification_questions:
        story.append(Paragraph(f'06 · OPEN CLARIFICATION QUESTIONS ({len(project.brief.clarification_questions)})', section_style))
        for i, q in enumerate(project.brief.clarification_questions, start=1):
            story.append(
                Paragraph(
                    f'<b>{i}.</b> [{q.status.upper()}] {escape(q.question)}',
                    body_style,
                )
            )
            story.append(Spacer(1, 2))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width='100%', thickness=0.7, color=_C_BORDER))
    story.append(Spacer(1, 4))
    story.append(
        Paragraph(
            'GENERATED BY BRIEFREADY · TEAM ASTROHACK_R45 · EPISTEMIC POLICY: SOURCE-ANCHORED · ZERO FABRICATION',
            mono_label,
        )
    )

    doc.build(story)
    return buffer.getvalue()
