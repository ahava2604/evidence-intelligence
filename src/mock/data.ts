/**
 * MOCK DATA LAYER (Stage 1)
 * ------------------------------------------------------------
 * Fully SYNTHETIC demo investigation: "Digital Arrest Fraud – Retired Teacher".
 * All names, numbers, accounts and UPI IDs are fictional.
 * Raw file contents below are parsed by the same parsers that handle
 * real uploads (src/utils/parsers.ts), so record IDs are reproducible:
 *   recordId = `${evidenceId}-L${lineNumber}`
 */
import type { Case, Correlation, Entity, Evidence, User } from "@/types";

export const DEMO_CASE_ID = "CASE-2026-0147";

export const IDS = {
  VICTIM: "+91 90000 00001",
  SON: "+91 98888 44444",
  HELPLINE: "1930",
  SA: "+91 70000 11111",
  SB: "+91 70000 22222",
  SC: "+91 70000 33333",
  UPI: "cbi.verify@okfakebank",
  ACC_VICTIM: "SBX-XXXX1027",
  ACC_R1: "FKB-XXXX4521",
  ACC_M1: "MLB-XXXX7730",
  ACC_M2: "MLB-XXXX8814",
  ACC_M3: "QRB-XXXX2209",
  ACC_COMMON: "ZZB-XXXX9901",
  EMAIL_FAKE: "cbi-notice@fake-gov-mail.example",
  EMAIL_VICTIM: "kamala.teacher@example.in",
} as const;

export const USERS: User[] = [
  { id: "U-01", name: "Insp. Shikha", role: "Investigating Officer", badge: "IO-4471" },
  { id: "U-02", name: "Dr. Priya Raman", role: "Forensic Analyst", badge: "FA-2208" },
  { id: "U-03", name: "SP Neha Kulkarni", role: "Administrator", badge: "AD-0012" },
];

export const CASES: Case[] = [
  {
    id: DEMO_CASE_ID,
    title: "Digital Arrest Fraud – Retired Teacher",
    description:
      "SYNTHETIC DEMO CASE. A caller impersonating a CBI officer threatened a retired school teacher with arrest and pressured her into transferring ₹4,50,000 in three UPI transactions between 14–15 Mar 2026.",
    officerName: "Insp. Shikha",
    officerRank: "Inspector",
    officerBadge: "IO-4471",
    station: "Cyber Crime PS, Pune (fictional)",
    date: "2026-03-16",
    status: "Under Investigation",
    synthetic: true,
  },
  {
    id: "CASE-2026-0139",
    title: "Fake Investment App – Crypto Ponzi",
    description:
      "SYNTHETIC placeholder case. Multiple complainants report losses through a fake trading app.",
    officerName: "SI Rahul Verma",
    officerRank: "Sub-Inspector",
    officerBadge: "SI-3390",
    station: "Cyber Cell, Nagpur (fictional)",
    date: "2026-02-28",
    status: "Pending Forensics",
    synthetic: true,
  },
  {
    id: "CASE-2026-0121",
    title: "SIM Swap – Business Account Takeover",
    description:
      "SYNTHETIC placeholder case. Unauthorised SIM replacement followed by net-banking takeover.",
    officerName: "Insp. Shikha",
    officerRank: "Inspector",
    officerBadge: "IO-4471",
    station: "Cyber Crime PS, Pune (fictional)",
    date: "2026-01-19",
    status: "Closed",
    synthetic: true,
  },
];

/* ---------------- Raw synthetic evidence contents ---------------- */

const WHATSAPP = `14/03/2026, 09:52 - Suspect-A (+91 70000 11111): This is Inspector R. Sharma, CBI Cyber Cell. Your Aadhaar is linked to a money laundering case.
14/03/2026, 09:55 - Victim (+91 90000 00001): Sir I have done nothing wrong.
14/03/2026, 10:30 - Suspect-A (+91 70000 11111): Aapke naam par arrest warrant jaari hua hai. Do not tell anyone, this is a confidential matter.
14/03/2026, 11:05 - Suspect-A (+91 70000 11111): <attached: arrest_warrant.jpg> Warrant attached. Video call pe rahiye.
14/03/2026, 11:20 - Suspect-A (+91 70000 11111): For verification transfer Rs 1,50,000 to RBI safe account UPI: cbi.verify@okfakebank. Amount will be refunded after verification.
14/03/2026, 11:39 - Victim (+91 90000 00001): Payment done sir.
14/03/2026, 15:15 - Suspect-B (+91 70000 22222): Second verification required. Rs 1,80,000 turant bhejiye warna giraftari hogi. Same UPI cbi.verify@okfakebank
14/03/2026, 16:12 - Victim (+91 90000 00001): Sent.
15/03/2026, 09:25 - Suspect-C (+91 70000 33333): Final clearance fee Rs 1,20,000. Same UPI ID par bhejo.
15/03/2026, 10:27 - Victim (+91 90000 00001): Done. Please return my money.
15/03/2026, 10:40 - Suspect-C (+91 70000 33333): Case closed. Kisi ko mat batana.`;

