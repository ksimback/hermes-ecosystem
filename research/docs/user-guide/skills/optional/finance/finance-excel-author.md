# Excel AuthorCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/finance/finance-excel-author

FeaturesSkillsOptionalfinance

Build auditable financial workbooks headless via openpyxl.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/finance/excel-author`

Path

`optional-skills/finance/excel-author`

Version

`1.0.0`

Author

Anthropic (adapted by Nous Research)

License

Apache-2.0

Platforms

linux, macos, windows

Tags

`excel`, `openpyxl`, `finance`, `spreadsheet`, `modeling`

Related skills

[`microsoft-office`](/docs/user-guide/skills/bundled/productivity/productivity-microsoft-office), [`pptx-author`](/docs/user-guide/skills/optional/finance/finance-pptx-author), [`dcf-model`](/docs/user-guide/skills/optional/finance/finance-dcf-model), [`comps-analysis`](/docs/user-guide/skills/optional/finance/finance-comps-analysis), [`lbo-model`](/docs/user-guide/skills/optional/finance/finance-lbo-model), [`3-statement-model`](/docs/user-guide/skills/optional/finance/finance-3-statement-model)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [excel-author](#excel-author-1)Copy Anchor Link

Produce an .xlsx file on disk using `openpyxl`. Follow the banker-grade conventions below so the model is auditable, flexible, and reviewable by someone other than the person who built it.

Adapted from Anthropic's `xlsx-author` and `audit-xls` skills in the [anthropics/financial-services](https://github.com/anthropics/financial-services) repo. The MCP / Office-JS / Cowork-specific branches of the originals are dropped — this skill assumes headless Python.

## [Output contract](#output-contract)Copy Anchor Link

-   Write to `./out/<name>.xlsx`. Create `./out/` if it does not exist.
-   Return the relative path in your final message so downstream tools can pick it up.
-   One logical model per file. Do not append to an existing workbook unless explicitly asked.

## [Setup](#setup)Copy Anchor Link

Use `python` when it already imports `openpyxl` (the Hermes Docker image ships it). Otherwise, when `hermes` is on PATH, let Hermes build its shared, pinned documents environment under the Hermes home (safe to run from several agents at once); in a Docker sandbox without Hermes the block builds a venv in the sandbox home with the same pinned versions. It is the same block as the microsoft-office/pdf skills. Never `pip install` into the interpreter that runs Hermes:

Copy Text

```
python -c "import openpyxl" 2>/dev/null && PY=python || if command -v hermes >/dev/null 2>&1; then
  PY="$(hermes pm environment documents --extra documents --extra documents-pdf)"
else
  PY="$HOME/.cache/hermes-docs-venv/bin/python"
  "$PY" -c "import docx, openpyxl, pptx, reportlab, pypdf, pdfplumber, pypdfium2" 2>/dev/null || (
    # Safe to run from several agents at once: each caller builds a private venv,
    # a symlink publishes the first finished one atomically, the others delete theirs;
    # a published build is replaced and deleted only while it still fails to import.
    mkdir -p "$HOME/.cache" && cd "$HOME/.cache" && stage="$(mktemp -d hermes-docs-venv.XXXXXX)" || exit 1
    old="$(readlink hermes-docs-venv)"  # the published build, if any (another agent may have just published it)
    python3 -m venv "$stage" &&
      "$stage/bin/python" -m pip install -q --disable-pip-version-check python-docx==1.2.0 openpyxl==3.1.5 python-pptx==1.0.2 reportlab==5.1.0 pypdf==6.21.4 pdfplumber==0.11.10 pypdfium2==5.14.0 &&
      "$stage/bin/python" -c "import docx, openpyxl, pptx, reportlab, pypdf, pdfplumber, pypdfium2" &&
      if [ -z "$old" ]; then python3 -c 'import os, sys; os.symlink(*sys.argv[1:])' "$stage" hermes-docs-venv
      elif [ "$(readlink hermes-docs-venv)" = "$old" ] && ! "$old/bin/python" -c "import docx, openpyxl, pptx, reportlab, pypdf, pdfplumber, pypdfium2" 2>/dev/null; then
        ln -s "$stage" "$stage.lnk" && python3 -c 'import os, sys; os.replace(*sys.argv[1:])' "$stage.lnk" hermes-docs-venv &&
          case "$old" in hermes-docs-venv.??????) rm -rf "$old" ;; esac
      fi 2>/dev/null
    [ "$(readlink hermes-docs-venv)" = "$stage" ] || rm -rf "$stage" "$stage.lnk"
  )
