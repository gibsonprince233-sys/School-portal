/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, AlertTriangle, HelpCircle, X, Award, KeyRound, User, Mail, Send, CheckCircle2, ArrowLeft } from "lucide-react";
import { SCHOOL_ASSETS } from "../data/assets";
import { db } from "../lib/firebase";
import { doc, setDoc } from "firebase/firestore";

interface ResultCheckerProps {
  onClose: () => void;
  onLogin: (admissionNumber: string, pin: string) => Promise<boolean>;
  checkerError: string | null;
  setCheckerError: (err: string | null) => void;
}

export default function ResultChecker({
  onClose,
  onLogin,
  checkerError,
  setCheckerError
}: ResultCheckerProps) {
  const [admissionNumber, setAdmissionNumber] = useState("");
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Forgot PIN state
  const [isForgotPinOpen, setIsForgotPinOpen] = useState(false);
  const [forgotName, setForgotName] = useState("");
  const [forgotAdmission, setForgotAdmission] = useState("");
  const [forgotContact, setForgotContact] = useState("");
  const [forgotMessage, setForgotMessage] = useState("");
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckerError(null);
    
    if (!admissionNumber.trim()) {
      setCheckerError("Please enter your Admission Number.");
      return;
    }
    if (!pin.trim()) {
      setCheckerError("Please enter your 4-digit security PIN.");
      return;
    }
    if (pin.trim().length !== 4) {
      setCheckerError("PIN must be exactly 4 digits.");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await onLogin(admissionNumber.trim().toUpperCase(), pin.trim());
      if (success) {
        onClose();
      }
    } catch (err) {
      setCheckerError("Authentication failed. Please verify connection and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError(null);

    if (!forgotName.trim() || !forgotAdmission.trim() || !forgotContact.trim()) {
      setRequestError("Please fill in all required fields.");
      return;
    }

    setIsSendingRequest(true);
    try {
      const requestId = `req-${Date.now()}`;
      const newRequest = {
        id: requestId,
        fullName: forgotName.trim(),
        admissionNumber: forgotAdmission.trim().toUpperCase(),
        contactMethod: forgotContact.trim(),
        message: forgotMessage.trim() || "Forgot PIN assistance requested.",
        timestamp: new Date().toISOString(),
        resolved: false
      };

      await setDoc(doc(db, "pin_requests", requestId), newRequest);
      setRequestSuccess(true);
    } catch (err: any) {
      console.error("Error sending PIN request:", err);
      setRequestError("Could not submit request. Please check your internet connection.");
    } finally {
      setIsSendingRequest(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-md z-50 overflow-y-auto flex justify-center p-4">
      <div className="min-h-full w-full max-w-lg flex items-center justify-center py-8">
        {/* Container card */}
        <div className="glass-card w-full p-6 md:p-8 rounded-3xl text-left border border-white/40 shadow-2xl relative overflow-hidden animate-fade-in my-auto">
          
          {/* Banner header inside card */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-yellow via-brand-red to-brand-yellow"></div>
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>

        {!isForgotPinOpen ? (
          <>
            {/* Heading */}
            <div className="flex items-center gap-3.5 mb-6">
              <img
                src={SCHOOL_ASSETS.logo}
                alt="School Logo"
                className="w-12 h-12 object-contain rounded-full shadow-sm"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackLogo;
                }}
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="font-display font-extrabold text-lg md:text-xl text-gray-900 leading-tight">
                  STUDENT LOGIN PORTAL
                </h2>
                <p className="text-xs text-brand-red font-semibold">Community Secondary School Ido</p>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed mb-6">
              Log in with your admission number and 4-digit administrative PIN to view your academic profile and check report cards.
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Admission Number */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-brand-red" />
                  <span>Admission Number <span className="text-brand-red">*</span></span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. CSS/IDO/2026/001"
                  value={admissionNumber}
                  onChange={(e) => setAdmissionNumber(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red text-gray-800 font-mono font-bold uppercase"
                />
              </div>

              {/* Security PIN */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-brand-red" />
                    <span>4-Digit security PIN <span className="text-brand-red">*</span></span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckerError(null);
                      setIsForgotPinOpen(true);
                    }}
                    className="text-[10px] text-brand-red font-bold hover:underline uppercase tracking-wide cursor-pointer"
                  >
                    Forgot PIN?
                  </button>
                </div>
                <input
                  type="password"
                  maxLength={4}
                  pattern="[0-9]*"
                  inputMode="numeric"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red text-gray-800 font-mono font-bold text-center tracking-[0.5em] text-lg"
                />
              </div>

              {/* Error Message */}
              {checkerError && (
                <div className="bg-red-50 border-l-4 border-brand-red p-3.5 rounded-xl flex items-start gap-3 mt-4 animate-shake">
                  <AlertTriangle className="w-5 h-5 text-brand-red shrink-0" />
                  <div className="text-xs text-red-800 leading-relaxed font-semibold">
                    <p>{checkerError}</p>
                  </div>
                </div>
              )}

              {/* Quick Help Guide */}
              <div className="bg-slate-50 p-3.5 rounded-xl flex items-start gap-2.5 mt-2">
                <HelpCircle className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  <strong>Access Helper:</strong> If the admin has not generated your PIN yet, log into your admin dashboard and assign a 4-digit PIN under <strong>Scholars Directory</strong>.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand-red text-white hover:bg-rose-800 font-display font-black text-sm tracking-widest uppercase py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2.5 mt-2 cursor-pointer disabled:bg-rose-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>LOGGING IN...</span>
                  </span>
                ) : (
                  <>
                    <Search className="w-4 h-4 stroke-[3px]" />
                    <span>LOGIN / VIEW PROFILE</span>
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <>
            {/* Forgot PIN Form */}
            <button
              type="button"
              onClick={() => {
                setRequestError(null);
                setIsForgotPinOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs text-brand-red font-bold hover:underline mb-4 uppercase tracking-wider cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Go Back to Login</span>
            </button>

            <div className="flex items-center gap-3.5 mb-4">
              <div className="p-2 bg-rose-50 rounded-xl">
                <KeyRound className="w-6 h-6 text-brand-red" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-lg text-gray-900 leading-tight">
                  FORGOT SECURITY PIN
                </h2>
                <p className="text-xs text-gray-500">Send support message to Admin</p>
              </div>
            </div>

            {requestSuccess ? (
              <div className="text-center py-6 space-y-4 animate-fade-in">
                <div className="inline-flex items-center justify-center p-3 bg-emerald-50 text-emerald-600 rounded-full mb-2">
                  <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
                </div>
                <h3 className="font-display font-extrabold text-base text-gray-900 uppercase">REQUEST SENT SUCCESSFULLY</h3>
                <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                  Your assistance request has been queued in the admin dashboard. The school principal or portal registrar will check your record and update/provide your PIN shortly.
                </p>
                <button
                  onClick={() => {
                    setRequestSuccess(false);
                    setIsForgotPinOpen(false);
                    setForgotName("");
                    setForgotAdmission("");
                    setForgotContact("");
                    setForgotMessage("");
                  }}
                  className="bg-brand-red text-white font-display font-black text-xs tracking-wider uppercase px-6 py-3 rounded-xl shadow-md hover:bg-rose-800 transition cursor-pointer"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPinSubmit} className="space-y-4 text-xs mt-2">
                <p className="text-[11px] text-gray-500 leading-relaxed mb-2">
                  Provide your official registry details. A notification will be immediately dispatched to the administrative dashboard where the registrar will view and resolve your query.
                </p>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-gray-700 uppercase tracking-wider">Your Full Name <span className="text-brand-red">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Soberekon Soberekon"
                    value={forgotName}
                    onChange={(e) => setForgotName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-brand-red font-semibold text-gray-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-gray-700 uppercase tracking-wider">Admission Number <span className="text-brand-red">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSS/IDO/2026/001"
                    value={forgotAdmission}
                    onChange={(e) => setForgotAdmission(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-brand-red font-mono font-bold uppercase text-gray-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-gray-700 uppercase tracking-wider">How to contact you (Phone / Email) <span className="text-brand-red">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 0803XXXXXXX or student@email.com"
                    value={forgotContact}
                    onChange={(e) => setForgotContact(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-brand-red font-semibold text-gray-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-gray-700 uppercase tracking-wider">Message to Admin (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Please I forgot my PIN, I need to check my Second Term results."
                    value={forgotMessage}
                    onChange={(e) => setForgotMessage(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs focus:outline-none focus:border-brand-red leading-relaxed text-gray-800"
                  />
                </div>

                {requestError && (
                  <div className="bg-red-50 border-l-4 border-brand-red p-3 rounded-lg text-red-800 font-semibold leading-relaxed">
                    {requestError}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSendingRequest}
                    className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs py-3 rounded-xl shadow-md uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-rose-400 disabled:cursor-not-allowed"
                  >
                    {isSendingRequest ? (
                      <span>SENDING...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>SEND MESSAGE</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsForgotPinOpen(false)}
                    className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-600 font-display font-bold text-xs py-3 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );
}
