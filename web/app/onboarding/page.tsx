"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [occupation, setOccupation] = useState("");
  const [country, setCountry] = useState("India");
  const [stateName, setStateName] = useState("");
  const [howFound, setHowFound] = useState("");
  const [whyJoined, setWhyJoined] = useState("");
  const [showSkip, setShowSkip] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkip(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  setStatusMessage("Saving your profile...");

  try {
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        age,
        occupation,
        country,
        state_name: stateName,
        how_found: howFound,
        why_joined: whyJoined,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
      setStatusMessage(data.error || "Could not save profile. Please try again.");
      return;
    }

    setStatusMessage(
      `Saved profile for ${fullName || "User"} (Age: ${age || "N/A"}, ${
        occupation || "General"
      }) in ${stateName || "your state"}, ${country}.`
    );

    setTimeout(() => {
      router.push("/dashboard");
    }, 600);
  } catch {
    setStatusMessage("Network error while saving profile.");
  }
}

  function handleSkip() {
    setStatusMessage("Skipped onboarding. You can explore templates on the dashboard next.");
    setTimeout(() => {
    router.push("/dashboard");
    }, 600);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-base font-bold text-white shadow-xs">
              A
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              AppStudio
            </span>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
            Step 2 of 2 • Profile Setup
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-2xl items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Tell us about yourself
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              We use this to highlight relevant templates, games, and tools for you.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Age
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 20"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Occupation
              </label>
              <input
                type="text"
                required
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Student, Teacher, Shop Owner, Creator, Developer..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  State
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Telangana"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                How did you find us?
              </label>
              <input
                type="text"
                required
                value={howFound}
                onChange={(e) => setHowFound(e.target.value)}
                placeholder="Friend referral, search, social media..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Why did you install / join?
              </label>
              <input
                type="text"
                required
                value={whyJoined}
                onChange={(e) => setWhyJoined(e.target.value)}
                placeholder="Build games, study tools, business app, resume..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
            >
              Save &amp; Continue
            </button>
          </form>

          {statusMessage && (
            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-xs font-medium text-indigo-900">
              {statusMessage}
            </div>
          )}

          <div className="mt-6 min-h-5 text-center">
            {showSkip && (
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-medium text-slate-400 transition hover:text-slate-700 hover:underline"
              >
                Skip for now
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}