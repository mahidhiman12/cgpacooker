# cgpa. — CGPA Calculator for GGSIPU

Minimal, 3-file, zero-dependency site for IPU students.

## Files
```
index.html   ← 4-screen UI (Landing → Select → Semester GPA / Overall CGPA)
style.css    ← all styling, light + dark mode
app.js       ← all logic
```

## How it works

**Semester GPA** — enter marks (or letter grade) + credits per subject.  
Formula: `Σ(grade_points × credits) / Σ(credits)`

**Overall CGPA** — enter SGPA + total credits per semester. Add/remove semesters dynamically (up to 8).  
Formula: `Σ(SGPA × credits) / Σ(credits)` — IPU Ordinance 11 weighted average.

## Grade Scale (IPU Ordinance 11)
| Marks   | Grade | Points |
|---------|-------|--------|
| 90–100  | O     | 10     |
| 75–89   | A+    | 9      |
| 65–74   | A     | 8      |
| 55–64   | B+    | 7      |
| 50–54   | B     | 6      |
| 45–49   | C     | 5      |
| 40–44   | P     | 4      |
| < 40    | F     | 0      |

CGPA × 10 = equivalent percentage (per Ordinance 11).

## Deploy

**GitHub Pages** (recommended):
1. Create repo, push these 3 files to root.
2. Settings → Pages → Branch: main → / (root).
3. Live at `https://<username>.github.io/<repo>/`

**Netlify drag & drop**:
1. netlify.com → Add new site → Deploy manually.
2. Drag the folder. Done.
