"use client";

import React, { useEffect, useState } from "react";

interface AppTemplate {
  id: string;
  title: string;
  category: string;
  badge: string;
  description: string;
  occupations: string[];
}

interface WorkspaceApp {
  id: string;
  name: string;
  type: "Custom" | "Merged" | "Template";
  summary: string;
  webEdits: number;
  appEdits: number;
}

const TEMPLATES: AppTemplate[] = [
  {
    id: "game-studio",
    title: "Original Arcade & Board Studio",
    category: "Games",
    badge: "Popular",
    description: "Build playable 2D games, puzzles, and turn-based board challenges.",
    occupations: ["Creator", "Student", "Developer"],
  },
  {
    id: "study-quiz",
    title: "Notes, PPT & Quiz Generator",
    category: "Education",
    badge: "Study",
    description: "Turn study topics into structured notes, slide outlines, and practice tests.",
    occupations: ["Student", "Teacher"],
  },
  {
    id: "kirana-store",
    title: "Local Kirana & Bakery Catalog",
    category: "Business",
    badge: "Commerce",
    description: "Clean product catalog with categories, offers, and quick order inquiry.",
    occupations: ["Shop Owner", "Business"],
  },
  {
    id: "resume-folio",
    title: "Smart Resume & Portfolio Builder",
    category: "Career",
    badge: "Pro Layout",
    description: "Showcase projects, skills, and experience with a crisp modern layout.",
    occupations: ["Student", "Job Seeker", "Creator"],
  },
  {
    id: "routine-alert",
    title: "Daily Routine & Reminder App",
    category: "Productivity",
    badge: "Daily",
    description: "Organize study blocks, tasks, and reminders with clear daily checklists.",
    occupations: ["Student", "Teacher", "Developer"],
  },
];

const AVATARS = ["🦊", "🤖", "🎨", "🚀", "📚"];