fi
export PY
```

Run the model-building Python with `"$PY"`.

## [Core conventions (non-negotiable)](#core-conventions-non-negotiable)Copy Anchor Link

### [Blue / black / green cell color](#blue--black--green-cell-color)Copy Anchor Link

-   **Blue** (`Font(color="0000FF")`) — hardcoded input a human entered. Revenue drivers, WACC inputs, terminal growth, market data.
-   **Black** (default) — formula. Every derived cell is a live Excel formula.
-   **Green** (`Font(color="006100")`) — link to another sheet or external file.

A reviewer can then scan the sheet and immediately see what's an assumption vs. what's computed.

### [Formulas over hardcodes](#formulas-over-hardcodes)Copy Anchor Link

Every calculation cell MUST be a formula string, never a number computed in Python and pasted as a value.

Copy Text

```
# WRONG — silent bug waiting to happen
ws["D20"] = revenue_prior_year * (1 + growth)

# CORRECT — flexes when the user changes the assumption
ws["D20"] = "=D19*(1+$B$8)"
```

The only hardcoded numbers permitted:

1.  Raw historical inputs (actual revenues, reported EBITDA, etc.)
2.  Assumption drivers the user is meant to flex (growth rates, WACC inputs, terminal g)
3.  Current market data (share price, debt balance) — with a cell comment documenting source + date

If you catch yourself computing a value in Python and writing the result, stop.

### [Named ranges for cross-sheet references](#named-ranges-for-cross-sheet-references)Copy Anchor Link

Use named ranges for any figure referenced from another sheet, a deck, or a memo.

Copy Text

```
from openpyxl.workbook.defined_name import DefinedName
wb.defined_names["WACC"] = DefinedName("WACC", attr_text="Inputs!$C$8")
# then elsewhere:
calc["D30"] = "=D29/WACC"
```

### [Balance checks tab](#balance-checks-tab)Copy Anchor Link

Include a `Checks` tab that ties everything and surfaces TRUE/FALSE:

-   Balance sheet balances (assets = liabilities + equity)
-   Cash flow ties to period-over-period cash change on the BS
-   Sum-of-parts ties to consolidated totals
-   No rogue hardcodes inside calc ranges

Example:

Copy Text

```
checks = wb.create_sheet("Checks")
checks["A2"] = "BS balances"
checks["B2"] = "=IS!D20-IS!D21-IS!D22"
checks["C2"] = "=ABS(B2)<0.01"  # TRUE/FALSE
```

### [Cell comments on every hardcoded input](#cell-comments-on-every-hardcoded-input)Copy Anchor Link

Add the comment AS you create the cell, not later.

Copy Text

```
from openpyxl.comments import Comment
ws["C2"] = 1_250_000_000
ws["C2"].font = Font(color="0000FF")
ws["C2"].comment = Comment("Source: 10-K FY2024, p.47, revenue line", "analyst")
```

Format: `Source: [System/Document], [Date], [Reference], [URL if applicable]`.

Never defer sourcing. Never write `TODO: add source`.

## [Skeleton: typical financial model](#skeleton-typical-financial-model)Copy Anchor Link

Copy Text

```
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter
from pathlib import Path

BLUE = Font(color="0000FF")
BLACK = Font(color="000000")
GREEN = Font(color="006100")
BOLD = Font(bold=True)
HEADER_FILL = PatternFill("solid", fgColor="1F4E79")
HEADER_FONT = Font(color="FFFFFF", bold=True)

wb = Workbook()

# --- Inputs tab ---
inp = wb.active
inp.title = "Inputs"
inp["A1"] = "MARKET DATA & KEY INPUTS"
inp["A1"].font = HEADER_FONT
inp["A1"].fill = HEADER_FILL
inp.merge_cells("A1:C1")

inp["B3"] = "Revenue FY2024"
inp["C3"] = 1_250_000_000
inp["C3"].font = BLUE
inp["C3"].comment = Comment("Source: 10-K FY2024 p.47", "model")

inp["B4"] = "Growth Rate"
inp["C4"] = 0.12
inp["C4"].font = BLUE

# --- Calc tab ---
calc = wb.create_sheet("DCF")
calc["B2"] = "Projected Revenue"
calc["C2"] = "=Inputs!C3*(1+Inputs!C4)"   # formula, black

# --- Checks tab ---
chk = wb.create_sheet("Checks")
chk["A2"] = "BS balances"
chk["B2"] = "=ABS(BS!D20-BS!D21-BS!D22)<0.01"

Path("./out").mkdir(exist_ok=True)
wb.save("./out/model.xlsx")
```

## [Section headers with merged cells](#section-headers-with-merged-cells)Copy Anchor Link

openpyxl quirk: when you merge, set the value on the top-left cell and style the full range separately.

Copy Text

```
ws["A7"] = "CASH FLOW PROJECTION"
ws["A7"].font = HEADER_FONT
ws.merge_cells("A7:H7")
for col in range(1, 9):  # A..H
    ws.cell(row=7, column=col).fill = HEADER_FILL