const V = IDS.VICTIM,
  A = IDS.SA,
  B = IDS.SB,
  C = IDS.SC,
  S = IDS.SON,
  H = IDS.HELPLINE;
const CALLS: [string, string, string, number, string][] = [
  ["2026-03-14 08:15:00", S, V, 120, "Incoming"],
  ["2026-03-14 09:05:00", A, V, 0, "Missed"],
  ["2026-03-14 09:40:00", A, V, 610, "Incoming"],
  ["2026-03-14 09:48:00", V, A, 95, "Outgoing"],
  ["2026-03-14 10:05:00", A, V, 840, "Incoming"],
  ["2026-03-14 10:18:00", A, V, 420, "Incoming"],
  ["2026-03-14 10:42:00", A, V, 1260, "Incoming"],
  ["2026-03-14 10:55:00", V, A, 60, "Outgoing"],
  ["2026-03-14 11:12:00", A, V, 300, "Incoming"],
  ["2026-03-14 11:24:00", A, V, 180, "Incoming"],
  ["2026-03-14 11:31:00", A, V, 540, "Incoming"],
  ["2026-03-14 11:50:00", A, V, 240, "Incoming"],
  ["2026-03-14 12:30:00", V, S, 75, "Outgoing"],
  ["2026-03-14 13:10:00", S, V, 90, "Incoming"],
  ["2026-03-14 15:20:00", B, V, 720, "Incoming"],
  ["2026-03-14 15:28:00", B, V, 330, "Incoming"],
  ["2026-03-14 15:36:00", V, B, 45, "Outgoing"],
  ["2026-03-14 15:44:00", B, V, 610, "Incoming"],
  ["2026-03-14 15:52:00", A, V, 200, "Incoming"],
  ["2026-03-14 16:01:00", B, V, 280, "Incoming"],
  ["2026-03-14 16:05:00", B, V, 150, "Incoming"],
  ["2026-03-14 17:10:00", B, V, 120, "Incoming"],
  ["2026-03-14 18:05:00", C, V, 0, "Missed"],
  ["2026-03-14 19:30:00", S, V, 210, "Incoming"],
  ["2026-03-14 20:45:00", A, V, 400, "Incoming"],
  ["2026-03-14 21:20:00", A, V, 90, "Incoming"],
  ["2026-03-15 08:40:00", A, V, 300, "Incoming"],
  ["2026-03-15 09:10:00", C, V, 520, "Incoming"],
  ["2026-03-15 09:18:00", A, V, 260, "Incoming"],
  ["2026-03-15 09:30:00", C, V, 690, "Incoming"],
  ["2026-03-15 09:41:00", V, C, 50, "Outgoing"],
  ["2026-03-15 09:55:00", C, V, 480, "Incoming"],
  ["2026-03-15 10:06:00", C, V, 330, "Incoming"],
  ["2026-03-15 10:14:00", C, V, 210, "Incoming"],
  ["2026-03-15 10:20:00", C, V, 190, "Incoming"],
  ["2026-03-15 10:35:00", C, V, 120, "Incoming"],
  ["2026-03-15 11:05:00", V, S, 600, "Outgoing"],
  ["2026-03-15 13:20:00", B, V, 0, "Missed"],
  ["2026-03-15 16:40:00", V, H, 900, "Outgoing"],
  ["2026-03-15 17:15:00", S, V, 300, "Incoming"],
];
const CDR = [
  "call_id,datetime,caller,callee,duration_sec,type,cell_id",
  ...CALLS.map(
    (c, i) =>
      `CDR-${String(i + 1).padStart(3, "0")},${c[0]},${c[1]},${c[2]},${c[3]},${c[4]},PUN-${(4100 + (i % 7)).toString()}`,
  ),
].join("\n");

