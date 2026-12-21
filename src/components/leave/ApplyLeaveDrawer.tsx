"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Paperclip,
  MapPin,
  Phone,
  Plane,
  ShieldAlert,
  Landmark,
} from "lucide-react";
import ThemedSelect from "@/components/ui/ThemedSelect";
import DatePicker from "@/components/ui/DatePicker";

export interface LeaveTypeOption {
  id: number;
  name: string;
  code: string;
  balance?: number;
  availed?: number;
  requiresAttachment?: boolean;
}

interface ApplyLeaveDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  leaveTypes?: LeaveTypeOption[];
  year?: number;
  onSuccess?: () => void;
}

export default function ApplyLeaveDrawer({
  isOpen,
  onClose,
  leaveTypes = [],
  year = new Date().getFullYear(),
  onSuccess,
}: ApplyLeaveDrawerProps) {
  const [activeTab, setActiveTab] = useState<"LEAVE" | "COMP_OFF">("LEAVE");

  // Form states for Leave
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<number | "">("");
  const [leaveOption, setLeaveOption] = useState<"FULL_DAY" | "HALF_DAY_FIRST" | "HALF_DAY_SECOND" | "">("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaveAddress, setLeaveAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [isStationLeave, setIsStationLeave] = useState(false);
  const [stationLeaveDetails, setStationLeaveDetails] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [totalDays, setTotalDays] = useState(0);

  // Form states for Comp-off
  const [workedDate, setWorkedDate] = useState("");
  const [hoursWorked, setHoursWorked] = useState<number | "">("");
  const [compOffReason, setCompOffReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Use real leave types from API
  const availableTypes: LeaveTypeOption[] = leaveTypes;

  // Reset form when drawer opens or closes
  useEffect(() => {
    if (isOpen) {
      handleClear();
      setActiveTab("LEAVE");
    }
  }, [isOpen]);

  // Calculate total days
  useEffect(() => {
    if (!fromDate || !toDate) {
      setTotalDays(0);
      return;
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);

    if (end < start) {
      setTotalDays(0);
      return;
    }

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (leaveOption === "HALF_DAY_FIRST" || leaveOption === "HALF_DAY_SECOND") {
      setTotalDays(diffDays === 1 ? 0.5 : diffDays - 0.5);
    } else {
      setTotalDays(diffDays);
    }
  }, [fromDate, toDate, leaveOption]);

  const handleClear = () => {
    setFromDate("");
    setToDate("");
    setReason("");
    setLeaveAddress("");
    setContactPhone("");
    setIsStationLeave(false);
    setStationLeaveDetails("");
    setAttachments([]);
    // Comp-Off reset
    setWorkedDate("");
    setHoursWorked("");
    setCompOffReason("");
    setErrorMessage(null);
    setSuccessMessage(null);
    setSelectedLeaveTypeId("");
    setLeaveOption("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (activeTab === "LEAVE") {
      if (!selectedLeaveTypeId) {
        setErrorMessage("Please select a leave type.");
        return;
      }
      if (!leaveOption) {
        setErrorMessage("Please select a leave option.");
        return;
      }
      if (!fromDate || !toDate) {
        setErrorMessage("Please select both from and to dates.");
        return;
      }
      if (new Date(toDate) < new Date(fromDate)) {
        setErrorMessage("To Date cannot be earlier than From Date.");
        return;
      }
      if (isStationLeave && !stationLeaveDetails.trim()) {
        setErrorMessage("Please specify destination / station leave travel details.");
        return;
      }
      const selectedType = availableTypes.find((t) => t.id === Number(selectedLeaveTypeId));
      if (selectedType?.requiresAttachment && attachments.length === 0) {
        setErrorMessage(`Document attachment is mandatory for ${selectedType.name}. Please attach supporting document(s).`);
        return;
      }

      setSubmitting(true);
      try {
        let finalReason = reason.trim();
        if (attachments.length > 0) {
          finalReason = `${finalReason} [Attachments: ${attachments.join(", ")}]`;
        }

        const res = await fetch("/api/employee/leaves", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leaveTypeId: Number(selectedLeaveTypeId),
            leaveOption,
            startDate: fromDate,
            endDate: toDate,
            reason: finalReason,
            leaveAddress: leaveAddress.trim() || undefined,
            contactPhone: contactPhone.trim() || undefined,
            isStationLeave,
            stationLeaveDetails: isStationLeave ? stationLeaveDetails.trim() || undefined : undefined,
            attachmentName: attachments.join(", ") || undefined,
            attachments,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || data.error || "Failed to submit leave request.");
        }

        setSuccessMessage("Leave application submitted successfully!");
        setTimeout(() => {
          handleClear();
          if (onSuccess) onSuccess();
          onClose();
        }, 1200);
      } catch (err: any) {
        setErrorMessage(err.message || "An unexpected error occurred.");
      } finally {
        setSubmitting(false);
      }
    } else {
      // Comp-Off submission
      if (!workedDate) {
        setErrorMessage("Please select the date worked.");
        return;
      }
      if (!compOffReason.trim()) {
        setErrorMessage("Please provide justification for comp-off claim.");
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch("/api/employee/overtime", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: workedDate,
            hours: hoursWorked,
            reason: compOffReason.trim(),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || data.error || "Failed to submit comp-off claim.");
        }

        setSuccessMessage("Comp-off claim submitted successfully!");
        setTimeout(() => {
          handleClear();
          if (onSuccess) onSuccess();
          onClose();
        }, 1200);
      } catch (err: any) {
        setErrorMessage(err.message || "An unexpected error occurred.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-all duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-300 ease-out ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sliding Drawer Panel */}
      <div
        className={`relative z-10 w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-gray-200 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-white">
          <div>
            <h2 className="text-lg font-medium text-gray-900 tracking-tight">Apply Leave</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs (Apply Leave vs Apply Comp Off) */}
        <div className="flex border-b border-gray-200 px-6 py-3 gap-2 bg-white">
          <button
            type="button"
            onClick={() => {
              setActiveTab("LEAVE");
              setErrorMessage(null);
            }}
            className={`px-4 py-2 rounded-md font-medium text-sm transition-all duration-150 flex items-center gap-2 cursor-pointer ${activeTab === "LEAVE"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
          >
            <FileText className="w-4 h-4" />
            <span>Apply Leave</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("COMP_OFF");
              setErrorMessage(null);
            }}
            className={`px-4 py-2 rounded-md font-medium text-sm transition-all duration-150 flex items-center gap-2 cursor-pointer ${activeTab === "COMP_OFF"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Apply Comp Off</span>
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Notifications */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3 text-sm font-medium rounded-md bg-rose-50 text-rose-700 border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 p-3 text-sm font-medium rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {activeTab === "LEAVE" ? (
            <>
              {/* Row 1: Leave Type (Left) + Leave Option (Right) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    Leave Type <span className="text-rose-500">*</span>
                  </label>
                  <ThemedSelect
                    value={String(selectedLeaveTypeId)}
                    onChange={(val) => setSelectedLeaveTypeId(Number(val))}
                    options={[
                      { value: "", label: "Select an option" },
                      ...availableTypes.map((type) => ({
                        value: String(type.id),
                        label: `${type.name} ${type.balance !== undefined ? `(Balance: ${type.balance})` : type.availed !== undefined ? `(Availed: ${type.availed})` : ""}`,
                      }))
                    ]}
                    size="md"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    Leave Option <span className="text-rose-500">*</span>
                  </label>
                  <ThemedSelect
                    value={leaveOption}
                    onChange={(val: any) => setLeaveOption(val)}
                    options={[
                      { value: "", label: "Select an option" },
                      { value: "FULL_DAY", label: "Full Day" },
                      { value: "HALF_DAY_FIRST", label: "Half Day - First Half" },
                      { value: "HALF_DAY_SECOND", label: "Half Day - Second Half" },
                    ]}
                    size="md"
                  />
                </div>
              </div>

              {/* Row 2: Dates Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    From Date <span className="text-rose-500">*</span>
                  </label>
                  <DatePicker
                    value={fromDate}
                    onChange={(val) => {
                      setFromDate(val);
                    }}
                    size="sm"
                    placeholder="Select start date"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    To Date <span className="text-rose-500">*</span>
                  </label>
                  <DatePicker
                    value={toDate}
                    minDate={fromDate}
                    onChange={setToDate}
                    size="sm"
                    placeholder="Select end date"
                  />
                </div>
              </div>

              {/* Total Days */}
              {/* <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
                <span className="text-xs font-semibold text-gray-700">Total Day(s)</span>
                <span className="text-xs font-bold text-indigo-600 px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-200">
                  {totalDays} {totalDays === 1 ? "Day" : "Days"}
                </span>
              </div> */}

              {/* Reason for Leave */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-gray-700">
                    Reason for Leave <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400 tabular-nums">
                    {reason.length} / 500 characters
                  </span>
                </div>
                <textarea
                  value={reason}
                  maxLength={500}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="State the reason for your leave request..."
                  rows={3}
                  className="w-full p-3 rounded-md bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"
                  required
                />
              </div>

              {/* Leave Address & Contact Phone */}
              <div className="p-4 rounded-md bg-gray-50/80 border border-gray-200 space-y-2.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-500" />
                  <span>Leave Address &amp; Contact Details</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={leaveAddress}
                      onChange={(e) => setLeaveAddress(e.target.value)}
                      placeholder="Address during leave..."
                      className="w-full px-3 py-2 rounded-md bg-white border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="Phone / Mobile No..."
                      className="w-full px-3 py-2 rounded-md bg-white border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Permission to Leave Station Sought (Station Leave) */}
              <div className="p-4 rounded-md bg-gray-50/80 border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isStationLeave}
                      onChange={(e) => setIsStationLeave(e.target.checked)}
                      className="rounded-sm text-blue-600 focus:ring-blue-600 w-4 h-4 cursor-pointer"
                    />
                    <span className="font-medium text-sm text-gray-800 flex items-center gap-1.5">
                      <Plane className="w-4 h-4 text-blue-600" />
                      <span>Permission to Leave Station Sought?</span>
                    </span>
                  </label>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-sm border ${
                    isStationLeave ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-gray-100 text-gray-500 border-gray-200"
                  }`}>
                    {isStationLeave ? "YES" : "NO"}
                  </span>
                </div>

                {isStationLeave && (
                  <div className="pt-1 animate-in fade-in space-y-1">
                    <label className="block text-xs font-medium text-gray-600">
                      Destination / Travel Details <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required={isStationLeave}
                      value={stationLeaveDetails}
                      onChange={(e) => setStationLeaveDetails(e.target.value)}
                      placeholder="Destination city/country and travel mode..."
                      className="w-full px-3 py-2 rounded-md bg-white border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    />
                  </div>
                )}
              </div>

              {/* Supporting Document / Attachment */}
              {(() => {
                const currentSelected = availableTypes.find((t) => t.id === Number(selectedLeaveTypeId));
                const isMandatory = Boolean(currentSelected?.requiresAttachment);
                return (
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-medium text-gray-700">
                      Supporting Documents {isMandatory ? <span className="text-rose-500">*</span> : <span className="text-gray-400 font-normal">(Optional)</span>}
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5">
                        <label className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-[13px] font-medium cursor-pointer shadow-xs transition-all">
                          <Paperclip className="w-4 h-4 text-blue-600" />
                          <span>{attachments.length > 0 ? "Add More Files" : "Choose Documents"}</span>
                          <input
                            type="file"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files.length > 0) {
                                const names = Array.from(files).map((f) => f.name);
                                setAttachments((prev) => Array.from(new Set([...prev, ...names])));
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                        {attachments.length === 0 && (
                          <span className="text-xs text-gray-400">No documents selected (select one or more files)</span>
                        )}
                      </div>

                      {attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {attachments.map((file, idx) => (
                            <div
                              key={`${file}-${idx}`}
                              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-50 text-gray-700 border border-gray-200 text-[13px] font-normal"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[180px]">{file}</span>
                              <button
                                type="button"
                                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-gray-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                                title="Remove file"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Policy Notice */}
              <div className="p-3.5 rounded-md bg-amber-50/90 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="italic text-amber-800 leading-relaxed">
                  (Note: Any period of absence without a corresponding leave application will be without pay and will be treated as unauthorized absence which constitutes break).
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Comp-Off Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    Date Worked <span className="text-rose-500">*</span>
                  </label>
                  <DatePicker
                    value={workedDate}
                    onChange={setWorkedDate}
                    size="sm"
                    placeholder="Select worked date"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-gray-700">
                    Hours Worked <span className="text-rose-500">*</span>
                  </label>
                  <ThemedSelect
                    value={String(hoursWorked)}
                    onChange={(val) => setHoursWorked(val ? Number(val) : "")}
                    options={[
                      { value: "", label: "Select hours" },
                      { value: "4", label: "4 Hours (Half Day Credit)" },
                      { value: "8", label: "8 Hours (Full Day Credit)" },
                      { value: "12", label: "12 Hours (1.5 Day Credit)" },
                    ]}
                    size="md"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-gray-700">
                  Reason / Task Details <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={compOffReason}
                  maxLength={500}
                  onChange={(e) => setCompOffReason(e.target.value)}
                  placeholder="Explain duties performed on the overtime date..."
                  rows={3}
                  className="w-full p-3 rounded-md bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"
                  required
                />
              </div>
            </>
          )}
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer"
            disabled={submitting}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 rounded-md text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
