"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Activity, CheckCircle2, AlertCircle, Brain, GitBranch, Search,
  LayoutDashboard, Shield, ArrowRight, Database, Cpu, Zap,
  SortAsc, RefreshCw, ChevronDown, Code2, Server, Globe, Bot
} from "lucide-react";

interface LandingPageProps {
  onStart: (track?: string) => void;
}

interface HealthStatus {
  api: string;
  llm_engine: string;
  model?: string;
  error?: string;
}

function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count}{suffix}</span>;
}

function ArchNode({ label, sub, icon: Icon, status, color }: {
  label: string; sub: string; icon: React.ElementType;
  status?: "online" | "offline" | "static"; color: string;
}) {
  const dot = status === "online" ? "bg-emerald-400" : status === "offline" ? "bg-red-400" : "bg-[#8B8CA8]";
  return (
    <div className="relative flex flex-col items-center gap-2 bg-[#171B2E] rounded-2xl p-5 w-32 shadow-lg" style={{ border: `1px solid ${color}33` }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}22` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <span className="text-xs font-display text-[#E8E6F0] text-center leading-tight">{label}</span>
      <span className="text-[10px] font-mono text-[#8B8CA8] text-center">{sub}</span>
      {status && (
        <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${dot} ${status === "online" ? "animate-pulse" : ""}`} />
      )}
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex items-center">
      <div className="w-8 h-px bg-gradient-to-r from-[#5B8DEF50] to-[#E8A33D50]" />
      <div className="w-0 h-0 border-t-[5px] border-b-[5px] border-l-[8px] border-transparent border-l-[#E8A33D99]" />
    </div>
  );
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
        const res = await fetch(`${baseUrl}/health`);
        setHealth(await res.json());
      } catch {
        setHealth({ api: "offline", llm_engine: "offline", error: "Backend unreachable" });
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const llmOnline = health?.llm_engine === "online";
  const apiOnline = health?.api === "online";

  return (
    <div className="min-h-screen bg-bg-main text-text-primary font-sans overflow-x-hidden">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-bg-main/80 backdrop-blur-md border-b border-surface">
        <div className="font-display text-2xl font-bold tracking-wide">
          KAKSH<span className="text-accent-amber">A</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-text-muted">
          <a href="#how-it-works" className="hover:text-text-primary transition-colors">How it Works</a>
          <a href="#architecture" className="hover:text-text-primary transition-colors">Architecture</a>
          <a href="#features" className="hover:text-text-primary transition-colors">Features</a>
          <a href="#tracks" className="hover:text-text-primary transition-colors">Tracks</a>
        </div>
        <div className="flex items-center gap-2 bg-surface border border-surface/50 px-3 py-1.5 rounded-full text-xs font-mono">
          <span className={`w-2 h-2 rounded-full inline-block ${!health ? "bg-[#8B8CA8] animate-pulse" : apiOnline && llmOnline ? "bg-emerald-400 animate-pulse" : "bg-accent-amber"}`} />
          <span className="text-text-muted">
            {!health ? "Checking..." : apiOnline && llmOnline ? "All systems online" : "Partial systems"}
          </span>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-accent-blue/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-accent-amber/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full bg-accent-blue/5 blur-[90px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl flex flex-col items-center space-y-8">
          <div className="flex items-center gap-2 border border-accent-blue/30 bg-accent-blue/5 px-4 py-1.5 rounded-full text-xs font-mono text-accent-blue uppercase tracking-widest">
            <Zap className="w-3 h-3" />
            AI-Powered · Deterministic Gap Analysis · Adaptive Learning
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight">
            Every learner needs a<br />
            <span className="italic text-accent-blue">different</span>{" "}
            <span className="text-accent-amber">path</span>
          </h1>

          <p className="text-text-muted text-lg md:text-xl max-w-2xl leading-relaxed">
            KAKSHA analyzes your background, maps your skill gaps against a curated taxonomy,
            and constructs a personalized learning roadmap powered by{" "}
            <span className="text-text-primary font-semibold">Groq LLM inference</span> and{" "}
            <span className="text-text-primary font-semibold">pgvector retrieval</span>.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${apiOnline ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" : "border-red-500/30 bg-red-500/5 text-red-400"}`}>
              <Server className="w-3 h-3" />API: {health?.api ?? "..."}
            </div>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${llmOnline ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" : "border-accent-amber/30 bg-accent-amber/5 text-accent-amber"}`}>
              <Brain className="w-3 h-3" />Inference: {health?.llm_engine ?? "..."}
            </div>
            {health?.model && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-accent-blue/30 bg-accent-blue/5 text-accent-blue">
                <Cpu className="w-3 h-3" />{health.model}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center pt-4">
            <button
              onClick={() => onStart()}
              className="group flex items-center gap-2 bg-accent-amber text-bg-main font-semibold text-base px-8 py-4 rounded-full shadow-xl hover:brightness-110 transition-all duration-200 cursor-pointer"
            >
              Start your path
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a href="#how-it-works" className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm">
              See how it works <ChevronDown className="w-4 h-4 animate-bounce" />
            </a>
          </div>
        </div>

        {/* Path motif */}
        <div className="relative z-10 w-full max-w-4xl mt-16 opacity-50">
          <svg viewBox="0 0 900 120" className="w-full" preserveAspectRatio="xMidYMid meet">
            <path d="M 50 60 Q 200 20 350 60 T 650 60 T 850 40" fill="none" stroke="#5B8DEF" strokeWidth="2" strokeDasharray="6 6" />
            {[
              { x: 50, label: "you" }, { x: 200, label: "profile" }, { x: 350, label: "gaps" },
              { x: 500, label: "resources" }, { x: 650, label: "sequence" }, { x: 850, label: "path" }
            ].map(({ x, label }, i) => (
              <g key={i} transform={`translate(${x}, 60)`}>
                <circle cx="0" cy="0" r="7" fill={i === 5 ? "#0F1220" : "#E8A33D"} stroke="#E8A33D" strokeWidth={i === 5 ? 2 : 0} />
                <text x="0" y="22" fill="#8B8CA8" fontSize="10" fontFamily="JetBrains Mono, monospace" textAnchor="middle">{label}</text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-surface bg-surface/30 py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[{ value: 2, suffix: "", label: "Learning Tracks" }, { value: 50, suffix: "+", label: "Curated Resources" }, { value: 8, suffix: "", label: "Skill Nodes / Track" }, { value: 6, suffix: "", label: "AI Pipeline Stages" }].map(({ value, suffix, label }) => (
            <div key={label} className="space-y-1">
              <div className="text-4xl font-display font-bold text-accent-amber"><Counter target={value} suffix={suffix} /></div>
              <div className="text-sm text-text-muted">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-accent-blue uppercase tracking-widest">Pipeline</span>
          <h2 className="font-display text-4xl font-bold mt-3 text-text-primary">How KAKSHA works</h2>
          <p className="text-text-muted mt-3 max-w-xl mx-auto">6 deterministic + AI stages, every time you submit — no two paths are the same</p>
        </div>
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { step: "01", icon: Globe, title: "You describe yourself", desc: "Free-text: skills, goals, timeline", color: "#5B8DEF" },
            { step: "02", icon: Brain, title: "Profile Extraction", desc: "LLM maps text → structured Profile JSON", color: "#E8A33D" },
            { step: "03", icon: GitBranch, title: "Gap Analysis", desc: "LLM maps skills → taxonomy; Python topo-sorts", color: "#5B8DEF" },
            { step: "04", icon: Search, title: "Vector Retrieval", desc: "pgvector cosine-similarity per missing node", color: "#E8A33D" },
            { step: "05", icon: SortAsc, title: "Sequencing", desc: "Milestones ordered by prerequisites graph", color: "#5B8DEF" },
            { step: "06", icon: LayoutDashboard, title: "Explanations", desc: "LLM writes grounded rationale per milestone", color: "#E8A33D" },
          ].map(({ step, icon: Icon, title, desc, color }, i) => (
            <div key={i} className="relative bg-surface border border-surface rounded-2xl p-5 hover:border-accent-blue/30 transition-all duration-200 group">
              <div className="font-mono text-xs text-text-muted mb-3">{step}</div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <h3 className="font-display text-sm font-semibold text-text-primary mb-1">{title}</h3>
              <p className="text-xs text-text-muted leading-relaxed">{desc}</p>
              {i < 5 && <div className="hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10"><ArrowRight className="w-4 h-4 text-text-muted opacity-30" /></div>}
            </div>
          ))}
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section id="architecture" className="py-24 px-6 bg-surface/20 border-y border-surface">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-mono text-accent-blue uppercase tracking-widest">System Design</span>
            <h2 className="font-display text-4xl font-bold mt-3 text-text-primary">Architecture</h2>
            <p className="text-text-muted mt-3 max-w-xl mx-auto">End-to-end request flow — browser to inference engine and back</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            <ArchNode label="Browser" sub="Next.js 16" icon={Globe} status={apiOnline ? "online" : "offline"} color="#5B8DEF" />
            <Arrow />
            <ArchNode label="FastAPI" sub="Python 3.13" icon={Server} status={apiOnline ? "online" : "offline"} color="#E8A33D" />
            <Arrow />
            <ArchNode label="Orchestrator" sub="6 modules" icon={GitBranch} status="static" color="#5B8DEF" />
            <Arrow />
            <ArchNode label="Groq LLM" sub={health?.model?.split("/")[1] ?? "gpt-oss-120b"} icon={Brain} status={llmOnline ? "online" : "offline"} color="#E8A33D" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {["profile.py · extract_profile()", "gap_analysis.py · analyze_gap()", "retrieve.py · retrieve_resources()", "sequence.py · build_path()", "explain.py · explain_path()", "adapt.py · adapt_path()"].map((m, i) => (
              <div key={m} className="flex items-center gap-2 bg-bg-main border border-surface rounded-xl px-4 py-2">
                <Code2 className="w-3 h-3 flex-shrink-0" style={{ color: i % 2 === 0 ? "#5B8DEF" : "#E8A33D" }} />
                <span className="font-mono text-[11px] text-text-muted">{m}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-6 text-xs font-mono text-text-muted">
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />Live service</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#8B8CA8] inline-block" />Static module</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Offline</div>
          </div>
        </div>
      </section>

      {/* RESEARCH SNIPPETS */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-accent-blue uppercase tracking-widest">Under the hood</span>
          <h2 className="font-display text-4xl font-bold mt-3 text-text-primary">Inside the pipeline</h2>
          <p className="text-text-muted mt-3">Real data structures flowing through the system on every request</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "profile_output.json", code: `{\n  "current_skills": [\n    "python_basics",\n    "sql_fundamentals"\n  ],\n  "explicit_gaps": [\n    "fastapi",\n    "docker"\n  ],\n  "experience_level":\n    "Intermediate",\n  "goal":\n    "ML Backend Engineer",\n  "generated_via": "llm"\n}` },
            { name: "gap_report.json", code: `{\n  "target_track":\n    "backend_developer",\n  "have": [\n    "python_basics",\n    "sql_fundamentals"\n  ],\n  "missing": [\n    "fastapi", "auth",\n    "docker", "kubernetes"\n  ],\n  "priority_order": [\n    "fastapi", "auth",\n    "docker", "kubernetes"\n  ]\n}` },
            { name: "explanations.json", code: `{\n  "explanations": [{\n    "milestone_id":\n      "milestone_fastapi",\n    "reason_text":\n      "FastAPI Official Docs\n      was chosen because you\n      know Python and need to\n      build REST APIs for\n      your ML backend goal.",\n    "generated_via": "llm"\n  }]\n}` },
          ].map(({ name, code }) => (
            <div key={name} className="bg-surface border border-surface rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-bg-main flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-accent-amber" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="font-mono text-xs text-text-muted ml-2">{name}</span>
              </div>
              <pre className="px-5 py-4 text-[11px] font-mono text-text-muted overflow-x-auto leading-relaxed whitespace-pre-wrap">{code}</pre>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 bg-surface/20 border-y border-surface">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-mono text-accent-blue uppercase tracking-widest">Capabilities</span>
            <h2 className="font-display text-4xl font-bold mt-3 text-text-primary">What makes it different</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Brain, title: "AI Profile Extraction", desc: "LLM parses free-text into a structured profile — skills, gaps, learning style, goals. Deterministic regex fallback on failure.", color: "#5B8DEF" },
              { icon: GitBranch, title: "Deterministic Gap Analysis", desc: "LLM maps skill phrases to taxonomy nodes. All sequencing is a topological sort in pure Python — no LLM decides your order.", color: "#E8A33D" },
              { icon: Database, title: "pgvector Retrieval", desc: "Resources embedded via sentence-transformers, stored in Supabase. Cosine similarity retrieves the best match per skill node.", color: "#5B8DEF" },
              { icon: RefreshCw, title: "Adaptive Learning", desc: "Mark milestones 'Too Easy' or 'Just Right'. The full pipeline re-runs with updated profile data to adapt remaining milestones.", color: "#E8A33D" },
              { icon: Shield, title: "Fallback Resilience", desc: "Every LLM call has a 2-attempt retry layer. On failure, deterministic fallbacks produce valid output. The system never crashes.", color: "#5B8DEF" },
              { icon: SortAsc, title: "Topological Sequencing", desc: "Prerequisites encoded in tracks.json. Python's DFS ensures you never see an advanced topic before its foundation — guaranteed.", color: "#E8A33D" },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-surface border border-surface rounded-2xl p-6 hover:border-accent-blue/20 transition-all duration-200">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${color}15` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <h3 className="font-display text-lg font-semibold text-text-primary mb-2">{title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRACKS */}
      <section id="tracks" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-accent-blue uppercase tracking-widest">Available Tracks</span>
          <h2 className="font-display text-4xl font-bold mt-3 text-text-primary">Choose your destination</h2>
          <p className="text-text-muted mt-3">Each track has a curated taxonomy with prerequisite relationships</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {[
            { id: "backend_developer", title: "Backend Developer", desc: "Go from Python basics to production-ready containerized APIs. 8 skill nodes, topologically ordered.", nodes: ["python_basics", "advanced_python", "sql_fundamentals", "relational_databases", "fastapi", "auth", "docker", "kubernetes"], color: "#5B8DEF" },
            { id: "data_analyst", title: "Data Analyst", desc: "Go from foundational Python to statistical modelling and visualization. Covers the full analytics stack.", nodes: ["python_basics", "numpy_pandas", "sql_fundamentals", "data_visualization", "statistics", "excel_bi", "basic_ml", "presentation"], color: "#E8A33D" },
          ].map(({ id, title, desc, nodes, color }) => (
            <div key={id} className="relative bg-surface border rounded-3xl p-8 overflow-hidden transition-all duration-300 group" style={{ borderColor: `${color}22` }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `radial-gradient(ellipse at top left, ${color}08 0%, transparent 70%)` }} />
              <div className="relative z-10">
                <h3 className="font-display text-2xl font-bold text-text-primary mb-2">{title}</h3>
                <p className="text-text-muted text-sm mb-6 leading-relaxed">{desc}</p>
                <div className="flex flex-wrap gap-2 mb-8">
                  {nodes.map((node, i) => (
                    <span key={node} className="font-mono text-[11px] px-2.5 py-1 rounded-full" style={{ border: `1px solid ${color}40`, color, background: `${color}10`, opacity: 0.4 + (i / nodes.length) * 0.6 }}>
                      {node}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => onStart(id)}
                  className="flex items-center gap-2 font-semibold text-sm px-6 py-3 rounded-full transition-all duration-200 cursor-pointer"
                  style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
                >
                  Start this track <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-surface py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="font-display text-xl font-bold">KAKSH<span className="text-accent-amber">A</span></div>
          <div className="text-xs text-text-muted font-mono text-center">Built for HCL Tech Hackathon 2026 · AI-Powered Personalized Learning Path Recommender</div>
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <Bot className="w-3.5 h-3.5 text-accent-blue" />Groq · pgvector · Next.js · FastAPI
          </div>
        </div>
      </footer>
    </div>
  );
}
