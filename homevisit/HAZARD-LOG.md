# Hazard log: GP Home Visit Board

**Status: first draft for review by a Clinical Safety Officer. Not a clinical safety case.**
It was drafted without clinical sign-off and the scoring is provisional. A CSO must be a registered clinician with clinical safety training. Every score, control and owner below is a proposal to be challenged, not a decision.

Scope: the platform that carries a clinician-triaged home visit from the requesting practice to a visiting GP or ANP, through acceptance, the visit, the return of the visit note and billing. Out of scope: the clinical content of the visit itself.

## Scales (proposed, to be aligned with DCB0129 guidance)
**Severity of harm:** 5 Catastrophic (death or permanent harm) · 4 Major (serious harm needing admission) · 3 Considerable (significant, recoverable harm) · 2 Significant (minor harm, extra treatment) · 1 Minor (no harm, inconvenience)

**Likelihood:** 5 Very high · 4 High · 3 Medium · 2 Low · 1 Very low

**Risk = severity x likelihood:** 1 to 4 acceptable · 5 to 9 review and reduce where practicable · 10 to 14 not acceptable without strong justification · 15 to 25 unacceptable, do not release.

**Control status:** *In prototype* means something exists in the prototype code or mock-up. *Required* means it must be built or agreed before any live use. Existing prototype controls are minimal and none has been clinically validated.

## Hazards

| ID | Hazard | Cause | Possible harm | S | L | Risk | Controls | Resid. S x L | Owner | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| H01 | A medical emergency is posted to the board and waits for a GP | Triage error, keyword filter misses it, or user ignores the 999 prompt | Death or serious harm from delayed emergency response | 5 | 3 | 15 | Clinician-only posting. Red-flag block (*in prototype*, keywords only). Validated triage tool and mandatory 999 pathway (*required*). Posting screen that cannot be completed for red-flag presentations (*required*). Training and audit of posts (*required*) | 5 x 1 = 5 | CSO / clinical lead | Open |
| H02 | Wrong response tier assigned | Clinician under-triages, or tier set by price or convenience | Delayed visit for a deteriorating patient | 4 | 3 | 12 | Tier set only by the triaging clinician, never purchasable (*in design*). Defined criteria and examples for each tier (*required*). Practice can upgrade the tier at any time (*required*). Audit of tier against outcome (*required*) | 4 x 2 = 8 | Clinical lead | Open |
| H03 | No GP accepts and the patient is not seen | Too few GPs on duty, poor range, notification failure | Delayed care | 4 | 4 | 16 | 20-minute expiry with fallback to practice or 111 (*in prototype*). Escalating GP bonus (*in prototype*). Practice alerted at expiry, with a human who owns the next step (*required*). Supply-density minimum before go-live (*required*). Daily review of unfilled visits (*required*) | 4 x 2 = 8 | Operations lead | Open |
| H04 | Visit accepted but the GP does not attend or is late | GP delayed, unwell, double-booked, forgets | Delayed care | 4 | 3 | 12 | Live ETA and check-in (*mock-up*). Practice alert if ETA exceeds the tier target (*required*). Re-broadcast on no-show (*required*). Strike and removal policy (*required*) | 4 x 2 = 8 | Operations lead | Open |
| H05 | Two GPs both believe they have the visit, or neither does | Race on accept, retry, network fault | Duplicate visit or none | 3 | 2 | 6 | First-accept wins atomically, losers told it is taken (*in prototype, tested*). Server confirms acceptance to the GP before details show (*required*) | 3 x 1 = 3 | Engineering | Open |
| H06 | GP attends the wrong patient or address | Wrong address, mistyped, ambiguous area, mismatched patient | Wrong person assessed, or visit missed | 4 | 3 | 12 | Address and two patient identifiers confirmed on acceptance (*required*). Practice confirms details with the carer by phone (*required*). Checks at the door before assessment (*required*) | 4 x 1 = 4 | Clinical lead | Open |
| H07 | GP visits without the patient record | Record access not agreed or failing | Prescribing or management without allergies, medications or history | 4 | 4 | 16 | Agreed record-access route before go-live (*required*, currently open). Practice-supplied summary as minimum (allergies, medications, key conditions, DNACPR and ceilings of care) (*required*). GP can decline a visit when no summary is available (*required*) | 4 x 2 = 8 | CSO / integration lead | Open |
| H08 | The visit outcome never reaches the registered practice | Note not sent, wrong practice, failed integration | Missed follow-up, repeated or conflicting care | 4 | 3 | 12 | Visit cannot be marked complete without a note (*required*). Same-day return to the practice (*required*). Practice sees unreturned notes on a dashboard (*required*) | 4 x 1 = 4 | Clinical lead / Engineering | Open |
| H09 | An unqualified or unregistered person accepts visits | Identity or registration not checked | Unsafe care | 5 | 2 | 10 | GMC and performers-list check at onboarding and on a schedule (*required*). ANP registration and scope check (*required*). Identity verified on login (*required*) | 5 x 1 = 5 | Operations / CSO | Open |
| H10 | An ANP accepts a visit needing a GP, or a GP is sent to the wrong service level | Eligibility rule bypassed, wrong service level chosen | Care outside competence | 4 | 2 | 8 | ANP sees only ANP visits (*in prototype, tested*). Service-level criteria and escalation route (*required*) | 4 x 1 = 4 | Clinical lead | Open |
| H11 | A GP is hurt or put at risk on a visit | Lone working at night, unsafe address, aggression | Injury to the clinician | 4 | 2 | 8 | Live location sharing, timed check-in, SOS (*mock-up*). Risk flags from the practice (violence, hazards) shown before accept (*required*). Escalation process if a check-in is missed (*required*) | 4 x 1 = 4 | Operations lead | Open |
| H12 | A visit is cancelled and no one tells the patient or GP | Poor communication on cancel or reallocation | Patient waits, GP travels in vain | 3 | 3 | 9 | Both parties notified on any status change (*required*). Cancellation reasons logged (*required*) | 3 x 1 = 3 | Engineering | Open |
| H13 | The incentive to accept distorts clinical choice | Bonus or price pushes GPs to accept visits they cannot do well, or to cherry-pick | Poorer care, hard visits left unfilled | 3 | 3 | 9 | Bonus ceiling set by the PCN (*required*). GPs can decline without penalty (*required*). Monitoring of declined and unfilled visits by type (*required*) | 3 x 2 = 6 | Clinical lead | Open |
| H14 | Patient-identifiable data leaks in the broadcast or logs | Excess detail in the offer, insecure storage, wrong recipient | Breach of confidentiality, harm to trust | 3 | 3 | 9 | No name or exact address before accept (*in prototype*). Minimum-data design review (*required*). Encryption, access control, audit logging, DPIA (*required*). Breach process (*required*) | 3 x 1 = 3 | DPO | Open |
| H15 | A GP sees offers outside their area or clinical scope | Range or eligibility rule wrong | Unsafe or unmanageable visits | 3 | 2 | 6 | Radius and eligibility rules enforced server-side (*in prototype*). Configuration changes reviewed by the clinical lead (*required*) | 3 x 1 = 3 | Engineering | Open |
| H16 | The platform is down during use | Outage, mobile data loss | Delay to every pending visit | 4 | 3 | 12 | Documented downtime fallback: practice phones GPs directly (*required*). Availability targets and monitoring (*required*). Status page and alert to practices (*required*) | 4 x 2 = 8 | Engineering | Open |
| H17 | Notifications fail to reach GPs | Push delivery failure, GP silenced device | No GP sees the visit | 4 | 3 | 12 | Multiple channels (push, SMS) (*required*). Delivery monitoring (*required*). Tested on the pilot (*required*) | 4 x 2 = 8 | Engineering | Open |
| H18 | The patient deteriorates before the GP arrives and no one acts | No contact between visit and arrival | Harm from unrecognised deterioration | 5 | 2 | 10 | Practice or carer given a number and told to call 999 if the patient worsens (*required*). Practice can re-triage and upgrade the tier at any time (*required*) | 5 x 1 = 5 | Clinical lead | Open |
| H19 | Capacity, consent or safeguarding issues are missed | Visit set up as routine, safeguarding concern not passed on | Harm to a vulnerable patient | 4 | 2 | 8 | Safeguarding and capacity prompts on the posting screen (*required*). Route for the GP to escalate (*required*) | 4 x 1 = 4 | CSO | Open |
| H20 | Language, hearing or access needs are not communicated | Not captured at posting | Poor assessment, distress | 2 | 3 | 6 | Fields for access and communication needs, shown on accept (*required*) | 2 x 1 = 2 | Product | Open |
| H21 | Wrong price or fee displayed leads to disputes and refusals | Rate card, uplift or fee misconfigured | GPs decline, visits unfilled | 2 | 3 | 6 | Changes to the rate card reviewed and logged (*required*). Fee shown before accept (*in prototype*) | 2 x 1 = 2 | Product | Open |
| H22 | Responsibility is unclear at handover | Not agreed who is responsible for the patient before, during and after the visit | Follow-up gaps, medico-legal exposure | 4 | 3 | 12 | Written responsibility model signed by PCN, practice and platform (*required*). Visit note names the responsible clinician (*required*) | 4 x 1 = 4 | CSO | Open |

