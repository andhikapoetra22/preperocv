import React, { createContext, useContext, useState, useEffect } from "react";

export type Lang = "en" | "id";

const translations = {
  en: {
    // Groups & Nav
    "group.workspace": "Workspace",
    "group.copilot": "AI Copilot",
    "group.pipeline": "Pipeline",
    "nav.dashboard": "Overview",
    "nav.editor": "Resume Architect",
    "nav.tailor": "AI CV Matching",
    "nav.cover-letter": "Cover Letters",
    "nav.proposals": "Upwork Proposals",
    "nav.tracker": "Job Tracker",
    "nav.interview": "Mock Interviews",

    // App Shell
    "app.subtitle": "Career OS",
    "app.atsEngine": "ATS Engine",
    "app.active": "Active",
    "app.storage": "Storage",
    "app.cloudSync": "Cloud Sync",
    "app.localBrowser": "Local Browser",
    "app.local": "Local",
    "app.activeCv": "Active CV:",
    "app.cvShort": "CV:",
    "app.untitledProfile": "Untitled Profile",
    "app.syncing": "Syncing",
    "app.synced": "Synced",
    "app.syncError": "Sync Error",
    "app.signIn": "Sign in",
    "app.signedInAs": "Signed in as",
    "app.signOut": "Sign out",
    "app.collapseSidebar": "Collapse sidebar",
    "app.expandSidebar": "Expand sidebar",
    "app.footerCopy": "© 2026 Prepero · Career Copilot & ATS Architect",
    "app.clientPrivacy": "Client-Side Privacy",
    "app.atsStandard": "ATS Standard",

    // Login
    "login.tagline": "Career Copilot & ATS Architect",
    "login.title": "Sign in to your workspace",
    "login.subtitle": "Real-time ATS scoring, cloud sync, and tailored career tools.",
    "login.googleBtn": "Sign in with Google",
    "login.connecting": "Connecting to Google...",
    "login.guestBtn": "Continue as Guest",
    "login.guestNote": "If you continue as a guest, your progress will be lost when you close this window. Sign in with Google to save your work.",
    "login.trust": "Secure Google OAuth · Client-Side Privacy",

    // Dashboard
    "dash.title": "Workspace Overview",
    "dash.subtitle": "Manage resume versions, monitor ATS readiness, and launch career tools.",
    "dash.importCv": "Import CV",
    "dash.matchJob": "Match Job",
    "dash.newResume": "New Resume",
    "dash.kpiVersions": "Resume Versions",
    "dash.kpiActive": "Active:",
    "dash.kpiReadiness": "Profile Readiness",
    "dash.readyAts": "Ready for ATS applications",
    "dash.addMoreDetails": "Add more details in Architect",
    "dash.kpiKeywords": "ATS Keywords",
    "dash.acrossRoles": "Across {n} listed work roles",
    "dash.kpiPipeline": "Job Pipeline",
    "dash.interviews": "interviews",
    "dash.viewTracker": "View application tracker",
    "dash.tool.tailor.title": "AI CV Matching",
    "dash.tool.tailor.desc": "Score ATS fit & inject missing keywords",
    "dash.tool.cover.title": "Cover Letters",
    "dash.tool.cover.desc": "Generate industry-tailored pitches",
    "dash.tool.proposals.title": "Upwork Proposals",
    "dash.tool.proposals.desc": "Draft high-conversion freelance bids",
    "dash.tool.interview.title": "Mock Interviews",
    "dash.tool.interview.desc": "Rehearse role-specific Q&A live",
    "dash.versionsTitle": "Resume Versions",
    "dash.profileSingular": "profile",
    "dash.profilePlural": "profiles",
    "dash.noTargetTitle": "No target job title",
    "dash.noSummary": "No professional summary added yet.",
    "dash.roleSingular": "role",
    "dash.rolePlural": "roles",
    "dash.keywords": "keywords",
    "dash.open": "Open",
    "dash.select": "Select",
    "dash.deleteTitle": "Delete resume version?",
    "dash.deleteConfirm": "Are you sure you want to permanently delete",
    "dash.deleteWarn": "This action cannot be undone. All edits and optimizations saved to this profile will be lost.",
    "dash.cancel": "Cancel",
    "dash.deleteBtn": "Delete Version",

    // CV Form & Preview
    "cv.tab.personal": "Contact Details",
    "cv.tab.summary": "Summary",
    "cv.tab.experience": "Experience",
    "cv.tab.education": "Education",
    "cv.tab.skills": "Skills",
    "cv.tab.projects": "Projects",
    "cv.tab.certifications": "Certifications",
    "cv.tab.languages": "Languages",
    "cv.tab.achievements": "Achievements",
    "cv.tab.organizations": "Organizations",
    "cv.tab.ordering": "Section Order",
    "cv.importTitle": "Import from an existing resume",
    "cv.importDesc": "Upload a PDF or paste raw text to populate your template automatically.",
    "cv.importBtn": "Import CV",
    "cv.hideImporter": "Hide Importer",
    "cv.contactTitle": "Contact Information",
    "cv.contactDesc": "This forms the header of your ATS-friendly resume. Ensure contact info is clear and standard.",
    "cv.fullName": "Full Name",
    "cv.targetJobTitle": "Target Job Title",
    "cv.email": "Email Address",
    "cv.phone": "Phone Number",
    "cv.location": "Location",
    "cv.website": "Personal Website / Portfolio",
    "cv.linkedin": "LinkedIn URL",
    "cv.github": "GitHub URL",
    "cv.previewTitle": "Live ATS Preview",
    "cv.fit": "Fit",
    "cv.exportPdf": "Export PDF",
    "cv.page": "Page",
    "cv.pages": "Pages",

    // AI Tailor
    "tailor.title": "AI ATS Matcher & Grader",
    "tailor.subtitle": "Audit resume structure, measure keyword alignment against job postings, and apply improvements live.",
    "tailor.tabGrading": "1. CV Grading",
    "tailor.tabMatching": "2. Job Matching",
    "tailor.activeProfile": "Active Profile",
    "tailor.dropPrompt": "Click to upload or drag & drop a CV",
    "tailor.dropHint": "PDF, TXT, PNG, or JPG (up to 4.5 MB)",
    "tailor.readyAuditTitle": "Ready to audit your resume?",
    "tailor.readyAuditDesc": "Evaluates ATS structure, action verbs, quantifiable impact, and section compliance.",
    "tailor.runAudit": "Run ATS Diagnostic",
    "tailor.overallScore": "Overall ATS Score",
    "tailor.expImpact": "Experience Impact",
    "tailor.strongGrade": "Strong Grade",
    "tailor.solidBaseline": "Solid Baseline",
    "tailor.needsOpt": "Needs Optimization",
    "tailor.metricsVerified": "Metrics Verified",
    "tailor.addQuantifiers": "Add Quantifiers",
    "tailor.strengthenBullets": "Strengthen Bullets",
    "tailor.overallAssessment": "Overall Assessment",
    "tailor.workExpImprovements": "Work Experience Improvements",
    "tailor.originalBullet": "Original Bullet",
    "tailor.suggestedRewrite": "Suggested Rewrite",
    "tailor.otherSections": "Other Sections",
    "tailor.apply": "Apply",
    "tailor.applied": "Applied",
    "tailor.reAudit": "Re-run ATS Diagnostic",
    "tailor.targetJobDetails": "Target Job Details",
    "tailor.hide": "Hide",
    "tailor.editRerun": "Edit & Re-run",
    "tailor.jobUrl": "Job Posting URL",
    "tailor.scrape": "Scrape",
    "tailor.scraping": "Scraping...",
    "tailor.scrapeNote": "Some job boards block scraping; you can always paste the description below.",
    "tailor.jobDescLabel": "Job Description & Requirements",
    "tailor.jobDescPlaceholder": "Paste the full job requirements, technologies, and qualifications here...",
    "tailor.customDirLabel": "Custom Tailoring Directions (Optional)",
    "tailor.customDirPlaceholder": "e.g. Highlight transition into engineering or emphasize cloud leadership...",
    "tailor.analyzeBtn": "Analyze & Match with CV",
    "tailor.analyzingBtn": "Analyzing alignment...",
    "tailor.noMatchTitle": "No job match loaded yet",
    "tailor.noMatchDesc": "Paste a job description above and run matching to see missing keywords and tailored suggestions.",
    "tailor.matchScore": "ATS Match Score",
    "tailor.applyChecked": "Apply Checked",
    "tailor.matchedKw": "Matched Keywords",
    "tailor.missingKw": "Missing Keywords",
    "tailor.alignmentSummary": "Alignment Summary",
    "tailor.optSuggestions": "Optimization Suggestions",
    "tailor.original": "Original",
    "tailor.suggested": "Suggested",
    "tailor.whyHelps": "Why this helps",

    // Cover Letter
    "cover.title": "Cover Letter Writer",
    "cover.subtitle": "Choose an industry tone, paste a job description, and generate a tailored cover letter grounded in your CV.",
    "cover.source": "Source:",
    "cover.configTitle": "Letter Configuration",
    "cover.cvSynced": "CV Synced",
    "cover.industryLabel": "Target Industry Tone",
    "cover.urlLabel": "Job Link / URL",
    "cover.descLabel": "Job Description",
    "cover.descPlaceholder": "Paste the target job description requirements here...",
    "cover.customLabel": "Custom Directions (Optional)",
    "cover.optional": "Optional",
    "cover.customPlaceholder": "e.g. Highlight transferable skills, explain a career transition, or keep the tone concise...",
    "cover.generateBtn": "Generate Cover Letter",
    "cover.generatingBtn": "Generating cover letter...",
    "cover.emptyTitle": "No cover letter drafted yet",
    "cover.emptyDesc": "Paste a job description in the form, choose an industry tone, and generate a tailored pitch.",
    "cover.copy": "Copy",
    "cover.copied": "Copied",
    "cover.download": "Download",
    "cover.tipsTitle": "Application Strategy Tips",

    // Proposals
    "prop.title": "Freelance Proposal Writer",
    "prop.subtitle": "Turn Upwork briefs or Fiverr inquiries into concise, high-conversion proposals tailored to your CV.",
    "prop.configTitle": "Proposal Configuration",
    "prop.platform": "Platform",
    "prop.upworkBid": "Upwork Bid",
    "prop.fiverrOffer": "Fiverr Offer",
    "prop.descLabel": "Project / Gig Description",
    "prop.descPlaceholder": "Paste the client's project brief, requirements, or direct inquiry...",
    "prop.customLabel": "Custom Directions",
    "prop.customPlaceholder": "e.g. Keep under 1200 characters, emphasize e-commerce experience, or offer a quick intro call...",
    "prop.generateBtn": "Generate Proposal",
    "prop.generatingBtn": "Drafting proposal...",
    "prop.emptyTitle": "No proposal generated yet",
    "prop.emptyDesc": "Paste an Upwork brief or Fiverr inquiry in the form to generate a tailored pitch.",
    "prop.hook": "Opening Hook",
    "prop.questions": "Screening Questions to Ask",
    "prop.tips": "Strategy Tips for",

    // Job Tracker
    "tracker.title": "Job Applications Tracker",
    "tracker.subtitle": "Track recruitment stages, organize links, and launch tailored mock interviews for any role.",
    "tracker.addApp": "Add Application",
    "tracker.totalTracked": "Total Tracked",
    "tracker.activeInterviews": "Active Interviews",
    "tracker.offersReceived": "Offers Received",
    "tracker.searchPlaceholder": "Search by company, position, or notes...",
    "tracker.board": "Board",
    "tracker.table": "Table",
    "tracker.filters": "Filters",
    "tracker.allStatuses": "All Statuses",
    "tracker.allTypes": "All Job Types",
    "tracker.allArrangements": "All Arrangements",
    "tracker.reset": "Reset",
    "tracker.colPosition": "Position & Company",
    "tracker.colDate": "Date Applied",
    "tracker.colPortal": "Job Portal",
    "tracker.colLocation": "Location",
    "tracker.colType": "Type & Work",
    "tracker.colStatus": "Status",
    "tracker.colActions": "Actions",
    "tracker.practiceAi": "Practice AI",

    // Interview Prep
    "interview.title": "Mock Interview Simulator",
    "interview.subtitle": "Practice role-specific behavioral and technical questions via voice or text with instant coaching feedback.",
    "interview.profile": "Profile:",
    "interview.jobDescLabel": "Target Job Posting Description",
    "interview.jobDescHint": "Questions are tailored to match these requirements and your active CV.",
    "interview.jobDescPlaceholder": "Paste the target job requirements or responsibilities here...",
    "interview.startBtn": "Begin Mock Interview",

    // Resume Scraper
    "scraper.title": "AI Resume Importer",
    "scraper.subtitle": "Upload an existing PDF or plain-text resume to populate your ATS template automatically.",
    "scraper.uploadFile": "Upload File",
    "scraper.pasteText": "Paste Text",
    "scraper.pasteLabel": "Resume Content",
    "scraper.pastePlaceholder": "Paste your raw resume text here...",
    "scraper.scanBtn": "Scan & Populate Profile",

    // Progress Bar
    "progress.left": "~{s}s left",
    "progress.finalizing": "Finalizing...",
    "progress.step": "Step {current} of {total}",
    "progress.powered": "Powered by Gemini"
  },
  id: {
    // Groups & Nav
    "group.workspace": "Ruang Kerja",
    "group.copilot": "AI Kopilot",
    "group.pipeline": "Lamaran",
    "nav.dashboard": "Ringkasan",
    "nav.editor": "Arsitek CV",
    "nav.tailor": "Pencocokan CV AI",
    "nav.cover-letter": "Surat Lamaran",
    "nav.proposals": "Proposal Upwork",
    "nav.tracker": "Pelacak Lamaran",
    "nav.interview": "Simulasi Wawancara",

    // App Shell
    "app.subtitle": "Career OS",
    "app.atsEngine": "Mesin ATS",
    "app.active": "Aktif",
    "app.storage": "Penyimpanan",
    "app.cloudSync": "Sinkron Cloud",
    "app.localBrowser": "Browser Lokal",
    "app.local": "Lokal",
    "app.activeCv": "CV Aktif:",
    "app.cvShort": "CV:",
    "app.untitledProfile": "Profil Tanpa Judul",
    "app.syncing": "Menyinkronkan",
    "app.synced": "Tersinkron",
    "app.syncError": "Gagal Sinkron",
    "app.signIn": "Masuk",
    "app.signedInAs": "Masuk sebagai",
    "app.signOut": "Keluar",
    "app.collapseSidebar": "Ciutkan sidebar",
    "app.expandSidebar": "Luaskan sidebar",
    "app.footerCopy": "© 2026 Prepero · Career Copilot & Arsitek ATS",
    "app.clientPrivacy": "Privasi Sisi Klien",
    "app.atsStandard": "Standar ATS",

    // Login
    "login.tagline": "Career Copilot & Arsitek ATS",
    "login.title": "Masuk ke ruang kerja Anda",
    "login.subtitle": "Skor ATS real-time, sinkronisasi cloud, dan alat karier berbasis AI.",
    "login.googleBtn": "Masuk dengan Google",
    "login.connecting": "Menghubungkan ke Google...",
    "login.guestBtn": "Lanjutkan sebagai Tamu",
    "login.guestNote": "Jika Anda melanjutkan sebagai tamu, progres Anda akan hilang saat jendela ditutup. Masuk dengan Google untuk menyimpan pekerjaan Anda.",
    "login.trust": "Google OAuth Aman · Privasi Sisi Klien",

    // Dashboard
    "dash.title": "Ringkasan Ruang Kerja",
    "dash.subtitle": "Kelola versi CV, pantau kesiapan ATS, dan akses seluruh alat karier Anda.",
    "dash.importCv": "Impor CV",
    "dash.matchJob": "Cocokkan Lowongan",
    "dash.newResume": "CV Baru",
    "dash.kpiVersions": "Versi CV",
    "dash.kpiActive": "Aktif:",
    "dash.kpiReadiness": "Kesiapan Profil",
    "dash.readyAts": "Siap untuk lamaran ATS",
    "dash.addMoreDetails": "Lengkapi detail di Arsitek CV",
    "dash.kpiKeywords": "Kata Kunci ATS",
    "dash.acrossRoles": "Dari {n} pengalaman kerja",
    "dash.kpiPipeline": "Pipeline Lamaran",
    "dash.interviews": "wawancara",
    "dash.viewTracker": "Lihat pelacak lamaran",
    "dash.tool.tailor.title": "Pencocokan CV AI",
    "dash.tool.tailor.desc": "Ukur skor ATS & tambahkan kata kunci penting",
    "dash.tool.cover.title": "Surat Lamaran",
    "dash.tool.cover.desc": "Buat surat lamaran sesuai industri tujuan",
    "dash.tool.proposals.title": "Proposal Upwork",
    "dash.tool.proposals.desc": "Susun penawaran freelance yang menarik klien",
    "dash.tool.interview.title": "Simulasi Wawancara",
    "dash.tool.interview.desc": "Latihan tanya jawab sesuai posisi secara langsung",
    "dash.versionsTitle": "Daftar Versi CV",
    "dash.profileSingular": "profil",
    "dash.profilePlural": "profil",
    "dash.noTargetTitle": "Belum ada posisi target",
    "dash.noSummary": "Belum ada ringkasan profesional.",
    "dash.roleSingular": "peran",
    "dash.rolePlural": "peran",
    "dash.keywords": "kata kunci",
    "dash.open": "Buka",
    "dash.select": "Pilih",
    "dash.deleteTitle": "Hapus versi CV?",
    "dash.deleteConfirm": "Apakah Anda yakin ingin menghapus permanen",
    "dash.deleteWarn": "Tindakan ini tidak dapat dibatalkan. Semua perubahan pada profil ini akan hilang.",
    "dash.cancel": "Batal",
    "dash.deleteBtn": "Hapus Versi",

    // CV Form & Preview
    "cv.tab.personal": "Kontak",
    "cv.tab.summary": "Ringkasan",
    "cv.tab.experience": "Pengalaman",
    "cv.tab.education": "Pendidikan",
    "cv.tab.skills": "Keahlian",
    "cv.tab.projects": "Proyek",
    "cv.tab.certifications": "Sertifikasi",
    "cv.tab.languages": "Bahasa",
    "cv.tab.achievements": "Prestasi",
    "cv.tab.organizations": "Organisasi",
    "cv.tab.ordering": "Urutan Bagian",
    "cv.importTitle": "Impor dari CV yang sudah ada",
    "cv.importDesc": "Unggah file PDF atau tempel teks mentah untuk mengisi template secara otomatis.",
    "cv.importBtn": "Impor CV",
    "cv.hideImporter": "Tutup Impor",
    "cv.contactTitle": "Informasi Kontak",
    "cv.contactDesc": "Bagian ini menjadi header CV ATS Anda. Pastikan data kontak jelas dan standar.",
    "cv.fullName": "Nama Lengkap",
    "cv.targetJobTitle": "Posisi Target",
    "cv.email": "Alamat Email",
    "cv.phone": "Nomor Telepon",
    "cv.location": "Lokasi",
    "cv.website": "Website / Portofolio",
    "cv.linkedin": "URL LinkedIn",
    "cv.github": "URL GitHub",
    "cv.previewTitle": "Pratinjau ATS Langsung",
    "cv.fit": "Pas",
    "cv.exportPdf": "Ekspor PDF",
    "cv.page": "Halaman",
    "cv.pages": "Halaman",

    // AI Tailor
    "tailor.title": "Pencocokan & Penilaian ATS AI",
    "tailor.subtitle": "Audit struktur CV, ukur kecocokan kata kunci dengan lowongan, dan terapkan perbaikan langsung.",
    "tailor.tabGrading": "1. Penilaian CV",
    "tailor.tabMatching": "2. Pencocokan Lowongan",
    "tailor.activeProfile": "Profil Aktif",
    "tailor.dropPrompt": "Klik untuk unggah atau seret file CV",
    "tailor.dropHint": "PDF, TXT, PNG, atau JPG (maks 4.5 MB)",
    "tailor.readyAuditTitle": "Siap mengaudit CV Anda?",
    "tailor.readyAuditDesc": "Mengevaluasi struktur ATS, kata kerja berdampak, metrik terukur, dan kelengkapan bagian.",
    "tailor.runAudit": "Jalankan Diagnostik ATS",
    "tailor.overallScore": "Skor ATS Keseluruhan",
    "tailor.expImpact": "Dampak Pengalaman",
    "tailor.strongGrade": "Sangat Baik",
    "tailor.solidBaseline": "Cukup Baik",
    "tailor.needsOpt": "Perlu Optimasi",
    "tailor.metricsVerified": "Metrik Terverifikasi",
    "tailor.addQuantifiers": "Tambahkan Angka Terukur",
    "tailor.strengthenBullets": "Perkuat Poin Pengalaman",
    "tailor.overallAssessment": "Penilaian Keseluruhan",
    "tailor.workExpImprovements": "Perbaikan Poin Pengalaman Kerja",
    "tailor.originalBullet": "Poin Asli",
    "tailor.suggestedRewrite": "Saran Penulisan Ulang",
    "tailor.otherSections": "Bagian Lainnya",
    "tailor.apply": "Terapkan",
    "tailor.applied": "Diterapkan",
    "tailor.reAudit": "Audit Ulang CV",
    "tailor.targetJobDetails": "Detail Lowongan Target",
    "tailor.hide": "Sembunyikan",
    "tailor.editRerun": "Ubah & Analisis Ulang",
    "tailor.jobUrl": "URL Lowongan Kerja",
    "tailor.scrape": "Ambil",
    "tailor.scraping": "Mengambil...",
    "tailor.scrapeNote": "Beberapa situs memblokir pengambilan otomatis; Anda selalu bisa menempelkan deskripsi di bawah.",
    "tailor.jobDescLabel": "Deskripsi & Persyaratan Lowongan",
    "tailor.jobDescPlaceholder": "Tempel deskripsi lowongan, teknologi yang dibutuhkan, dan kualifikasi di sini...",
    "tailor.customDirLabel": "Arahan Penyesuaian Khusus (Opsional)",
    "tailor.customDirPlaceholder": "cth. Tonjolkan transisi karier ke bidang engineering atau kepemimpinan cloud...",
    "tailor.analyzeBtn": "Analisis & Cocokkan dengan CV",
    "tailor.analyzingBtn": "Menganalisis kecocokan...",
    "tailor.noMatchTitle": "Belum ada hasil pencocokan",
    "tailor.noMatchDesc": "Tempel deskripsi lowongan di atas lalu jalankan analisis untuk melihat kata kunci yang kurang dan saran perbaikan.",
    "tailor.matchScore": "Skor Kecocokan ATS",
    "tailor.applyChecked": "Terapkan Terpilih",
    "tailor.matchedKw": "Kata Kunci Cocok",
    "tailor.missingKw": "Kata Kunci Kurang",
    "tailor.alignmentSummary": "Ringkasan Kecocokan",
    "tailor.optSuggestions": "Usulan Optimasi",
    "tailor.original": "Asli",
    "tailor.suggested": "Saran AI",
    "tailor.whyHelps": "Mengapa ini membantu",

    // Cover Letter
    "cover.title": "Pembuat Surat Lamaran",
    "cover.subtitle": "Pilih nada industri, tempel deskripsi lowongan, dan buat surat lamaran yang selaras dengan CV Anda.",
    "cover.source": "Sumber:",
    "cover.configTitle": "Konfigurasi Surat",
    "cover.cvSynced": "CV Tersinkron",
    "cover.industryLabel": "Nada Industri Target",
    "cover.urlLabel": "Tautan Lowongan / URL",
    "cover.descLabel": "Deskripsi Lowongan",
    "cover.descPlaceholder": "Tempel persyaratan dan deskripsi lowongan di sini...",
    "cover.customLabel": "Arahan Khusus (Opsional)",
    "cover.optional": "Opsional",
    "cover.customPlaceholder": "cth. Tonjolkan pengalaman relevan, jelaskan transisi karier, atau buat nada lebih ringkas...",
    "cover.generateBtn": "Buat Surat Lamaran",
    "cover.generatingBtn": "Menyusun surat lamaran...",
    "cover.emptyTitle": "Belum ada surat lamaran",
    "cover.emptyDesc": "Tempel deskripsi lowongan pada formulir, pilih industri, lalu klik buat untuk menyusun surat lamaran.",
    "cover.copy": "Salin",
    "cover.copied": "Tersalin",
    "cover.download": "Unduh",
    "cover.tipsTitle": "Tips Strategi Lamaran",

    // Proposals
    "prop.title": "Pembuat Proposal Freelance",
    "prop.subtitle": "Ubah brief Upwork atau permintaan Fiverr menjadi proposal ringkas dan meyakinkan sesuai CV Anda.",
    "prop.configTitle": "Konfigurasi Proposal",
    "prop.platform": "Platform",
    "prop.upworkBid": "Penawaran Upwork",
    "prop.fiverrOffer": "Penawaran Fiverr",
    "prop.descLabel": "Deskripsi Proyek / Gig",
    "prop.descPlaceholder": "Tempel brief proyek klien, persyaratan teknis, atau pesan langsung...",
    "prop.customLabel": "Arahan Khusus",
    "prop.customPlaceholder": "cth. Maksimal 1200 karakter, tekankan proyek e-commerce, atau tawarkan diskusi singkat...",
    "prop.generateBtn": "Buat Proposal",
    "prop.generatingBtn": "Menyusun proposal...",
    "prop.emptyTitle": "Belum ada proposal dibuat",
    "prop.emptyDesc": "Tempel brief Upwork atau permintaan Fiverr pada formulir untuk membuat proposal.",
    "prop.hook": "Kalimat Pembuka",
    "prop.questions": "Pertanyaan Pembuka untuk Klien",
    "prop.tips": "Tips Strategi untuk",

    // Job Tracker
    "tracker.title": "Pelacak Lamaran Kerja",
    "tracker.subtitle": "Pantau tahapan rekrutmen, rapikan tautan lowongan, dan mulai latihan wawancara untuk setiap posisi.",
    "tracker.addApp": "Tambah Lamaran",
    "tracker.totalTracked": "Total Dilacak",
    "tracker.activeInterviews": "Wawancara Aktif",
    "tracker.offersReceived": "Penawaran Diterima",
    "tracker.searchPlaceholder": "Cari perusahaan, posisi, atau catatan...",
    "tracker.board": "Papan",
    "tracker.table": "Tabel",
    "tracker.filters": "Filter",
    "tracker.allStatuses": "Semua Status",
    "tracker.allTypes": "Semua Tipe Kerja",
    "tracker.allArrangements": "Semua Sistem Kerja",
    "tracker.reset": "Reset",
    "tracker.colPosition": "Posisi & Perusahaan",
    "tracker.colDate": "Tanggal Lamar",
    "tracker.colPortal": "Portal",
    "tracker.colLocation": "Lokasi",
    "tracker.colType": "Tipe & Sistem",
    "tracker.colStatus": "Status",
    "tracker.colActions": "Aksi",
    "tracker.practiceAi": "Latihan AI",

    // Interview Prep
    "interview.title": "Simulasi Wawancara AI",
    "interview.subtitle": "Latihan pertanyaan behavioral dan teknis sesuai posisi lewat suara atau teks dengan umpan balik langsung.",
    "interview.profile": "Profil:",
    "interview.jobDescLabel": "Deskripsi Lowongan Target",
    "interview.jobDescHint": "Pertanyaan disesuaikan dengan kebutuhan lowongan dan CV aktif Anda.",
    "interview.jobDescPlaceholder": "Tempel persyaratan atau tanggung jawab pekerjaan di sini...",
    "interview.startBtn": "Mulai Simulasi Wawancara",

    // Resume Scraper
    "scraper.title": "Impor CV Berbasis AI",
    "scraper.subtitle": "Unggah file PDF atau teks mentah CV Anda untuk mengisi template ATS secara otomatis.",
    "scraper.uploadFile": "Unggah File",
    "scraper.pasteText": "Tempel Teks",
    "scraper.pasteLabel": "Isi CV",
    "scraper.pastePlaceholder": "Tempel teks CV mentah Anda di sini...",
    "scraper.scanBtn": "Pindai & Isi Profil",

    // Progress Bar
    "progress.left": "~{s} dtk tersisa",
    "progress.finalizing": "Menyelesaikan...",
    "progress.step": "Langkah {current} dari {total}",
    "progress.powered": "Didukung Gemini"
  }
} as const;

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem("prepero_lang");
      if (saved === "id" || saved === "en") return saved;
    } catch {}
    return "en";
  });

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("prepero_lang", next);
    } catch {}
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: TranslationKey, vars?: Record<string, string | number>): string => {
    let text: string = translations[lang][key] || translations.en[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replace(`{${k}}`, String(v));
      }
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  return (
    <div
      className="inline-flex items-center bg-brand-canvas border border-brand-mist rounded-lg p-0.5 gap-0.5 shrink-0"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
          lang === "en"
            ? "bg-brand-navy text-white shadow-2xs"
            : "text-zinc-500 hover:text-brand-navy"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("id")}
        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
          lang === "id"
            ? "bg-brand-navy text-white shadow-2xs"
            : "text-zinc-500 hover:text-brand-navy"
        }`}
      >
        ID
      </button>
    </div>
  );
}