const SPONSORED_CARDS = [
  {
    tag: "Featured",
    title: "Launch Faster with Clean UI Kits",
    copy: "Ready-made layouts for stores, study tools, and portfolios.",
  },
  {
    tag: "Creator Tip",
    title: "Combine Mini-Apps into One Suite",
    copy: "Select 2 or more templates and merge them into a single workspace.",
  },
  {
    tag: "Ad Slot",
    title: "Partner / Sponsor Banner Space",
    copy: "Horizontal/vertical ad slot ready for future ad network integration.",
  },
];

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [occupationFilter, setOccupationFilter] = useState("All");
  const [selectedAvatar, setSelectedAvatar] = useState("🤖");
  const [customPrompt, setCustomPrompt] = useState("");
  const [selectedForMerge, setSelectedForMerge] = useState<string[]>([]);
  const [webEditsLeft, setWebEditsLeft] = useState(5);
  const [appEditsLeft, setAppEditsLeft] = useState(2);
  const [statusMessage, setStatusMessage] = useState("");
  const [createdApps, setCreatedApps] = useState<WorkspaceApp[]>([]);

  const filteredTemplates = TEMPLATES.filter((item) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    const matchesOcc =
      occupationFilter === "All" || item.occupations.includes(occupationFilter);
    return matchesSearch && matchesOcc;
  });

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const data = await res.json();
        if (active && res.ok && data.ok && data.profile) {
          setProfile(data.profile);
          if (typeof data.profile.web_edits_left === "number") {
            setWebEditsLeft(data.profile.web_edits_left);
          }
          if (typeof data.profile.app_edits_left === "number") {
            setAppEditsLeft(data.profile.app_edits_left);
          }
          if (typeof data.profile.avatar === "string" && data.profile.avatar) {
            setSelectedAvatar(data.profile.avatar);
          }
        }
      } catch {
        // Keep fallback UI if offline or empty
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  async function saveQuotaToDb(
    nextWebEdits: number,
    nextAppEdits: number,
    nextAvatar?: string
  ) {
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          web_edits_left: nextWebEdits,
          app_edits_left: nextAppEdits,
          ...(nextAvatar ? { avatar: nextAvatar } : {}),
        }),
      });
    } catch {
      // UI state stays responsive even if a background save hiccups
    }
  }

  function toggleMerge(id: string) {
    setSelectedForMerge((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleWebEdit(title: string) {
    if (webEditsLeft > 0) {
      const next = webEditsLeft - 1;
      setWebEditsLeft(next);
      saveQuotaToDb(next, appEditsLeft);
      setStatusMessage(`Webpage / preview edit applied on "${title}".`);
    } else {
      setStatusMessage("Webpage/preview edit limit (5/5) reached. Upgrade to continue.");
    }
  }

  function handleAppEdit(title: string) {
    if (appEditsLeft > 0) {
      const next = appEditsLeft - 1;
      setAppEditsLeft(next);
      saveQuotaToDb(webEditsLeft, next);
      setStatusMessage(`App modification applied on "${title}".`);
    } else {
      setStatusMessage("App modification limit (2/2) reached. Upgrade to continue.");
    }
  }

  function handleWorkspaceAppEdit(appId: string, mode: "web" | "app") {
    if (mode === "web") {
      if (webEditsLeft <= 0) {
        setStatusMessage("Webpage/preview edit limit (5/5) reached. Upgrade to continue.");
        return;
      }
      const next = webEditsLeft - 1;
      setWebEditsLeft(next);
      saveQuotaToDb(next, appEditsLeft);
      setCreatedApps((prev) =>
        prev.map((item) =>
          item.id === appId ? { ...item, webEdits: item.webEdits + 1 } : item
        )
      );
      setStatusMessage("Saved a webpage edit to your workspace app and synced quota.");
    } else {
      if (appEditsLeft <= 0) {
        setStatusMessage("App modification limit (2/2) reached. Upgrade to continue.");
        return;
      }
      const next = appEditsLeft - 1;
      setAppEditsLeft(next);
      saveQuotaToDb(webEditsLeft, next);
      setCreatedApps((prev) =>
        prev.map((item) =>
          item.id === appId ? { ...item, appEdits: item.appEdits + 1 } : item
        )
      );
      setStatusMessage("Saved an app modification to your workspace app and synced quota.");
    }
  }

  function handleCreateCustom(e: React.FormEvent) {
    e.preventDefault();
    const prompt = customPrompt.trim();
    if (!prompt) return;

    const newApp: WorkspaceApp = {
      id: `custom-${Date.now()}`,
      name: prompt.length > 42 ? `${prompt.slice(0, 42)}...` : prompt,
      type: "Custom",
      summary: `Generated from prompt: "${prompt}"`,
      webEdits: 0,
      appEdits: 0,
    };

    setCreatedApps((prev) => [newApp, ...prev]);
    setStatusMessage(`Created custom app "${newApp.name}" in your workspace.`);
    setCustomPrompt("");
  }

  function handleMergeApps() {
    if (selectedForMerge.length < 2) {
      setStatusMessage("Pick at least 2 apps using their checkboxes to merge them.");
      return;
    }

    const pickedTitles = TEMPLATES.filter((t) => selectedForMerge.includes(t.id)).map(
      (t) => t.title
    );
    const mergedApp: WorkspaceApp = {
      id: `merged-${Date.now()}`,
      name: `Merged Suite (${pickedTitles.length} apps)`,
      type: "Merged",
      summary: `Combines: ${pickedTitles.join(", ")}`,
      webEdits: 0,
      appEdits: 0,
    };

    setCreatedApps((prev) => [mergedApp, ...prev]);
    setSelectedForMerge([]);
    setStatusMessage(`Merged ${pickedTitles.length} apps into "${mergedApp.name}".`);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  AppStudio
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                  Workspace
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Build games, study tools, business apps &amp; merge templates
              </p>
            </div>
          </div>

          {/* Usage Quotas & Profile Avatar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
              <span className="font-medium text-slate-600">Web Edits:</span>
              <span className="rounded-md bg-white px-2 py-0.5 font-bold text-indigo-600 shadow-2xs ring-1 ring-slate-200">
                {webEditsLeft}/5
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-medium text-slate-600">App Edits:</span>
              <span className="rounded-md bg-white px-2 py-0.5 font-bold text-emerald-600 shadow-2xs ring-1 ring-slate-200">
                {appEditsLeft}/2
              </span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-2xs">
              {AVATARS.map((av) => {
                const active = selectedAvatar === av;
                return (
                  <button
                    key={av}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(av);
                      saveQuotaToDb(webEditsLeft, appEditsLeft, av);
                    }}
                    title={`Select avatar ${av}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm transition ${
                      active
                        ? "bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-200"
                        : "hover:bg-slate-100"
                    }`}
                  >
                    {av}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Column */}
          <div className="space-y-6 lg:col-span-9">
            {/* Hero / Custom Prompt Builder Card */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    What do you want to build today?
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Start from a tailored template below or describe a custom app in plain words.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                  <span className="text-base">{selectedAvatar}</span>
                  <span>
                    {profile?.full_name
                      ? `${profile.full_name}${profile.state_name ? ` • ${profile.state_name}` : ""}`
                      : "Active Profile"}
                  </span>
                </div>
              </div>

              <form onSubmit={handleCreateCustom} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g., Quiz app for class 10 maths or simple shop billing catalog..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
                >
                  Create Custom App
                </button>
              </form>

              {statusMessage && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-2.5 text-xs font-medium text-indigo-900">
                  <span>{statusMessage}</span>
                  <button
                    type="button"
                    onClick={() => setStatusMessage("")}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {createdApps.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Your Workspace Apps ({createdApps.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setCreatedApps([])}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
                    >
                      Clear list
                    </button>
                  </div>
                  <div className="space-y-2">
                    {createdApps.map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{app.name}</span>
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                              {app.type}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">{app.summary}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500">
                            Web: {app.webEdits} · App: {app.appEdits}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleWorkspaceAppEdit(app.id, "web")}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            + Web Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWorkspaceAppEdit(app.id, "app")}
                            className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-600"
                          >
                            + App Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Filter & Search Bar */}
            <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search templates by name, category, or feature..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="occ-select" className="text-xs font-medium text-slate-500">
                  Role:
                </label>
                <select
                  id="occ-select"
                  value={occupationFilter}
                  onChange={(e) => setOccupationFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="All">All Occupations</option>
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Shop Owner">Shop Owner</option>
                  <option value="Creator">Creator</option>
                  <option value="Developer">Developer</option>
                </select>
              </div>
            </section>

            {/* Template Cards Grid */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredTemplates.map((tpl) => {
                const checked = selectedForMerge.includes(tpl.id);
                return (
                  <article
                    key={tpl.id}
                    className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 transition duration-150 ${
                      checked
                        ? "border-indigo-500 ring-2 ring-indigo-500/15 shadow-md"
                        : "border-slate-200/80 shadow-xs hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          {tpl.category}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                          {tpl.badge}
                        </span>
                      </div>

                      <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {tpl.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMerge(tpl.id)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Merge
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleWebEdit(tpl.title)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          Edit Web
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppEdit(tpl.title)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                        >
                          Edit App
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredTemplates.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No matching templates found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try clearing your search or switching the occupation filter.
                  </p>
                </div>
              )}
            </section>

            {/* Bottom Merge Action Bar */}
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-900">
                  {selectedForMerge.length}
                </span>{" "}
                template(s) selected for combining into one unified app.
              </div>
              <button
                type="button"
                onClick={handleMergeApps}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
              >
                Merge Selected Apps ({selectedForMerge.length})
              </button>
            </section>
          </div>

          {/* Side Rail / Ad Slot Column */}
          <aside className="space-y-4 lg:col-span-3">
            <div className="sticky top-20 space-y-4">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sponsored &amp; Tips
                </span>
                <span className="text-[11px] text-slate-400">Ad Rail</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-x-visible lg:pb-0">
                {SPONSORED_CARDS.map((card) => (
                  <div
                    key={card.title}
                    className="min-w-64 shrink-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:min-w-0"
                  >
                    <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      {card.tag}
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {card.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}