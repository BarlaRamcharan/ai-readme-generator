"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Copy, Download, FileText, History, NotebookPen, Sparkles, Wand2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { jsPDF } from "jspdf";
import { GlassCard } from "@/components/glass-card";
import { SectionHeading } from "@/components/section-heading";
import { ThemeToggle } from "@/components/theme-toggle";
import { generateReadmeMarkdown, type ReadmeTemplate } from "@/lib/readme-generator";

type FormState = {
  repositoryName: string;
  description: string;
  techStack: string;
  features: string;
  installation: string;
  usage: string;
  license: string;
  template: ReadmeTemplate;
  includeBadges: boolean;
  includeEmoji: boolean;
  includeToc: boolean;
  includeScreenshot: boolean;
  includeContributing: boolean;
  includeTree: boolean;
};

type HistoryEntry = {
  id: string;
  repositoryName: string;
  markdown: string;
  createdAt: string;
};

const defaultForm: FormState = {
  repositoryName: "ai-readme-generator",
  description: "A modern AI-powered assistant that turns project context into a polished GitHub README in seconds.",
  techStack: "Next.js\nReact\nTypeScript\nTailwind CSS",
  features: "AI-assisted README generation\nLive markdown preview\nOne-click copy and download",
  installation: "npm install\nnpm run dev",
  usage: "Fill in your project context\nGenerate a README\nCopy or export it",
  license: "MIT",
  template: "launch",
  includeBadges: true,
  includeEmoji: true,
  includeToc: true,
  includeScreenshot: true,
  includeContributing: true,
  includeTree: true,
};

const templateCopy: Record<ReadmeTemplate, string> = {
  starter: "Starter",
  launch: "Launch",
  opensource: "Open Source",
};

const textareaFields: Array<{ key: keyof Pick<FormState, "description" | "techStack" | "features" | "installation" | "usage">; label: string; placeholder: string }> = [
  { key: "description", label: "Project description", placeholder: "What does your product do, and why is it useful?" },
  { key: "techStack", label: "Tech stack", placeholder: "List the core technologies, one per line" },
  { key: "features", label: "Features", placeholder: "Add the standout capabilities, one per line" },
  { key: "installation", label: "Installation commands", placeholder: "Provide setup commands, one per line" },
  { key: "usage", label: "Usage instructions", placeholder: "Explain how someone can use it" },
];

