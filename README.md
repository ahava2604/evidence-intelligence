# Evidence Intelligence

# PROJECT: SAAKSHI-AI

Unified AI-Powered Digital Evidence Intelligence & Investigation Platform

Tagline: "From Digital Evidence to Investigative Intelligence."

## ROLE

Act as a senior full-stack engineer, AI architect, digital forensics specialist and professional UI/UX designer.

## CONTEXT

Build SAAKSHI-AI for the Surakshit Bharat Innovation Challenge 2026 (BPR&D – Central Detective Training Institute, Ministry of Home Affairs, India). It helps investigating officers and forensic experts collect, preserve, process, analyse, correlate and understand digital evidence using AI.

This is ONE unified forensic investigation platform, not a chatbot and not a static dashboard. All 13 modules share the same case records, evidence database and analysis engine. Every module works inside the currently selected case.

## THIS PROMPT'S SCOPE: STAGE 1 ONLY

Build the complete frontend (all 13 modules) running on a mock data layer, then STOP. The full architecture is described below so the frontend is designed to connect to it later.

## TECH STACK

Frontend: React + TypeScript + Vite + Tailwind CSS, React Router, Recharts for charts, a browser graph library (react-force-graph or Cytoscape.js) for network and money-trail graphs, Lucide icons, Framer Motion for transitions.

Backend (later stages, do not build yet): Python, FastAPI, SQLite, ChromaDB or FAISS, Ollama (local open-source LLM) with RAG, hashlib (SHA-256), Pandas, NetworkX, ExifTool, Pillow, OpenCV, Whisper, ReportLab.

Architecture rules:

- Create a typed API service layer (src/services/api.ts) with interfaces for every entity. In Stage 1 it reads from src/mock/. Later stages swap in real FastAPI calls without changing UI code.

- Browser graphs render JSON that the backend's NetworkX will produce later.

- One shared data model: Case, Evidence, Record, Entity, Transaction, Event, Correlation, AuditEntry, User. No duplicated data between modules.

- No cloud services, no external AI APIs, no Supabase. Everything must be able to run offline.

## DESIGN

Premium, futuristic cybersecurity command-centre look that does not resemble a generic template.

- Palette: black, midnight blue, dark navy; electric blue and cyan accents; subtle glassmorphism.

- Modern typography, professional icons, smooth transitions, interactive charts, tasteful loading states and toast notifications.

- Responsive for laptop, tablet and desktop.

- Layout: collapsible left sidebar, top bar (case selector, language selector, role badge, notifications), main investigation workspace.

- Law-enforcement investigation aesthetic: clean spacing, dense but readable information.

## HONESTY RULES (apply everywhere)

- Every simulated result carries a visible "DEMO DATA / SIMULATED" badge. Never present mock analysis as genuine forensic verification.

- No fake success messages. If an action isn't backed by a working implementation yet, either make it work on the mock data or show it disabled with a tooltip: "Requires backend (Stage X)".

- Correlations are investigative leads, not proof of guilt. Never label anyone a criminal or suspect from graph centrality alone.

- Never claim to access live banking systems.

- Never claim ELA or metadata alone proves manipulation. Never claim deepfake detection without a validated model.

- Never claim the app automatically produces a legally sufficient Section 63 BSA certificate.

## DEMO INVESTIGATION (build all modules around this one case)

Case: "Digital Arrest Fraud – Retired Teacher" (fictional, synthetic data, clearly labelled).

- Victim: retired school teacher.

- Scenario: a caller impersonates a CBI officer, threatens arrest, and pressures the victim into transferring money.

- 3 suspicious phone numbers (Suspect-A, B, C), clearly fictional.

- ~40 call records over 2 days, with call clusters before each transaction.

- WhatsApp threat messages, in English and Hindi mix, one containing a UPI ID.

