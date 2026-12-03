# Survey Privacy & Consent Policy

## 1. Non-Diagnostic Research Boundary
VisionScope is an academic MCA-level educational and exploratory research platform. The survey **cannot** diagnose eye conditions, provide clinical advice, or replace an eye-care professional. No claim of institutional ethics board (IRB) approval is made.

## 2. Data Minimization (Zero PII)
- **Collected:** Age group, consent confirmation flags, and non-identifying lifestyle/vision/family-history answers.
- **Not Collected:** Names, email addresses, phone numbers, home addresses, or raw IP addresses.
- **Public Exposure Prevention:** Individual responses are never exposed on public routes or APIs.

## 3. Voluntary Participation & Consent Workflow
- Participants must explicitly check the voluntary consent box before proceeding past Step 2.
- Participants can abandon the survey at any point before clicking **Submit Survey**.
- Consent records are persisted separately in `survey_consent_records` with `consent_version = 'v1.0'` and timestamp.

## 4. Under-18 & Under-13 Guardian Safeguards
- **Ages 13–17 (`13_17`):** Requires parent/guardian consent checkbox (`guardian_consent_given = 1`) enforced on both client and server (`400 Bad Request` if missing).
- **Under 13 (`under_13`):** Displays an explicit notice requiring parent/guardian involvement in completing the survey and enforces `guardian_consent_given = 1` on client and server.