export default function Home() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [markdown, setMarkdown] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("readme-history");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch {
        window.localStorage.removeItem("readme-history");
      }
    }
  }, []);

  useEffect(() => {
    if (history.length) {
      window.localStorage.setItem("readme-history", JSON.stringify(history.slice(0, 6)));
    }
  }, [history]);

  const handleChange = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsGenerating(true);
    setError("");

    try {
      const response = await fetch("/api/readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json();

      if (!response.ok || payload.error) {
        throw new Error(payload.error || "Generation failed");
      }

      const generated = payload.markdown || generateReadmeMarkdown(form);
      setMarkdown(generated);
      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        repositoryName: form.repositoryName,
        markdown: generated,
        createdAt: new Date().toLocaleString(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate the README right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    const content = markdown || generateReadmeMarkdown(form);
    await navigator.clipboard.writeText(content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const handleDownload = () => {
    const content = markdown || generateReadmeMarkdown(form);
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "README.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    const content = markdown || generateReadmeMarkdown(form);
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const lines = doc.splitTextToSize(content, 500);
    doc.text(lines, 40, 40);
    doc.save("README.pdf");
  };

  const loadHistoryItem = (entry: HistoryEntry) => {
    setMarkdown(entry.markdown);
    setForm((prev) => ({ ...prev, repositoryName: entry.repositoryName }));
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(129,140,248,0.28),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.22),_transparent_35%),linear-gradient(135deg,_#f8fbff_0%,_#eef4ff_45%,_#f5f7ff_100%)] text-slate-900 transition-colors dark:bg-[radial-gradient(circle_at_top_left,_rgba(129,140,248,0.22),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(125,211,252,0.18),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_50%,_#111827_100%)] dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <motion.nav
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-4 z-20 flex items-center justify-between rounded-full border border-white/60 bg-white/70 px-4 py-3 shadow-[0_20px_70px_rgba(15,23,42,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70"
        >
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">AI README Studio</p>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Craft premium project docs</h1>
          </div>
          <ThemeToggle />
        </motion.nav>

        <main className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="relative overflow-hidden rounded-[32px] border border-white/60 bg-white/70 p-8 shadow-[0_30px_100px_rgba(15,23,42,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="absolute -left-10 top-6 h-24 w-24 rounded-full bg-cyan-400/40 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-32 w-32 rounded-full bg-fuchsia-400/30 blur-3xl" />
              <div className="relative space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
                  <Sparkles className="h-4 w-4" />
                  Premium Apple-inspired Liquid Glass UI
                </div>
                <div className="max-w-2xl space-y-4">
                  <h2 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                    Turn your project details into a stunning GitHub README with AI.
                  </h2>
                  <p className="text-lg text-slate-600 dark:text-slate-300">
                    Build polished documentation with live preview, instant copy, export to PDF, and recent history in one beautifully responsive workspace.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className="rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
                    6.5k+ README generations
                  </div>
                  <div className="rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200">
                    Vercel-ready workflow
                  </div>
                </div>
              </div>
            </motion.div>

            <GlassCard className="p-6 sm:p-8">
              <SectionHeading
                eyebrow="Build your README"
                title="Shape the story of your project"
                description="Fill in the essentials and let the AI generate a professional Markdown document in seconds."
              />
              <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <span>Repository name</span>
                    <input
                      value={form.repositoryName}
                      onChange={(event) => handleChange("repositoryName", event.target.value)}
                      className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950/70"
                      placeholder="my-portfolio"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <span>Template</span>
                    <select
                      value={form.template}
                      onChange={(event) => handleChange("template", event.target.value as ReadmeTemplate)}
                      className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950/70"
                    >
                      {Object.entries(templateCopy).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {textareaFields.map(({ key, label, placeholder }) => {
                  const value = form[key];
                  return (
                    <label key={key} className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                      <div className="flex items-center justify-between">
                        <span>{label}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{value.length} chars</span>
                      </div>
                      <textarea
                        value={value}
                        onChange={(event) => handleChange(key, event.target.value)}
                        rows={key === "description" ? 4 : 3}
                        className="min-h-[110px] w-full rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950/70"
                        placeholder={placeholder}
                      />
                    </label>
                  );
                })}

                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>License</span>
                  <input
                    value={form.license}
                    onChange={(event) => handleChange("license", event.target.value)}
                    className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700 dark:bg-slate-950/70"
                    placeholder="MIT"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["includeBadges", "GitHub badges"],
                    ["includeEmoji", "Emoji toggle"],
                    ["includeToc", "Table of contents"],
                    ["includeScreenshot", "Screenshot section"],
                    ["includeContributing", "Contributing section"],
                    ["includeTree", "Project tree"],
                  ].map(([key, label]) => {
                    const fieldKey = key as keyof Pick<FormState, "includeBadges" | "includeEmoji" | "includeToc" | "includeScreenshot" | "includeContributing" | "includeTree">;
                    return (
                      <label key={key} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950/60">
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          checked={form[fieldKey]}
                          onChange={(event) => handleChange(fieldKey, event.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-cyan-500 focus:ring-cyan-400"
                        />
                      </label>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.01] hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                >
                  {isGenerating ? "Generating your README…" : "Generate README"}
                  <Wand2 className="h-4 w-4" />
                </button>
                {error ? <p className="text-sm text-rose-500">{error}</p> : null}
              </form>
            </GlassCard>

            <GlassCard className="p-6 sm:p-8">
              <SectionHeading
                eyebrow="Extra polish"
                title="Designed for modern teams"
                description="The layout supports templates, badges, screenshots, toc, contribution guidance, and project tree generation out of the box."
              />
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: NotebookPen, title: "Live preview", text: "See your README render instantly as you refine the content." },
                  { icon: FileText, title: "Copy or export", text: "Move the result into GitHub or save it as Markdown or PDF." },
                  { icon: History, title: "History", text: "Reuse your recent generations with one click from local storage." },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-2xl border border-white/60 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-slate-900/60">
                    <Icon className="mb-3 h-5 w-5 text-cyan-500" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </section>

          <section className="space-y-6">
            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SectionHeading
                  eyebrow="Live preview"
                  title="Markdown output"
                  description="Preview the generated README and export it with a single action."
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <Copy className="h-4 w-4" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <Download className="h-4 w-4" />
                    .md
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
                  >
                    <FileText className="h-4 w-4" />
                    PDF
                  </button>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-[24px] border border-white/60 bg-slate-950/95 p-5 text-sm text-slate-200 shadow-inner dark:border-white/10">
                {isGenerating ? (
                  <div className="flex min-h-[360px] items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      className="rounded-full border-2 border-cyan-400/30 border-t-cyan-400 p-4"
                    >
                      <Sparkles className="h-6 w-6 text-cyan-300" />
                    </motion.div>
                  </div>
                ) : markdown ? (
                  <div className="prose prose-invert max-w-none prose-headings:tracking-tight prose-pre:overflow-x-auto">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 text-center text-slate-400">
                    <ArrowRight className="h-8 w-8" />
                    <p>Your generated README will appear here.</p>
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <SectionHeading
                  eyebrow="Recent generations"
                  title="Pick up where you left off"
                  description="Your last six README outputs are saved locally for quick reuse."
                />
              </div>
              <div className="mt-6 space-y-3">
                {history.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-300/70 bg-slate-50/70 p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-400">
                    Generate a README to populate your recent history.
                  </p>
                ) : (
                  history.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => loadHistoryItem(entry)}
                      className="flex w-full items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-left shadow-sm backdrop-blur transition hover:translate-y-[-1px] dark:border-white/10 dark:bg-slate-900/60"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{entry.repositoryName}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{entry.createdAt}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-500" />
                    </button>
                  ))
                )}
              </div>
            </GlassCard>
          </section>
        </main>
      </div>
    </div>
  );
}
