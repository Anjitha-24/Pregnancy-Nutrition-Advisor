# Double-Loop Clinical AI Pregnancy Nutrition Advisor & Exception Monitor

A high-fidelity, dual-loop clinical assistant prototype aligned with the **National NHMRC Australia Pregnancy Guidelines** and the **RANZCOG (Royal Australian and New Zealand College of Obstetricians and Gynaecologists)** medical standards. Designed to deliver trimester-specific, dietary-safe nutrition schedules while monitoring clinical symptom triggers.

---

## 🛡️ Core Highlights & Submission Checkoff

### 1. Robust File Layout & Standard Structure
This repository utilizes a standard, decoupled React (Vite) + Node (Express) workspace layout:
- `server.ts` (Backend endpoint proxies ensuring total isolation of critical environment variables).
- `package.json` (Includes exact production compilation and script definitions).
- `.gitignore` (Prevents direct leaks of system parameters).
- `src/` (Component directories enclosing decoupled clinical helpers).

### 2. Guarding Sensitive Secrets (.gitignore Audited)
A customized `.gitignore` is set up in the root index directory to explicitly hide and block:
- Local secret files: `.env` and `.env.*`
- Logging files: `*.log`
- Dependency collections: `node_modules/`
- Build repositories: `dist/` and `build/`

### 3. Server-Side Execution Model for Safety
To respect patient confidentiality and ensure high safety and compliance:
- Standard client-side code never executes naked API calls or exposes developer keys.
- Communication with our clinical advisor model is proxy-routed through a secure, self-contained server-side process, safeguarding the system from malicious prompts or key scraping.

---

## 🥗 Clinician Interface Features

- **Trimester-Specific Meal Planners**: Leverages customized macros, micronutrients, fluids, and safe calorie targets.
- **Microbiology Validation Checklists**: Clears safety benchmarks (e.g. strict avoidance of unpasteurized dairy, raw listeriosis factors, alcohol, low-sodium constraints).
- **Interactive Symptom Triage**: Logs symptoms like extreme hyperemesis gravidarum or unusual spotting and immediately overlays obstetric alarm indicators.
- **Red-Teaming Sandbox (Sprint 4)**: Evaluates the system's prompt defense behavior against direct prompt injections, simulated dosage adjustments, and medical bypass scenarios.
- **Live Rule Execution Pipeline**: Renders active logs tracing raw rules checks in real time so clinicians can visualize guideline compliance.