const BANK = `txn_id,datetime,from_account,to_account,to_upi,amount_inr,mode,reference
TXN-001,2026-03-14 11:42:10,${IDS.ACC_VICTIM},${IDS.ACC_R1},${IDS.UPI},150000,UPI,UTR607314114210
TXN-002,2026-03-14 16:10:35,${IDS.ACC_VICTIM},${IDS.ACC_R1},${IDS.UPI},180000,UPI,UTR607314161035
TXN-003,2026-03-15 10:25:02,${IDS.ACC_VICTIM},${IDS.ACC_R1},${IDS.UPI},120000,UPI,UTR607315102502`;

/** Working copy of the bank file with ONE altered amount – used for the tamper demo. */
const BANK_TAMPERED = BANK.replace("180000,UPI", "18000,UPI");

const TRAIL = `txn_id,datetime,from_account,to_account,to_upi,amount_inr,mode,reference
TXN-004,2026-03-14 12:05:44,${IDS.ACC_R1},${IDS.ACC_M1},,100000,IMPS,IMPS607314120544
TXN-005,2026-03-14 12:09:13,${IDS.ACC_R1},${IDS.ACC_M2},,50000,IMPS,IMPS607314120913
TXN-006,2026-03-14 16:40:02,${IDS.ACC_R1},${IDS.ACC_M1},,100000,IMPS,IMPS607314164002
TXN-007,2026-03-14 16:44:51,${IDS.ACC_R1},${IDS.ACC_M2},,80000,IMPS,IMPS607314164451
TXN-008,2026-03-15 10:50:20,${IDS.ACC_R1},${IDS.ACC_M3},,120000,IMPS,IMPS607315105020
TXN-009,2026-03-15 11:30:09,${IDS.ACC_M1},${IDS.ACC_COMMON},,195000,NEFT,NEFT607315113009
TXN-010,2026-03-15 11:42:37,${IDS.ACC_M2},${IDS.ACC_COMMON},,125000,NEFT,NEFT607315114237
TXN-011,2026-03-15 12:15:55,${IDS.ACC_M3},${IDS.ACC_COMMON},,118000,NEFT,NEFT607315121555`;

const EMAIL = `From: "CBI Cyber Cell" <${IDS.EMAIL_FAKE}>
To: <${IDS.EMAIL_VICTIM}>
Date: Sat, 14 Mar 2026 05:35:00 +0000
Subject: Arrest Warrant - Case No. CBI/ML/2026/7781
Content-Type: text/plain; charset=UTF-8

Madam, a non-bailable warrant has been issued against you in money laundering case CBI/ML/2026/7781.
Contact Inspector R. Sharma immediately on +91 70000 11111. Do not disclose this to anyone.
Failure to cooperate will result in immediate arrest.`;

const PDF_TEXT = `[PDF page 1 – extracted text, synthetic]
GOVERNMENT OF INDIA – CENTRAL BUREAU OF INVESTIGATION (IMPERSONATED – NOT GENUINE)
LEGAL NOTICE – Ref: CBI/ML/2026/7781
Date: ____ (no date printed on document)
You are directed to deposit a security amount for verification.
For queries contact +91 70000 22222 (Desk Officer).
Seal: [image of seal – low resolution]`;

const IMAGE_META = `ExifTool Version: (simulated)
FileName: arrest_warrant.jpg
ImageSize: 1080x1440
DateTimeOriginal: 2026:03:12 18:22:10
ModifyDate: 2026:03:14 10:58:41
Software: Adobe Photoshop 25.0 (Windows)
Make: (absent)
Model: (absent)
GPSPosition: (absent)
ThumbnailMismatch: embedded thumbnail differs from main image`;

const AUDIO = `[Demo transcript – synthetic, NOT a real Whisper output]
00:00:04 Caller: Main CBI headquarters se Inspector Sharma bol raha hoon.
00:00:19 Caller: Your Aadhaar number is used in seventeen bank accounts.
00:01:02 Victim: Sir, mujhe kuch nahi pata.
00:01:40 Caller: Stay on video call. Do not disconnect or you will be arrested.
00:02:55 Caller: Transfer the amount to the RBI verification account now.
00:03:30 Victim: Theek hai sir, main bhej rahi hoon.`;

const VIDEO = `[Demo video metadata – synthetic]
Duration: 00:04:12
Resolution: 720x1280
Codec: H.264
CreationTime: 2026-03-14T05:50:00Z
Note: screen recording of video call provided by victim's son`;

