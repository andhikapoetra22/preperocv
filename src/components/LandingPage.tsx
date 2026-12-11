import React, { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useLanguage, LanguageSwitcher } from "../lib/i18n";

interface LandingPageProps {
  onOpenLogin: () => void;
}

export default function LandingPage({ onOpenLogin }: LandingPageProps) {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [specimenMode, setSpecimenMode] = useState<"before" | "after">("after");

  const copy = {
    navWorkspace: isId ? "Alur Utama" : "Core Tools",
    navTools: isId ? "Alat Lain" : "More Tools",
    navFaq: "FAQ",
    signIn: isId ? "Masuk" : "Sign in",

    heroTitleLead: isId ? "Buat CV A4 yang" : "Write resumes that",
    heroTitleAccent: isId ? "lolos filter ATS" : "pass ATS screening",
    heroDesc: isId
      ? "Susun CV di kanvas A4, cocokkan kata kunci lowongan, dan terapkan perbaikan poin dalam satu klik."
      : "Edit on a live A4 canvas, match any job posting, and apply bullet rewrites in one click.",
    heroCta: isId ? "Mulai Susun CV" : "Start Editing Your CV",
    heroSubnote: isId
      ? "Sinkron dengan Google, atau coba langsung di Mode Tamu."
      : "Sync with Google, or start locally in Guest Mode.",

    specimenLabel: isId ? "Contoh Perbaikan" : "Example Rewrite",
    specimenRole: isId ? "Spesialis Operasional" : "Operations Specialist",
    specimenTabBefore: isId ? "Awal" : "Before",
    specimenTabAfter: isId ? "Hasil ATS" : "After",
    specimenBefore: isId
      ? "Membantu jadwal tim operasional dan mengatasi keterlambatan pengiriman mingguan."
      : "Helped manage operations schedules and fixed weekly delivery delays.",
    specimenAfter: isId
      ? "Menyusun ulang jadwal lintas 3 gudang, memangkas keterlambatan pengiriman dari 4 hari menjadi di bawah 24 jam."
      : "Rebuilt weekly schedules across 3 hubs, cutting delivery delays from 4 days to under 24 hours.",
    specimenMetaBefore: isId
      ? "Kata kerja pasif, tanpa lingkup atau hasil."
      : "Vague verb, no scope or outcome.",
    specimenMetaAfter: isId
      ? "Kata kerja aktif, lingkup, hasil terukur (contoh)."
      : "Action verb, scope, measurable result (example).",

    capabilities: [
      {
        title: isId ? "Ekspor PDF A4" : "A4 PDF Export",
        detail: isId ? "Satu kolom teks bersih untuk ATS" : "Single-column selectable text for ATS"
      },
      {
        title: "English & Bahasa ID",
        detail: isId ? "Aplikasi dan saran AI dwibahasa" : "Interface and AI coaching in both"
      },
      {
        title: isId ? "Terapkan 1 Klik" : "1-Click Bullet Apply",
        detail: isId ? "Perbaikan langsung masuk ke draf CV" : "Rewrites write straight to your draft"
      },
      {
        title: isId ? "Tamu atau Google Sync" : "Guest or Google Sync",
        detail: isId ? "Simpan lokal atau sinkron antar perangkat" : "Stay local or sync across devices"
      }
    ],

    coreHeading: isId
      ? "Dua alat inti, satu draf bersih"
      : "Two core tools, one clean draft",
    coreIntro: isId
      ? "Berhenti menyalin teks dari chat AI ke template Word yang berantakan."
      : "Stop copying chat replies into broken Word templates.",

    coreCards: [
      {
        index: "A",
        title: isId ? "Arsitek CV & Kanvas A4" : "Resume Architect & A4 Canvas",
        body: isId
          ? "Impor PDF, gambar, atau teks mentah, lalu edit berdampingan dengan pratinjau A4 siap cetak."
          : "Import a PDF, image, or raw text and edit side by side with a print-ready A4 canvas.",
        points: isId
          ? [
              "Pratinjau A4 langsung dengan margin cetak standar",
              "Isi otomatis dari PDF, JPG/PNG, atau teks tempelan",
              "Simpan versi CV berbeda untuk tiap peran"
            ]
          : [
              "Live A4 preview with standard print margins",
              "Auto-fill from PDF, JPG/PNG, or pasted text",
              "Separate CV versions for different roles"
            ]
      },
      {
        index: "B",
        title: isId ? "Audit ATS & Cocokkan Lowongan" : "ATS Audit & Job Matcher",
        body: isId
          ? "Tempel deskripsi lowongan untuk melihat kata kunci yang kurang dan terapkan perbaikan poin langsung ke CV."
          : "Paste a job posting to spot missing keywords and apply rewritten bullets straight into your CV.",
        points: isId
          ? [
              "Rincian kata kunci cocok vs. belum tercantum",
              "Terapkan penulisan ulang poin dalam satu klik",
              "Saran alami dalam Bahasa Indonesia dan Inggris"
            ]
          : [
              "Matched vs. missing keyword breakdown",
              "One-click bullet rewrites written to your draft",
              "Native coaching in English and Bahasa Indonesia"
            ]
      }
    ],

    toolsHeading: isId
      ? "Alat bantu sampai tahap offering"
      : "Everything else for the job hunt",
    toolsList: [
      {
        num: "01",
        name: isId ? "Surat Lamaran" : "Cover Letters",
        desc: isId
          ? "Menulis surat lamaran berdasarkan CV aktif dan deskripsi lowongan."
          : "Drafts tailored letters from your active CV and target job posting."
      },
      {
        num: "02",
        name: isId ? "Proposal Freelance" : "Freelance Proposals",
        desc: isId
          ? "Mengubah portofolio dan brief klien menjadi penawaran proyek yang tajam."
          : "Turns your project history and client brief into a sharp bid."
      },
      {
        num: "03",
        name: isId ? "Simulasi Wawancara" : "Mock Interviews",
        desc: isId
          ? "Latihan pertanyaan sesuai posisi via teks atau suara dengan umpan balik."
          : "Practice role-specific questions by text or voice with coaching feedback."
      },
      {
        num: "04",
        name: isId ? "Pelacak Lamaran" : "Job Tracker",
        desc: isId
          ? "Kelola progres setiap lamaran dalam tampilan tabel atau papan status."
          : "Track every application in table or board view."
      }
    ],

    ctaHeading: isId
      ? "Rapikan CV sebelum melamar lagi"
      : "Fix your CV before the next application",
    ctaBody: isId
      ? "Coba langsung di Mode Tamu, atau masuk dengan Google agar semua draf tersimpan di perangkat mana saja."
      : "Try it in Guest Mode right now, or sign in with Google to save across devices.",
    ctaButton: isId ? "Buka Ruang Kerja Prepero" : "Open Prepero Workspace",

    faqHeading: isId ? "Pertanyaan umum" : "Common questions",
    faqs: [
      {
        q: isId ? "Apakah harus membuat akun?" : "Do I need an account?",
        a: isId
          ? "Tidak. Mode Tamu menyimpan draf di browser Anda, namun data akan hilang jika penyimpanan browser dihapus."
          : "No. Guest Mode saves drafts in your browser, though clearing browser data will remove them."
      },
      {
        q: isId ? "Apakah PDF hasil ekspor terbaca ATS?" : "Will ATS parsers read the PDF?",
        a: isId
          ? "Ya. Prepero mengekspor teks satu kolom yang dapat diseleksi dengan margin A4 standar tanpa tabel rumit."
          : "Yes. Prepero exports single-column selectable text with standard A4 margins and no complex tables."
      },
      {
        q: isId ? "Bisa Bahasa Indonesia dan Inggris?" : "Does it support English and Bahasa Indonesia?",
        a: isId
          ? "Ya. Gunakan tombol EN dan ID di kanan atas kapan saja untuk mengganti bahasa antarmuka dan saran AI."
          : "Yes. Switch between EN and ID in the top right anytime to update the interface and AI feedback."
      },
      {
        q: isId ? "Bagaimana sinkronisasi antar perangkat?" : "How do I sync across devices?",
        a: isId
          ? "Masuk dengan Google untuk sinkronisasi cloud otomatis, atau ekspor CV sebagai PDF A4 kapan saja."
          : "Sign in with Google for automatic cloud sync, or export any CV as an A4 PDF."
      }
    ],

    footerTag: isId ? "Ruang Kerja CV ATS & Karier" : "ATS Resume & Career Workspace"
  };

  return (
    <div className="min-h-screen bg-white text-brand-navy font-sans selection:bg-brand-ocean-soft selection:text-brand-navy">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-brand-mist">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 min-h-[44px] text-brand-navy"
          >
            <span
              aria-hidden="true"
              className="w-6 h-7 rounded-[3px] border border-brand-navy/25 bg-brand-canvas flex flex-col justify-center gap-1 px-1"
            >
              <span className="block h-[2px] w-full bg-brand-navy" />
              <span className="block h-[2px] w-2/3 bg-brand-ocean" />
              <span className="block h-[2px] w-full bg-brand-sand" />
            </span>
            <span className="font-semibold text-[15px] tracking-[-0.02em]">
              Prepero
            </span>
          </a>

          <nav
            aria-label={isId ? "Navigasi utama" : "Primary navigation"}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
          >
            <a href="#workspace" className="py-2 hover:text-brand-navy transition-colors">
              {copy.navWorkspace}
            </a>
            <a href="#tools" className="py-2 hover:text-brand-navy transition-colors">
              {copy.navTools}
            </a>
            <a href="#faq" className="py-2 hover:text-brand-navy transition-colors">
              {copy.navFaq}
            </a>
          </nav>

          {/* Language Switcher on the LEFT of Sign in */}
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center justify-center min-h-[40px] sm:min-h-[36px] px-4 py-2 bg-brand-navy hover:bg-brand-navy-hover active:scale-[0.99] text-white text-xs font-semibold rounded-lg transition-colors"
            >
              {copy.signIn}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Asymmetric Editorial Hero */}
        <section className="pt-12 pb-16 sm:pt-20 sm:pb-24 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Focal Column */}
              <div className="lg:col-span-6 space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.03em] leading-[1.08] text-brand-navy">
                  {copy.heroTitleLead}{" "}
                  <span className="font-serif italic font-normal text-brand-ocean tracking-[-0.01em] text-[1.08em]">
                    {copy.heroTitleAccent}
                  </span>
                </h1>

                <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
                  {copy.heroDesc}
                </p>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-6 py-3 bg-brand-navy hover:bg-brand-navy-hover active:scale-[0.99] text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    {copy.heroCta}
                  </button>
                </div>

                <p className="text-xs text-zinc-600 leading-relaxed max-w-md border-l-2 border-brand-sand pl-3">
                  {copy.heroSubnote}
                </p>
              </div>

              {/* Right Interactive A4 Bullet Specimen */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-brand-mist bg-brand-canvas p-4 sm:p-5">
                  <div className="rounded-lg border border-brand-mist bg-white p-5 sm:p-6 space-y-5 shadow-[0_12px_32px_-16px_rgba(1,12,30,0.12)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-brand-mist">
                      <div>
                        <p className="text-xs font-mono text-zinc-600">{copy.specimenLabel}</p>
                        <p className="text-sm font-semibold text-brand-navy mt-0.5">{copy.specimenRole}</p>
                      </div>
                      <div
                        role="tablist"
                        aria-label={copy.specimenLabel}
                        className="inline-flex rounded-lg bg-brand-canvas p-1 border border-brand-mist"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={specimenMode === "before"}
                          onClick={() => setSpecimenMode("before")}
                          className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors ${
                            specimenMode === "before"
                              ? "bg-white text-brand-navy shadow-2xs border border-brand-mist"
                              : "text-zinc-600 hover:text-brand-navy"
                          }`}
                        >
                          {copy.specimenTabBefore}
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={specimenMode === "after"}
                          onClick={() => setSpecimenMode("after")}
                          className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors ${
                            specimenMode === "after"
                              ? "bg-brand-navy text-white"
                              : "text-zinc-600 hover:text-brand-navy"
                          }`}
                        >
                          {copy.specimenTabAfter}
                        </button>
                      </div>
                    </div>

                    <div
                      className={`rounded-lg p-4 sm:p-5 border transition-colors ${
                        specimenMode === "after"
                          ? "bg-brand-ocean-soft/60 border-brand-ocean/30"
                          : "bg-brand-canvas border-brand-mist"
                      }`}
                    >
                      <p className="text-sm sm:text-[15px] leading-relaxed text-brand-navy">
                        {specimenMode === "after" ? copy.specimenAfter : copy.specimenBefore}
                      </p>
                    </div>

                    <div className="flex items-start gap-2 text-xs text-zinc-600 pt-1">
                      {specimenMode === "after" && (
                        <Check
                          aria-hidden="true"
                          className="w-4 h-4 text-brand-ocean shrink-0 mt-0.5"
                        />
                      )}
                      <span>
                        {specimenMode === "after"
                          ? copy.specimenMetaAfter
                          : copy.specimenMetaBefore}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Midnight Navy Capability Strip (Honest, verifiable product facts, no glow orbs) */}
        <section className="bg-brand-navy text-white border-y border-brand-navy">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-white/15">
              {copy.capabilities.map((cap, idx) => (
                <div key={idx} className="lg:px-6 first:lg:pl-0 last:lg:pr-0 space-y-1">
                  <p className="text-sm font-semibold text-white">{cap.title}</p>
                  <p className="text-xs text-zinc-300 leading-relaxed">{cap.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Workspace: Asymmetric 2-Column Editorial Split */}
        <section id="workspace" className="py-16 sm:py-24 bg-white border-b border-brand-mist">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-brand-navy leading-tight">
                  {copy.coreHeading}
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm text-zinc-600 leading-relaxed">{copy.coreIntro}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {copy.coreCards.map((card, idx) => (
                <article
                  key={card.index}
                  className={`${
                    idx === 0 ? "lg:col-span-7 bg-brand-canvas" : "lg:col-span-5 bg-white"
                  } rounded-xl border border-brand-mist p-6 sm:p-8 flex flex-col justify-between gap-6`}
                >
                  <div className="space-y-4">
                    <span className="inline-block font-mono text-xs font-medium text-brand-ocean border-b border-brand-ocean/40 pb-0.5">
                      {card.index}
                    </span>
                    <h3 className="text-lg sm:text-xl font-semibold text-brand-navy tracking-[-0.015em]">
                      {card.title}
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{card.body}</p>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-brand-mist">
                    {card.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-brand-navy">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-brand-ocean shrink-0 mt-1.5"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Supporting Career Tools: Architectural Index List */}
        <section id="tools" className="py-16 sm:py-24 bg-brand-canvas border-b border-brand-mist">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-brand-navy leading-tight">
                  {copy.toolsHeading}
                </h2>
              </div>

              <div className="lg:col-span-8 divide-y divide-brand-sand/70 border-y border-brand-sand/70">
                {copy.toolsList.map((tool) => (
                  <div
                    key={tool.num}
                    className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                  >
                    <span className="sm:col-span-2 font-mono text-xs text-brand-ocean font-medium">
                      {tool.num}
                    </span>
                    <h3 className="sm:col-span-4 text-sm sm:text-base font-semibold text-brand-navy">
                      {tool.name}
                    </h3>
                    <p className="sm:col-span-6 text-sm text-zinc-600 leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Midnight Navy Emphasis Band (Clean architectural block, zero blur orbs) */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto bg-brand-navy text-white rounded-2xl p-8 sm:p-14 border border-brand-navy">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight">
                  {copy.ctaHeading}
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                  {copy.ctaBody}
                </p>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-6 py-3 bg-white hover:bg-brand-mist active:scale-[0.99] text-brand-navy text-sm font-semibold rounded-lg transition-colors"
                >
                  {copy.ctaButton}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Product-Specific FAQ */}
        <section id="faq" className="py-16 sm:py-20 bg-white border-t border-brand-mist">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-brand-navy">
              {copy.faqHeading}
            </h2>

            <div className="divide-y divide-brand-mist border-y border-brand-mist">
              {copy.faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                const panelId = `faq-panel-${idx}`;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 min-h-[52px] text-left flex items-center justify-between gap-4 hover:text-brand-ocean transition-colors"
                    >
                      <span className="text-sm sm:text-base font-medium text-brand-navy">
                        {item.q}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-4 h-4 text-zinc-600 shrink-0 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-brand-ocean" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="pb-5 pr-8 text-sm text-zinc-600 leading-relaxed"
                      >
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-mist bg-brand-canvas py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-600">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-sm text-brand-navy">Prepero</span>
            <span aria-hidden="true" className="text-brand-sand">/</span>
            <span>{copy.footerTag}</span>
          </div>
          <span>© 2026 Prepero</span>
        </div>
      </footer>
    </div>
  );
}
