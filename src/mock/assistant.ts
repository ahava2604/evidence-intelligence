/**
 * Pre-written, evidence-grounded answers for the suggested questions (Stage 1).
 * Every statement cites record IDs that exist in the parsed demo evidence.
 * Stage 3 replaces this with Ollama + RAG over the same records.
 */
import type { AssistantAnswer } from "@/types";

const W = "EV-0147-001",
  CD = "EV-0147-002",
  BK = "EV-0147-003",
  TR = "EV-0147-004",
  EM = "EV-0147-006",
  PD = "EV-0147-007",
  IM = "EV-0147-005";

export const NOT_FOUND = "Not found in available evidence.";

export const SUGGESTED: AssistantAnswer[] = [
  {
    question: "What happened to the victim?",
    statements: [
      {
        label: "Verified Fact",
        text: "On 14 Mar 2026 at 09:52 IST, +91 70000 11111 messaged the victim claiming to be 'Inspector R. Sharma, CBI Cyber Cell' and alleging a money-laundering case.",
        recordIds: [`${W}-L1`],
      },
      {
        label: "Verified Fact",
        text: "An arrest-warrant image was sent at 11:05 IST and an email 'Arrest Warrant – Case No. CBI/ML/2026/7781' carries the same minute after UTC→IST conversion.",
        recordIds: [`${W}-L4`, `${EM}-L3`],
      },
      {
        label: "Verified Fact",
        text: "The victim's bank statement shows three UPI debits to cbi.verify@okfakebank totalling ₹4,50,000 (₹1,50,000 / ₹1,80,000 / ₹1,20,000).",
        recordIds: [`${BK}-L2`, `${BK}-L3`, `${BK}-L4`],
      },
      {
        label: "Analytical Observation",
        text: "The pattern (impersonation, threat of arrest, secrecy demand, 'refundable verification' payment) is consistent with the typology commonly called 'digital arrest' fraud.",
        recordIds: [`${W}-L3`, `${W}-L5`, `${W}-L11`],
      },
    ],
  },
  {
    question: "Show all suspicious conversations.",
    statements: [
      {
        label: "Verified Fact",
        text: "Threat of arrest and secrecy demand (Hindi/English): 'Aapke naam par arrest warrant jaari hua hai. Do not tell anyone…'",
        recordIds: [`${W}-L3`],
      },
      {
        label: "Verified Fact",
        text: "Payment demand with UPI ID cbi.verify@okfakebank.",
        recordIds: [`${W}-L5`],
      },
      {
        label: "Verified Fact",
        text: "Second demand from +91 70000 22222 with explicit arrest threat ('warna giraftari hogi').",
        recordIds: [`${W}-L7`],
      },
      {
        label: "Verified Fact",
        text: "Third demand from +91 70000 33333 and later instruction 'Kisi ko mat batana'.",
        recordIds: [`${W}-L9`, `${W}-L11`],
      },
      {
        label: "Unverified Lead",
        text: "Demo audio transcript contains a call asking the victim to stay on video call; transcript is synthetic and not machine-verified.",
        recordIds: [],
      },
    ],
  },
  {
    question: "Which phone number contacted the victim most frequently?",
    statements: [
      {
        label: "Verified Fact",
        text: "+91 70000 11111 appears in 16 call records with the victim (14 incoming, 2 outgoing) – the highest of any number in the CDR.",
        recordIds: [`${CD}-L3`, `${CD}-L4`, `${CD}-L12`],
      },
      {
        label: "Verified Fact",
        text: "+91 70000 33333 appears in 9 call records; +91 70000 22222 in 8.",
        recordIds: [`${CD}-L29`, `${CD}-L16`],
      },
      {
        label: "Analytical Observation",
        text: "Contact frequency alone does not identify the person using a number.",
        recordIds: [],
      },
    ],
  },
  {
    question: "Show messages containing money-related discussions.",
    statements: [
      {
        label: "Verified Fact",
        text: "11:20 – transfer Rs 1,50,000 to UPI cbi.verify@okfakebank.",
        recordIds: [`${W}-L5`],
      },
      {
        label: "Verified Fact",
        text: "15:15 – Rs 1,80,000 'second verification', same UPI.",
        recordIds: [`${W}-L7`],
      },
      {
        label: "Verified Fact",
        text: "15 Mar 09:25 – Rs 1,20,000 'final clearance fee', same UPI ID.",
        recordIds: [`${W}-L9`],
      },
    ],
  },
  {
    question: "What happened before the financial transfer?",
    statements: [
      {
        label: "Verified Fact",
        text: "11:20 – UPI ID sent on WhatsApp by +91 70000 11111.",
        recordIds: [`${W}-L5`],
      },
      {
        label: "Verified Fact",
        text: "11:24 and 11:31 – incoming calls from +91 70000 11111 (180 s and 540 s).",
        recordIds: [`${CD}-L11`, `${CD}-L12`],
      },
      {
        label: "Verified Fact",
        text: "11:39 – victim writes 'Payment done sir.'",
        recordIds: [`${W}-L6`],
      },
      {
        label: "Verified Fact",
        text: "11:42:10 – bank debit ₹1,50,000 (TXN-001).",
        recordIds: [`${BK}-L2`],
      },
      {
        label: "Unverified Lead",
        text: "The 11:39 message precedes the 11:42 bank timestamp – a timestamp conflict flagged for examiner review.",
        recordIds: [`${W}-L6`, `${BK}-L2`],
      },
    ],
  },
  {
    question: "Where did the transferred money go?",
    statements: [
      {
        label: "Verified Fact",
        text: "All three debits went to FKB-XXXX4521 (linked to UPI cbi.verify@okfakebank).",
        recordIds: [`${BK}-L2`, `${BK}-L3`, `${BK}-L4`],
      },
      {
        label: "Verified Fact",
        text: "FKB-XXXX4521 forwarded funds to MLB-XXXX7730 (₹2,00,000), MLB-XXXX8814 (₹1,30,000) and QRB-XXXX2209 (₹1,20,000).",
        recordIds: [`${TR}-L2`, `${TR}-L3`, `${TR}-L4`, `${TR}-L5`, `${TR}-L6`],
      },
      {
        label: "Verified Fact",
        text: "These three accounts sent ₹4,38,000 in total to ZZB-XXXX9901.",
        recordIds: [`${TR}-L7`, `${TR}-L8`, `${TR}-L9`],
      },
      {
        label: "Analytical Observation",
        text: "ZZB-XXXX9901 is the common destination in the supplied files; ₹12,000 is not traced in available evidence.",
        recordIds: [],
      },
    ],
  },
  {
    question: "Which entities appear in multiple evidence files?",
    statements: [
      {
        label: "Verified Fact",
        text: "+91 70000 11111: WhatsApp chat, CDR, and email body.",
        recordIds: [`${W}-L1`, `${CD}-L4`, `${EM}-L8`],
      },
      {
        label: "Verified Fact",
        text: "+91 70000 22222: WhatsApp chat, CDR, and PDF notice.",
        recordIds: [`${W}-L7`, `${CD}-L16`, `${PD}-L6`],
      },
      {
        label: "Verified Fact",
        text: "cbi.verify@okfakebank: WhatsApp chat and bank statement.",
        recordIds: [`${W}-L5`, `${BK}-L2`],
      },
    ],
  },
  {
    question: "Show all activities involving a particular phone number.",
    statements: [
      {
        label: "Analytical Observation",
        text: "Showing +91 70000 33333 as an example (use the Timeline module's search for any number).",
        recordIds: [],
      },
      {
        label: "Verified Fact",
        text: "18:05 14 Mar missed call; 15 Mar 09:10–10:35 eight call records (9 in total); WhatsApp demands at 09:25 and 10:40.",
        recordIds: [`${CD}-L24`, `${CD}-L29`, `${CD}-L37`, `${W}-L9`, `${W}-L11`],
      },
    ],
  },
  {
    question: "Are there inconsistencies between the available records?",
    statements: [
      {
        label: "Verified Fact",
        text: "'Payment done' (11:39 WhatsApp) precedes the bank debit (11:42:10).",
        recordIds: [`${W}-L6`, `${BK}-L2`],
      },
      {
        label: "Verified Fact",
        text: "Email Date header is in UTC (05:35 +0000); normalised to 11:05 IST.",
        recordIds: [`${EM}-L3`],
      },
      {
        label: "Verified Fact",
        text: "The PDF notice carries no printed date.",
        recordIds: [`${PD}-L4`],
      },
      {
        label: "Analytical Observation",
        text: "The warrant image EXIF shows DateTimeOriginal 12 Mar but ModifyDate 14 Mar 10:58 with Photoshop as software. This is an indicator for examination, not proof of manipulation.",
        recordIds: [`${IM}-L4`, `${IM}-L5`, `${IM}-L6`],
      },
    ],
  },
  {
    question: "Generate an investigation summary.",
    statements: [
      {
        label: "Verified Fact",
        text: "Case CASE-2026-0147 (synthetic): ₹4,50,000 debited from the victim in 3 UPI transfers on 14–15 Mar 2026 after impersonation and arrest threats over WhatsApp, calls and email.",
        recordIds: [`${BK}-L2`, `${BK}-L3`, `${BK}-L4`, `${W}-L3`],
      },
      {
        label: "Verified Fact",
        text: "Three numbers (+91 70000 11111 / 22222 / 33333) each precede one transfer with a cluster of calls.",
        recordIds: [`${CD}-L12`, `${CD}-L21`, `${CD}-L35`],
      },
      {
        label: "Analytical Observation",
        text: "Funds were layered through 3 accounts and ₹4,38,000 converged on ZZB-XXXX9901.",
        recordIds: [`${TR}-L7`, `${TR}-L8`, `${TR}-L9`],
      },
      {
        label: "Unverified Lead",
        text: "Recommended next steps: obtain KYC for FKB-XXXX4521 and ZZB-XXXX9901, CAF/IPDR for the three numbers, and mail-server logs for the email sender.",
        recordIds: [],
      },
    ],
  },
];