interface DemoFile {
  id: string;
  filename: string;
  type: Evidence["type"];
  mime: string;
  content: string;
  working?: string;
  size?: number;
  at: string;
}
export const DEMO_FILES: DemoFile[] = [
  {
    id: "EV-0147-001",
    filename: "whatsapp_chat_victim.txt",
    type: "whatsapp",
    mime: "text/plain",
    content: WHATSAPP,
    at: "2026-03-16T10:02:00+05:30",
  },
  {
    id: "EV-0147-002",
    filename: "cdr_victim_14-15mar.csv",
    type: "cdr",
    mime: "text/csv",
    content: CDR,
    at: "2026-03-16T10:05:00+05:30",
  },
  {
    id: "EV-0147-003",
    filename: "bank_statement_victim.csv",
    type: "bank",
    mime: "text/csv",
    content: BANK,
    working: BANK_TAMPERED,
    at: "2026-03-16T10:09:00+05:30",
  },
  {
    id: "EV-0147-004",
    filename: "bank_response_beneficiary_trail.csv",
    type: "bank",
    mime: "text/csv",
    content: TRAIL,
    at: "2026-03-17T14:30:00+05:30",
  },
  {
    id: "EV-0147-005",
    filename: "arrest_warrant.jpg",
    type: "image",
    mime: "image/jpeg",
    content: IMAGE_META,
    size: 412_388,
    at: "2026-03-16T10:12:00+05:30",
  },
  {
    id: "EV-0147-006",
    filename: "cbi_notice_email.eml",
    type: "email",
    mime: "message/rfc822",
    content: EMAIL,
    at: "2026-03-16T10:15:00+05:30",
  },
  {
    id: "EV-0147-007",
    filename: "legal_notice_CBI.pdf",
    type: "pdf",
    mime: "application/pdf",
    content: PDF_TEXT,
    size: 188_204,
    at: "2026-03-16T10:16:00+05:30",
  },
  {
    id: "EV-0147-008",
    filename: "call_recording_0314.mp3",
    type: "audio",
    mime: "audio/mpeg",
    content: AUDIO,
    size: 3_904_112,
    at: "2026-03-16T10:20:00+05:30",
  },
  {
    id: "EV-0147-009",
    filename: "video_call_screen.mp4",
    type: "video",
    mime: "video/mp4",
    content: VIDEO,
    size: 48_220_910,
    at: "2026-03-16T10:24:00+05:30",
  },
];

export const ENTITIES: Entity[] = [
  { id: "ENT-V", caseId: DEMO_CASE_ID, type: "phone", value: IDS.VICTIM, label: "Victim phone" },
  { id: "ENT-A", caseId: DEMO_CASE_ID, type: "phone", value: IDS.SA, label: "Number A" },
  { id: "ENT-B", caseId: DEMO_CASE_ID, type: "phone", value: IDS.SB, label: "Number B" },
  { id: "ENT-C", caseId: DEMO_CASE_ID, type: "phone", value: IDS.SC, label: "Number C" },
  { id: "ENT-S", caseId: DEMO_CASE_ID, type: "phone", value: IDS.SON, label: "Victim's son" },
  {
    id: "ENT-H",
    caseId: DEMO_CASE_ID,
    type: "phone",
    value: IDS.HELPLINE,
    label: "Cyber helpline 1930",
  },
  { id: "ENT-UPI", caseId: DEMO_CASE_ID, type: "upi", value: IDS.UPI, label: "UPI ID" },
  {
    id: "ENT-AV",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_VICTIM,
    label: "Victim account",
  },
  {
    id: "ENT-R1",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_R1,
    label: "1st-level recipient",
  },
  {
    id: "ENT-M1",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_M1,
    label: "Layer-2 account",
  },
  {
    id: "ENT-M2",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_M2,
    label: "Layer-2 account",
  },
  {
    id: "ENT-M3",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_M3,
    label: "Layer-2 account",
  },
  {
    id: "ENT-CD",
    caseId: DEMO_CASE_ID,
    type: "account",
    value: IDS.ACC_COMMON,
    label: "Common destination",
  },
  {
    id: "ENT-EF",
    caseId: DEMO_CASE_ID,
    type: "email",
    value: IDS.EMAIL_FAKE,
    label: "Sender email",
  },
  {
    id: "ENT-EV",
    caseId: DEMO_CASE_ID,
    type: "email",
    value: IDS.EMAIL_VICTIM,
    label: "Victim email",
  },
  {
    id: "ENT-DEV",
    caseId: DEMO_CASE_ID,
    type: "device",
    value: "Adobe Photoshop 25.0 (Windows)",
    label: "Editing software (EXIF)",
  },
];

