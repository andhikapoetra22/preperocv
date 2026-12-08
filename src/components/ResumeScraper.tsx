import React, { useState, useRef } from "react";
import { Upload, FileText, Check, Sparkles, AlertCircle, ArrowRight, Clipboard } from "lucide-react";
import { CV } from "../types";

interface ResumeScraperProps {
  onParsed: (parsedCV: CV) => void;
  onCancel?: () => void;
}

export default function ResumeScraper({ onParsed, onCancel }: ResumeScraperProps) {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [pasteText, setPasteText] = useState<string>("");
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"file" | "paste">("file");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleSelectedFile(e.target.files[0]);
    }
  };

  const handleSelectedFile = (selectedFile: File) => {
    setError(null);
    const validTypes = [
      "application/pdf",
      "text/plain",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ];

    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith(".txt")) {
      setError("Please upload a supported file: PDF, Text (.txt), PNG, or JPEG.");
      return;
    }

    if (selectedFile.size > 4.5 * 1024 * 1024) {
      setError("File is too large (maximum size is 4.5MB).");
      return;
    }

    setFile(selectedFile);
  };

  const handleScrape = async () => {
    if (mode === "file" && !file) {
      setError("Please select or drop a CV file first.");
      return;
    }
    if (mode === "paste" && !pasteText.trim()) {
      setError("Please paste your resume text first.");
      return;
    }

    setIsParsing(true);
    setError(null);
    setStatusMessage("Initializing Prepero AI Resume Architect...");

    try {
      let bodyData: any = {};

      if (mode === "file" && file) {
        if (file.type === "text/plain" || file.name.endsWith(".txt")) {
          // Read TXT file as text
          setStatusMessage("Reading text document content...");
          const text = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string || "");
            reader.onerror = (err) => reject(err);
            reader.readAsText(file);
          });
          bodyData = { text };
        } else {
          // Read PDF or Image as base64
          setStatusMessage("Converting document to multimodal data payload...");
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const resultStr = reader.result as string;
              // Extract raw base64 after the comma
              const base64 = resultStr.split(",")[1];
              resolve(base64);
            };
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(file);
          });
          bodyData = {
            fileData: base64Data,
            mimeType: file.type
          };
        }
      } else {
        bodyData = { text: pasteText };
      }

      // Stagger status updates for a high-fidelity experience
      const statusIntervals = [
        "Analyzing document layout & hierarchy...",
        "Scraping contact information and header links...",
        "Extracting professional experience history...",
        "Identifying educational records & credentials...",
        "Structuring projects & technical skills...",
        "Formatting into the clean ATS blueprint template..."
      ];

      let statusIdx = 0;
      const intervalId = setInterval(() => {
        if (statusIdx < statusIntervals.length) {
          setStatusMessage(statusIntervals[statusIdx]);
          statusIdx++;
        }
      }, 1500);

      const response = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData)
      });

      clearInterval(intervalId);

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error! status: ${response.status}`);
      }

      const parsedData = await response.json();
      
      // Inject ID and basic boilerplate
      const finalCV: CV = {
        id: Math.random().toString(36).substring(2, 9),
        name: parsedData.personalData?.fullName ? `${parsedData.personalData.fullName}'s Scraped CV` : "Scraped CV Profile",
        updatedAt: new Date().toISOString(),
        personalData: {
          fullName: parsedData.personalData?.fullName || "",
          jobTitle: parsedData.personalData?.jobTitle || "",
          email: parsedData.personalData?.email || "",
          phone: parsedData.personalData?.phone || "",
          location: parsedData.personalData?.location || "",
          website: parsedData.personalData?.website || "",
          linkedin: parsedData.personalData?.linkedin || "",
          github: parsedData.personalData?.github || ""
        },
        summary: parsedData.summary || "",
        experience: parsedData.experience || [],
        education: parsedData.education || [],
        skills: parsedData.skills || [],
        projects: parsedData.projects || [],
        certifications: parsedData.certifications || [],
        languages: parsedData.languages || []
      };

      onParsed(finalCV);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while parsing your CV. Please try copy-pasting instead.");
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="bg-white border border-brand-mist rounded-2xl p-6 space-y-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-ocean" />
            <h3 className="text-sm font-semibold text-brand-navy">AI Resume Importer</h3>
          </div>
          <p className="text-xs text-zinc-500">
            Upload an existing PDF or plain-text resume to populate your ATS template automatically.
          </p>
        </div>
        {onCancel && (
          <button 
            onClick={onCancel}
            disabled={isParsing}
            className="text-xs font-medium text-zinc-400 hover:text-zinc-700 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Mode selectors */}
      <div className="inline-flex bg-brand-mist/75 rounded-lg p-1 gap-1">
        <button
          onClick={() => { setMode("file"); setError(null); }}
          disabled={isParsing}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium transition-all ${
            mode === "file" ? "bg-white text-brand-navy shadow-2xs" : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Upload File</span>
        </button>
        <button
          onClick={() => { setMode("paste"); setError(null); }}
          disabled={isParsing}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-medium transition-all ${
            mode === "paste" ? "bg-white text-brand-navy shadow-2xs" : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Clipboard className="w-3.5 h-3.5" />
          <span>Paste Text</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200/70 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {isParsing ? (
        <div className="border border-brand-mist rounded-xl p-10 flex flex-col items-center justify-center text-center space-y-4 bg-zinc-50/50">
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-zinc-200 border-t-brand-ocean animate-spin" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-zinc-800">Processing your resume</p>
            <p className="text-xs text-brand-ocean font-medium">{statusMessage}</p>
          </div>
        </div>
      ) : mode === "file" ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
            dragActive
              ? "border-brand-ocean bg-brand-ocean-soft"
              : file
              ? "border-emerald-400 bg-emerald-50/20"
              : "border-zinc-300 hover:border-brand-ocean/50 bg-zinc-50/40"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.txt,.png,.jpeg,.jpg"
            className="hidden"
          />

          {file ? (
            <div className="space-y-2.5">
              <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-navy">{file.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to parse</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="text-xs font-medium text-brand-navy hover:underline"
              >
                Choose another file
              </button>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 bg-white border border-zinc-200 rounded-full flex items-center justify-center text-zinc-600 shadow-2xs">
                <Upload className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-800">Click to upload or drag & drop</p>
                <p className="text-xs text-zinc-400">PDF, TXT, PNG, or JPG (up to 4.5 MB)</p>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-700">Resume Content</label>
          <textarea
            placeholder="Paste your raw resume text here..."
            rows={8}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            className="w-full bg-white rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-ocean focus:ring-2 focus:ring-brand-ocean/15 focus:outline-hidden transition-all"
          />
        </div>
      )}

      {!isParsing && (file || (mode === "paste" && pasteText.trim())) && (
        <div className="flex justify-end pt-1">
          <button
            onClick={handleScrape}
            className="flex items-center gap-1.5 bg-brand-navy hover:bg-brand-navy-hover text-white font-medium px-4 py-2.5 rounded-lg text-[13px] transition-colors"
          >
            <span>Scan & Populate Profile</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
