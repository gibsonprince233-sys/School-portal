/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Student, AcademicResult, StudentGender } from "../types";
import { SCHOOL_ASSETS } from "../data/assets";
import { 
  User, 
  Award, 
  BookOpen, 
  LogOut, 
  Calendar, 
  ArrowLeft, 
  TrendingUp, 
  FileCheck, 
  ChevronRight,
  ShieldCheck,
  MapPin,
  ClipboardList
} from "lucide-react";

interface StudentProfileProps {
  student: Student;
  results: AcademicResult[];
  onLogout: () => void;
  onViewResult: (result: AcademicResult) => void;
}

export default function StudentProfile({
  student,
  results,
  onLogout,
  onViewResult
}: StudentProfileProps) {
  
  // Filter and sort results for this specific student
  const studentResults = results
    .filter(r => r.studentId === student.id && r.isPublished)
    .sort((a, b) => b.session.localeCompare(a.session) || b.term.localeCompare(a.term));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8 min-h-screen animate-fade-in text-left">
      
      {/* Header Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-200 pb-4 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-gray-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-brand-red shrink-0" />
            <span>STUDENT HUB</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold font-mono">
            Verified Portal Profile • {student.admissionNumber}
          </p>
        </div>
        
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 font-display font-bold text-xs tracking-wider uppercase transition cursor-pointer shadow-sm"
        >
          <LogOut className="w-4 h-4 text-brand-red" />
          <span>Logout Portal</span>
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Profile Information & Registered Subjects (Col Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Profile Details Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-yellow via-brand-red to-brand-yellow"></div>
            
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mt-4">
              {/* Passport Photo */}
              <div className="relative">
                {!student.passportUrl || student.passportUrl.includes("photo-1535713875002-d1d0cf377fde") || student.passportUrl.trim() === "" ? (
                  <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center font-display font-black text-2xl shrink-0 select-none border-4 border-slate-50 shadow-inner ${
                    student.gender === StudentGender.MALE || (student.gender as string) === "Male"
                      ? "bg-blue-100 text-blue-700 border-blue-200"
                      : "bg-pink-100 text-pink-700 border-pink-200"
                  }`}>
                    {student.fullName ? student.fullName.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("").toUpperCase() : "?"}
                  </div>
                ) : (
                  <img
                    src={student.passportUrl}
                    alt={student.fullName}
                    className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-2xl border-4 border-slate-50 shadow-inner"
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="absolute -bottom-1 -right-1 bg-brand-yellow text-brand-red p-1 rounded-lg border-2 border-white shadow">
                  <Award className="w-4 h-4" />
                </span>
              </div>

              {/* Bio details */}
              <div className="text-center sm:text-left space-y-1">
                <h2 className="font-display font-extrabold text-xl text-gray-900 uppercase tracking-tight leading-tight">
                  {student.fullName}
                </h2>
                <p className="text-xs text-brand-red font-bold uppercase tracking-wider">{student.currentClass} Scholar</p>
                
                <div className="pt-2 text-xs text-gray-500 font-mono space-y-1">
                  <p><span className="font-bold">ADMISSION:</span> {student.admissionNumber}</p>
                  <p><span className="font-bold">EXAMINATION:</span> {student.examNumber}</p>
                  <p><span className="font-bold">GENDER:</span> {student.gender}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Registered Subjects Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col gap-4 text-left">
            <h3 className="font-display font-extrabold text-sm text-gray-900 uppercase tracking-wider flex items-center gap-2 border-b pb-3 border-gray-100">
              <ClipboardList className="w-4 h-4 text-brand-red" />
              <span>ACTIVE TERM SUBJECTS</span>
            </h3>
            
            <p className="text-[11px] text-gray-400 -mt-1 leading-relaxed">
              These are the academic course parameters registered for this scholar during this evaluation term.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {student.registeredSubjects && student.registeredSubjects.length > 0 ? (
                student.registeredSubjects.map((sub, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-gray-100/60 text-[11px] font-bold text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow shrink-0"></span>
                    <span className="truncate">{sub}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 italic">No registered subjects found.</p>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Term Report Cards / Terminal Evaluation Historiess (Col Span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col gap-5">
            <div>
              <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase tracking-tight flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-brand-red" />
                <span>TERMINAL EVALUATION SHEETS</span>
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Select and view your published report card documents below. Drafted results are only visible once validated and released by the Principal.
              </p>
            </div>

            <div className="space-y-4">
              {studentResults.length > 0 ? (
                studentResults.map((result) => (
                  <div 
                    key={result.id} 
                    className="group border border-gray-100 hover:border-brand-red/30 hover:bg-rose-50/10 p-5 rounded-2xl shadow-sm hover:shadow transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-extrabold text-base text-gray-900 group-hover:text-brand-red transition">
                          {result.term}
                        </span>
                        <span className="text-[10px] bg-slate-100 font-bold px-2 py-0.5 rounded text-gray-600 font-mono">
                          {result.session}
                        </span>
                      </div>
                      
                      {/* Brief parameters */}
                      <div className="grid grid-cols-2 sm:flex items-center gap-x-4 gap-y-1 text-[11px] text-gray-500 font-semibold font-mono">
                        <p className="flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
                          <span>AVG: <strong className="text-slate-800">{result.averageScore}%</strong></span>
                        </p>
                        <p className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-brand-red shrink-0" />
                          <span>POSITION: <strong className="text-slate-800">{result.classPosition}/{result.classSize}</strong></span>
                        </p>
                        <p className="flex items-center gap-1 sm:ml-2">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider ${
                            result.passStatus === "PASS" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-brand-red"
                          }`}>
                            {result.passStatus}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onViewResult(result)}
                      className="w-full sm:w-auto bg-slate-900 group-hover:bg-brand-red text-white font-display font-extrabold text-xs tracking-wider uppercase px-4.5 py-3 rounded-xl shadow-md group-hover:shadow-rose-600/10 transition-all duration-300 flex items-center justify-center gap-1 cursor-pointer select-none shrink-0"
                    >
                      <span>VIEW REPORT CARD</span>
                      <ChevronRight className="w-4 h-4 text-brand-yellow" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-3xl space-y-3">
                  <div className="inline-flex items-center justify-center p-3 bg-slate-50 text-gray-400 rounded-full">
                    <ClipboardList className="w-8 h-8" />
                  </div>
                  <h4 className="font-display font-extrabold text-sm text-gray-900 uppercase">NO PUBLISHED EVALUATIONS FOUND</h4>
                  <p className="text-[11px] text-gray-500 max-w-xs mx-auto leading-relaxed">
                    There are currently no report cards published for you in the central database. If you recently finished examinations, please contact the Principal's registrar office.
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
