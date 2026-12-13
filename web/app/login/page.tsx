"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

function generateCaptcha() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot" | "device-otp">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [otp, setOtp] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    setCaptchaCode(generateCaptcha());
  }, []);

  function refreshCaptcha() {
    setCaptchaCode(generateCaptcha());
    setCaptchaInput("");
  }

  function switchMode(nextMode: "login" | "forgot" | "device-otp") {
    setMode(nextMode);
    setOtp("");
    setStatusMessage("");
    refreshCaptcha();
  }

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setStatusMessage("CAPTCHA did not match. Please try again.");
      refreshCaptcha();
      return;
    }
    setStatusMessage(`Signed in as ${email}. Proceeding to profile setup.`);
    setTimeout(() => {
    router.push("/onboarding");
    }, 600);
  }

  function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatusMessage(`Password reset link sent to ${email}.`);
  }

  function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      setStatusMessage("Please enter a valid 6-digit OTP.");
      return;
    }
    setStatusMessage("Device verified with 6-digit OTP. Login complete.");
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
            Step 1 of 2 • Account Access
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-md items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {mode === "login" && "Welcome back"}
              {mode === "forgot" && "Reset your password"}
              {mode === "device-otp" && "Verify this device"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "login" && "Sign in to access your apps, templates, and workspace."}
              {mode === "forgot" && "Enter your email to receive password recovery instructions."}
              {mode === "device-otp" && "Enter the 6-digit one-time code to verify your session."}
            </p>
          </div>

          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Security Check
                  </span>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Refresh Code
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="select-none rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm font-bold tracking-[0.25em] text-slate-800 shadow-2xs">
                    {captchaCode}
                  </div>
                  <input
                    type="text"
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Type code"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                Sign In
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                Send Reset Link
              </button>
            </form>
          )}

          {mode === "device-otp" && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  6-Digit One-Time Password
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base tracking-[0.3em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
              >
                Verify Device
              </button>
            </form>
          )}

          {statusMessage && (
            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-xs font-medium text-indigo-900">
              {statusMessage}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs font-medium">
            {mode !== "login" ? (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Back to Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-slate-600 hover:text-slate-900 hover:underline"
              >
                Forgot password?
              </button>
            )}

            {mode !== "device-otp" && (
              <button
                type="button"
                onClick={() => switchMode("device-otp")}
                className="text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Verify with Device OTP
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}