- ₹4,50,000 sent in 3 transactions (e.g. ₹1,50,000 / ₹1,80,000 / ₹1,20,000) to a first-level recipient account, then split onward through several mule accounts, with one common destination account.

- The same UPI ID appears in the WhatsApp message AND the bank statement, and a call from one suspect number occurs shortly before the first transfer. This is the main correlation example.

- A suspicious edited arrest-warrant screenshot with EXIF anomalies (placeholder metadata).

- Supporting email (.eml) and a PDF notice.

- Keep timestamps, IDs and amounts consistent across ALL modules, and include one deliberate timestamp conflict and one timezone mismatch (IST vs UTC) to demonstrate conflict handling.

## MODULES (all 13, inside the one app)

1. INVESTIGATION DASHBOARD

Stat cards: total investigations, active cases, total evidence files, verified evidence files, suspicious transactions, connected entities, pending forensic analysis, recent activity. Charts: case statistics, evidence distribution, investigation activity timeline, transaction analytics, evidence verification status. Recent Cases section with clickable case cards.

2. CASE MANAGEMENT

Create, view, edit cases: case ID, title, description, investigating officer details, date, status. Open a case workspace. Separate evidence collection per case. Form validation.

3. EVIDENCE INTAKE CENTRE

Drag-and-drop upload for: WhatsApp .txt, Call Detail Records CSV, UPI/bank CSV, images (JPG/JPEG/PNG), emails (.eml), PDFs, audio, video. Table showing filename, type, size, upload timestamp, processing status, Evidence ID, SHA-256. File preview. In Stage 1 the browser may compute real SHA-256 with the Web Crypto API on uploaded files.

4. EVIDENCE PROTECTION VAULT

SHA-256 generation, integrity verification, original-file preservation (original is read-only, never modified), working-copy management, evidence registration, metadata records, timestamped activity records, chain-of-custody tracking. "Verify Evidence" button recomputes the hash and compares to the original. Show original hash, current hash, status, verification date/time. Visually distinguish Verified vs Unverified/Mismatch. Include a demo of a tampered-file mismatch.

5. EVIDENCE PROCESSING ENGINE

Normalised record structure: Record ID, Case ID, Evidence ID, Timestamp, Sender, Receiver, Entity identifiers, Category, Content, Source filename, Original record reference. Parsers (UI + mock now, real later) for WhatsApp text, CSV call records, CSV UPI/bank statements, email, image metadata, PDF text. Every record keeps its original evidence reference. Show the record browser with filters and a "view original source line" action. Show a placeholder status panel for SQLite and the ChromaDB/FAISS integration layer.

6. AI INVESTIGATION ASSISTANT

Premium chat interface. Languages: English, Hindi, Tamil (selector). Suggested questions: What happened to the victim? / Show all suspicious conversations. / Which phone number contacted the victim most frequently? / Show messages containing money-related discussions. / What happened before the financial transfer? / Where did the transferred money go? / Which entities appear in multiple evidence files? / Show all activities involving a particular phone number. / Are there inconsistencies between the available records? / Generate an investigation summary.

Trust rules: answers use ONLY case evidence. Every factual answer shows source filename, Evidence ID, record/line reference, timestamp (if any) and the supporting record, as expandable citation cards. If unsupported, reply exactly: "Not found in available evidence." Label each statement as Verified Fact, Analytical Observation, or Unverified Lead. Never invent facts, suspects, identities, transactions or conclusions.

Stage 1: answers come from pre-written, evidence-grounded mock responses for the suggested questions, with a visible "SIMULATED – Ollama not connected" badge. Any other question returns "Not found in available evidence." Prepare the interface for Ollama + RAG (SQL for structured evidence, semantic search for conversations, plus timeline/graph/transaction tools).

7. CRIME TIMELINE RECONSTRUCTION

