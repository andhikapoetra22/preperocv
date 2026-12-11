# Board Summary — Prepero

## Verdict

- **Vote:** **2 FUND IF, 1 PASS**
  - Offers lens: **4/10 — FUND IF** ([offers.md](file:///Users/Andhika/.gemini/antigravity/scratch/ai-ats-cv-builder-career-copilot/founder/board/offers.md))
  - Monopoly lens: **3/10 — PASS** ([monopoly.md](file:///Users/Andhika/.gemini/antigravity/scratch/ai-ats-cv-builder-career-copilot/founder/board/monopoly.md))
  - Product lens: **5/10 — FUND IF** ([product.md](file:///Users/Andhika/.gemini/antigravity/scratch/ai-ats-cv-builder-career-copilot/founder/board/product.md))
- **Average score:** **4.0 / 10**

---

## Risks Raised by More Than One Member

1. **Audience dilution — trying to serve three distinct segments at once** *(Offers, Monopoly, Product)*
   - Pitching Indonesian fresh graduates, low-acceptance job seekers, *and* freelancers spreads positioning, messaging, and product craft too thin. Offers adds that unemployed fresh graduates have high pain but weak purchasing power; Monopoly notes you cannot dominate a small beachhead when targeting three broad markets at once; Product notes freelance proposals do not belong to the same mental model as ATS resumes.
2. **Broken pricing & structural job-hunt churn** *(Offers, Monopoly, Product)*
   - All three rejected both options currently being weighed:
     - **Pay-per-CV** commoditizes the app into a single file, invites direct comparison to free tools, and punishes the iterative editing/tailoring loop.
     - **Open-ended monthly subscriptions** fight episodic job-search churn (when Prepero works and the user gets hired, they cancel immediately).
   - Both Offers and Product converged on a **time-boxed one-time pass / sprint** (e.g., 30-day or 90-day unlimited access) with a fast free diagnostic hook—while Monopoly warns that even a time-boxed pass still requires a repeatable distribution engine to avoid a constant acquisition treadmill.
3. **Commodity trap with no moat or proof over free ChatGPT/Gemini** *(Offers, Monopoly)*
   - Built on a commodity API (`gemini-3.1-flash-lite`) with no proprietary data, network effects, or verified before/after interview outcomes, buyers have little reason to believe Prepero beats pasting a CV into free AI chat—and copycats or incumbent job portals can replicate the feature set quickly.
4. **Unproven distribution & unowned live/mobile seams** *(Monopoly, Product)*
   - "Social media" is a channel, not a distribution advantage, and social traffic arrives overwhelmingly on mobile—yet Prepero is currently local-only, has no payment checkout, and has unverified mobile/PDF/ATS parsing seams.

---

## Where the Board Disagrees

- **Value stack vs. ruthless cutting (Offers vs. Product):** The Offers lens sees the broad suite (ATS grading, cover letters, mock interviews, tracker) as a cheap-to-deliver value stack that justifies a higher-priced Outcome Package. The Product lens argues the opposite: for a solo vibe-coded app, 7–8 surfaces guarantee mediocre craft and wants Freelance Proposals, Mock Interviews, and Job Tracker cut from v1 so 100% of quality goes into *import CV → match JD → 1-click rewrite → verified ATS PDF*.
- **Fixable vs. structurally un-moated (Offers & Product vs. Monopoly):** Offers and Product vote **FUND IF** because a sharper segment, time-boxed pass, proof/guarantee, and tighter first five minutes can build a real cash-flowing business. Monopoly votes **PASS** because none of those fixes create a 10x technical breakthrough, proprietary dataset, network effect, or B2B2C distribution lock-in that stops copycats in month six.
- **Upfront auth gate (Product vs. current design):** The Product lens explicitly recommends removing the upfront login/guest-loss warning so users experience the first CV match before being asked to sign in—directly challenging the current auth-gate flow.

---

## Merged Conditions Checklist

- [ ] **Narrow to one primary beachhead with purchasing power** — pick one segment (e.g., employed Indonesian professionals targeting higher-paying/MNC/English roles, *or* active freelancers bidding on paid international contracts) instead of unemployed fresh grads + everyone else. *(Test with `/founder-consumer` and `/founder-pricing`.)*
- [ ] **Map direct & indirect competitors and identify the real gap** — benchmark local Indonesian CV tools, job portals, and global AI resume builders on price, Bahasa Indonesia craft, and ATS accuracy. *(Test with `/founder-competitors`.)*
- [ ] **Replace pay-per-CV / open subscription with a time-boxed Outcome Pass** — validate exact willingness to pay, local payment rails, and a free diagnostic hook vs. paid sprint pass. *(Test with `/founder-pricing` and `/founder-consumer`.)*
- [ ] **Verify unit economics and acquisition math** — measure real Gemini API cost per active sprint user, free-to-paid conversion rate, and social CAC so freemium does not bleed cash. *(Test with `/founder-cfo`.)*
- [ ] **Resolve the scope vs. stack tension** — either cut Freelance Proposals, Mock Interviews, and Job Tracker from v1 to perfect the core CV-to-JD loop, or package them cleanly only if each surface meets real recruiter/ATS quality standards. *(Test with `/founder-offer`.)*
- [ ] **Fix the first five minutes and deploy live** — deploy to a public URL, verify mobile entry and real ATS PDF parsing, let users hit the magic moment (import → match → preview) before the sign-in wall, and collect real before/after interview proof + a risk-reversal guarantee. *(Test with `/founder-launch`.)*
- [ ] **Answer the Monopoly challenge (if aiming beyond lifestyle SaaS)** — identify at least one durable wedge: proprietary Indonesian recruiter/ATS outcome data, B2B2C distribution (bootcamps, campus career centers, agencies), or a recurring workflow that outlasts a single job hunt. *(Test with `/founder-competitors` and `/founder-marketing`.)*

---

## The Strongest Version of This Business

The strongest version of Prepero is **not** a broad freemium AI career suite for unemployed fresh graduates and freelancers—it is a razor-sharp, bilingual **Interview-Ready Sprint** built for one cash-capable beachhead: **mid-career Indonesian professionals applying to higher-paying MNC, tech, or remote English-speaking roles** (or, alternatively, a completely separate product for Indonesian freelancers pitching overseas clients, not both together). Users land from mobile social content straight into a zero-wall diagnostic—upload an existing CV, paste a real job posting, and immediately see their ATS score and top three concrete gaps—then unlock a **one-time, time-boxed pass** (e.g., 30 or 60 days of unlimited JD matching, one-click quantified bilingual rewrites, and real-ATS-verified PDF exports, backed by real before/after callback proof and a clear guarantee). To overcome job-search churn and copycats, distribution pairs organic social proof with **B2B2C partnerships** (Indonesian tech bootcamps, English career communities, and university career centers) that supply a recurring pipeline of cohorts rather than paying to re-acquire every applicant from scratch.
