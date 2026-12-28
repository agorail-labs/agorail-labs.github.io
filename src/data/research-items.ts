// Accessible research presentations (mandate §7.2). Every statement is drawn
// from the verified V1 programme data (research.json / projects.json) and the
// published AGRN-0001 note. Statuses use the §4.3 terminology precisely.
export interface ResearchItem {
  slug: string;
  group: 'Commerce and checkout' | 'Payments and reconciliation' | 'Authorization and consent' | 'Agentic systems';
  title: string;
  standfirst: string;
  illustration: string;
  problem: string;
  why: string;
  examined: string;
  found: string[];
  tryIt?: { label: string; href: string; note: string };
  limitations: string[];
  tech: { label: string; href: string }[];
}

export const groups = [
  'Commerce and checkout',
  'Payments and reconciliation',
  'Authorization and consent',
  'Agentic systems',
] as const;

export const items: ResearchItem[] = [
  {
    slug: 'payment-identity',
    group: 'Payments and reconciliation',
    title: 'When a payment report loses its reference',
    standfirst: 'A payment failed. Which invoice is still unpaid? If the reference that identifies the rejected payment disappears while the bank’s report is being read, the application may no longer be able to identify the rejected payment from the parsed report alone.',
    illustration: 'payment-identity',
    problem: 'A business sends two payments to a supplier. One is accepted; the other is rejected. The bank’s status report (a SEPA pain.002 message) contains the reference — the original UETR — that identifies the rejected payment. Somewhere between receiving that report and processing it in the application, the reference can disappear.',
    why: 'Rejection handling is where payment automation meets accounting: a rejected instruction has to be matched back to the obligation it was meant to settle before anyone re-issues, refunds or writes it off. A parser that drops a distinguishing field produces no error. It produces two records that look the same, and downstream matching falls back to position or amount — which nothing sanctions.',
    examined: 'A minimal pair: two schema-valid pain.002 reports that differ only in the OrgnlUETR field, tested against the released hupe1980/sepa parser (Rust), plus a preserved 66-document corpus, a 24-permutation control, a roster-swap control and an independently written reproducer. The work was reported upstream as hupe1980/sepa issue #1.',
    found: [
      'In hupe1980/sepa 0.10.0, the two reports in the minimal pair parsed identically: no UETR was exposed, so the rejected payment could not be routed to the correct invoice from the parsed report alone.',
      'Across the 66-document corpus (313 OrgnlUETR occurrences, 100 distinct values), 0.10.0 preserved 0 of 313.',
      'The library maintainer implemented a broader design, TransactionRefs, in release 0.11.0. Replaying the corpus against 0.11.0 and 0.12.0 preserved 313 of 313, with correct per-transaction association.',
      'Attribution: the finding, the minimal-pair construction and the regression checks are Agorail Labs work; the fix is the upstream maintainer’s design and implementation.',
    ],
    tryIt: { label: 'Try the payment identity demo', href: '/demos/payment-identity/', note: 'Switch parser versions and watch the rejected payment gain or lose its identity. The results shown are the published, verified results for the published fixtures — illustrative, not a live parser run.' },
    limitations: [
      'The report shape at the center of this work is schema-permitted, not observed bank practice. No production incident, incorrect payment, financial loss or prevalence is claimed.',
      'All documents are synthetic. The claim is about what a parser must preserve, demonstrated on synthetic inputs.',
    ],
    tech: [
      { label: 'Formal research note AGRN-0001 (exact published text)', href: '/notes/agrn-0001/' },
      { label: 'research-notes repository — fixtures, corpus and replay harness', href: 'https://github.com/agorail-labs/research-notes' },
      { label: 'Upstream issue hupe1980/sepa #1', href: 'https://github.com/hupe1980/sepa/issues/1' },
      { label: 'Version DOI 10.5281/zenodo.25453798', href: 'https://doi.org/10.5281/zenodo.25453798' },
    ],
  },
  {
    slug: 'authorization-evidence',
    group: 'Authorization and consent',
    title: 'Was the agent authorized to act?',
    standfirst: 'Logs can show that approval was granted and that an action was executed. What do those records actually prove? This work separates the two — and shows how removing a single piece of evidence changes what an investigator can establish.',
    illustration: 'authorization',
    problem: 'An agent completes a purchase. The customer later disputes it. The records show an approval and an execution — but do they show that the execution was the one the approval covered, and that the authority still held when it happened? An action occurring, and records establishing the authority behind it, are different things.',
    why: 'Systems that let agents act need audit trails a third party can check, not only logs the agent’s own operator keeps. Knowing which conclusions a set of records cannot support is as operationally important as knowing which it can.',
    examined: 'Authorization Evidence Links (AEL): an experimental profile, input formats and a reference checker that judge relationships between five kinds of record — a grant, an authorization decision, an execution attempt, an authority-state observation and an independently recorded effect — as established, contradicted, or not established, from the evidence present rather than from what any record asserts.',
    found: [
      'Identical-looking execution records support different conclusions depending on which evidence is available; removing the authority-state observation makes the state of authority at execution time unprovable, even though the action still happened.',
      'Checker evaluation, as published in its README: release candidate 1 scored 40/42 on a blind suite; rc2 scored 41/42 on regression plus 52/57 on a second blind suite; rc3 scored 41/42 and 57/57 on regression. One sealed query (C06b) remains a mismatch in every version, by adjudication. Blind and regression figures are different kinds of measurement and are not combined.',
    ],
    tryIt: { label: 'Try the authorization evidence demo', href: '/demos/authorization-evidence/', note: 'Toggle the evidence available to the checker and watch conclusions appear, disappear, or be contradicted.' },
    limitations: [
      'AEL is experimental and not a standard. No protocol, standards body or vendor has adopted or endorsed it, and the checker has not been exhaustively verified — its README says so, and so do we.',
      'Parties, keys and records in these studies are simulated.',
    ],
    tech: [
      { label: 'authorization-evidence-links repository', href: 'https://github.com/agorail-labs/authorization-evidence-links' },
      { label: 'Archived release — DOI 10.5281/zenodo.25163087', href: 'https://doi.org/10.5281/zenodo.25163087' },
    ],
  },
  {
    slug: 'destination-binding',
    group: 'Payments and reconciliation',
    title: 'Can you verify where an agent sent a payment?',
    standfirst: 'An agent pays a supplier account-to-account. The mandate says which account. The payment went somewhere. Does any record bind the two together?',
    illustration: 'destination',
    problem: 'Agent payment flows assemble records from several parties: a signed mandate, a receipt, bank messages, an approval, a payee check. Whether those records, taken together, establish that the payment went to the account the payer authorized at execution time is a checkable property — and it can fail silently when one link is missing.',
    why: 'If no record binds destination to authorisation, a payment to the wrong account is indistinguishable, in the records, from a payment to the right one. The failure surfaces later, as a dispute nobody can settle from evidence.',
    examined: 'The Destination Binding Verifier: a reproducible test built with AP2’s own SDK and ISO 20022 bank messages. Two histories share every field except destination; the verifier judges five findings over the signed mandate, receipt, bank, approval and payee-check records. The investigation uses simulated records throughout.',
    found: [
      'The verifier separates what each record establishes on its own from what the set establishes together, and shows which findings change when the destination link is absent.',
      'The repository distinguishes a vendored real-records path (AP2 SDK, ISO 20022, EPC verification-of-payee format) from its earlier simulated fixture; no live claim rests on the fixture.',
    ],
    limitations: [
      'Keys, parties and accounts are simulated. This is a test of record-keeping properties, not a report of a real payment going astray.',
      'Scope limits stated in the repository apply as written.',
    ],
    tech: [
      { label: 'destination-binding-verifier repository', href: 'https://github.com/agorail-labs/destination-binding-verifier' },
      { label: 'Citation: “Destination Binding for Agent Payments — Simulated Fixture and Verifier”, v0.6.0', href: 'https://github.com/agorail-labs/destination-binding-verifier' },
    ],
  },
  {
    slug: 'standing-consent-revocation',
    group: 'Authorization and consent',
    title: 'You revoked access. Can you prove it?',
    standfirst: 'When you disconnect an application, you expect its access to end. If an action occurs shortly afterwards, can you establish when your revocation request was received — and when it took effect? Those are different questions, and they require different evidence.',
    illustration: 'consent',
    problem: 'Revocation is usually a fire-and-forget request: the party revoking keeps no signed proof of when the request arrived. And “received” is not “effective”: a standing consent may be revoked on paper while a payment taken under it is already in flight.',
    why: 'Disputes about revoked access turn on timestamps nobody can prove. A receipt that states only what it can honestly state — that a request was received, by whom, and when — gives the revoking party evidence without pretending to settle the separate question of effect.',
    examined: 'Three connected pieces of work: a signed, timestamped acknowledgment for OAuth token revocation (RFC 7009), specified in an individual Internet-Draft with two implementations; an executable case study asking whether UK Open Banking’s own records can show a standing consent was revoked before a payment; and a payments case study separating issuer-effective authorization from locally available authorization.',
    found: [
      'The revocation acknowledgment’s claim is deliberately small: it states only that a revocation request was received, by whom, and when — not that the token existed, belonged to the caller, that revocation is complete, or that any resource server knows.',
      'In the authorization-availability demonstration, two histories share a byte-identical receipt and identical issuer history; the issuer-effective finding does not move, the locally available finding does, and it becomes INDETERMINATE when held-revisions evidence is removed.',
      'An independent run of the availability composition example, by the AER-1 draft’s author, reproduced 25 fixture files byte-identically and reported 49 of 49 tests passing, with every per-claim verdict HOLDS and zero disagreements.',
    ],
    limitations: [
      'Both Internet-Drafts in this area are individual submissions, not working-group documents, and are not adopted.',
      'Parties, keys and the bank are simulated in the case studies.',
    ],
    tech: [
      { label: 'draft-garg-oauth-revocation-acknowledgement-04 (individual Internet-Draft, expires 23 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-revocation-acknowledgement/' },
      { label: 'draft-garg-audit-authorization-in-force-02 (individual Internet-Draft, expires 19 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-audit-authorization-in-force/' },
      { label: 'revocation-ack-demo', href: 'https://github.com/agorail-labs/revocation-ack-demo' },
      { label: 'revocation-ack-oidc-provider — second implementation', href: 'https://github.com/agorail-labs/revocation-ack-oidc-provider' },
      { label: 'uk-standing-consent-evidence', href: 'https://github.com/agorail-labs/uk-standing-consent-evidence' },
      { label: 'aer1-authorization-availability-demo', href: 'https://github.com/agorail-labs/aer1-authorization-availability-demo' },
      { label: 'Independent run report (Zambo, 16 December 2026)', href: 'https://rambozambodotdev.gitlab.io/aer1-hub/garg-composition-run.html' },
    ],
  },
  {
    slug: 'revocation-acknowledgement-implementation-experience',
    group: 'Authorization and consent',
    title: 'Revocation acknowledgement: grant-named verification — implementation experience',
    standfirst: 'Implementation experience with draft-garg-oauth-revocation-acknowledgement-04: the reference verifier originally covered token-named revocation requests only; grant-named verification support was added after external interoperability testing exposed the gap.',
    illustration: 'consent',
    problem: 'A token-named revocation request presents a token; a grant-named request presents a single-grant selector instead. A verifier that requires the token field rejects grant-named receipts — not because they are malformed, but because it has no grant-named form.',
    why: 'Interoperability testing against an independent implementation is how a gap like this surfaces: the receipts verified cryptographically and their target digests matched, yet the acknowledgement verifier rejected them for a missing token field.',
    examined: 'The revocation-ack-demo reference verifier (by Arjun Garg). A separate function, verify_grant_acknowledgement, was added at commit 636cbbe, using a typed, issuer-scoped digest of the selector as presented (target_type and target_digest). The existing token verifier was left unchanged and remains token-specific.',
    found: [
      'After the correction, external interoperability testing reported both grant-named receipts accepted by the new verifier, tamper controls (changed selector identifier, nonce, audience or issuer) rejected, and the token verifier still rejecting the grant-named receipts, as expected.',
      'The correction was accompanied by 37 new tests; the full suite at the correction commit is 92 tests.',
      'An implementation-experience record (grant-named verification support and the external interop result) is published in the repository at the pinned commit below. The record in the repository is the named version, published with the implementer’s explicit consent to repository publication; this page remains a neutral summary because that consent covers the repository, and links directly to the record.',
      'Cited by subject-proof -04: the revocation section of draft-radusch-oauth-subject-proof-04 (Ilja Radusch, posted 25 December 2026) ends the grant itself, including when no token is live, answers with a uniform response that does not reveal whether a grant ended, and points to draft-garg-oauth-revocation-acknowledgement-04 for a signed acknowledgement covering a request of that form.',
      'Independent implementation of the subject-proof revocation mechanism, at its author’s request: the revocation part of subject-proof -04 was implemented in this repository from the public text alone (branch subject-proof-revocation, commit 7969875) — grant-local termination with and without live tokens, the exclusion of the proof’s own grant, uniform responses, the 503 temporary-failure exception, and grant-named receipts that attest receipt only. Twelve cases were frozen before the implementation, with two distinguisher baselines; the full repository suite passes 106 of 106 from a clean checkout (author-run). One explicit assumption: the proof token is modelled as a live AS-issued token and the specification’s full verification step list is not implemented. An evaluation package with a neutral run-report template is in the branch; results are author-run until an independent evaluator reports.',
      'Independent validation, completed 27 December 2026: the specification’s author ran the published package from fresh clones and reported 14 of 14 subject-proof tests and 106 of 106 overall at the original revision. His review identified that caller binding (the specification’s Verification step 3) was not enforced; an additive correction followed — steps 3 and 6 enforced, full state snapshots, controls against variants of the real model — and he ran the corrected revision as well: 18 of 18 and 110 of 110, confirming the new cases cover his points. The named validation record, with his reported environment and the scope limits (an in-process model with no HTTP endpoint; full proof verification out of scope; not an evaluation of any deployed server), is published in the repository at the pinned link below, with his permission.',
    ],
    limitations: [
      'The external prototype exercised an existing revocation route on a non-shipping test branch, with proof validation and revocation operations stubbed. It demonstrates the receipt logic and the verifier correction, not a deployment.',
      'Response timing was not measured in the external experiment.',
      'Revision -04 is an individual Internet-Draft (posted 20 December 2026, submission 174565), not a working-group document.',
    ],
    tech: [
      { label: 'Implementation-experience record (named, with implementer consent) — pinned commit', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/b79756ba1caa9272ae8e4555fcd5f4babc2bed8d' },
      { label: 'Verifier correction — commit 636cbbe', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/636cbbe92c37a1c8c4ba662847a921c7b37b38be' },
      { label: 'draft-garg-oauth-revocation-acknowledgement-04 (individual Internet-Draft, expires 23 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-revocation-acknowledgement/' },
      { label: 'Citation: Garg, A. (2026). “Grant-named verification — implementation experience record”. Agorail Labs.', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/b79756ba1caa9272ae8e4555fcd5f4babc2bed8d/docs/grant-named-verification.md' },
      { label: 'Subject-proof revocation implementation and evaluation package — branch subject-proof-revocation, commit 7969875', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/796987598c188fb41c199cb1947452af654c9e4d/docs/subject-proof-revocation.md' },
      { label: 'Independent validation record (named, with evaluator permission) — both revisions, commit d47771a', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/d47771a3c6f6be986fd289116cf6672b3994264a/docs/subject-proof-revocation-VALIDATION.md' },
      { label: 'draft-radusch-oauth-subject-proof-04 (individual Internet-Draft)', href: 'https://datatracker.ietf.org/doc/html/draft-radusch-oauth-subject-proof-04' },
    ],
  },
  {
    slug: 'grant-identity-approval-evidence',
    group: 'Authorization and consent',
    title: 'Grant identity is not approval of the current terms',
    standfirst: 'A grant identifier can be stable while the terms approved under it change. A small synthetic evaluation separates continuing grant identity from the terms approved at a particular revision — and shows exactly what approval evidence can and cannot establish after a grant is narrowed.',
    illustration: 'consent',
    problem: 'Where an approval artefact (for example a user’s signature in a certificate-based approval flow) covers a grant identifier and the approved terms, the signature can be checked on its own. But if the grant is later narrowed in place, the identifier is unchanged and the terms are not: a verifier reading the identifier alone would miss the change, and might treat approval of an earlier revision as approval of the current one.',
    why: 'The distinction decides what evidence of approval is worth after the fact. If approval evidence binds only the identifier, the approved terms are indeterminate; if it binds the identifier to an unambiguous representation or revision of the approved terms, it proves that revision was approved — and still says nothing about what is currently in effect.',
    examined: 'A synthetic, implementation-neutral evaluation (by Arjun Garg) in the revocation-ack-demo repository: eight matched histories — unchanged terms; narrowing in place; identical terms on different grants; approval evidence bound only to the identifier; evidence bound to the specific approved revision; unavailable or unverifiable evidence; earlier approval against a since-revoked grant; issuer-namespace separation and parent–child grants — plus tamper and approver-mismatch controls. Expectations were frozen and committed before the implementation.',
    found: [
      'The common grant-identifier definition this evaluation supports is now published as an individual Internet-Draft, draft-garg-oauth-grant-identifier-00 (posted 23 December 2026, expires 26 June 2027), with Arjun Garg as editor — a role Festus Jejelowo, author of the delegation-chains draft, invited him to take on 22 December 2026. The draft states the definition once — the pair (iss, grant-identifier); assignment is not approval; a change of holder, not narrowing, creates a child grant; every still-live parent relationship is retained; dependency semantics are stated by the carrying profile — and works the two-link chain example from the chains draft and a multiple-parent case. It is an individual draft: it has not been adopted by any working group, and no published specification has yet incorporated it.',
      'A second evaluation, built to Festus Jejelowo’s requested scenario, tests parent retention directly: issuer B issues a token from parent P, then one from parent Q, under one local grant; after B processes P’s revocation, fresh introspection in the model shows the P-token inactive, the Q-token active, and the local grant continuing with no event ending it — and a deliberately inadequate latest-parent-only baseline fails exactly that case, because it cannot resolve the parent edge it discarded. Expectations were frozen before implementation (commit b1e0a2f); the package is at commit 9eb994a, including his recorded run and, since 24 December 2026, an additive revocation-record group modelling the three further cases the reviewers proposed — a processed revocation refusing fresh issuance with no assertion presented and no live token, the revocation record surviving the closure of one local grant that depended on the same parent, and retention across assertions not yet seen within tolerated clock skew (17 of 17 frozen expectations, author-run; the revised -01 candidate incorporating the corresponding Section 7 text was circulated for review the same day). Ilja Radusch (Fraunhofer FOKUS) then ran the package against his own authorization server in CI: the main case met every frozen observation — both tokens active before the parent revocation, the P-token inactive and the Q-token active after it, the local grant continuing with no event ending it — and his run report, recorded verbatim in the package with his permission, preserves the differences (one expectation, C2 at the intermediate checkpoint, not met on his server, for the introspection-design reason he states; the two-issuer setup not reproduced; the parent revocation effected by an administrator command rather than a processed revocation message). Preparing the run led his team to find and correct a defect in their server: it had reported the local grant as ended when a client revoked only one of its tokens. The run was in CI, not production, and is an implementation evaluation, not conformance certification or adoption.',
      'All 23 checks pass in the author’s run (synthetic model).',
      'Independent reproduction: Iman Schrock (EMILIA Protocol, as she signs her messages) reported to the OAuth working-group list on 21 December 2026 that she reran all 23 checks at the pinned commit ba205b5 and they passed. That is her reported result — the details of her run were not published — and it is recorded here as an external execution of this evaluation, not as an independent implementation or an adoption.',
      'Related work: EMILIA authorization receipts already separate a stable policy identifier from the policy version it names (-00 §4) and bind lifecycle evidence to a stable operation identifier (-09 §7). This evaluation claims neither principle; its contribution is the same separation stated as OAuth grant-identifier verifier semantics — an identifier does not identify the terms approved at a revision — with executable cases.',
      'The reproduction record is now published in the repository itself (branch grant-identity-reproduction-record), together with a related-work note acknowledging the EMILIA prior art there; the frozen expectations were not edited, and the record states the reproduction’s limits — no methodology, independent implementation or adoption is inferred from her report.',
      'Used by another specification: Ilja Radusch’s draft-radusch-oauth-subject-proof-04 (posted 25 December 2026) adopts this definition in its Terminology — the identifier has meaning only together with its assigning issuer, stays the same when the grant is narrowed, refreshed or revoked, and is never reused — and cites draft-garg-oauth-grant-identifier-01 (posted 25 December 2026, submission 174927). Its Changes section records the definition change as new in -04 (the -03 text cited neither draft). The Acknowledgments state that the definition of the grant identifier follows the work of Arjun Garg and others. Subject-proof is an individual draft by an existing collaborator; this is specification use and formal reference, not working-group adoption or incorporation into a working-group document.',
      'A follow-on matched-payment module (scenario by Festus Jejelowo; provider-status step by Iman Schrock) evaluates operation-ID and base-receipt-digest binding for two otherwise-identical payments. Its expectations were revised and frozen on 22 December 2026 after a static review found three defects in the prepared design: the ID factor was never isolated, the digest was compared rather than recomputed, and the current-state decision checked neither the grant it was deciding nor its own inputs. In the corrected run (author-run, verified from a clean checkout; 29 of 29 case-records), B’s evidence does not establish A; a receipt mutated after issuance fails digest recomputation; binding without a final outcome establishes nothing; and an authoritative current-state record for the same grant decides the narrowed-grant payment question that approval evidence alone leaves indeterminate. A second-pass review of the corrected module then found two further gaps outside the frozen cases — the decision did not compare the request currency against the terms currency, and a current-state record missing its terms raised an error instead of returning indeterminate. Both were frozen in a dated addendum and fixed; the suite now reports 35 of 35 case-records from a clean checkout, and the decision returns “cannot decide” for a record that is for another grant, from another issuer, unavailable, missing its terms, or denominated in a different currency than the request.',
      'Revision-bound evidence establishes exactly the bound revision and nothing more: after narrowing, approval of the earlier revision remains established as a historical fact, approval of the narrowed terms is not established, and current effect is indeterminate from approval evidence alone.',
      'Identifier-only evidence leaves the approved terms indeterminate, and unavailable evidence records as unknown — not as the current terms, and not as unapproved.',
      'A digest mismatch alone cannot distinguish tampering from evidence honestly bound to an earlier revision; the evaluation records that limit rather than resolving it.',
    ],
    limitations: [
      'Synthetic model, author-run. It demonstrates the semantics of the proposed common grant-identifier section; it is not an implementation result. One external party has since reported executing it, as recorded above.',
      'The definition is now a posted individual Internet-Draft (draft-garg-oauth-grant-identifier-00, above); it has not been adopted by any working group; one individual specification draft (subject-proof -04) now cites and uses the definition, as recorded above, which is not incorporation into a working-group document. The contributions behind it are multi-party: identifier semantics from Ilja Radusch and Festus Jejelowo, the identity-versus-approved-revision distinction raised by Jonghak Na, and refinements by Iman Schrock and Thomas Madaras — credited in the draft’s Acknowledgments, which is not co-authorship.',
      'The corrected matched-payment module is author-run; no external party has run it. The two gaps its second-pass review recorded outside the frozen cases — request currency not compared against the terms currency, and a current-state record missing its terms raising an error instead of returning indeterminate — were closed under a new freeze on 22 December 2026. A further independent second-pass review of that fix was clean with notes, recording three smaller observations outside the frozen cases (a non-numeric cap value, case-sensitive currency comparison, dict-only terms), each failing safe or undefined by the freeze.',
    ],
    tech: [
      { label: 'draft-garg-oauth-grant-identifier-00 — Grant Identity for OAuth Delegated Grants (individual Internet-Draft, expires 26 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-grant-identifier/' },
      { label: 'Two-token multiple-parent experiment — package at commit 9eb994a, incl. the recorded Fraunhofer FOKUS run and the revocation-record group (expectations frozen at b1e0a2f and 43b9f9f)', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/9eb994ac79cfe4f69cd68c7c3572317231709eb8/grant-identity-two-token/README.md' },
      { label: 'Grant-identity vs approved-revision evaluation — pinned commit', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/ba205b51b4d11226a49cc3ea5285e5bbf9fe46ff' },
      { label: 'External reproduction record (Iman Schrock) + EMILIA related-work note — commit 99d1bbd', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/99d1bbdccaac99ac817b5bf828fa50df9f3df2df/grant-identity-approval-evidence/REPRODUCTION-RECORD.md' },
      { label: 'Matched-payment binding controls — corrected run report (revised expectations frozen at commit d5b01fa)', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/34bbda09d51d92b066965b126da0c4f72507c68b/grant-identity-approval-evidence/payment-binding/RUN-REPORT-CORRECTED-2026-12-22.md' },
      { label: 'Second corrections (currency / terms gates) — run report addendum (freeze at commit 4076bb1; 35 of 35 case-records)', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/af8461db6d6d97f1d43fd377467ad685085a4954/grant-identity-approval-evidence/payment-binding/RUN-REPORT-ADDENDUM-SECOND-CORRECTIONS-2026-12-22.md' },
      { label: 'Expectations frozen before implementation — commit 5184211', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/51842114303f1d7dac1489694f7aa7cfc633e74f' },
      { label: 'draft-garg-oauth-revocation-acknowledgement-04 (individual Internet-Draft)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-revocation-acknowledgement/' },
      { label: 'Citation: Garg, A. (2026). “Grant identity versus approved terms: a synthetic evaluation”. Agorail Labs.', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/ba205b51b4d11226a49cc3ea5285e5bbf9fe46ff' },
      { label: 'draft-radusch-oauth-subject-proof-04 — adopts the grant-identifier definition and cites draft-garg-oauth-grant-identifier-01', href: 'https://datatracker.ietf.org/doc/html/draft-radusch-oauth-subject-proof-04' },
    ],
  },
  {
    slug: 'guardaid-cancellation-evidence',
    group: 'Authorization and consent',
    title: 'GUARDAID cancellation-evidence interoperability tests',
    standfirst: 'GUARDAID keeps the record of a cancellation with the dispenser that received it, sealed per period, and lets the principal consult that record through a claim query — with no separate signed acknowledgement. These tests ask whether that mechanism, on its own, satisfies the evidence properties the revocation-acknowledgement draft separates.',
    illustration: 'consent',
    problem: 'A cancellation that lives only in the recipient’s records leaves the party who cancelled holding nothing. GUARDAID answers that differently from a signed receipt: the dispenser keeps the cancellation as received, with its time of receipt, seals each period’s records, and exposes them through a claim query. Whether that arrangement gives each party the evidence it needs — and where it does not — is a checkable question, separable property by property.',
    why: 'Two designs can both claim to handle cancellation evidence while establishing different things. Freezing the expectations before implementing the evaluator, and crediting the mechanism wherever it satisfies a property, is what makes the comparison worth an implementer’s time — and what makes the gaps it finds worth theirs.',
    examined: 'Twenty executable cases (package guardaid-interop-v0.3.0, by Arjun Garg): seventeen property cases covering receipt versus effect, requester-held versus issuer-only evidence, independent verification of exported sealed records, lost responses and unavailable claim queries, binding the evidence to the cancellation actually presented, previously issued tickets versus cessation of new issuance, refused and unauthorized cancellations, and privacy and disclosure boundaries — plus three controls that carry no verdict by design. Expectations were frozen and committed before the evaluator was implemented; the cases run against a local reference model of the v0.3 mechanism, clearly labelled as a model, and the package includes an implementation-neutral run-report template for the GUARDAID authors’ own run.',
    found: [
      'Frozen verdicts, on the sources available (draft-martinez-guardaid-00 and the GUARDAID authors’ answers of 21 December 2026; no v0.3 draft text exists): of the 17 property cases, GUARDAID’s mechanism satisfies 12, partially satisfies 1 (GA-03), does not satisfy 2 (GA-04, GA-08), and 2 are not specified in v0.3 (GA-15, GA-16).',
      'The author’s run of all 20 cases against the local reference model passes 20 of 20. That run is evidence about the model, not about GUARDAID itself.',
      'The GUARDAID authors requested the test cases on 21 December 2026 and committed to run them against GUARDAID v0.3 and send the results. Their independent run is the result that matters, and it is theirs to report.',
      'Six-property evidence matrix (guardaid-interop-v0.3, pinned commit 47e9314): against the six evidence properties proposed on the OAuth list by Thomas Madaras and taken up by Chris Hopley, GUARDAID is assessed as Supported for evidence that authority was originally granted, Supported for evidence that a specific action was authorized, Supported for evidence that cancellation was requested, Partially supported for evidence that cancellation was received and accepted, Unsupported for evidence that cancellation became effective at the enforcement boundary (a stated limit of the design), and Partially supported for evidence that previously issued authorization cannot subsequently be exercised contrary to the applicable cancellation semantics.',
      'Two new cases, GA-18 and GA-19, were frozen before implementation and pass in the reference-model run (22 of 22 cases). All implementation results in the matrix are from Arjun Garg’s reference model only — GUARDAID has not run this package.',
      'On 21 December 2026 the GUARDAID authors announced they have added a six-property table to their forthcoming draft — their table, built on Thomas Madaras’s framework as proposed by Chris Hopley, not on this evaluation.',
      'An independent specification-level review of the matrix and source review (Chris Hopley, 21 December 2026, on the OAuth list) agreed with all six classifications, found no misreading of GUARDAID -00, and agreed with both precision corrections recorded in the package. He stated explicitly that he has not run the cases and that his table is read from the text: this is technical agreement with the reading, not an execution result, an endorsement, or adoption.',
      'That review also produced a citation refinement: the phrase “a single signed response format” in GUARDAID -00 §11.5 occurs only in the sentence naming evidence on request as an extension; it is not tied to the claim query and does not say who signs, so it does not establish claim-query response signing. A clarifying note was added to the matrix, source review, CSV, editor table and the GA-18/GA-19 material at the pinned commit below; no classification and no executable outcome changed.',
      'The evaluation method has also been written up in reusable, implementation-neutral form (six-property-methodology, same pinned commit), and applied at specification level to the public texts of GUARDAID -00, revocation-acknowledgement -04, GNA -00 and PRE-RCT -00, each within its intended scope.',
    ],
    limitations: [
      'No GUARDAID v0.3 specification text exists yet; the package rests on the v0.2 draft text (draft-martinez-guardaid-00) plus the authors’ written answers, and says so in the package.',
      'The verdicts are the frozen expectations of the test author applied to those sources — not a conformance result, and not the GUARDAID authors’ own assessment.',
    ],
    tech: [
      { label: 'GUARDAID six-property evidence matrix (guardaid-interop-v0.3) — pinned commit 47e9314', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/47e9314f7d2f7b36e86ba8be96628c77e6e025c0' },
      { label: '§11.5 citation refinement, external-review record and six-property methodology — pinned commit d059133', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/d059133367bc7db5b55898b7bd0c9bd756b0a154' },
      { label: 'draft-garg-oauth-revocation-acknowledgement-04 (individual Internet-Draft, expires 23 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-revocation-acknowledgement/' },
      { label: 'Citation: Garg, A. (2026). “GUARDAID six-property evidence matrix and interoperability tests (guardaid-interop-v0.3)”. Agorail Labs.', href: 'https://github.com/agorail-labs/revocation-ack-demo/commit/47e9314f7d2f7b36e86ba8be96628c77e6e025c0' },
    ],
  },
  {
    slug: 'cea-coverage-matrix',
    group: 'Authorization and consent',
    title: 'OAuth delegation requirements coverage matrix',
    standfirst: 'The CEA/Vaultys requirements draft decomposes delegation requirements into numbered sub-requirements. This matrix evaluates two of our individual drafts against every sub-requirement of its R6 and R12 — and records no coverage for most of them.',
    illustration: 'authorization',
    problem: 'An author saying “this draft addresses your requirements” is an assertion. A reproducible matrix — exact section references in both documents, the hashes of the texts evaluated, and a justification for every row — turns the assertion into something the requirements’ authors can check row by row, and disagree with precisely.',
    why: 'Honest coverage is narrow. Publishing the rows where the answer is “no coverage”, in the same weight as the rows where it is “partial”, is what makes the partial rows credible to the people whose evaluation decides inclusion.',
    examined: 'An author-performed self-evaluation (by Arjun Garg) of draft-garg-oauth-revocation-acknowledgement-04 and draft-garg-audit-authorization-in-force-02 against all 16 sub-requirements of R6 and R12 in the CEA requirements draft (-00). The matrix records the SHA-256 of each of the three texts it evaluates. The remaining 95 sub-requirements were screened, and no coverage is claimed for any of them.',
    found: [
      'Of the 16 sub-requirements assessed: no full coverage; three partial — R12(g) at artifact level only, R6(i) at evidence-model level only, and R6(a) for the acknowledgement within the existing RFC 7009 exchange; and thirteen with no coverage.',
      'Rows where a revocation draft might be expected to score are recorded as no coverage where the text does not support more — runtime revocation-state discovery under R6(b), for example, because the acknowledgement expressly does not state that a token was revoked.',
      'The CEA authors have agreed to look at both drafts for their next revision, subject to their inclusion criteria, and to evaluate them against all sub-requirements. Their verdict, not this matrix, is the record.',
    ],
    limitations: [
      'This is the drafts’ author evaluating his own drafts. It is offered to make the CEA authors’ independent evaluation easier, and it binds nobody.',
      'The inclusion criteria the CEA authors invoked were not stated; inclusion in, and citation by, the next CEA revision remain their decision.',
    ],
    tech: [
      { label: 'CEA R6/R12 coverage matrix — pinned commit (Markdown and CSV)', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/2e1d5ef93cf87dafacbeddc1c08d09207e0cb712/cea-coverage/coverage-matrix.md' },
      { label: 'draft-garg-oauth-revocation-acknowledgement-04 (individual Internet-Draft, expires 23 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-oauth-revocation-acknowledgement/' },
      { label: 'draft-garg-audit-authorization-in-force-02 (individual Internet-Draft, expires 19 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-audit-authorization-in-force/' },
      { label: 'Citation: Garg, A. (2026). “OAuth delegation requirements coverage matrix — CEA R6/R12 self-evaluation”. Agorail Labs.', href: 'https://github.com/agorail-labs/revocation-ack-demo/blob/2e1d5ef93cf87dafacbeddc1c08d09207e0cb712/cea-coverage/coverage-matrix.md' },
    ],
  },
  {
    slug: 'agent-mandates',
    group: 'Agentic systems',
    title: 'Can a standing consent carry the agent’s mandate?',
    standfirst: 'A customer gives a standing payment consent. An agent acts under a mandate. If the two records cannot be checked against each other, each is only half the story.',
    illustration: 'mandates',
    problem: 'UK variable recurring payments rest on a standing consent a customer grants to a payment initiator. Agent payments rest on a mandate. Whether a standing consent could carry a checkable link to the agent’s mandate — so either record can be verified against the other — is a concrete design question with a checkable answer.',
    why: 'When consent and mandate drift apart, payments can be taken under a consent the customer believes says one thing and a mandate that says another. A checkable link turns that drift into something software can detect.',
    examined: 'An illustrative case study using the AP2 SDK and the published UK Open Banking VRP schemas, with simulated parties: the consent is constructed to carry a mandate reference, and the pair is checked in both directions.',
    found: [
      'The case study shows the construction working on the published schemas, and states precisely which checks the link supports and which it does not.',
    ],
    limitations: [
      'An illustrative case study, not a deployed scheme. Parties are simulated; nothing here is a UK Open Banking proposal or endorsement.',
    ],
    tech: [
      { label: 'agent-mandate-on-vrp repository', href: 'https://github.com/agorail-labs/agent-mandate-on-vrp' },
    ],
  },
  {
    slug: 'execution-records',
    group: 'Agentic systems',
    title: 'What does the record of one purchase establish?',
    standfirst: 'A buying agent keeps a record of a purchase: what was ordered, under what authority, with what outcome. A checker can say what that record proves — and, just as usefully, what it does not.',
    illustration: 'execution',
    problem: 'Execution records are usually written by the system whose behavior they would later be used to judge. Without a checker that separates assertion from evidence, a complete-looking record can carry conclusions it cannot support.',
    why: 'When something goes wrong with an agent purchase, the record is what everyone reaches for. Knowing its limits in advance — while systems are being designed — is worth more than discovering them in a dispute.',
    examined: 'An experimental implementation of the execution record — what a buying agent records about one purchase — together with a checker for what that record does and does not establish.',
    found: [
      'The checker distinguishes conclusions the record establishes from conclusions it leaves open, on the record’s own contents.',
    ],
    limitations: [
      'Experimental implementation. Not a standard, and not presented as one.',
      'Simulated parties and records.',
    ],
    tech: [
      { label: 'execution-record repository', href: 'https://github.com/agorail-labs/execution-record' },
    ],
  },
  {
    slug: 'authorization-freshness',
    group: 'Agentic systems',
    title: 'Is the agent’s authority still fresh when it acts?',
    standfirst: 'An agent acts on authority granted earlier. Between instruction and execution, the world changes. Can the records distinguish fresh authority from stale authority?',
    illustration: 'freshness',
    problem: 'Agents act on state that changes between instruction and execution. If the dialog records cannot show whether the stated authority was still in force at the moment of action, routine drift becomes silent error.',
    why: 'Freshness is the difference between an agent doing what it was told and an agent doing what it was told last week. Systems that cannot tell the two apart cannot be audited when it matters.',
    examined: 'Reproducible experiments on mandate provenance and resumption: Q1 provenance cases and B1 resumption and revocation checks, modelling three candidate dialog-metadata requirements (CMN-13, CMN-14, B2-5) proposed in an issue in the IETF agentproto working-group repository, against a baseline from the agentproto use-cases draft.',
    found: [
      'The Q1 cases were independently reproduced (issue #1 of the demo repository): all four cases, plus a previously untested branch exercised in both directions.',
      'The reproduction raised an open question about bank_trace scope — whether it should show only what the gateway sent, or also the authority’s reply, which was the deciding input in each pair. That question remains open.',
      'Cited by another specification: Justin Kintzele’s draft-kintzele-agentproto-lora-idempotent-mailbox-01 (13 December 2026) cites the authorization-freshness draft (Arjun Garg) in its Section 3.7, where an operation’s lifecycle is separated into checkpoint approval / execution authorization, operation execution, and outcome-receipt retrieval, and again in Section 6 at the execution/retrieval boundary; the citation and the “Garg, A.” reference are retained unchanged in -02 (19 December 2026). The citation is informative, in an individual draft by a collaborator in the same public discussion — not a normative dependency, deployment, or working-group adoption. One inaccuracy is noted for the record: the reference gives the freshness draft’s title as “Authorization Freshness and Checkpoint Responses Across Multi-Hop Agent Dialogs”; the actual title of -01 and of the current -03 is “Authorization Freshness and Checkpoint Attribution in Agent Dialogs: Requirements from a Payments Case”.',
    ],
    limitations: [
      'Simulated parties and records throughout. The demo is not an implementation of the full agentproto draft.',
      'Requirements CMN-13, CMN-14 and B2-5 are proposed in an issue — not merged or adopted.',
    ],
    tech: [
      { label: 'agentproto-freshness-demo repository', href: 'https://github.com/agorail-labs/agentproto-freshness-demo' },
      { label: 'Independent reproduction — issue #1 (Poke-nushi)', href: 'https://github.com/agorail-labs/agentproto-freshness-demo/issues/1' },
      { label: 'ietf-wg-agentproto issue #101', href: 'https://github.com/ietf-wg-agentproto/agentic-ai-usecases-requirements/issues/101' },
      { label: 'draft-kintzele-agentproto-lora-idempotent-mailbox-02, Section 3.7 — cites the authorization-freshness draft (citation first published in -01)', href: 'https://datatracker.ietf.org/doc/html/draft-kintzele-agentproto-lora-idempotent-mailbox-02#section-3.7' },
      { label: 'draft-garg-agentproto-authorization-freshness-03 (current revision)', href: 'https://datatracker.ietf.org/doc/html/draft-garg-agentproto-authorization-freshness-03' },
    ],
  },
  {
    slug: 'authorization-freshness-examples',
    group: 'Agentic systems',
    title: 'AgentProto authorization freshness verification examples',
    standfirst: 'Companion executable examples for revision -03 of the authorization-freshness draft: four kinds of continuity that dialog records can establish, kept apart from each other — and from the separate question of whether the authority behind them was still fresh when the agent acted.',
    illustration: 'freshness',
    problem: '“The same agent continued the dialog” bundles together claims that can fail independently: the holder continued, the request continued, the evidence object is the same object, and the authority state is current. Records that cannot separate those claims cannot say which one failed — or whether any of them did.',
    why: 'A verification outcome is not a decision. An evidence check that comes back unverifiable says something about the evidence and nothing, by itself, about whether an action was authorized or what an application should do. Keeping outcomes, validity and decisions apart is the draft’s central discipline; the examples exist to make that discipline executable and testable.',
    examined: 'The freshness03 examples (by Arjun Garg) in the agentproto-freshness-demo repository. They demonstrate the four-way decomposition of draft-garg-agentproto-authorization-freshness-03 — holder continuity, request continuity, evidence-object continuity and authority-state freshness — and its evidence-verification outcome class, including unverifiable (no verifier is present) and unresolvable_record (a record exists, but its referenced evidence object cannot be resolved), with the precedence between those two outcomes stated and tested. Verification outcomes are recorded separately from authorization validity and from any application decision.',
    found: [
      'At the corrected pinned commit, 18 freshness-specific tests pass, and the repository’s 46 pre-existing tests pass unchanged.',
      'An independent reviewer, Guigui Wang, reproduced the demo at the pre-correction commit — 46 tests passing, as he reported — and identified the overlap between the unverifiable and unresolvable_record definitions. The corrected taxonomy in the posted revision -03, and in these examples, is the result of that review.',
      'Neither unverifiable nor unresolvable_record establishes denial, staleness, authorization validity or an application decision; the separation is enforced in the evaluator, not only stated in the text.',
      'Revision -03 was posted on the IETF Datatracker on 21 December 2026 (submission 174610).',
      'Independent reproduction record (published in the repository): independent review and replayable vectors (l3-rollback-evidence-v0.1, CC0 1.0) contributed by Guigui Wang (Correctover); review methodology = replay-before-read (fixed vectors, byte-level pinning, clean-clone re-run of the published examples and test suite). Guigui Wang re-ran the corrected suite in a clean clone at commit 22f0bb41 and reported 18 of 18 freshness-specific tests passing.',
    ],
    limitations: [
      'Revision -03 is an individual Internet-Draft, posted 21 December 2026. It is not adopted by the agentproto working group, and the examples are executable models, not an implementation of the working group’s architecture.',
      'Requirements CMN-13, CMN-14 and B2-5 remain proposed in an issue in the working-group repository — not merged or adopted.',
    ],
    tech: [
      { label: 'draft-garg-agentproto-authorization-freshness-03 (individual Internet-Draft, expires 24 June 2027)', href: 'https://datatracker.ietf.org/doc/draft-garg-agentproto-authorization-freshness/' },
      { label: 'freshness03 executable examples — pinned commit', href: 'https://github.com/agorail-labs/agentproto-freshness-demo/commit/22f0bb41a3013e15d76d1e770231fa76f6c7df25' },
      { label: 'Independent reproduction record — pinned commit', href: 'https://github.com/agorail-labs/agentproto-freshness-demo/commit/71bde9476d47aa933d85d61ea87ac5fa457ae3a6' },
      { label: 'Citation: Garg, A. (2026). “AgentProto authorization freshness verification examples (freshness03)”. Agorail Labs.', href: 'https://github.com/agorail-labs/agentproto-freshness-demo/commit/22f0bb41a3013e15d76d1e770231fa76f6c7df25' },
    ],
  },
  {
    slug: 'conflict-disclosure',
    group: 'Commerce and checkout',
    title: 'Was the buyer shown the disclosure before checkout?',
    standfirst: 'A platform shows a buyer a conflict disclosure, then the buyer confirms. Later, the question is simple: can a third party tell whether the disclosure was shown before the confirmation — from the records alone?',
    illustration: 'disclosure',
    problem: 'Disclosures protect buyers only if their timing can be shown. A confirmation record and a disclosure record that cannot be ordered against each other prove very little.',
    why: '“We showed it” is an assertion. A verifier over signed records turns it into a checkable property — or shows that the records, as kept, cannot carry the claim.',
    examined: 'A simulated verifier over signed records: given the disclosure record, the confirmation and their signatures, it judges whether the disclosure preceded the confirmation it is claimed to have informed.',
    found: [
      'The verifier separates disclosures the records establish as shown-in-time from those they cannot establish, on synthetic cases.',
    ],
    limitations: [
      'A simulated verifier over synthetic records. No real platform, buyer or disclosure is involved.',
    ],
    tech: [
      { label: 'conflict-disclosure-verifier repository', href: 'https://github.com/agorail-labs/conflict-disclosure-verifier' },
    ],
  },
  {
    slug: 'subscriptions-mutation-safety',
    group: 'Commerce and checkout',
    title: 'What happens when an agent changes an existing subscription?',
    standfirst: 'Changing a subscription is a mutation of commercial state someone already relies on. Before an agent dispatches such a change, two questions matter: what will it cost, and can its effect be reconciled afterwards?',
    illustration: 'subscriptions',
    problem: 'An order is a new fact; a subscription change rewrites an existing one. Quoting the change, committing it, and reconciling what actually happened are three separate acts, and confusing them produces billing disputes that no single record can settle.',
    why: 'Agents will increasingly initiate changes to existing commercial state, not only new purchases. The guarantees around those changes — what was quoted, what was committed, what reconciles — decide whether automation is safe to allow.',
    examined: 'Two experimental pieces of work: a provider-neutral protocol for quoting and committing changes to existing subscriptions, with explicit guarantees and reconciliation; and a safety envelope that evaluates a proposed change to existing commercial state before dispatch.',
    found: [
      'The subscription-change work separates quote, commit and reconciliation into distinct, checkable steps with stated guarantees.',
      'The mutation-safety work evaluates a proposed change before dispatch, rather than auditing it afterwards.',
    ],
    limitations: [
      'Experimental work throughout. For both packages the verified status is narrow: checksum evidence covers the published package manifests (tamper-evidence), and live mutations are prohibited — test-site, pilot and production use are not approved. Nothing here should be read as a deployment recommendation.',
    ],
    tech: [
      { label: 'subscription-change-quote repository', href: 'https://github.com/agorail-labs/subscription-change-quote' },
      { label: 'mutation-safety-envelope repository', href: 'https://github.com/agorail-labs/mutation-safety-envelope' },
    ],
  },
];
