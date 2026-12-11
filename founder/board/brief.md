# Board Brief — Prepero

## The Idea (`founder/idea.md`)

- **What it is:** A bilingual (Indonesian & English) AI-powered ATS CV builder and career copilot web app that helps job seekers build ATS-friendly resumes, grade and match CVs to job postings with instant bullet rewrites, generate cover letters and freelance proposals, practice mock interviews, and track job applications.
- **Who it is for:** Indonesian fresh graduates, job seekers experiencing low interview/acceptance rates, and freelancers.
- **What it sells, at what price:** Freemium web app with feature limits on the free tier; paid tier pricing and structure are undecided (founder is choosing between pay-per-CV vs. subscription/package pricing; exact price TBD).
- **Where and how:** Online web app (Indonesia-first, bilingual ID/EN), acquired initially through social media, delivered as a browser-based SaaS with guest mode (local) and Google sign-in (cloud sync via Supabase).
- **Budget and constraints:** Solo founder relying entirely on AI-assisted ("vibe") coding; bootstrapped (no stated cash budget); working MVP already built, not yet deployed to a public URL.

## Current Product Scope (Already Built as Local MVP)

1. **Landing Page & Auth Gate:** Bilingual (EN/ID) SaaS landing page. Users enter through a login screen offering Google Sign-In (Supabase sync across devices) or Guest Mode (with a warning that progress is lost if they close the window without signing in).
2. **Overview Dashboard:** Shows resume versions, profile readiness metrics, ATS keyword count, job pipeline summary, inline CV renaming, and quick-launch links.
3. **Resume Architect (CV Builder):** Live ATS-friendly resume editor + print/PDF preview, CV import (PDF/text/image), contact info with toggleable icons and custom fields, 4 color themes.
4. **AI CV Grading & Job Matching:** Grades an active CV for ATS readiness and matches it against a pasted job description, returning quantified bullet rewrites that can be applied to the CV in one click.
5. **Cover Letter Generator:** Tailors cover letters from the active CV + target job description (supports EN and ID).
6. **Freelance Proposal Generator:** Generates freelance client pitches from the active CV + project brief.
7. **Mock Interview Simulator:** Generates role-specific behavioral/technical questions from CV + job description, accepts typed or spoken answers, and gives coaching feedback.
8. **Job Tracker:** Tracks applications and pipeline status.

## Technical & Operational Context

- Stack: React + Vite frontend, Node/Express backend serving Gemini API calls (`gemini-3.1-flash-lite` primary with fallback), Supabase for auth and cloud storage.
- Not yet deployed to a public domain (currently running locally).
- No payment gateway integrated yet.
- Founder explicitly asked for judgment on whether to monetize via **pay-per-CV** or **package/subscription** on top of freemium.
