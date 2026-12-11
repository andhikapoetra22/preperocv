# Product lens
Score: 5/10 | Vote: FUND IF

## What is strong
- **One genuinely tight core loop is already visible:** Importing an existing CV, pasting a job description, seeing an ATS grade/match, and applying quantified bullet rewrites in one click directly onto a live, print-ready PDF removes the ugliest seam in AI job-hunting (copy-pasting generic chat advice back into a broken Word doc).
- **Bilingual (ID/EN) as a first-class experience:** Treating Indonesian and English switching as native to the workflow—rather than a translated afterthought—fits how Indonesian applicants actually apply across local and international roles.
- **Working software over slideware:** Having the editor, import flow, and one-click rewrite running locally means the hard interaction seams can be tested and refined directly rather than guessed at.

## What would kill it (the top 3, most dangerous first)
1. **Unfocused feature bloat pretending to be one product:** The Product lens insists that focus means saying no. Prepero currently bundles a CV builder, ATS matcher, cover letter generator, freelance proposal generator, voice/text mock interview simulator, and job tracker—for fresh graduates, struggling job seekers, *and* freelancers. "Freelance proposals" does not even belong to the same user mental model as ATS resumes. Stretching a solo, AI-coded codebase across seven surfaces guarantees mediocre craft on all of them instead of brilliance on one.
2. **A hostile first five minutes and fragile AI/PDF seams:** Right after the landing page, users hit an auth gate where Guest Mode warns them their progress will be lost if they close the window. Asking for trust before delivering a single moment of value breaks the experience on arrival. Downstream, the hardest seams are invisible until real users hit them: whether imported PDFs/images parse cleanly, whether exported PDFs actually pass real ATS parsers without mangled text layers or awkward page breaks, and whether a lightweight model (`gemini-3.1-flash-lite`) produces natural, non-robotic Bahasa Indonesia and English rewrites without fabricating achievements.
3. **Unowned end-to-end experience (local-only, no mobile or checkout polish):** The Product lens treats every touchpoint—from the social media click to the exported PDF to the payment receipt—as the product. Right now Prepero is undeployed and has no payment flow. Social media acquisition skews heavily mobile, yet resume editors notoriously break on phone screens; without owning deployment, mobile entry, and frictionless local checkout, the user journey breaks at both ends.

### On the pricing model (pay-per-CV vs. package/subscription)
Through the Product lens, **pricing is part of the user experience**, not just a spreadsheet choice:
- **Pay-per-CV breaks the product:** Tailoring a CV is iterative—users fix typos and tweak bullets across multiple applications. Charging per CV or per export punishes iteration and makes users afraid to click "apply rewrite" or "export."
- **Auto-renewing monthly subscriptions create resentment:** Job hunting is episodic; users leave once hired and resent paying for an idle tool.
- **Experience-first recommendation:** Let users complete the magic moment (import CV → match JD → preview tailored CV) with zero friction, then monetize with a **time-boxed one-time pass** (e.g., a fixed-duration job-hunt sprint with unlimited edits/exports for that window) rather than per-CV tolls or recurring traps. Exact willingness to pay, price points, and preferred local payment rails are open questions for `/founder-pricing` and `/founder-consumer`; per-user AI inference cost at unlimited usage is an open question for `/founder-cfo`.

## The questions I would ask the founder
- **In one sentence, what is Prepero?** If the sentence needs "and" three times, the product is not clear yet.
- **What will you cut tomorrow?** Specifically, why are Freelance Proposal Generator, Mock Interview Simulator, and Job Tracker in v1 instead of cutting everything except CV import → JD match → 1-click rewrite → ATS PDF export?
- **What do the first five minutes feel like on a phone?** Walk through clicking a social media link on mobile, uploading a messy PDF CV, pasting a JD, and getting a clean export—where does it break?
- **How do you verify output craft?** Have real Indonesian recruiters or actual ATS parsers tested the exported PDFs and Bahasa Indonesia rewrites, or is quality currently self-judged? (`/founder-consumer` for user/recruiter validation; `/founder-competitors` for how existing CV tools handle ATS parsing and Bahasa Indonesia craft.)
- **What does the unit cost of heavy AI usage look like under a pass vs. per-CV model?** (`/founder-cfo` and `/founder-pricing` — missing numbers: inference cost per tailored CV, conversion rate from free preview to paid, and target price point.)

## If FUND IF: the conditions
1. **Cut the scope to one flagship workflow:** Hide or remove Freelance Proposals, Mock Interviews, and Job Tracker from v1 (keep Cover Letters only if it is a single click off the matched JD with zero extra navigation). Focus 100% of craft on: *import CV → paste JD → 1-click quantified rewrite → verified ATS PDF*.
2. **Fix the first five minutes:** Remove the upfront auth wall. Let visitors run their first CV import + JD match immediately, persist draft state locally without threatening data loss, and ask for Google Sign-In only when saving/exporting.
3. **Prove craft on the invisible seams:** Deploy to a public URL, verify mobile entry flow, test exported PDFs against real ATS parsers, and validate Bahasa Indonesia/English rewrite quality with real job seekers (`/founder-consumer`).
4. **Ship a frictionless non-punitive checkout:** Implement a one-time job-hunt pass (validated via `/founder-pricing` and `/founder-cfo`) so pricing encourages tailoring rather than penalizing every edit.
