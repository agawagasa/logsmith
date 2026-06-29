"use client";

import { useEffect, useState } from "react";
import { GitBranch, Plus, ExternalLink, Zap, LogOut } from "lucide-react";
import Link from "next/link";

interface Changelog {
  id: string;
  title: string;
  publishedAt: string;
}

interface Project {
  id: string;
  repoOwner: string;
  repoName: string;
  slug: string;
  webhookSecret: string;
  createdAt: string;
  changelogs: Changelog[];
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [repoInput, setRepoInput] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProjects(data);
        setLoading(false);
      });
  }, []);

  async function handleUpgrade() {
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  }

  async function handleAddProject() {
    setError("");
    const parts = repoInput.trim().split("/");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setError("Enter in format: owner/repo");
      return;
    }
    setAdding(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoOwner: parts[0], repoName: parts[1] }),
    });
    const data = await res.json();
    setAdding(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      return;
    }
    setProjects((p) => [data, ...p]);
    setShowAdd(false);
    setRepoInput("");
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <GitBranch className="h-5 w-5 text-emerald-400" />
          Logsmith
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={handleUpgrade}
            className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <Zap className="h-4 w-4" />
            Upgrade to Pro
          </button>
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Your Projects</h1>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add repo
          </button>
        </div>

        {showAdd && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-6">
            <h2 className="font-semibold mb-4">Connect a GitHub Repository</h2>
            <div className="flex gap-3">
              <input
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="owner/repo-name"
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
                onKeyDown={(e) => e.key === "Enter" && handleAddProject()}
              />
              <button
                onClick={handleAddProject}
                disabled={adding}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                {adding ? "Adding…" : "Add"}
              </button>
              <button
                onClick={() => { setShowAdd(false); setError(""); }}
                className="text-zinc-500 hover:text-zinc-300 px-3"
              >
                Cancel
              </button>
            </div>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>
        )}

        {loading ? (
          <div className="text-zinc-500 text-center py-20">Loading…</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <GitBranch className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 mb-2">No projects yet.</p>
            <p className="text-zinc-600 text-sm">Add a GitHub repo to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const [showSetup, setShowSetup] = useState(false);
  const webhookUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/api/webhook/github`;
  const publicUrl = `/changelog/${project.slug}`;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-semibold text-lg">
            {project.repoOwner}/{project.repoName}
          </h2>
          <p className="text-zinc-500 text-sm mt-1">
            {project.changelogs.length > 0
              ? `Last update: ${new Date(project.changelogs[0].publishedAt).toLocaleDateString()}`
              : "No changelogs yet — push some code!"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={publicUrl}
            target="_blank"
            className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300"
          >
            <ExternalLink className="h-4 w-4" />
            View changelog
          </Link>
        </div>
      </div>

      <button
        onClick={() => setShowSetup((v) => !v)}
        className="mt-4 text-xs text-zinc-500 hover:text-zinc-300 underline"
      >
        {showSetup ? "Hide setup" : "Show webhook setup"}
      </button>

      {showSetup && (
        <div className="mt-4 bg-zinc-800 rounded-lg p-4 text-xs font-mono space-y-3">
          <div>
            <p className="text-zinc-400 mb-1">1. Go to your repo Settings → Webhooks → Add webhook</p>
            <p className="text-zinc-400 mb-1">Payload URL:</p>
            <p className="text-emerald-400 break-all">{webhookUrl}</p>
          </div>
          <div>
            <p className="text-zinc-400 mb-1">Content type: application/json</p>
          </div>
          <div>
            <p className="text-zinc-400 mb-1">Secret:</p>
            <p className="text-emerald-400 break-all">{project.webhookSecret}</p>
          </div>
          <div>
            <p className="text-zinc-400">Select: Just the push event</p>
          </div>
        </div>
      )}
    </div>
  );
}
