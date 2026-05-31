// ─── Navigation ──────────────────────────────────────────────────────────────

function goTo(targetId) {
  const current = document.querySelector('.screen.active');
  const target  = document.getElementById(targetId);
  if (!target || target === current) return;
  if (current) {
    current.classList.add('exit');
    current.classList.remove('active');
    setTimeout(() => current.classList.remove('exit'), 320);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    target.classList.add('active');
    target.scrollTop = 0;
  }));
}

// ─── State ───────────────────────────────────────────────────────────────────

let subjects = [
  { name: '', grade: '', credits: '' },
  { name: '', grade: '', credits: '' },
  { name: '', grade: '', credits: '' },
];

// Overall: just SGPA per semester, simple average
let sems = [
  { sgpa: '' },
  { sgpa: '' },
];

// ─── Grade conversion — IPU Ordinance 11 ─────────────────────────────────────
// 90-100 → O  → 10
// 75-89  → A+ → 9
// 65-74  → A  → 8
// 55-64  → B+ → 7
// 50-54  → B  → 6
// 45-49  → C  → 5
// 40-44  → P  → 4
// <40    → F  → 0

const LETTER_MAP = {
  'O': 10, 'EX': 10, 'E': 10,
  'A+': 9,
  'A':  8,
  'B+': 7,
  'B':  6,
  'C':  5,
  'P':  4,
  'F':  0,
};

function gradeToPoints(raw) {
  const g = raw.trim().toUpperCase();
  if (LETTER_MAP[g] !== undefined) return LETTER_MAP[g];
  const n = parseFloat(g);
  if (isNaN(n) || n < 0) return null;
  if (n <= 10) return Math.min(10, n);        // direct grade point
  if (n <= 100) {                              // marks out of 100
    if (n >= 90) return 10;
    if (n >= 75) return 9;
    if (n >= 65) return 8;
    if (n >= 55) return 7;
    if (n >= 50) return 6;
    if (n >= 45) return 5;
    if (n >= 40) return 4;
    return 0;
  }
  return null;
}

// ─── SCREEN 3 : Semester GPA ──────────────────────────────────────────────────

function renderSubjects() {
  const list = document.getElementById('subjects-list');
  list.innerHTML = '';
  subjects.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'subject-row';
    row.innerHTML = `
      <input type="text" placeholder="e.g. Data Structures"
        value="${esc(s.name)}" oninput="subjects[${i}].name=this.value"
        aria-label="Subject ${i+1} name" />
      <input type="text" class="grade-input" placeholder="87 / A+"
        value="${esc(s.grade)}" oninput="subjects[${i}].grade=this.value; calcSem()"
        aria-label="Subject ${i+1} grade" />
      <input type="number" placeholder="4" min="1" max="6"
        value="${esc(s.credits)}" oninput="subjects[${i}].credits=this.value; calcSem()"
        aria-label="Subject ${i+1} credits" />
      <button class="del-btn" onclick="removeSubject(${i})" aria-label="Remove subject ${i+1}">
        ${xIcon()}
      </button>`;
    list.appendChild(row);
  });
  document.getElementById('add-subject-btn').disabled = subjects.length >= 8;
  calcSem();
}

function addSubject() {
  if (subjects.length >= 8) return;
  subjects.push({ name: '', grade: '', credits: '' });
  renderSubjects();
  const rows = document.querySelectorAll('#subjects-list .subject-row');
  rows[rows.length - 1]?.querySelector('input')?.focus();
}

function removeSubject(i) {
  if (subjects.length <= 1) return;
  subjects.splice(i, 1);
  renderSubjects();
}

function calcSem() {
  let pts = 0, cr = 0, n = 0;
  subjects.forEach(s => {
    const p = gradeToPoints(s.grade);
    const c = parseFloat(s.credits);
    if (p !== null && !isNaN(c) && c > 0) { pts += p * c; cr += c; n++; }
  });
  const gEl = document.getElementById('sem-gpa-val');
  const mEl = document.getElementById('sem-meta');
  if (cr > 0) {
    gEl.textContent = (pts / cr).toFixed(2);
    mEl.innerHTML   = `${n} subject${n !== 1 ? 's' : ''}<br>${cr} credits`;
  } else {
    gEl.textContent = '—';
    mEl.textContent = '';
  }
}

// ─── SCREEN 4 : Overall CGPA ──────────────────────────────────────────────────
// Simple average: CGPA = Σ(SGPA_i) / n

function renderSems() {
  const list = document.getElementById('sems-list');
  list.innerHTML = '';
  sems.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'sem-row';
    row.innerHTML = `
      <span class="sem-num">${i + 1}</span>
      <input type="text" class="sgpa-input" placeholder="e.g. 9.20"
        value="${esc(s.sgpa)}" oninput="sems[${i}].sgpa=this.value; calcCGPA()"
        aria-label="Semester ${i+1} SGPA" />
      <button class="del-btn" onclick="removeSem(${i})" aria-label="Remove semester ${i+1}">
        ${xIcon()}
      </button>`;
    list.appendChild(row);
  });
  document.getElementById('add-sem-btn').disabled = sems.length >= 8;
  calcCGPA();
}

function addSem() {
  if (sems.length >= 8) return;
  sems.push({ sgpa: '' });
  renderSems();
  const rows = document.querySelectorAll('#sems-list .sem-row');
  rows[rows.length - 1]?.querySelector('input')?.focus();
}

function removeSem(i) {
  if (sems.length <= 1) return;
  sems.splice(i, 1);
  renderSems();
}

function calcCGPA() {
  let total = 0, n = 0;
  sems.forEach(s => {
    const g = parseFloat(s.sgpa);
    if (!isNaN(g) && g >= 0 && g <= 10) { total += g; n++; }
  });
  const cEl = document.getElementById('cgpa-val');
  const mEl = document.getElementById('cgpa-meta');
  if (n > 0) {
    cEl.textContent = (total / n).toFixed(2);
    mEl.innerHTML   = `${n} semester${n !== 1 ? 's' : ''}`;
  } else {
    cEl.textContent = '—';
    mEl.textContent = '';
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function xIcon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`;
}

function esc(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/"/g,'&quot;')
    .replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ─── Init ─────────────────────────────────────────────────────────────────────

renderSubjects();
renderSems();