## Residual risk summary (proposed)
No hazard should remain at 10 or above after the *required* controls are in place. Two hazards carry the most weight and should be closed first:
1. **H07, no record access.** Until the access route is agreed, the board must not carry visits to patients on complex medication.
2. **H03, no GP accepts.** This is a supply problem before it is a software problem, so measure GP availability before launch.

## What the prototype covers today
| Control | Hazard | Strength |
|---|---|---|
| Keyword red-flag block | H01 | Weak. A keyword list is not a triage tool. |
| First-accept wins, tested | H05 | Good for the logic, not tested under real load. |
| Details hidden until accept | H14 | Partial. No encryption, auth or audit yet. |
| ANP eligibility rule, tested | H10 | Good for the rule, not the clinical criteria. |
| 20-minute expiry and escalation | H03 | Partial. No human alert on expiry yet. |

## Next steps
1. Appoint a CSO and agree the scales.
2. Walk the mock-up with two or three clinicians and add the hazards they find.
3. Fix the controls for H01, H03 and H07 first.
4. Write the clinical safety case report from this log once the controls are specified.
5. Plan the deployer side (DCB0160) with the first PCN.
6. Review the log at every release and after every incident.

## Sign-off (to be completed)
| Role | Name | Date |
|---|---|---|
| Clinical Safety Officer | | |
| Product owner | | |
| Technical lead | | |
| Deploying organisation's CSO | | |
