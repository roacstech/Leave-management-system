"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Lock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
  Check,
  Camera,
  Trash2,
  User,
  Building2,
} from "lucide-react";
import { resizeImageToDataUrl } from "@/lib/resize-image";

interface UserProfileData {
  id: number;
  name: string;
  email: string;
  profileImage: string | null;
  role: string;
  designation: string | null;
  section: string | null;
  joiningDate: string;
  companyName: string;
  workLocation: string;
  employeeCode: string;
  team?: {
    id: number;
    name: string;
    tl?: { id: number; name: string; email: string } | null;
  } | null;
  reportingTo?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export default function UserSettings() {
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [formName, setFormName] = useState("");
  const [formJoiningDate, setFormJoiningDate] = useState("");

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        const res = await fetch("/api/user/profile", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.profile) {
          const p: UserProfileData = data.profile;
          setProfile(p);
          setProfileImage(p.profileImage ?? null);
          setFormName(p.name || "");
          setFormJoiningDate(p.joiningDate || "");
        }
      } catch {
        // Ignore transient errors
      } finally {
        setProfileLoading(false);
      }
    };
    const refreshPhoto = async () => {
      try {
        const res = await fetch("/api/user/profile-photo", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success) setProfileImage(data.profileImage ?? null);
      } catch {
        // Ignore transient errors
      }
    };
    loadProfile();
    window.addEventListener("profile-photo-updated", refreshPhoto);
    return () => window.removeEventListener("profile-photo-updated", refreshPhoto);
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!formName.trim()) {
      setProfileMessage({ text: "Full name is required.", type: "error" });
      return;
    }

    setProfileSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          joiningDate: formJoiningDate || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.profile) {
        setProfile((prev) => (prev ? { ...prev, ...data.profile } : data.profile));
        setFormName(data.profile.name || "");
        setFormJoiningDate(data.profile.joiningDate || "");
        setProfileMessage({ text: "Profile details updated successfully.", type: "success" });
        window.dispatchEvent(new Event("profile-updated"));
      } else {
        setProfileMessage({ text: data.error || "Failed to update profile details.", type: "error" });
      }
    } catch {
      setProfileMessage({ text: "Network error while saving profile.", type: "error" });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleResetProfile = () => {
    if (!profile) return;
    setFormName(profile.name || "");
    setFormJoiningDate(profile.joiningDate || "");
    setProfileMessage(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoMessage(null);
    setPhotoLoading(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const res = await fetch("/api/user/profile-photo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: dataUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setProfileImage(data.profileImage ?? dataUrl);
        setPhotoMessage({ text: "Profile photo updated successfully.", type: "success" });
        window.dispatchEvent(new Event("profile-photo-updated"));
      } else {
        setPhotoMessage({ text: data.error || "Failed to update profile photo.", type: "error" });
      }
    } catch (err: any) {
      setPhotoMessage({ text: err?.message || "Could not process image.", type: "error" });
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoMessage(null);
    setPhotoLoading(true);
    try {
      const res = await fetch("/api/user/profile-photo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: null }),
      });
      const data = await res.json();
      if (data.success) {
        setProfileImage(null);
        setPhotoMessage({ text: "Profile photo removed.", type: "success" });
        window.dispatchEvent(new Event("profile-photo-updated"));
      } else {
        setPhotoMessage({ text: data.error || "Failed to remove photo.", type: "error" });
      }
    } catch {
      setPhotoMessage({ text: "Network error while removing photo.", type: "error" });
    } finally {
      setPhotoLoading(false);
    }
  };

  // Live validation checks
  const hasMinLength = newPassword.length >= 8;
  const hasLower = /[a-z]/.test(newPassword);
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasNumberOrSymbol = /[\d\W]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ text: "Please fill in all mandatory fields.", type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ text: "New password and confirmation do not match.", type: "error" });
      return;
    }

    if (!hasMinLength || !hasLower || !hasUpper || !hasNumberOrSymbol) {
      setMessage({ text: "Please satisfy all password security requirements.", type: "error" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage({ text: "Your password has been updated successfully.", type: "success" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setMessage({ text: data.error || "Failed to update password.", type: "error" });
      }
    } catch {
      setMessage({ text: "An unexpected network error occurred.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. PAGE HEADER */}
      <div className="bg-white p-5 rounded-lg border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-slate-900 tracking-tight">
            Settings &amp; Preferences
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your profile details, photo, and account security.
          </p>
        </div>
      </div>

      {/* 2. MAIN LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {/* Left Sub-Navigation Menu */}
        <div className="md:col-span-1 space-y-3">
          <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-md font-medium text-sm text-left transition-colors cursor-pointer ${
                activeTab === "profile"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-md font-medium text-sm text-left transition-colors cursor-pointer ${
                activeTab === "security"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>Password &amp; Security</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-lg text-sm text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{activeTab === "profile" ? "Profile Info" : "Security Tip"}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              {activeTab === "profile"
                ? "Keep your photo, name, and job details up to date so your team can easily recognize you."
                : "Use a strong combination of uppercase, lowercase, numbers, and symbols to protect your account."}
            </p>
          </div>
        </div>

        {/* Right Form Pane */}
        <div className="md:col-span-3 space-y-5">
          {activeTab === "profile" && (
            <>
              {/* Profile Photo Card */}
              <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <div>
                    <h2 className="text-base font-medium text-slate-900">Profile Photo</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Shown in the top navbar, dashboard profile, and employee directory.
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <Camera className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  {photoMessage && (
                    <div
                      className={`p-3 rounded-md flex items-center gap-2 text-sm ${
                        photoMessage.type === "success"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {photoMessage.type === "success" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span className="font-medium">{photoMessage.text}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-20 h-20 rounded-lg bg-slate-200 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg
                          viewBox="0 0 80 80"
                          className="w-16 h-16 text-white"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <circle cx="40" cy="26" r="14" />
                          <ellipse cx="40" cy="60" rx="24" ry="16" />
                        </svg>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={photoLoading}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {photoLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Camera className="w-4 h-4" />
                          )}
                          <span>{profileImage ? "Change Photo" : "Upload Photo"}</span>
                        </button>

                        {profileImage && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            disabled={photoLoading}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        PNG, JPG, WebP, or GIF. Automatically cropped to a square avatar.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal & Company Details Card */}
              <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <div>
                    <h2 className="text-base font-medium text-slate-900">Personal &amp; Company Details</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Update your name and joining date. Role and department are managed by Admin.
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <Building2 className="w-4 h-4" />
                  </div>
                </div>

                {profileLoading ? (
                  <div className="p-10 flex items-center justify-center text-slate-400 gap-2 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Loading profile details...</span>
                  </div>
                ) : (
                  <form onSubmit={handleSaveProfile} className="p-5 sm:p-6 space-y-5 text-sm">
                    {profileMessage && (
                      <div
                        className={`p-3.5 rounded-md flex items-start gap-2.5 text-sm ${
                          profileMessage.type === "success"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {profileMessage.type === "success" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span className="font-medium">{profileMessage.text}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Full Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="Enter your full name"
                          required
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={profile?.email || ""}
                          disabled
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-500 bg-slate-100 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Role / Designation
                        </label>
                        <input
                          type="text"
                          value={
                            profile?.designation ||
                            (profile?.role === "TL"
                              ? "Team Lead"
                              : profile?.role === "ADMIN"
                              ? "Administrator"
                              : profile?.role === "CEO"
                              ? "CEO"
                              : profile?.role === "EMPLOYEE"
                              ? "Employee"
                              : "")
                          }
                          disabled
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-500 bg-slate-100 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Department / Section
                        </label>
                        <input
                          type="text"
                          value={profile?.section || profile?.team?.name || "—"}
                          disabled
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-500 bg-slate-100 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Joining Date
                        </label>
                        <input
                          type="date"
                          value={formJoiningDate}
                          onChange={(e) => setFormJoiningDate(e.target.value)}
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                          Employee ID
                        </label>
                        <input
                          type="text"
                          value={profile?.employeeCode || ""}
                          disabled
                          className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 text-sm text-slate-500 bg-slate-100 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* Read-only Company Summary */}
                    <div className="p-4 rounded-md border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Company</p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5">{profile?.companyName || "ROACS"}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Team</p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5">{profile?.team?.name || "—"}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Reporting To</p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5">
                          {profile?.reportingTo?.name || profile?.team?.tl?.name || "Admin"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Access Role</p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5">
                          {profile?.role === "TL"
                            ? "Team Lead"
                            : profile?.role === "ADMIN"
                            ? "Administrator"
                            : profile?.role === "CEO"
                            ? "CEO"
                            : "Employee"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleResetProfile}
                        className="px-4 py-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium shadow-xs transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {profileSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>Save Profile</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}

          {activeTab === "security" && (
          <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div>
                <h2 className="text-base font-medium text-slate-900">Change Password</h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Update your login password to keep your account secure.
                </p>
              </div>
              <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Lock className="w-4 h-4" />
              </div>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-5 text-sm">
              {/* Feedback Alert Message */}
              {message && (
                <div
                  className={`p-3.5 rounded-md flex items-start gap-2.5 text-sm transition-all ${
                    message.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {message.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span className="font-medium">{message.text}</span>
                </div>
              )}

              {/* Input Fields */}
              <div className="space-y-4 max-w-lg">
                {/* Current Password */}
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Current Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrent ? "text" : "password"}
                      placeholder="Enter your current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 pr-10 text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      placeholder="Enter new strong password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 pr-10 text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                    Confirm New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirm your new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full rounded-md border border-slate-200 px-3.5 py-2.5 pr-10 text-sm text-slate-900 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="p-4 rounded-md border border-slate-200 bg-slate-50/60 max-w-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium text-slate-800 uppercase tracking-wider">
                    Password Requirements
                  </h3>
                  {passwordsMatch && confirmPassword && (
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>Passwords Match</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 transition-all ${
                        hasMinLength
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      {hasMinLength ? "✓" : "•"}
                    </div>
                    <span className={hasMinLength ? "text-emerald-700 font-medium" : "text-slate-500"}>
                      Minimum 8 characters
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 transition-all ${
                        hasLower
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      {hasLower ? "✓" : "•"}
                    </div>
                    <span className={hasLower ? "text-emerald-700 font-medium" : "text-slate-500"}>
                      One lowercase letter
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 transition-all ${
                        hasUpper
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      {hasUpper ? "✓" : "•"}
                    </div>
                    <span className={hasUpper ? "text-emerald-700 font-medium" : "text-slate-500"}>
                      One uppercase letter
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 transition-all ${
                        hasNumberOrSymbol
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      {hasNumberOrSymbol ? "✓" : "•"}
                    </div>
                    <span className={hasNumberOrSymbol ? "text-emerald-700 font-medium" : "text-slate-500"}>
                      One number or symbol
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium shadow-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}