```

## [Sensitivity tables](#sensitivity-tables)Copy Anchor Link

Build with loops, not hardcoded formulas per cell. Rules:

-   **Odd number of rows/cols** (5×5 or 7×7) — guarantees a true center cell.
-   **Center cell = base case.** The middle row/col header must equal the model's actual WACC and terminal g so the center output equals the base-case implied share price. That's the sanity check.
-   **Highlight the center cell** with medium-blue fill (`"BDD7EE"`) and bold.
-   Populate every cell with a full recalculation formula — never an approximation.

Copy Text

```
# 5x5 WACC (rows) x terminal growth (cols) sensitivity
wacc_axis = [0.08, 0.085, 0.09, 0.095, 0.10]        # center row = base 9.0%
term_axis = [0.02, 0.025, 0.03, 0.035, 0.04]        # center col = base 3.0%

start_row = 40
ws.cell(row=start_row, column=1).value = "Implied Share Price ($)"
ws.cell(row=start_row, column=1).font = BOLD

for j, g in enumerate(term_axis):
    ws.cell(row=start_row+1, column=2+j).value = g
    ws.cell(row=start_row+1, column=2+j).font = BLUE

for i, w in enumerate(wacc_axis):
    r = start_row + 2 + i
    ws.cell(row=r, column=1).value = w
    ws.cell(row=r, column=1).font = BLUE
    for j, g in enumerate(term_axis):
        c = 2 + j
        # Full DCF recalc formula (simplified for illustration).
        # In a real model this references the full projection block.
        ws.cell(row=r, column=c).value = (
            f"=SUMPRODUCT(FCF_range,1/(1+{w})^year_offset) + "
            f"FCF_terminal*(1+{g})/({w}-{g})/(1+{w})^terminal_year"
        )

# Highlight center cell (base case)
center = ws.cell(row=start_row+2+len(wacc_axis)//2,
                 column=2+len(term_axis)//2)
center.fill = PatternFill("solid", fgColor="BDD7EE")
center.font = BOLD
```

## [Recalculating before delivery](#recalculating-before-delivery)Copy Anchor Link

openpyxl writes formula strings but does not compute them. Excel recalculates on open, but downstream consumers (auto-check scripts, CI) need computed values.

Run LibreOffice or a dedicated recalc step before delivery:

Copy Text

```
# LibreOffice headless recalc
libreoffice --headless --calc --convert-to xlsx ./out/model.xlsx --outdir ./out/
```

Or use a Python recalc helper (see `scripts/recalc.py` in this skill).

## [Model layout planning](#model-layout-planning)Copy Anchor Link

Before writing any formula:

1.  Define ALL section row positions
2.  Write ALL headers and labels
3.  Write ALL section dividers and blank rows
4.  THEN write formulas using the locked row positions

This prevents the cascading-formula-breakage pattern where inserting a header row after formulas are written shifts every downstream reference.

## [Verify step-by-step with the user](#verify-step-by-step-with-the-user)Copy Anchor Link

For large models (DCFs, 3-statement, LBO), stop and show the user intermediate artifacts before continuing. Catching a wrong margin assumption before you've built downstream sensitivity tables saves an hour.

Checkpoint pattern:

-   After Inputs block → show raw inputs, confirm before projecting
-   After Revenue projections → confirm top line + growth
-   After FCF build → confirm the full schedule
-   After WACC → confirm inputs
-   After valuation → confirm the equity bridge
-   THEN build sensitivity tables

## [When NOT to use this skill](#when-not-to-use-this-skill)Copy Anchor Link

-   Users in a live Excel session with an Office MCP available — drive their live workbook instead.
-   Pure tabular data export with no formulas — `csv` or `pandas.to_excel` is simpler.
-   Dashboards / charts with heavy interactivity — use a real BI tool.

## [Attribution](#attribution)Copy Anchor Link

Conventions (blue/black/green, formulas-over-hardcodes, named ranges, sensitivity rules) adapted from Anthropic's Claude for Financial Services plugin suite, Apache-2.0 licensed. Original: [https://github.com/anthropics/financial-services/tree/main/plugins/vertical-plugins/financial-analysis/skills/xlsx-author](https://github.com/anthropics/financial-services/tree/main/plugins/vertical-plugins/financial-analysis/skills/xlsx-author)

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/finance/finance-excel-author.md)

[

Dcf Model

Previous Page

](/docs/user-guide/skills/optional/finance/finance-dcf-model)[

Lbo Model

Next Page

](/docs/user-guide/skills/optional/finance/finance-lbo-model)
