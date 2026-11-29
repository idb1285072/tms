---
name: digitize-board-questions
description: Convert raw HSC ICT, English Grammar, Math, or Model Exam past-paper questions into validated Master Cottage offline JSON content packs.
---

# Digitize Board Questions Skill

Use this skill whenever converting raw HSC board questions (text, Markdown, or PDFs) into JSON packs for `master-cottage-content`.

## 1. Target JSON Schema (`ContentPackSchema` in `src/types/content.ts`)

```json
{
  "id": "math-ch02-vectors",
  "subject": "math",
  "chapter": 2,
  "title": "Vectors & Dot Product",
  "version": "1.0.0",
  "questions": [
    {
      "id": "math-v-q1",
      "type": "math",
      "prompt": "Find $\\vec{a} \\cdot \\vec{b}$ if $\\vec{a} = 2\\hat{i} + 3\\hat{j}$ and $\\vec{b} = 4\\hat{i} - \\hat{j}$.",
      "answer": "$5$",
      "hints": [
        "Multiply corresponding components: $(2)(4) + (3)(-1)$.",
        "Sum the products: $8 - 3$."
      ],
      "tags": ["vectors", "dhaka-board-2024"]
    }
  ]
}
```

## 2. Field Rules
- `subject`: must be one of `"ict"`, `"grammar"`, `"math"`, `"exam"`.
- `type`:
  - `"code"` for ICT HTML/CSS/JS or Python exercises (include `"starterCode"`).
  - `"fill"` or `"transform"` for English Grammar drills.
  - `"math"` for Math problems with sequential `"hints"` array.
  - `"mcq"` for Exams (must include `"options"` array of 4 choices; `"answer"` must match one option verbatim).
- **LaTeX Rules (KaTeX `trust: false`):**
  - Wrap inline math in single `$...$`.
  - Escape backslashes in JSON strings (`\\frac{a}{b}`, `\\sqrt{x}`).
  - Never use KaTeX macros requiring `trust: true` (no `\href`, `\htmlClass`, `\includegraphics`).
- **Tagging:** Include lowercase kebab-case tags for topic + board/year (e.g., `["html", "table", "rajshahi-board-2023"]`).