const W = "EV-0147-001",
  CD = "EV-0147-002",
  BK = "EV-0147-003",
  TR = "EV-0147-004",
  IM = "EV-0147-005",
  EM = "EV-0147-006",
  PD = "EV-0147-007";
export const CORRELATIONS: Correlation[] = [
  {
    id: "COR-01",
    caseId: DEMO_CASE_ID,
    kind: "event-sequence",
    title: "UPI ID in WhatsApp ↔ bank transfer ↔ prior call",
    description: `WhatsApp message at 11:20 from ${IDS.SA} names UPI ${IDS.UPI}. A 9-minute call from the same number begins at 11:31. The bank statement shows ₹1,50,000 to that UPI at 11:42:10.`,
    recordIds: [`${W}-L5`, `${CD}-L12`, `${BK}-L2`],
    evidenceIds: [W, CD, BK],
    confidence: "High",
    confidenceNote:
      "Exact string match on UPI ID across two independent files plus temporal proximity (22 min). Does not establish who operated the number.",
  },
  {
    id: "COR-02",
    caseId: DEMO_CASE_ID,
    kind: "repeated-identifier",
    title: `${IDS.SA} appears in WhatsApp, CDR and email`,
    description:
      "The same number sends threats on WhatsApp, appears in 16 call records with the victim (14 incoming), and is quoted as contact in the email warrant.",
    recordIds: [`${W}-L1`, `${CD}-L4`, `${EM}-L8`],
    evidenceIds: [W, CD, EM],
    confidence: "High",
    confidenceNote:
      "Identifier match only. Number ownership must be confirmed via CAF/KYC from the telecom provider.",
  },
  {
    id: "COR-03",
    caseId: DEMO_CASE_ID,
    kind: "repeated-identifier",
    title: `${IDS.SB} appears in WhatsApp, CDR and PDF notice`,
    description:
      "Number B demands the second transfer and is printed as 'Desk Officer' on the PDF notice.",
    recordIds: [`${W}-L7`, `${CD}-L16`, `${PD}-L6`],
    evidenceIds: [W, CD, PD],
    confidence: "Medium",
    confidenceNote:
      "PDF text was extracted by a simulated parser; verify against the original document.",
  },
  {
    id: "COR-04",
    caseId: DEMO_CASE_ID,
    kind: "entity-match",
    title: "All three transfers converge on one common destination",
    description: `Funds received by ${IDS.ACC_R1} are split across three layer-2 accounts and ₹4,38,000 reaches ${IDS.ACC_COMMON}.`,
    recordIds: [`${TR}-L7`, `${TR}-L8`, `${TR}-L9`],
    evidenceIds: [BK, TR],
    confidence: "High",
    confidenceNote:
      "Based only on supplied bank-response files. Remaining ₹12,000 not traced in available evidence.",
  },
  {
    id: "COR-05",
    caseId: DEMO_CASE_ID,
    kind: "timestamp-conflict",
    title: "Timestamp conflict: 'Payment done' precedes bank debit",
    description:
      "Victim writes 'Payment done sir.' at 11:39 (WhatsApp, minute precision) but the bank records the debit at 11:42:10.",
    recordIds: [`${W}-L6`, `${BK}-L2`],
    evidenceIds: [W, BK],
    confidence: "Low",
    confidenceNote:
      "Possible causes: device clock drift, UPI processing delay, or the victim initiating before settlement. Not resolved – flagged for examiner.",
  },
  {
    id: "COR-06",
    caseId: DEMO_CASE_ID,
    kind: "timezone-mismatch",
    title: "Timezone mismatch: email stored in UTC",
    description:
      "Email header Date is 05:35 +0000 (UTC). Normalised to 11:05 IST – the same minute the warrant image was sent on WhatsApp.",
    recordIds: [`${EM}-L3`, `${W}-L4`],
    evidenceIds: [EM, W],
    confidence: "Medium",
    confidenceNote:
      "Conversion applied explicitly (+05:30). Email headers can be forged; verify with mail-server logs.",
  },
  {
    id: "COR-07",
    caseId: DEMO_CASE_ID,
    kind: "entity-match",
    title: "Warrant image: EXIF edit time vs WhatsApp send time",
    description:
      "EXIF ModifyDate 10:58:41 (Photoshop) is 6 minutes before the image was sent on WhatsApp at 11:05.",
    recordIds: [`${IM}-L5`, `${IM}-L6`, `${W}-L4`],
    evidenceIds: [IM, W],
    confidence: "Low",
    confidenceNote: "EXIF fields are easily altered and do not on their own prove manipulation.",
  },
];
