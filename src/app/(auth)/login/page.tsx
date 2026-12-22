"use client";

import React, { FormEvent, useState, useEffect } from "react";
import {
  Shield,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { loginWithCredentials } from "./actions";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const demoAccounts = [
    { role: "CEO", label: "CEO", email: "ceo@lms.com", pass: "ceo123" },
    { role: "Admin", label: "Admin", email: "admin@lms.com", pass: "admin123" },
    { role: "TL", label: "Team Lead", email: "tl@lms.com", pass: "tl123" },
    { role: "Employee", label: "Employee", email: "employee@lms.com", pass: "emp123" },
  ];

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginWithCredentials({
        email: email.trim(),
        password: password.trim(),
      });

      if (res && !res.success) {
        setLoading(false);
        setError(res.message || "Invalid email or password. Please verify and try again.");
      }
    } catch (err: any) {
      // In Next.js App Router, when a Server Action triggers redirect() or signIn with redirectTo,
      // it throws a NEXT_REDIRECT control exception. Do not display network error on redirect.
      if (
        err?.message?.includes("NEXT_REDIRECT") ||
        err?.digest?.startsWith("NEXT_REDIRECT") ||
        err?.name === "NEXT_REDIRECT" ||
        err?.message === "NEXT_REDIRECT" ||
        (typeof err?.digest === "string" && err.digest.includes("NEXT_REDIRECT"))
      ) {
        return;
      }
      setLoading(false);
      setError("An unexpected network error occurred. Please try again.");
    }
  }

  useEffect(() => {
    // Reset login page to clean default brand theme
    document.documentElement.setAttribute("data-theme", "light");
  }, []);

  return (
    <main 
      data-theme="light"
      className="min-h-screen flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url("/login-bg.jpg")' }}
    >
      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md mx-auto lg:ml-auto lg:mr-16 xl:mr-28 my-auto pt-6 pb-4">
        <div className="bg-white/95 backdrop-blur-xs rounded-lg border border-white/60 shadow-2xl shadow-blue-950/20 p-7 sm:p-9 flex flex-col">
          <div className="flex flex-col items-center text-center mb-8">
            <img src="/logo.png" alt="ROACS" className="h-14 w-auto object-contain mb-3 translate-x-3" />
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
              Sign in
            </h1>
            {/* <p className="text-xs text-slate-500">
              Enter your corporate credentials to access your dashboard.
            </p> */}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50/80 p-3 text-xs font-medium text-rose-700 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Sign In Form */}
          <form onSubmit={handleSubmit} className="space-y-6 pt-1">
            {/* Email Field (Floating Label) */}
            <div className="relative">
              <Mail className="w-[18px] h-[18px] text-slate-400 absolute left-0.5 bottom-3.5 pointer-events-none transition-colors peer-focus:text-[#013F7C]" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                autoComplete="email"
                required
                disabled={loading}
                className="peer w-full border-0 border-b-2 border-slate-300 bg-transparent rounded-none pl-8 pr-2 pt-5 pb-2.5 text-sm text-slate-900 outline-none focus:border-[#013F7C] transition-colors disabled:opacity-50"
              />
              <label
                htmlFor="email"
                className="pointer-events-none absolute left-8 top-5 text-sm text-slate-400 transition-all duration-200 ease-out origin-left peer-focus:top-0 peer-focus:left-0 peer-focus:text-xs peer-focus:font-medium peer-focus:text-[#013F7C] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:left-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-slate-600"
              >
                Email Address
              </label>
            </div>

            {/* Password Field (Floating Label) */}
            <div className="relative">
              <Lock className="w-[18px] h-[18px] text-slate-400 absolute left-0.5 bottom-3.5 pointer-events-none transition-colors peer-focus:text-[#013F7C]" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                autoComplete="current-password"
                required
                disabled={loading}
                className="peer w-full border-0 border-b-2 border-slate-300 bg-transparent rounded-none pl-8 pr-9 pt-5 pb-2.5 text-sm text-slate-900 outline-none focus:border-[#013F7C] transition-colors disabled:opacity-50"
              />
              <label
                htmlFor="password"
                className="pointer-events-none absolute left-8 top-5 text-sm text-slate-400 transition-all duration-200 ease-out origin-left peer-focus:top-0 peer-focus:left-0 peer-focus:text-xs peer-focus:font-medium peer-focus:text-[#013F7C] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:left-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-slate-600"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0.5 bottom-3 text-slate-400 hover:text-[#013F7C] cursor-pointer transition-colors"
              >
                {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full py-3 rounded-md bg-[#013F7C] hover:bg-[#013264] text-white font-medium text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] cursor-pointer"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>


        </div>
      </div>

      {/* Clean Footer */}
      <div className="relative z-10 text-center text-xs font-medium text-white drop-shadow-xs flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-white" />
        <span>Enterprise HRMS • Role-Based Access Control</span>
      </div>
    </main>
  );
}