/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Phone, Mail, Facebook, Twitter, Instagram, Menu, X, Award, Search, LogIn } from "lucide-react";
import { SCHOOL_ASSETS } from "../data/assets";

interface HeaderProps {
  onNavigate: (view: "home" | "checker" | "admin" | "about" | "contact" | "calendar" | "news") => void;
  activeView: string;
  onOpenResultChecker: () => void;
  isAdminLoggedIn: boolean;
  onLogoutAdmin: () => void;
}

export default function Header({
  onNavigate,
  activeView,
  onOpenResultChecker,
  isAdminLoggedIn,
  onLogoutAdmin
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: "home" as const, label: "HOME" },
    { id: "about" as const, label: "ABOUT US" },
    { id: "calendar" as const, label: "ACADEMICS" }, // mapped to academics calendar
    { id: "news" as const, label: "NEWS & EVENTS" },
    { id: "contact" as const, label: "CONTACT" }
  ];

  const handleLinkClick = (view: "home" | "about" | "calendar" | "news" | "contact") => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="w-full relative z-50 shadow-md">
      {/* Top Red Bar */}
      <div className="w-full bg-brand-red text-white py-2 px-4 md:px-8 text-xs flex flex-wrap justify-between items-center gap-2 no-print border-b border-rose-800">
        <div className="flex items-center gap-1 font-medium">
          <Award className="w-4 h-4 text-brand-yellow animate-pulse" />
          <span>Welcome to Community Secondary School Ido Portal</span>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <a href="tel:07012345678" className="flex items-center gap-1 hover:text-brand-yellow transition">
            <Phone className="w-3.5 h-3.5 text-brand-yellow" />
            <span>07012345678</span>
          </a>
          <a href="mailto:info@cssido.edu.ng" className="flex items-center gap-1 hover:text-brand-yellow transition">
            <Mail className="w-3.5 h-3.5 text-brand-yellow" />
            <span>info@cssido.edu.ng</span>
          </a>
          <div className="h-3 w-[1px] bg-rose-800 hidden sm:block"></div>
          <div className="flex items-center gap-2.5">
            <a href="#" className="hover:text-brand-yellow transition">
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-brand-yellow transition">
              <Twitter className="w-3.5 h-3.5" />
            </a>
            <a href="#" className="hover:text-brand-yellow transition">
              <Instagram className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="w-full bg-white text-gray-800 py-3.5 px-4 md:px-8 flex items-center justify-between no-print border-b border-gray-100">
        {/* Brand Logo & Name */}
        <div 
          onClick={() => onNavigate("home")} 
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <img
            src={SCHOOL_ASSETS.logo}
            alt="CSS Ido Logo"
            className="w-12 h-12 md:w-14 md:h-14 object-contain rounded-full shadow-sm group-hover:scale-105 transition"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackLogo;
            }}
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <h1 className="font-display font-extrabold text-base md:text-xl text-brand-red leading-tight tracking-tight">
              COMMUNITY
            </h1>
            <h1 className="font-display font-extrabold text-base md:text-xl text-brand-red leading-none tracking-tight">
              SECONDARY SCHOOL IDO
            </h1>
            <span className="text-[10px] md:text-xs font-semibold text-gray-500 tracking-wider uppercase mt-1">
              Knowledge <span className="text-brand-yellow">•</span> Discipline <span className="text-brand-yellow">•</span> Excellence
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`text-sm font-semibold tracking-wide hover:text-brand-red transition-all cursor-pointer py-1 relative ${
                activeView === link.id 
                  ? "text-brand-red font-bold" 
                  : "text-gray-600"
              }`}
            >
              {link.label}
              {activeView === link.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red rounded-full" />
              )}
            </button>
          ))}
          
          {isAdminLoggedIn ? (
            <button
              onClick={() => onNavigate("admin")}
              className={`text-sm font-semibold tracking-wide hover:text-brand-red transition-all cursor-pointer py-1 flex items-center gap-1.5 ${
                activeView === "admin" ? "text-brand-red font-bold" : "text-gray-600"
              }`}
            >
              <LogIn className="w-4 h-4 text-brand-red" />
              <span>ADMIN PANEL</span>
            </button>
          ) : (
            <button
              onClick={() => onNavigate("admin")}
              className={`text-sm font-semibold tracking-wide hover:text-brand-red transition-all cursor-pointer py-1 flex items-center gap-1.5 ${
                activeView === "admin" ? "text-brand-red font-bold" : "text-gray-600"
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>PORTAL LOGIN</span>
            </button>
          )}
        </div>

        {/* Check Result Button */}
        <div className="hidden lg:flex items-center">
          <button
            onClick={onOpenResultChecker}
            className="bg-brand-yellow text-brand-red hover:bg-yellow-500 transition font-display font-extrabold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Search className="w-4 h-4 stroke-[3px]" />
            <span>CHECK RESULT</span>
          </button>
        </div>

        {/* Mobile Burger Trigger */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6 text-brand-red" /> : <Menu className="w-6 h-6 text-gray-700" />}
        </button>
      </nav>

      {/* Mobile Slide-Out Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden w-full bg-white border-b border-gray-200 py-4 px-6 flex flex-col gap-4 shadow-inner no-print animate-fade-in">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`text-left text-sm font-bold tracking-wider py-2 border-b border-gray-50 hover:text-brand-red transition ${
                activeView === link.id ? "text-brand-red" : "text-gray-600"
              }`}
            >
              {link.label}
            </button>
          ))}
          
          <button
            onClick={() => {
              onNavigate("admin");
              setIsMobileMenuOpen(false);
            }}
            className={`text-left text-sm font-bold tracking-wider py-2 border-b border-gray-50 flex items-center gap-2 ${
              activeView === "admin" ? "text-brand-red" : "text-gray-600"
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{isAdminLoggedIn ? "ADMIN PANEL" : "PORTAL LOGIN"}</span>
          </button>

          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenResultChecker();
            }}
            className="bg-brand-yellow text-brand-red hover:bg-yellow-500 font-display font-extrabold text-sm py-3 rounded-lg text-center shadow-sm flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4 stroke-[3px]" />
            <span>CHECK RESULT</span>
          </button>
        </div>
      )}
    </header>
  );
}
