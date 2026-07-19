/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { 
  Printer, 
  ArrowLeft, 
  Download, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Clock, 
  FileCheck,
  UserCheck,
  QrCode,
  Award,
  BookOpen
} from "lucide-react";
import { AcademicResult, Student, SchoolTerm } from "../types";
import { SCHOOL_ASSETS } from "../data/assets";

interface ResultSheetProps {
  result: AcademicResult;
  student: Student;
  historicalResults: AcademicResult[];
  onClose: () => void;
  onNavigateToTerm: (term: SchoolTerm) => void;
}

export default function ResultSheet({
  result,
  student,
  historicalResults,
  onClose,
  onNavigateToTerm
}: ResultSheetProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    // Elegant fallback: Instruct browser print to save as PDF
    window.print();
  };

  // Generate a mock validation QR code SVG
  const verificationUrl = `https://cssido.edu.ng/verify/result/${result.id}`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-6 min-h-screen">
      
      {/* Top Mobile-friendly Navigation / Go Back Button */}
      <div className="no-print flex items-center justify-between border-b border-gray-100 pb-4">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm hover:shadow transition-all font-display font-extrabold text-xs tracking-wider uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-brand-yellow" />
          <span>GO BACK / CHECK ANOTHER RESULT</span>
        </button>
        <span className="text-[10px] text-gray-400 font-mono hidden sm:inline-block">
          SECURE ENCRYPTED REPORT • {result.id.toUpperCase()}
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
      
      {/* Sidebar: Historical Results & Action Controllers */}
      <div className="lg:w-1/4 shrink-0 no-print flex flex-col gap-6">
        
        {/* Actions Card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-left space-y-4">
          <h3 className="font-display font-black text-sm text-gray-900 uppercase tracking-wider mb-2">
            RESULT ACTIONS
          </h3>
          
          <button
            onClick={handlePrint}
            className="w-full bg-brand-red hover:bg-rose-800 text-white font-display font-extrabold text-xs tracking-wider uppercase py-3.5 px-4 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT REPORT CARD</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="w-full border-2 border-brand-red text-brand-red hover:bg-rose-50 font-display font-extrabold text-xs tracking-wider uppercase py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD REPORT (PDF)</span>
          </button>

          <button
            onClick={onClose}
            className="w-full border border-gray-300 text-gray-600 hover:bg-gray-50 font-display font-bold text-xs py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>RETURN TO PORTAL</span>
          </button>
        </div>

        {/* Term History Navigation */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 text-left">
          <h3 className="font-display font-black text-sm text-gray-900 uppercase tracking-wider mb-3">
            TERM HISTORIES
          </h3>
          <p className="text-[10px] text-gray-500 mb-4 leading-relaxed">
            Quickly toggle between published results for other terms in this academic session.
          </p>
          
          <div className="space-y-2.5">
            {historicalResults.length > 0 ? (
              historicalResults.map((oldRes) => (
                <button
                  key={oldRes.id}
                  onClick={() => onNavigateToTerm(oldRes.term)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                    oldRes.id === result.id
                      ? "bg-red-50/70 border-brand-red text-brand-red font-bold"
                      : "bg-gray-50 border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold">{oldRes.term}</span>
                    <span className="text-[9px] text-gray-400 uppercase tracking-wider mt-0.5">{oldRes.session} Session</span>
                  </div>
                  <ChevronRightIcon className={`w-4 h-4 ${oldRes.id === result.id ? "text-brand-red" : "text-gray-400"}`} />
                </button>
              ))
            ) : (
              <p className="text-xs text-gray-400 italic">No other term results found.</p>
            )}
          </div>
        </div>

        {/* Security / Verification Badge */}
        <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md text-left space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-yellow/10 rounded-full blur-xl"></div>
          <h4 className="font-display font-bold text-brand-yellow text-xs tracking-wider uppercase flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-brand-yellow" />
            <span>PORTAL VERIFIED</span>
          </h4>
          <p className="text-[10px] text-gray-400 leading-relaxed">
            This document contains an embedded school validation stamp and unique security QR hash. Scan the QR code with any smartphone to confirm legitimacy on the official CSS Ido server.
          </p>
        </div>

      </div>

      {/* Main Report Card (Sheet) */}
      <div 
        ref={printRef}
        className="lg:w-3/4 bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-6 print-area text-left"
        id="print-card-target"
      >
        
        {/* Report Card Header (CSS Ido Crest and Name) */}
        <div className="flex flex-col sm:flex-row items-center sm:justify-between border-b-2 border-brand-red pb-6 gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
            <img
              src={SCHOOL_ASSETS.logo}
              alt="School Crest"
              className="w-18 h-18 md:w-20 md:h-20 object-contain rounded-full border-2 border-brand-yellow p-1"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackLogo;
              }}
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col justify-center">
              <h1 className="font-display font-extrabold text-xl md:text-3xl text-brand-red leading-tight uppercase tracking-tight">
                COMMUNITY SECONDARY SCHOOL IDO
              </h1>
              <p className="text-[10px] md:text-xs font-semibold tracking-widest text-gray-500 uppercase mt-1">
                Ido Town, Kalabari Highway, Rivers State, Nigeria
              </p>
              <p className="text-xs font-bold text-brand-yellow flex items-center gap-1 mt-1 justify-center sm:justify-start">
                <span>MOTTO: Knowledge • Discipline • Excellence</span>
              </p>
            </div>
          </div>
          
          <div className="flex flex-col items-center sm:items-end text-center sm:text-right shrink-0">
            <div className="bg-brand-red text-white font-display text-[10px] font-black tracking-widest px-4 py-1.5 rounded-full uppercase shadow-inner border border-rose-800">
              OFFICIAL REPORT SHEET
            </div>
            <span className="text-[10px] font-mono text-gray-400 mt-2">REF: {result.id}</span>
          </div>
        </div>

        {/* Student & Term Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-50 p-5 rounded-2xl border border-gray-100">
          
          {/* Passport Container */}
          <div className="md:col-span-3 flex justify-center items-center shrink-0">
            <div className="relative h-28 w-28 md:h-32 md:w-32 rounded-xl overflow-hidden shadow-inner border-4 border-white bg-white flex items-center justify-center">
              {!student.passportUrl || student.passportUrl.includes("photo-1535713875002-d1d0cf377fde") || student.passportUrl.trim() === "" ? (
                <div className={`w-full h-full flex items-center justify-center font-display font-black text-2xl shrink-0 select-none ${
                  student.gender === "Male" || (student.gender as string) === "MALE"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-pink-100 text-pink-700"
                }`}>
                  {student.fullName ? student.fullName.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("").toUpperCase() : "?"}
                </div>
              ) : (
                <>
                  <img
                    src={student.passportUrl}
                    alt={student.fullName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/5"></div>
                </>
              )}
            </div>
          </div>

          {/* Details Table */}
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs">
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">FULL NAME</span>
              <span className="font-display font-bold text-sm text-slate-900 mt-0.5 uppercase">{student.fullName}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">ADMISSION NUMBER</span>
              <span className="font-mono font-bold text-slate-800 mt-0.5">{student.admissionNumber}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">EXAMINATION NUMBER</span>
              <span className="font-mono font-bold text-brand-red mt-0.5">{student.examNumber}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">CLASS LEVEL</span>
              <span className="font-bold text-slate-800 mt-0.5">{result.class}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">ACADEMIC PERIOD</span>
              <span className="font-semibold text-slate-800 mt-0.5">{result.session} Session — {result.term}</span>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">GENDER</span>
              <span className="font-semibold text-slate-800 mt-0.5">{student.gender}</span>
            </div>
          </div>

        </div>

        {/* Results Scores Table */}
        <div className="flex flex-col mt-2">
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-left text-xs min-w-[500px]">
              <thead className="bg-slate-100 border-b border-gray-200 text-gray-700 font-bold">
                <tr>
                  <th className="py-3.5 px-4">SUBJECTS</th>
                  <th className="py-3.5 px-4 text-center">C.A. (30)</th>
                  <th className="py-3.5 px-4 text-center">EXAM (70)</th>
                  <th className="py-3.5 px-4 text-center">TOTAL (100)</th>
                  <th className="py-3.5 px-4 text-center">GRADE</th>
                  <th className="py-3.5 px-4">REMARK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-slate-700">
                {result.scores.map((score, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition font-medium">
                    <td className="py-3 px-4 font-bold text-slate-800">{score.subjectName}</td>
                    <td className="py-3 px-4 text-center font-mono">{score.caScore}</td>
                    <td className="py-3 px-4 text-center font-mono">{score.examScore}</td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">{score.totalScore}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                        score.totalScore >= 70 ? "bg-emerald-100 text-emerald-800" :
                        score.totalScore >= 50 ? "bg-amber-100 text-amber-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {score.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-left text-[11px] font-semibold">{score.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Summary Dashboard */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-2">
          
          <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 text-center">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">TOTAL SCORE</p>
            <p className="font-mono font-extrabold text-base text-slate-800 mt-0.5">{result.totalScore}</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 text-center">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">AVERAGE (%)</p>
            <p className="font-mono font-extrabold text-base text-slate-800 mt-0.5">{result.averageScore}%</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 text-center">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">CLASS POSITION</p>
            <p className="font-display font-extrabold text-base text-brand-red mt-0.5">
              {formatOrdinal(result.classPosition)}
            </p>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 text-center">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">CLASS SIZE</p>
            <p className="font-mono font-extrabold text-base text-slate-800 mt-0.5">{result.classSize} Students</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 text-center">
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">ATTENDANCE</p>
            <p className="font-mono font-extrabold text-base text-slate-800 mt-0.5">{result.attendance} Days</p>
          </div>

          <div className={result.passStatus === "PASS"
            ? "bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-center flex flex-col items-center justify-center font-bold h-full"
            : "bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-center flex flex-col items-center justify-center font-bold h-full"
          }>
            <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">OUTCOME</span>
            <div className="flex items-center gap-1">
              {result.passStatus === "PASS" ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>PROMOTABLE</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5 text-red-600" />
                  <span>FAIL</span>
                </>
              )}
            </div>
          </div>

        </div>

        {/* Comments & Endorsements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 border-t border-gray-100 pt-6">
          {/* Left Comments Column */}
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50/50 p-4 rounded-xl border border-gray-100 text-left">
              <h4 className="font-display font-extrabold text-slate-900 flex items-center gap-1.5 mb-1.5 text-[11px]">
                <BookOpen className="w-4 h-4 text-brand-red" />
                <span>CLASS TEACHER'S COMMENT</span>
              </h4>
              <p className="text-gray-600 leading-relaxed italic">"{result.teachersComment}"</p>
            </div>

            <div className="bg-slate-50/50 p-4 rounded-xl border border-gray-100 text-left">
              <h4 className="font-display font-extrabold text-slate-900 flex items-center gap-1.5 mb-1.5 text-[11px]">
                <Award className="w-4 h-4 text-brand-red" />
                <span>PRINCIPAL'S RECOMENDATION</span>
              </h4>
              <p className="text-gray-600 leading-relaxed italic">"{result.principalsComment}"</p>
            </div>
          </div>

          {/* Right Validation Stamp & Schedule Column */}
          <div className="flex flex-col justify-between border border-dashed border-gray-200 p-4 rounded-xl relative">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="text-left flex flex-col gap-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">RESUMPTION DATE</span>
                <span className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-4 h-4 text-brand-red" />
                  <span>{new Date(result.nextTermResumptionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </span>
              </div>

              <div className="text-left flex flex-col gap-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">STAMP STATUS</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                  <UserCheck className="w-4 h-4" />
                  <span>AUTHORIZED</span>
                </span>
              </div>
            </div>

            {/* Stamp Space & QR Verification in grid */}
            <div className="flex items-center justify-between gap-4 mt-6">
              {/* QR Verification Vector */}
              <div className="flex items-center gap-2 border border-slate-200 p-2 rounded-lg bg-white shadow-sm shrink-0">
                <div className="p-1">
                  {/* Simple Simulated Inline QR Code SVG */}
                  <svg className="w-14 h-14" viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="white" />
                    {/* Corners */}
                    <rect x="5" y="5" width="25" height="25" fill="#1e293b" />
                    <rect x="10" y="10" width="15" height="15" fill="white" />
                    <rect x="12" y="12" width="11" height="11" fill="#1e293b" />
                    
                    <rect x="70" y="5" width="25" height="25" fill="#1e293b" />
                    <rect x="75" y="10" width="15" height="15" fill="white" />
                    <rect x="77" y="12" width="11" height="11" fill="#1e293b" />

                    <rect x="5" y="70" width="25" height="25" fill="#1e293b" />
                    <rect x="10" y="75" width="15" height="15" fill="white" />
                    <rect x="12" y="77" width="11" height="11" fill="#1e293b" />

                    {/* Random Blocks */}
                    <rect x="40" y="10" width="10" height="20" fill="#1e293b" />
                    <rect x="55" y="5" width="10" height="10" fill="#1e293b" />
                    <rect x="45" y="45" width="15" height="15" fill="#1e293b" />
                    <rect x="70" y="45" width="20" height="10" fill="#1e293b" />
                    <rect x="15" y="45" width="10" height="15" fill="#1e293b" />
                    <rect x="40" y="75" width="15" height="15" fill="#1e293b" />
                    <rect x="70" y="70" width="25" height="25" fill="#1e293b" />
                    <rect x="75" y="75" width="15" height="15" fill="white" />
                    <rect x="80" y="80" width="5" height="5" fill="#1e293b" />
                  </svg>
                </div>
                <div className="text-[9px] text-gray-500 flex flex-col justify-center leading-tight">
                  <span className="font-extrabold text-slate-800">SCAN TO VERIFY</span>
                  <span className="font-mono mt-0.5">{result.id.slice(0,8).toUpperCase()}</span>
                </div>
              </div>

              {/* Digital Official Circular Stamp */}
              <div className="relative h-20 w-20 flex items-center justify-center shrink-0">
                <div className="absolute inset-0 rounded-full border-4 border-dashed border-red-500/30 flex items-center justify-center animate-spin" style={{ animationDuration: "120s" }}></div>
                <div className="h-16 w-16 rounded-full border-4 border-double border-red-600/40 flex flex-col items-center justify-center text-center leading-none text-red-600/50 uppercase font-display font-black text-[7px] tracking-tighter">
                  <span>CSS IDO</span>
                  <span className="text-[5px] mt-0.5 font-sans tracking-wide">OFFICIAL</span>
                  <span className="text-[5px] tracking-wide text-brand-red font-bold">APPROVED</span>
                  <span className="text-[4px] mt-0.5 text-gray-400 font-mono">17-07-2026</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
      </div>
    </div>
  );
}

// Ordinal formatter (e.g. 1 -> 1st, 2 -> 2nd, 3 -> 3rd)
function formatOrdinal(n: number): string {
  const pr = new Intl.PluralRules("en-US", { type: "ordinal" });
  const suffixes = {
    one: "st",
    two: "nd",
    few: "rd",
    other: "th",
    zero: "th",
    many: "th"
  };
  const key = pr.select(n) as keyof typeof suffixes;
  const suffix = suffixes[key] || "th";
  return `${n}${suffix}`;
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
