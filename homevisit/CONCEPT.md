# GP Home Visit Marketplace ("Uber for home visits")

## One-paragraph pitch
A practice or clinical triage team has a patient who needs a home visit and not enough
GPs to do it. They post the visit. Nearby GPs who are on duty see it instantly with
the area, the clinical summary (no identity), the distance and a guide fee. The first
GP to tap **Accept** gets the job and the patient's details are released only to them.
If nobody bites, the offer rises on a schedule up to a hard cap. The visit is then
logged and paid.

## Who the users are
| Role | Does what |
|---|---|
| **Requester** (practice duty doctor, 111/OOH clinician, care-home manager's clinical lead) | Posts the visit after a clinical triage. Not the public. |
| **Visiting GP** (salaried/locum, GMC-registered, on a performers list) | Goes on duty, sees offers within radius, accepts. |
| **Platform** | Matching, pricing, identity/credential checks, payment, audit trail. |

**Design choice: the patient does not request directly.** Uber works because "a ride" is
low-risk and self-described. A home visit is a clinical decision, so a clinician
triages first. That also fixes the biggest risk (an emergency posted to a marketplace).

## Flow
1. Requester posts: area, location, urgency (routine / same-day / urgent), 1-line problem.
2. **Red-flag screen** blocks emergencies ("chest pain", "unconscious"...) and says call 999.
   The prototype uses keywords; a real build uses a validated triage tool, and you
   should not rely on free text alone.
3. System computes a guide price and broadcasts to on-duty GPs within `broadcastRadiusKm`.
4. Each GP sees *their own* price (distance changes it) and what they net after the platform fee.
5. First valid Accept wins. All other GPs' cards flip to "taken". Requester is told who is coming.
6. Patient identifiers, address and notes are released to the winner only.
7. If nobody accepts within 2 minutes, the offer rises 10% (max 4 times, hard-capped at 2.5x).
   At 20 minutes it expires and falls back to the practice/111 route.

## Pricing model
```
price = (baseFee + perKm x distance)
        x urgency   (routine 1.0 | same-day 1.3 | urgent 1.7)
        x time      (night 22:00-07:00 1.4 | weekend 1.2 | else 1.0)
        x surge     (1 + 0.25 x (openRequests/onlineGPs - 1), capped 1.5, never below 1)
        x escalation(1 + 10% per unaccepted round)
price capped at 2.5 x base, rounded to the nearest £5
```
Numbers in `server.js` (`CFG`) are placeholders, not market research. Test them against
what locums and OOH sessions actually pay in NW London.

**Who pays** is the biggest open question, and the model changes with the answer:
- *Practice pays* (outsourcing overflow visits): simplest, closest to how locum cover works.
- *ICB/PCN commissions it* (e.g. a PCN-wide visiting service): the fee is a rate card, so you want
  less surge and more predictability. NHS England tariffs do not suit per-visit surge pricing.
- *Patient pays (private)*: sharpest ethical problem. Surge pricing on sick, frail people is poor
  optics and needs a cap and transparent pricing up front.

My recommendation is to start with the first, with the second as the growth path, and to avoid
patient-facing surge entirely.

## Things that would sink it if ignored
1. **Clinical governance**: who is the responsible clinician, and who owns the outcome of the visit?
2. **CQC registration**: the platform may need to be a registered provider or work only with registered ones.
3. **Indemnity**: each GP's MDU/MPS/MDDUS cover must extend to this work. Check it before launch.
4. **Records**: the visiting GP needs read/write access to the patient's record (GP Connect / EMIS / SystmOne
   access) and the visit outcome must go back to the registered practice the same day.
5. **Data protection**: UK GDPR. Minimum data in the broadcast (the prototype sends none of the
   patient's identity), full details only after Accept, with audit logs and retention rules, and a DPIA.
6. **Safety of the GP**: lone working on a home visit at night. Needs check-in, an SOS button and a share-location feature.
7. **Employment status**: platform "gig" GPs raise worker-status questions (cf. Uber v Aslam).
8. **Payment and tax**: GPs are paid net of the fee, with VAT/self-employment handling.
9. **Fairness**: the cap and rounding stop price spikes. Do not let "surge" exploit a patient's emergency.
10. **Failure path**: always an escalation route when nobody accepts (practice, 111, 999).

## Build path
| Phase | What | Notes |
|---|---|---|
| 0 | This prototype | In-memory, one process, SSE. Proves matching + pricing + race handling. |
| 1 | Pilot: one PCN, practices pay, 10-20 GPs | Real DB, auth, push notifications, payments |
| 2 | Records integration, clinical outcome back to the practice | The hardest part technically |
| 3 | Multi-PCN, ICB commissioning, rate cards | |

## Production swaps
| Prototype | Production |
|---|---|
| In-memory `Map` | Postgres; accept = `UPDATE requests SET status='accepted', gp_id=$1 WHERE id=$2 AND status='open'` and check `rowCount = 1` |
| Server-Sent Events | Push notifications (APNs/FCM) + SSE/WebSocket when the app is open |
| Haversine straight-line distance | Road/ETA routing (Google Routes, OS, OSRM) |
| Keyword red-flag filter | Validated triage tool, clinician sign-off |
| No auth | NHS login / GMC verification, MFA, signed GP identity |
| Console | Audit log of every post, view, accept and price shown |

## Run it
```bash
cd homevisit
node test.js     # checks pricing, red-flag block, radius, and accept race
node server.js   # http://localhost:3000 (open two browser tabs: one requests, one GP)
```
