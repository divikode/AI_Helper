import { useState } from "react";

const SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) resume consultant. 
The user will give you their resume and a job description.

Analyze both and return ONLY a valid JSON object with this exact structure, no markdown, no explanation, just raw JSON:

{
  "ats_score": {
    "overall": <number 0-100>,
    "breakdown": {
      "keyword_match": <number 0-100>,
      "formatting": <number 0-100>,
      "relevance": <number 0-100>
    },
    "matched_keywords": [<list of keywords from JD found in resume>],
    "missing_keywords": [<list of important JD keywords missing from resume>],
    "summary": "<2-3 sentence overall assessment>"
  },
  "rewrites": [
    {
      "section": "<e.g. Experience, Skills, Summary>",
      "original": "<exact original text from resume>",
      "improved": "<rewritten version optimized for this JD>",
      "reason": "<1 sentence explaining the change>"
    }
  ],
  "roadmap": {
    "missing_skills": [
      {
        "skill": "<skill name>",
        "priority": "<High / Medium / Low>",
        "why": "<why this skill matters for the role>"
      }
    ],
    "project_ideas": [
      {
        "title": "<project name>",
        "description": "<2-3 sentence project idea that demonstrates the missing skill>",
        "adds_to_resume_as": "<how to phrase this on a resume>"
      }
    ],
    "certifications": [
      {
        "name": "<certification name>",
        "provider": "<e.g. Google, AWS, Coursera>",
        "priority": "<High / Medium / Low>"
      }
    ]
  }
}`;

function ScoreCircle({ score, size = "lg", label }) {
  const color =
    score >= 75
      ? "#22c55e"
      : score >= 50
        ? "#f59e0b"
        : "#ef4444";
  const r = size === "lg" ? 54 : 32;
  const stroke = size === "lg" ? 8 : 5;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const dim = (r + stroke) * 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={dim} height={dim}>
        <circle
          cx={r + stroke}
          cy={r + stroke}
          r={r}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={stroke}
        />
        <circle
          cx={r + stroke}
          cy={r + stroke}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${r + stroke} ${r + stroke})`}
        />
        <text
          x={r + stroke}
          y={r + stroke}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={size === "lg" ? "22" : "13"}
          fontWeight="bold"
          fill={color}
        >
          {score}
        </text>
      </svg>
      {label && (
        <span className="text-xs text-gray-500 font-medium text-center">
          {label}
        </span>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      <p className="text-indigo-600 font-semibold text-lg">Analyzing your resume…</p>
      <p className="text-gray-400 text-sm">This may take 15–30 seconds</p>
    </div>
  );
}

function PriorityBadge({ priority }) {
  const cls =
    priority === "High"
      ? "bg-red-100 text-red-700 border border-red-200"
      : priority === "Medium"
        ? "bg-amber-100 text-amber-700 border border-amber-200"
        : "bg-green-100 text-green-700 border border-green-200";
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {priority}
    </span>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={handleCopy}
      className="text-xs px-3 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium border border-indigo-200 transition-colors"
    >
      {copied ? "✓ Copied!" : "Copy"}
    </button>
  );
}

