/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Phone, Mail, MapPin, Award, ExternalLink, ShieldAlert } from "lucide-react";
import { SCHOOL_ASSETS } from "../data/assets";

interface FooterProps {
  onNavigate: (view: any) => void;
  onOpenResultChecker: () => void;
}

export default function Footer({ onNavigate, onOpenResultChecker }: FooterProps) {
  return (
    <footer className="w-full bg-slate-900 text-gray-300 relative overflow-hidden no-print">
      {/* Red/Yellow Wave Accent */}
      <div className="h-2 w-full bg-gradient-to-r from-brand-yellow via-brand-red to-brand-yellow"></div>
      
      {/* Wavy Red Banner */}
      <div className="bg-brand-red text-white py-4 px-6 md:px-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <div>
          <h4 className="font-display font-extrabold text-lg">Excellence Is Our Tradition!</h4>
          <p className="text-xs text-rose-100 mt-0.5">Empowering minds, building future-ready leaders with discipline and honor.</p>
        </div>
        <button
          onClick={onOpenResultChecker}
          className="bg-brand-yellow text-brand-red hover:bg-yellow-500 font-display font-extrabold text-xs px-5 py-2.5 rounded-md shadow-md transition transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          Check Academic Performance Now
        </button>
      </div>

      {/* Main Footer Links Container */}
      <div className="max-w-7xl mx-auto py-12 px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* About School */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <img 
              src={SCHOOL_ASSETS.logo} 
              alt="Crest Logo" 
              className="w-10 h-10 object-contain rounded-full"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackLogo;
              }}
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-sm tracking-wide text-white">COMMUNITY SECONDARY</span>
              <span className="font-display font-bold text-xs tracking-wider text-brand-yellow">SCHOOL IDO</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Community Secondary School Ido is dedicated to cultivating academically sound and morally disciplined young individuals. We offer standard secondary curriculum from Junior Secondary School to Senior Secondary levels.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-brand-yellow font-medium mt-1">
            <Award className="w-4 h-4 text-brand-yellow" />
            <span>Knowledge • Discipline • Excellence</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display font-bold text-white text-sm tracking-widest uppercase border-b border-gray-800 pb-3 mb-4">
            QUICK LINKS
          </h3>
          <ul className="flex flex-col gap-2.5 text-xs">
            <li>
              <button 
                onClick={onOpenResultChecker} 
                className="hover:text-brand-yellow transition flex items-center gap-1.5 cursor-pointer text-left"
              >
                <span>Check Exam Result</span>
                <ExternalLink className="w-3 h-3 text-brand-yellow" />
              </button>
            </li>
            <li>
              <button 
                onClick={() => onNavigate("about")} 
                className="hover:text-brand-yellow transition cursor-pointer text-left"
              >
                Admission Information
              </button>
            </li>
            <li>
              <button 
                onClick={() => onNavigate("calendar")} 
                className="hover:text-brand-yellow transition cursor-pointer text-left"
              >
                Academic Calendar
              </button>
            </li>
            <li>
              <button 
                onClick={() => onNavigate("news")} 
                className="hover:text-brand-yellow transition cursor-pointer text-left"
              >
                Latest Announcements
              </button>
            </li>
            <li>
              <button 
                onClick={() => onNavigate("admin")} 
                className="hover:text-brand-yellow transition cursor-pointer text-left"
              >
                School Portal Login
              </button>
            </li>
          </ul>
        </div>

        {/* Academics */}
        <div>
          <h3 className="font-display font-bold text-white text-sm tracking-widest uppercase border-b border-gray-800 pb-3 mb-4">
            ACADEMICS
          </h3>
          <ul className="flex flex-col gap-2.5 text-xs text-gray-400">
            <li>Junior Secondary School (JSS 1 - JSS 3)</li>
            <li>Senior Secondary School (SS 1 - SS 3)</li>
            <li>WAEC & NECO Preparations</li>
            <li>Continuous Assessments (C.A.)</li>
            <li>Science, Arts, & Commercial Departments</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="font-display font-bold text-white text-sm tracking-widest uppercase border-b border-gray-800 pb-3 mb-4">
            CONTACT INFO
          </h3>
          <ul className="flex flex-col gap-3.5 text-xs">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
              <span className="text-gray-400 leading-relaxed">
                Ido Town, along Ido-Kalabari Highway, Rivers State, Nigeria.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-yellow shrink-0" />
              <span className="text-gray-400">07012345678, 08033445566</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-yellow shrink-0" />
              <span className="text-gray-400">info@cssido.edu.ng</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Disclaimer */}
      <div className="bg-slate-950 py-5 text-center text-xs text-gray-500 border-t border-gray-900 px-4 flex flex-col sm:flex-row justify-between items-center gap-3 max-w-7xl mx-auto">
        <span>© 2026 Community Secondary School Ido. All Rights Reserved.</span>
        <div className="flex items-center gap-1 hover:text-brand-yellow transition cursor-pointer">
          <ShieldAlert className="w-4 h-4 text-brand-yellow" />
          <span>Report Portal Security Issues</span>
        </div>
      </div>
    </footer>
  );
}
