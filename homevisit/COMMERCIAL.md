# GP Home Visit Board: commercial version

Status: draft for discussion. Every figure marked **[assumption]** is illustrative and must be replaced with real quotes and contracts before anyone relies on it. Nothing here is legal, tax or regulatory advice.

## 1. The proposition in one line
A PCN-commissioned visiting service: practices post clinician-triaged home visits, nearby on-duty GPs accept them first-come, the PCN sets the rate card, and the platform takes a fixed fee per completed visit.

## 2. Who is who
| Party | Role | Pays or is paid |
|---|---|---|
| **PCN / ICB** | Commissioner. Sets the rate card, radius and rules, and holds the contract. | Funds the service (funding route to be confirmed) |
| **Practice** | Requester. Posts visits and uses cover it did not have. | Billed per visit on a monthly invoice |
| **Visiting GP** | Supply. Salaried, locum or retired-returner GPs on a performers list. | Paid per visit, net of platform fee |
| **Platform (you)** | Matching, identity checks, audit, payments, invoicing. | Fee per completed visit [+ optional subscription] |

The commercial question that decides everything is **who ultimately funds the practice's bill**. If the PCN or ICB reimburses practices, the practice pays only on paper and adoption is easy. If practices fund it from their own budget, they will use it sparingly. Find this out in the first conversation with a PCN.

## 3. Revenue model options
| Model | How it earns | Good | Bad |
|---|---|---|---|
| **A. Percentage of visit** (prototype: 12%) | Take rate on each visit | Simple, scales with value | Looks like rent-seeking on GP pay; rises with price |
| **B. Fixed fee per visit** | e.g. £[10] per completed visit | Predictable for the PCN; fair to GPs | Needs volume |
| **C. Subscription per PCN** | £[x] per month for the service | Predictable revenue early | Hard to justify before proven |
| **D. Hybrid** | Small monthly platform fee plus fixed fee per visit | Covers fixed costs, aligns with usage | More to explain |

**Recommendation:** start with **B** inside a one-PCN pilot, move to **D** once volumes are known. Avoid a percentage that grows when a visit is urgent or at night: it invites the "profiting from sick people" criticism you do not need.

## 4. Unit economics (illustrative)
From the rate card in the deck: a same-day visit is £95 to the practice and £84 to the GP, leaving **£11** for the platform. **[assumption]**

| Per visit | £ |
|---|---|
| Practice pays | 95 |
| GP receives | 84 |
| **Platform gross** | **11** |
| Payment processing | [x] |
| SMS / push / maps | [x] |
| Support time | [x] |
| **Contribution** | **£[11 - variable costs]** |

Revenue at that gross margin **[assumption]**:

| Visits per month | Platform gross per month |
|---|---|
| 200 | £2,200 |
| 1,000 | £11,000 |
| 5,000 | £55,000 |

Break-even visits per month = monthly fixed costs / contribution per visit. For example, if fixed costs were £20,000 a month and contribution £10 a visit, you would need 2,000 visits a month. Real fixed costs are not known yet. Build them up from the list in section 7.

**Reading it honestly:** at £11 a visit this is a modest business unless volume is large or the platform earns on more than one stream. A single PCN will not carry it. The case rests on running it across many PCNs or ICBs.

## 5. Where more value could come from (later, not in the pilot)
- Care-home and frail-elderly contracts with a guaranteed volume.
- Extending the same matching to other clinician types: ANP, paramedic practitioner, district nurse.
- Out-of-hours and urgent home visiting for an ICB, with the platform as the dispatch layer.
- Anonymised service analytics for commissioners (visit demand, fill time, avoided admissions). Only if governance allows it and it is clearly aggregate.

## 6. Go-to-market
1. **Design partner:** one PCN that wants the service and will co-design it. The aim is a signed pilot agreement, not a sale.
2. **Shadow pilot (8 to 12 weeks):** runs alongside current arrangements. A named clinical lead signs off the processes.
3. **Live pilot:** a small pool of GPs, a few visits a week, with stop rules agreed in advance.
4. **Evidence pack:** time to accept, time to visit, fallback rate, safety incidents, GP and practice feedback. This is what the next PCN or ICB will ask for.
5. **Scale:** neighbouring PCNs, then ICB-level procurement.

**Supply side matters as much as demand.** A visit only fills if a GP is on duty nearby, so recruit GPs (including retired or returning ones) before launch and measure how many are on duty at any hour.

## 7. Costs you will carry before the first visit
| Area | Examples |
|---|---|
| People | Engineering, a Clinical Safety Officer, a DPO or DPO service, support |
| Assurance | Clinical safety case (DCB0129), DTAC, DSPT, penetration test, ICO registration, cyber certification |
| Legal | Contracts with PCN and GPs, terms of service, advice on CQC and employment status |
| Insurance | Professional indemnity for the platform, cyber and public liability |
| Infrastructure | Hosting, maps and routing, push and SMS, payments |
| Integration | Record access (GP Connect or similar), practice system links |

Total is not estimated here. Get quotes.

## 8. Regulatory and structural points to settle with advisers
- **CQC:** whether the platform must register, or only work with registered providers.
- **Clinical safety:** DCB0129 for the supplier, DCB0160 for the deploying organisation.
- **Medical device status:** if the triage or red-flag tool influences clinical decisions, check MHRA software-as-medical-device rules.
- **Worker status:** GPs paid per visit through a platform raise the self-employed question.
- **Payments:** use a regulated marketplace payments provider. Do not hold client money yourself.
- **VAT and tax:** healthcare exemptions are narrow. Take accountant advice before setting prices.
- **Data protection:** the platform is probably a processor for the practice or PCN. Roles and contracts depend on the structure.

## 9. What would kill it
1. **No funder.** Practices will not pay out of their own pocket.
2. **No GPs on duty.** Slow fills destroy trust in the first month.
3. **A safety incident** with no clear responsible clinician.
4. **Record access stays unresolved.** Visits without the record are lower quality.
5. **A competing PCN or ICB-run visiting service** that already does this without a platform fee.
6. **Perceived profiteering.** Keep fees fixed, visible and capped.

## 10. Defensibility
Software alone is easy to copy. What is hard to copy: GP supply density in a locality, signed PCN and ICB relationships, record-access integration, a clean safety record and the evidence pack from real visits.

## 11. Next 90 days
| When | Action |
|---|---|
| Weeks 1 to 2 | Clinician walkthrough of the mockup. Short list of design-partner PCNs. |
| Weeks 2 to 4 | Funding conversation with one PCN or ICB. Hazard log and DPIA started. |
| Weeks 4 to 8 | Record-access route agreed in principle. Governance and indemnity questions answered. Rate card drafted. |
| Weeks 8 to 12 | Shadow pilot agreement signed. Production build scoped and costed from real requirements. |

## 12. Decisions needed from you
1. Is this a **company you would run**, a **service you would sell** to a PCN, or an **open pilot** a PCN runs itself?
2. Who is the first PCN you would approach?
3. Funding stance: are you prepared to fund the pilot yourself, or does it need a grant or an NHS innovation route?
4. Fee model: A, B or D?