// ─── Tab 1: ATS Score ────────────────────────────────────────────────────────
function ATSScoreTab({ data }) {
  const { overall, breakdown, matched_keywords, missing_keywords, summary } =
    data;
  return (
    <div className="space-y-8">
      {/* Scores Row */}
      <div className="flex flex-wrap items-center justify-center gap-10 bg-gray-50 rounded-2xl p-6 border border-gray-100">
        <div className="flex flex-col items-center gap-2">
          <ScoreCircle score={overall} size="lg" />
          <span className="font-bold text-gray-700 text-sm">Overall ATS Score</span>
        </div>
        <div className="w-px h-20 bg-gray-200 hidden sm:block" />
        <div className="flex gap-8 flex-wrap justify-center">
          <ScoreCircle score={breakdown.keyword_match} size="sm" label="Keyword Match" />
          <ScoreCircle score={breakdown.formatting} size="sm" label="Formatting" />
          <ScoreCircle score={breakdown.relevance} size="sm" label="Relevance" />
        </div>
      </div>

      {/* Keywords */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 rounded-xl p-5 border border-green-100">
          <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
            <span className="text-xl">✅</span> Matched Keywords
            <span className="ml-auto text-xs font-normal text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
              {matched_keywords.length}
            </span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {matched_keywords.map((kw, i) => (
              <span
                key={i}
                className="text-xs bg-green-200 text-green-900 px-2.5 py-1 rounded-full font-medium"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-red-50 rounded-xl p-5 border border-red-100">
          <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2">
            <span className="text-xl">❌</span> Missing Keywords
            <span className="ml-auto text-xs font-normal text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
              {missing_keywords.length}
            </span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {missing_keywords.map((kw, i) => (
              <span
                key={i}
                className="text-xs bg-red-200 text-red-900 px-2.5 py-1 rounded-full font-medium"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
        <h3 className="font-bold text-indigo-800 mb-2 flex items-center gap-2">
          <span>📋</span> AI Assessment
        </h3>
        <p className="text-indigo-900 text-sm leading-relaxed">{summary}</p>
      </div>
    </div>
  );
}

// ─── Tab 2: Rewrites ─────────────────────────────────────────────────────────
function RewritesTab({ rewrites }) {
  return (
    <div className="space-y-5">
      {rewrites.map((r, i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5">
            <span className="text-white font-semibold text-sm">📂 {r.section}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Original</p>
              <p className="text-gray-500 text-sm leading-relaxed">{r.original}</p>
            </div>
            <div className="p-5 bg-emerald-50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Improved</p>
                <CopyButton text={r.improved} />
              </div>
              <p className="text-emerald-900 text-sm leading-relaxed font-medium">{r.improved}</p>
            </div>
          </div>
          <div className="px-5 py-3 bg-amber-50 border-t border-amber-100">
            <p className="text-xs text-amber-800">
              <span className="font-bold">💡 Why: </span>{r.reason}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Tab 3: Roadmap ──────────────────────────────────────────────────────────
function RoadmapTab({ roadmap }) {
  const { missing_skills, project_ideas, certifications } = roadmap;
  return (
    <div className="space-y-10">
      {/* Missing Skills */}
      <section>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">🎯</span> Missing Skills
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {missing_skills.map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-gray-800 text-sm">{s.skill}</span>
                <PriorityBadge priority={s.priority} />
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">{s.why}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Project Ideas */}
      <section>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">🛠️</span> Project Ideas
        </h3>
        <div className="space-y-4">
          {project_ideas.map((p, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
            >
              <p className="font-bold text-gray-800 mb-1">{p.title}</p>
              <p className="text-gray-500 text-sm leading-relaxed mb-3">{p.description}</p>
              <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-2 flex items-start gap-2">
                <span className="text-indigo-500 text-xs font-bold mt-0.5 shrink-0">📄 Resume Line:</span>
                <p className="text-indigo-800 text-xs leading-relaxed">{p.adds_to_resume_as}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">🏅</span> Recommended Certifications
        </h3>
        <div className="space-y-3">
          {certifications.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 px-5 py-3 shadow-sm"
            >
              <span className="text-gray-400 font-bold text-sm w-5 text-center">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm truncate">{c.name}</p>
                <p className="text-gray-400 text-xs">{c.provider}</p>
              </div>
              <PriorityBadge priority={c.priority} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [apiKey] = useState("AIzaSyAnsPN3lLUN5PlHJEFnBl06sV-MwrDK4x8");
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const canAnalyze = resume.trim() && jobDesc.trim();

  const analyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const userMessage = `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDesc}\n\nAnalyze the resume against the job description and return the JSON.`;

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `${SYSTEM_PROMPT}\n\n${userMessage}` }]
          }],
          generationConfig: {
            response_mime_type: "application/json"
          }
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(
          errBody?.error?.message || `HTTP ${res.status}: ${res.statusText}`
        );
      }

      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      // Strip possible markdown code fences just in case
      const jsonStr = rawText
        .replace(/^```(?:json)?\n?/i, "")
        .replace(/\n?```$/, "")
        .trim();
      const parsed = JSON.parse(jsonStr);
      setResult(parsed);
      setActiveTab(0);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const tabs = ["📊 ATS Score", "✏️ Rewrite Suggestions", "🗺️ Upskill Roadmap"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 font-sans">
      {/* ── Header ── */}
      <header className="bg-black/30 backdrop-blur border-b border-white/10 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-lg shadow-lg">
              🎯
            </div>
            <div>
              <h1 className="text-white font-extrabold text-lg leading-none tracking-tight">
                ATS Helper
              </h1>
              <p className="text-indigo-300 text-xs">
                Powered by AI · Beat any ATS
              </p>
            </div>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* ── Input Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-indigo-200 font-semibold text-sm flex items-center gap-2">
              <span>📄</span> Your Resume
            </label>
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your full resume text here…"
              rows={14}
              className="w-full bg-white/5 border border-white/15 text-white/90 placeholder-white/25 rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400 leading-relaxed"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-indigo-200 font-semibold text-sm flex items-center gap-2">
              <span>💼</span> Job Description
            </label>
            <textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the job description here…"
              rows={14}
              className="w-full bg-white/5 border border-white/15 text-white/90 placeholder-white/25 rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400 leading-relaxed"
            />
          </div>
        </div>

        {/* ── Analyze Button ── */}
        <div className="flex justify-center">
          <button
            onClick={analyze}
            disabled={!canAnalyze || loading}
            className={`px-10 py-3.5 rounded-2xl font-bold text-base shadow-xl transition-all duration-200 ${canAnalyze && !loading
              ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-400 hover:to-violet-500 hover:shadow-indigo-500/40 hover:scale-105 active:scale-100 cursor-pointer"
              : "bg-white/10 text-white/30 cursor-not-allowed"
              }`}
          >
            {loading ? "Analyzing…" : "🚀 Analyze My Resume"}
          </button>
        </div>

        {/* ── Result Panel ── */}
        {(loading || error || result) && (
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            {loading && <Spinner />}

            {error && (
              <div className="p-8 flex flex-col items-center gap-4 text-center">
                <div className="text-5xl">⚠️</div>
                <h2 className="text-xl font-bold text-red-700">Analysis Failed</h2>
                <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-5 py-3 max-w-lg">
                  {error}
                </p>
                <button
                  onClick={analyze}
                  className="mt-2 px-6 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition"
                >
                  Retry
                </button>
              </div>
            )}

            {result && (
              <>
                {/* Tab Bar */}
                <div className="flex border-b border-gray-100 bg-gray-50">
                  {tabs.map((tab, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveTab(i)}
                      className={`flex-1 py-4 text-sm font-semibold transition-colors relative ${activeTab === i
                        ? "text-indigo-700 bg-white"
                        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                      {tab}
                      {activeTab === i && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="p-6 md:p-8">
                  {activeTab === 0 && (
                    <ATSScoreTab data={result.ats_score} />
                  )}
                  {activeTab === 1 && (
                    <RewritesTab rewrites={result.rewrites} />
                  )}
                  {activeTab === 2 && (
                    <RoadmapTab roadmap={result.roadmap} />
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <footer className="text-center text-white/20 text-xs py-8">
        AI ATS Analyzer · Built with Claude · Results are AI-generated suggestions<br />
        Copyright © 2026 Divyansh Singh. All rights reserved.
      </footer>
    </div>
  );
}