Interactive chronological timeline merging WhatsApp, calls, transactions, emails and media metadata. Date/time filters, evidence-type filters, search by phone number/entity, click for event detail with link to the original record. Support the query "What happened during the 30 minutes before the financial transaction?" and show matching events in order. Handle timezone differences and missing timestamps explicitly (flag them, never silently guess).

8. SUSPECT AND CONTACT NETWORK ANALYSIS

Interactive relationship graph: phone numbers, emails, UPI IDs, bank accounts, devices, other entities, with distinct icons/shapes per type. Show communication frequency, transaction relationships, shared identifiers, and supporting evidence references per edge. Clicking a node opens a panel with its associated records. Never label an entity criminal/suspect from centrality alone.

9. FINANCIAL TRAIL TRACKER

Transaction table with filters, chronology, sender/receiver, amounts, account-to-account mapping, money-flow graph (Sankey or node-link), common-destination identification, per-account incoming/outgoing view, totals between accounts. Demonstrate the ₹4,50,000 flow end to end. Disclaimer: works only on supplied evidence files, no live bank access.

10. MULTIMEDIA FORENSICS LAB

Image: EXIF viewer, dimensions, file metadata, Error Level Analysis view (prototype/simulated in Stage 1), side-by-side image comparison, suspicious metadata indicators. Audio: file info, waveform, timestamped searchable transcript (demo). Video: metadata, frame extraction, frame-by-frame viewer, timestamp analysis. Every result shows an explanation and a "confidence limitations" note. No manipulation or deepfake claims.

11. AI EVIDENCE CORRELATION ENGINE (signature feature)

Discover links between WhatsApp, calls, transactions, emails, phone numbers, images and other evidence. Show entity matching, cross-file relationships, event correlation, conflicting timestamps, repeated identifiers, related-evidence groups, interactive visualisation. Headline example: WhatsApp message contains a UPI ID, the bank statement shows a transaction to that UPI ID, and a call occurred shortly before it, all displayed together. Every relationship lists its supporting source records and a confidence note. Label all results "Investigative lead, not proof."

12. INVESTIGATION REPORT STUDIO

Report builder with selectable sections: case info, investigation details, evidence inventory, SHA-256 values, verification results, extracted records, timeline, network findings, financial trail, image findings, AI summaries with source references, chain-of-custody, audit information. Live preview and a PDF export (client-side in Stage 1, ReportLab later). Structured to support documentation under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023, with blank fields for authorised human verification and certification. Do not claim legal sufficiency.

13. AUDIT AND CHAIN OF CUSTODY

Timestamped, searchable audit trail: user activity, uploads, hash calculations, verifications, evidence access, AI questions and answers, report generation, case modifications. Role-based access: Administrator, Investigating Officer, Forensic Analyst, with a role switcher in the demo and UI permissions enforced (e.g. analysts cannot edit case details; nobody can modify original evidence). Log real actions performed in the UI.

## FOLDER STRUCTURE

saakshi-ai/

  frontend/ (src/components, src/pages/<one per module>, src/services, src/mock, src/types, src/hooks, src/utils)

  backend/ (app/api, app/services, app/models, app/forensics, app/ai, app/reports, app/audit)  <- create empty placeholders with README only

  storage/ (originals, working_copies, reports)  <- placeholders

  docs/

## CODE RULES

- Modular, readable, beginner-friendly, with comments explaining each module.

- Single app, single shared data model, no per-module duplicates.

- Error handling and input validation throughout.

- Preserve existing functionality when later stages add features.

## DELIVERABLE FOR THIS STEP

1. Build the complete multi-page workspace with all 13 modules, navigation, dashboard analytics, and the connected demo case. Do NOT reduce it to a landing page.

2. Give exact setup and run instructions.

3. Give the project folder structure.

4. List which modules are fully working on mock data versus which need a backend, and what to connect next.

Then STOP and wait for my instruction to begin Stage 2.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://evidence-intelligence.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/45ec23d1-790f-5bca-9b37-d1cac545c6db).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
