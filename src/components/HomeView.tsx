/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Award, 
  BookOpen, 
  Users, 
  TrendingUp, 
  ArrowRight, 
  Calendar, 
  MapPin, 
  Briefcase, 
  Quote, 
  Star, 
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import { SCHOOL_ASSETS } from "../data/assets";
import { NewsAnnouncement, CalendarEvent } from "../types";

interface HomeViewProps {
  onOpenResultChecker: () => void;
  onNavigate: (view: any) => void;
  announcements: NewsAnnouncement[];
  calendarEvents: CalendarEvent[];
}

export default function HomeView({
  onOpenResultChecker,
  onNavigate,
  announcements,
  calendarEvents
}: HomeViewProps) {
  const [selectedAnn, setSelectedAnn] = useState<NewsAnnouncement | null>(null);

  // Core metrics matching mockup
  const metrics = [
    { label: "Qualified Teachers", count: "25+", icon: Users, color: "text-brand-red" },
    { label: "Students", count: "1200+", icon: BookOpen, color: "text-brand-yellow" },
    { label: "Awards Won", count: "15+", icon: Award, color: "text-brand-red" },
    { label: "Pass Rate", count: "98%", icon: TrendingUp, color: "text-brand-yellow" }
  ];

  // Core values badges matching mockup
  const coreValues = [
    {
      title: "Quality Education",
      desc: "We provide high quality education that prepares students for a better future.",
      color: "bg-red-50",
      iconBg: "bg-brand-red",
      iconColor: "text-white"
    },
    {
      title: "Discipline & Values",
      desc: "We build strong characters through discipline, integrity and moral values.",
      color: "bg-yellow-50",
      iconBg: "bg-brand-yellow",
      iconColor: "text-brand-red"
    },
    {
      title: "Excellent Results",
      desc: "Consistently producing excellent results in academics and co-curricular activities.",
      color: "bg-red-50",
      iconBg: "bg-brand-red",
      iconColor: "text-white"
    },
    {
      title: "Future Leaders",
      desc: "Developing confident, responsible and innovative leaders of tomorrow.",
      color: "bg-yellow-50",
      iconBg: "bg-brand-yellow",
      iconColor: "text-brand-red"
    }
  ];

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      {/* Hero Banner Section */}
      <section className="relative w-full bg-gradient-to-br from-red-950 via-red-900 to-slate-900 overflow-hidden py-12 md:py-24 px-4 md:px-12 flex items-center">
        {/* Dynamic Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-2/3 h-full opacity-35 bg-cover bg-center mix-blend-overlay"
             style={{ backgroundImage: `url(${SCHOOL_ASSETS.heroBuilding})` }}></div>
        <div className="absolute -left-16 -bottom-16 w-96 h-96 bg-brand-yellow/10 rounded-full blur-3xl"></div>
        <div className="absolute top-10 right-20 w-80 h-80 bg-brand-red/20 rounded-full blur-3xl"></div>

        {/* Hero Content Grid */}
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Hero Left: Text Content */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-white text-left">
            <div className="inline-flex items-center gap-2 bg-brand-yellow/20 border border-brand-yellow/30 text-brand-yellow py-1.5 px-4 rounded-full text-xs font-bold tracking-wider uppercase max-w-max">
              <ShieldCheck className="w-4 h-4" />
              <span>OFFICIAL PORTAL</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight leading-tight">
              WELCOME TO <br />
              <span className="text-brand-yellow bg-gradient-to-r from-brand-yellow via-amber-300 to-yellow-500 bg-clip-text text-transparent">
                COMMUNITY SECONDARY
              </span> <br />
              SCHOOL IDO
            </h1>

            <p className="text-gray-300 text-sm md:text-lg leading-relaxed max-w-xl">
              Raising future leaders through quality education, strong values and an excellent learning environment. Check report cards, monitor progress, and manage academic performance seamlessly.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <button
                onClick={onOpenResultChecker}
                className="bg-brand-yellow text-brand-red hover:bg-yellow-500 transition-all font-display font-extrabold px-8 py-4 rounded-xl shadow-lg hover:shadow-yellow-500/20 flex items-center justify-center gap-2.5 text-base hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              >
                <span>CHECK RESULT</span>
                <ArrowRight className="w-5 h-5 stroke-[2.5px]" />
              </button>
              <button
                onClick={() => onNavigate("about")}
                className="border-2 border-white text-white hover:bg-white/10 transition px-8 py-4 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span>ABOUT OUR SCHOOL</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Added banner image after check result buttons */}
            <div className="mt-6 rounded-2xl overflow-hidden border border-white/10 shadow-2xl max-w-xl transition duration-500 hover:border-brand-yellow/40">
              <img 
                src={SCHOOL_ASSETS.studentsBanner} 
                alt="CSS Ido Scholars assembly" 
                className="w-full h-44 object-cover object-top hover:scale-[1.03] transition duration-500"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackStudents;
                }}
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Hero Right: Result Card Overlay Mockup */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="glass-card text-gray-800 p-6 rounded-2xl shadow-2xl border border-white/40 max-w-sm w-full relative group">
              {/* Corner Accent ribbon */}
              <div className="absolute top-0 right-0 bg-brand-red text-white font-display text-[10px] font-black tracking-widest px-3 py-1.5 rounded-tr-2xl rounded-bl-xl uppercase shadow-sm">
                ONLINE
              </div>
              
              <div className="flex items-center gap-3 mb-5 mt-2">
                <div className="p-2.5 bg-rose-100 rounded-lg">
                  <Award className="w-6 h-6 text-brand-red" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-gray-900 leading-tight">RESULT PORTAL</h3>
                  <p className="text-xs text-gray-500">Check your academic performance</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Enter your examination number, academic session, and term to view, download, or print report cards.
                </p>
                
                <div className="h-[1px] bg-gray-200/80 my-4"></div>

                <button
                  onClick={onOpenResultChecker}
                  className="w-full bg-brand-yellow text-brand-red hover:bg-yellow-500 font-display font-black text-sm py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02]"
                >
                  <span>CHECK YOUR RESULT</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values / Pillar Badges */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 relative -mt-8 z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreValues.map((val, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 flex gap-4 hover:shadow-lg transition">
              <div className={`p-3 rounded-xl ${val.iconBg} ${val.iconColor} h-12 w-12 flex items-center justify-center shrink-0`}>
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div className="text-left">
                <h4 className="font-display font-bold text-sm text-gray-900 leading-tight mb-1">{val.title}</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed">{val.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Our School & Principal's Welcome */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Col: About School and Photo */}
        <div className="lg:col-span-7 flex flex-col gap-6 text-left">
          <div>
            <span className="text-xs font-black text-brand-red tracking-widest uppercase">ABOUT OUR SCHOOL</span>
            <h2 className="text-2xl md:text-4xl font-display font-extrabold text-gray-900 mt-1 leading-tight">
              Building The Future <br />One Student At A Time
            </h2>
            <div className="h-1 w-16 bg-brand-yellow mt-3 rounded-full"></div>
          </div>

          <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
            Community Secondary School Ido is committed to providing a conducive environment for learning, character building and the overall development of every child. Located in the peaceful town of Ido, Rivers State, our institution has a long-standing pedigree of academic brilliance. We prepare students for national evaluations with absolute integrity.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-200 h-60 sm:h-72">
              <img 
                src={SCHOOL_ASSETS.classroomSpace} 
                alt="SHP Modern Learning Space classroom" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackClassroom;
                }}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4 text-white text-left">
                <p className="font-display font-extrabold text-xs sm:text-sm">SHP Modern Learning Space</p>
                <p className="text-[10px] text-gray-300">State-of-the-art classroom designed for collaborative learning.</p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-200 h-60 sm:h-72">
              <img 
                src={SCHOOL_ASSETS.excellenceCheck} 
                alt="Ido Excellence Foundation Cheque Presentation" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackCheck;
                }}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4 text-white text-left">
                <p className="font-display font-extrabold text-xs sm:text-sm">Ido Excellence Foundation</p>
                <p className="text-[10px] text-gray-300">Celebrating educational initiatives and generous scholarships.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Principal's Card & Quick Stats */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          {/* Principal Address Card */}
          <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col gap-4 text-left relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 opacity-5">
              <Quote className="w-32 h-32 text-brand-red" />
            </div>
            
            <div className="flex items-center gap-4">
              <img 
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=150&h=150" 
                alt="Principal Headshot" 
                className="w-16 h-16 rounded-xl object-cover shadow-inner border-2 border-brand-yellow"
                referrerPolicy="no-referrer"
              />
              <div>
                <h4 className="font-display font-extrabold text-base text-gray-900">Elder Soberekon Soberekon, J.P.</h4>
                <p className="text-xs text-brand-red font-semibold">School Principal, CSS Ido</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed italic relative">
              <Quote className="w-4 h-4 text-brand-yellow inline-block mr-1 opacity-60 shrink-0 align-top" />
              I welcome you warmly to our state-of-the-art academic result checker portal. We have engineered this modern portal to bring absolute transparency, ease of access, and secure verification of your ward's report card. Education is the greatest legacy, and we are proud to guide this generation with discipline and excellence.
            </p>

            <button 
              onClick={() => onNavigate("about")}
              className="text-xs font-bold text-brand-red hover:text-red-700 flex items-center gap-1 mt-1 cursor-pointer"
            >
              <span>Learn more about admission</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {metrics.map((m, i) => (
              <div key={i} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center">
                <m.icon className={`w-6 h-6 ${m.color} mb-1.5`} />
                <span className="font-display font-extrabold text-xl text-gray-900 leading-tight">{m.count}</span>
                <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mt-0.5">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News, Calendar & Quick Links Section */}
      <section className="bg-gray-100/60 border-t border-b border-gray-200/50 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Col 1: Announcements (Col span 5) */}
          <div className="lg:col-span-5 text-left flex flex-col gap-4">
            <div>
              <span className="text-xs font-black text-brand-red tracking-widest uppercase">LATEST INFORMATION</span>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-gray-900 mt-1">Announcements</h3>
              <div className="h-0.5 w-12 bg-brand-yellow mt-2 rounded-full"></div>
            </div>

            <div className="space-y-4">
              {announcements.slice(0, 3).map((ann) => {
                // Parse date format
                const d = new Date(ann.date);
                const day = d.getDate() || "17";
                const month = d.toLocaleString("default", { month: "short" }).toUpperCase() || "MAY";
                
                return (
                  <div 
                    key={ann.id} 
                    onClick={() => setSelectedAnn(ann)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-brand-red/20 transition cursor-pointer flex gap-4 group"
                  >
                    {/* Date Block */}
                    <div className="bg-brand-red text-white flex flex-col items-center justify-center rounded-lg h-14 w-14 shrink-0 shadow-sm">
                      <span className="text-lg font-black leading-none">{day}</span>
                      <span className="text-[9px] font-bold tracking-widest mt-0.5 uppercase">{month}</span>
                    </div>

                    {/* Announcement text */}
                    <div className="flex flex-col justify-center text-left">
                      <span className="text-[9px] font-black text-brand-yellow uppercase tracking-widest bg-yellow-100/80 text-yellow-800 px-2 py-0.5 rounded-full max-w-max mb-1">
                        {ann.category}
                      </span>
                      <h4 className="font-display font-bold text-xs md:text-sm text-gray-900 leading-snug group-hover:text-brand-red transition">
                        {ann.title}
                      </h4>
                      <p className="text-[10px] text-gray-500 line-clamp-1 mt-0.5 leading-relaxed">{ann.excerpt}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Col 2: Academic Calendar (Col span 4) */}
          <div className="lg:col-span-4 text-left flex flex-col gap-4">
            <div>
              <span className="text-xs font-black text-brand-red tracking-widest uppercase">ACADEMIC JOURNEY</span>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-gray-900 mt-1">Calendar & Events</h3>
              <div className="h-0.5 w-12 bg-brand-yellow mt-2 rounded-full"></div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-4">
              {calendarEvents.slice(0, 3).map((event) => {
                // Parse date format
                const d = new Date(event.date);
                const formattedDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                
                return (
                  <div key={event.id} className="flex gap-3 text-left border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <Calendar className="w-5 h-5 text-brand-red shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-display font-bold text-xs text-gray-900 leading-tight">{event.title}</h4>
                      <p className="text-[10px] text-brand-yellow font-semibold mt-0.5">{formattedDate} ({event.type})</p>
                      <p className="text-[10px] text-gray-500 leading-relaxed mt-0.5">{event.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Col 3: Quick Links & Contact Card (Col span 3) */}
          <div className="lg:col-span-3 text-left flex flex-col gap-4">
            <div>
              <span className="text-xs font-black text-brand-red tracking-widest uppercase">PORTAL HUB</span>
              <h3 className="text-xl md:text-2xl font-display font-extrabold text-gray-900 mt-1">Quick Links</h3>
              <div className="h-0.5 w-12 bg-brand-yellow mt-2 rounded-full"></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              {[
                { label: "Check Result", action: onOpenResultChecker },
                { label: "Admission Information", action: () => onNavigate("about") },
                { label: "Academic Calendar", action: () => onNavigate("calendar") },
                { label: "School Portal Login", action: () => onNavigate("admin") },
                { label: "Contact Us", action: () => onNavigate("contact") }
              ].map((link, i) => (
                <button
                  key={i}
                  onClick={link.action}
                  className="w-full text-left py-3 px-4 text-xs font-bold text-gray-700 hover:bg-red-50 hover:text-brand-red border-b border-gray-50 last:border-0 transition flex items-center justify-between cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* News Details Modal Overlay */}
      {selectedAnn && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 text-left shadow-2xl relative overflow-y-auto max-h-[85vh]">
            <span className="text-[10px] font-black tracking-widest uppercase text-brand-red bg-rose-100/60 px-2.5 py-1 rounded-full">
              {selectedAnn.category}
            </span>
            <h3 className="font-display font-extrabold text-lg md:text-2xl text-gray-900 mt-2 leading-snug">
              {selectedAnn.title}
            </h3>
            <p className="text-[10px] text-gray-400 mt-1">Published on {selectedAnn.date}</p>
            
            <div className="h-[1px] bg-gray-200 my-4"></div>
            
            <p className="text-xs md:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {selectedAnn.content}
            </p>

            <div className="h-[1px] bg-gray-200 my-4"></div>
            
            <button
              onClick={() => setSelectedAnn(null)}
              className="w-full bg-brand-red text-white hover:bg-red-800 font-display font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
            >
              Close Announcement
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
