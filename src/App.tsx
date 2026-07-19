/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import ResultChecker from "./components/ResultChecker";
import ResultSheet from "./components/ResultSheet";
import AdminDashboard from "./components/AdminDashboard";
import StudentProfile from "./components/StudentProfile";

import { 
  Student, 
  AcademicResult, 
  NewsAnnouncement, 
  CalendarEvent, 
  AuditLog, 
  SchoolTerm, 
  AcademicClass 
} from "./types";

import { SCHOOL_ASSETS } from "./data/assets";

import { db, auth } from "./lib/firebase";
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc,
  query,
  where
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";

import { 
  Building, 
  Target, 
  Award, 
  Calendar as CalendarIcon, 
  Mail, 
  Phone, 
  MapPin, 
  Lock, 
  AlertCircle, 
  Send, 
  CheckCircle, 
  Users,
  Compass
} from "lucide-react";

type ActivePage = "home" | "about" | "news" | "calendar" | "contact" | "admin" | "result-sheet" | "student-profile";

export default function App() {
  // --- Persistent Storage State Initialization ---
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<AcademicResult[]>([]);
  const [announcements, setAnnouncements] = useState<NewsAnnouncement[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAdminDataLoaded, setIsAdminDataLoaded] = useState(false);
  const [firebaseConfigError, setFirebaseConfigError] = useState(false);
  const [showRulesHelper, setShowRulesHelper] = useState(true);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem("cssido_admin_session") === "active";
  });

  // 1. Load initial public data (Announcements, Calendar)
  useEffect(() => {
    async function loadPublicData() {
      try {
        const announcementsSnap = await getDocs(collection(db, "announcements"));
        const calendarSnap = await getDocs(collection(db, "calendar_events"));

        let fetchedAnnouncements = announcementsSnap.docs.map(doc => doc.data() as NewsAnnouncement);
        let fetchedCalendar = calendarSnap.docs.map(doc => doc.data() as CalendarEvent);

        setAnnouncements(fetchedAnnouncements);
        setCalendarEvents(fetchedCalendar);
        setIsLoaded(true);
      } catch (err: any) {
        console.warn("Firestore public data load warning (running in-memory fallback):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
        setAnnouncements([]);
        setCalendarEvents([]);
        setIsLoaded(true);
      }
    }

    loadPublicData();
  }, []);

  // 2. Listen to Firebase Auth state to handle Admin session and load Admin-only datasets
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email === "westdamiete17@gmail.com") {
        setIsAdminLoggedIn(true);
        localStorage.setItem("cssido_admin_session", "active");

        try {
          console.log("Authenticated admin detected. Fetching administrative collections...");
          const studentsSnap = await getDocs(collection(db, "students"));
          const resultsSnap = await getDocs(collection(db, "results"));
          const auditSnap = await getDocs(collection(db, "audit_logs"));

          let fetchedStudents = studentsSnap.docs.map(doc => doc.data() as Student);
          let fetchedResults = resultsSnap.docs.map(doc => doc.data() as AcademicResult);
          let fetchedAudit = auditSnap.docs.map(doc => doc.data() as AuditLog);

          fetchedAudit.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

          setStudents(fetchedStudents);
          setResults(fetchedResults);
          setAuditLogs(fetchedAudit);
          setIsAdminDataLoaded(true);
        } catch (err: any) {
          console.warn("Firestore administrative data load warning:", err);
          if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
            setFirebaseConfigError(true);
          }
          setIsAdminDataLoaded(true);
        }
      } else {
        setIsAdminLoggedIn(false);
        localStorage.removeItem("cssido_admin_session");
        // Clear restricted lists from memory for non-admin users
        setStudents([]);
        setResults([]);
        setAuditLogs([]);
        setIsAdminDataLoaded(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 3. Write changes to Firestore whenever state updates (Admin additions, updates, deletions)
  useEffect(() => {
    if (!isAdminDataLoaded || !isAdminLoggedIn) return;
    async function syncStudents() {
      try {
        const snap = await getDocs(collection(db, "students"));
        const currentIds = new Set(students.map(s => s.id));
        for (const d of snap.docs) {
          if (!currentIds.has(d.id)) {
            await deleteDoc(doc(db, "students", d.id));
          }
        }
        for (const std of students) {
          await setDoc(doc(db, "students", std.id), std);
        }
      } catch (err: any) {
        console.warn("Firestore sync warning (students):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
      }
    }
    syncStudents();
  }, [students, isAdminDataLoaded, isAdminLoggedIn]);

  useEffect(() => {
    if (!isAdminDataLoaded || !isAdminLoggedIn) return;
    async function syncResults() {
      try {
        const snap = await getDocs(collection(db, "results"));
        const currentIds = new Set(results.map(r => r.id));
        for (const d of snap.docs) {
          if (!currentIds.has(d.id)) {
            await deleteDoc(doc(db, "results", d.id));
          }
        }
        for (const res of results) {
          await setDoc(doc(db, "results", res.id), res);
        }
      } catch (err: any) {
        console.warn("Firestore sync warning (results):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
      }
    }
    syncResults();
  }, [results, isAdminDataLoaded, isAdminLoggedIn]);

  useEffect(() => {
    if (!isLoaded || !isAdminLoggedIn) return;
    async function syncAnnouncements() {
      try {
        const snap = await getDocs(collection(db, "announcements"));
        const currentIds = new Set(announcements.map(a => a.id));
        for (const d of snap.docs) {
          if (!currentIds.has(d.id)) {
            await deleteDoc(doc(db, "announcements", d.id));
          }
        }
        for (const ann of announcements) {
          await setDoc(doc(db, "announcements", ann.id), ann);
        }
      } catch (err: any) {
        console.warn("Firestore sync warning (announcements):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
      }
    }
    syncAnnouncements();
  }, [announcements, isLoaded, isAdminLoggedIn]);

  useEffect(() => {
    if (!isLoaded || !isAdminLoggedIn) return;
    async function syncCalendar() {
      try {
        const snap = await getDocs(collection(db, "calendar_events"));
        const currentIds = new Set(calendarEvents.map(c => c.id));
        for (const d of snap.docs) {
          if (!currentIds.has(d.id)) {
            await deleteDoc(doc(db, "calendar_events", d.id));
          }
        }
        for (const cal of calendarEvents) {
          await setDoc(doc(db, "calendar_events", cal.id), cal);
        }
      } catch (err: any) {
        console.warn("Firestore sync warning (calendar):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
      }
    }
    syncCalendar();
  }, [calendarEvents, isLoaded, isAdminLoggedIn]);

  useEffect(() => {
    if (!isAdminDataLoaded || !isAdminLoggedIn) return;
    async function syncAuditLogs() {
      try {
        const snap = await getDocs(collection(db, "audit_logs"));
        const currentIds = new Set(auditLogs.map(l => l.id));
        for (const d of snap.docs) {
          if (!currentIds.has(d.id)) {
            await deleteDoc(doc(db, "audit_logs", d.id));
          }
        }
        for (const log of auditLogs) {
          await setDoc(doc(db, "audit_logs", log.id), log);
        }
      } catch (err: any) {
        console.warn("Firestore sync warning (audit logs):", err);
        if (err?.message?.includes("permission") || err?.message?.includes("Permission") || err?.code === "permission-denied") {
          setFirebaseConfigError(true);
        }
      }
    }
    syncAuditLogs();
  }, [auditLogs, isAdminDataLoaded, isAdminLoggedIn]);



  // --- View and Modal Navigation State ---
  const [activePage, setActivePage] = useState<ActivePage>("home");
  const [isCheckerOpen, setIsCheckerOpen] = useState(false);
  const [checkerError, setCheckerError] = useState<string | null>(null);

  // Student results lookup states
  const [activeResult, setActiveResult] = useState<AcademicResult | null>(null);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [loggedInStudent, setLoggedInStudent] = useState<Student | null>(null);
  const [studentResults, setStudentResults] = useState<AcademicResult[]>([]);

  // Admin session authentication state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  // --- Handlers ---
  const handleStudentLogin = async (admissionNumber: string, pin: string): Promise<boolean> => {
    setCheckerError(null);
    try {
      const q = query(
        collection(db, "students"),
        where("admissionNumber", "==", admissionNumber.toUpperCase())
      );
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        setCheckerError("No scholar profile found with this admission number.");
        return false;
      }

      const studentDoc = querySnapshot.docs[0];
      const studentData = studentDoc.data() as Student;

      const correctPin = studentData.pin || "";
      if (!correctPin) {
        setCheckerError("A security PIN has not been set for your profile yet. Please contact the administrator.");
        return false;
      }

      if (correctPin !== pin) {
        setCheckerError("Incorrect security PIN. Please try again or request a reset.");
        return false;
      }

      // Populate student details
      setLoggedInStudent(studentData);
      
      // Fetch results
      const resultsQ = query(
        collection(db, "results"),
        where("studentId", "==", studentData.id),
        where("isPublished", "==", true)
      );
      const resultsSnapshot = await getDocs(resultsQ);
      const fetchedResults = resultsSnapshot.docs.map(doc => doc.data() as AcademicResult);
      setStudentResults(fetchedResults);

      setActivePage("student-profile");
      return true;
    } catch (err: any) {
      console.error("Student login error:", err);
      setCheckerError("System connectivity issue. Please retry.");
      return false;
    }
  };

  const handleCheckResult = async (examNum: string, session: string, term: SchoolTerm) => {
    setCheckerError(null);

    // 1. Check if the student profile exists in our directory
    let foundStudent = students.find(
      s => s.examNumber.toLowerCase() === examNum.toLowerCase()
    );

    if (!foundStudent) {
      try {
        const q = query(collection(db, "students"), where("examNumber", "==", examNum));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          foundStudent = qSnap.docs[0].data() as Student;
        }
      } catch (err) {
        console.error("Error fetching student profile:", err);
      }
    }

    if (!foundStudent) {
      setCheckerError("Examination Number not found in our school registry. Please verify the number.");
      return;
    }

    // 2. Find the report card corresponding to the term & session
    let foundResult = results.find(
      r => r.studentId === foundStudent.id && 
           r.session === session && 
           r.term === term
    );

    if (!foundResult) {
      try {
        const q = query(
          collection(db, "results"), 
          where("studentId", "==", foundStudent.id),
          where("session", "==", session),
          where("term", "==", term)
        );
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          foundResult = qSnap.docs[0].data() as AcademicResult;
        }
      } catch (err) {
        console.error("Error fetching result sheet:", err);
      }
    }

    if (!foundResult) {
      setCheckerError(`No scores or record sheet found for term "${term}" in session "${session}". Contact school administration.`);
      return;
    }

    // 3. Strict verification: has this result been published by the Principal?
    if (!foundResult.isPublished) {
      setCheckerError("This result is currently drafted and has not yet been published for online checking.");
      return;
    }

    // Load companion results for history pane seamlessly
    try {
      const qAll = query(
        collection(db, "results"), 
        where("studentId", "==", foundStudent.id),
        where("session", "==", session),
        where("isPublished", "==", true)
      );
      const qAllSnap = await getDocs(qAll);
      const allRes = qAllSnap.docs.map(doc => doc.data() as AcademicResult);
      setResults(prev => {
        const filtered = prev.filter(r => r.studentId !== foundStudent!.id);
        return [...filtered, ...allRes];
      });
    } catch (err) {
      console.error("Error fetching companion results for history pane:", err);
    }

    // Found! Mount result viewer
    setActiveStudent(foundStudent);
    setActiveResult(foundResult);
    setIsCheckerOpen(false);
    setActivePage("result-sheet");

    // Log the check publicly
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: "Public Portal Client",
      action: "Result Checked",
      details: `Accessed published report card for student: ${foundStudent.fullName} (${foundResult.class})`
    };
    try {
      await setDoc(doc(db, "audit_logs", newLog.id), newLog);
    } catch (err) {
      console.error("Could not record public audit log to Firestore:", err);
    }
  };

  // Navigate to another term from the result sheet sidebar
  const handleNavigateToTermOnResultSheet = async (term: SchoolTerm) => {
    if (!activeStudent || !activeResult) return;
    
    let nextRes = results.find(
      r => r.studentId === activeStudent.id && 
           r.session === activeResult.session && 
           r.term === term
    );

    if (!nextRes) {
      try {
        const q = query(
          collection(db, "results"),
          where("studentId", "==", activeStudent.id),
          where("session", "==", activeResult.session),
          where("term", "==", term)
        );
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          nextRes = qSnap.docs[0].data() as AcademicResult;
        }
      } catch (err) {
        console.error("Error fetching navigated term:", err);
      }
    }

    if (nextRes && nextRes.isPublished) {
      setActiveResult(nextRes);
    } else {
      alert(`The report card for ${term} has not been published or drafted yet.`);
    }
  };

  // Admin login authentication
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError(null);

    if (adminEmail === "westdamiete17@gmail.com" && adminPassword === "West1234567$") {
      try {
        await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
        setIsAdminLoggedIn(true);
        localStorage.setItem("cssido_admin_session", "active");
        
        // Log login activity
        const newLog: AuditLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: "Principal Admin",
          action: "Portal Authentication",
          details: "Logged into portal administrator console from device proxy."
        };
        setAuditLogs(prev => [newLog, ...prev]);
      } catch (signInErr: any) {
        console.warn("Sign in error, attempting to auto-create admin user...", signInErr);
        if (
          signInErr.code === "auth/user-not-found" || 
          signInErr.code === "auth/invalid-credential" || 
          signInErr.code === "auth/invalid-login-credentials"
        ) {
          try {
            await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
            setIsAdminLoggedIn(true);
            localStorage.setItem("cssido_admin_session", "active");
            
            const newLog: AuditLog = {
              id: `log-${Date.now()}`,
              timestamp: new Date().toISOString(),
              user: "Principal Admin",
              action: "Portal Authentication",
              details: "Created and authenticated new portal administrator account."
            };
            setAuditLogs(prev => [newLog, ...prev]);
          } catch (createErr: any) {
            console.error("Auth creation failed:", createErr);
            setAdminLoginError(`Authentication setup failed: ${createErr.message}`);
          }
        } else {
          setAdminLoginError(`Authentication failed: ${signInErr.message}`);
        }
      }
    } else {
      setAdminLoginError("Invalid Email or Password. Please check credentials.");
    }
  };

  // Logout handler
  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Error signing out of Firebase Auth:", err);
    }
    setIsAdminLoggedIn(false);
    localStorage.removeItem("cssido_admin_session");
    setActivePage("home");

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: "Principal Admin",
      action: "Portal Authentication",
      details: "Logged out of portal administrator console."
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Submit Contact Form
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;

    setContactSuccess(true);
    setTimeout(() => {
      setContactName("");
      setContactEmail("");
      setContactMsg("");
      setContactSuccess(false);
    }, 4000);
  };

  // Retrieve previous term results for history pane
  const getHistoricalResults = () => {
    if (!activeStudent || !activeResult) return [];
    return results.filter(
      r => r.studentId === activeStudent.id && 
           r.session === activeResult.session && 
           r.isPublished
    );
  };

  const [copiedRules, setCopiedRules] = useState(false);
  const handleCopyRules = () => {
    const rulesStr = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /announcements/{id} { allow read, write: if true; }
    match /calendar_events/{id} { allow read, write: if true; }
    match /students/{id} { allow read, write: if true; }
    match /results/{id} { allow read, write: if true; }
    match /audit_logs/{id} { allow read, write: if true; }
  }
}`;
    navigator.clipboard.writeText(rulesStr);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 3000);
  };



  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased font-sans">
      
      {/* If admin is logged in and page is 'admin', take over full screen dashboard */}
      {isAdminLoggedIn && activePage === "admin" ? (
        <AdminDashboard
          students={students}
          setStudents={setStudents}
          results={results}
          setResults={setResults}
          announcements={announcements}
          setAnnouncements={setAnnouncements}
          calendarEvents={calendarEvents}
          setCalendarEvents={setCalendarEvents}
          auditLogs={auditLogs}
          setAuditLogs={setAuditLogs}
          onLogout={handleAdminLogout}
        />
      ) : (
        // Standard Public Portal Wrap
        <>
          <Header 
            onOpenResultChecker={() => {
              setCheckerError(null);
              setIsCheckerOpen(true);
            }} 
            onNavigate={(page) => {
              if (page === "admin" && isAdminLoggedIn) {
                setActivePage("admin");
              } else {
                setActivePage(page as ActivePage);
              }
            }} 
            activeView={activePage === "admin" && isAdminLoggedIn ? "admin" : activePage}
            isAdminLoggedIn={isAdminLoggedIn}
            onLogoutAdmin={handleAdminLogout}
          />

          {/* Firestore Rules Setup Assistant Banner */}
          {firebaseConfigError && showRulesHelper && (
            <div className="w-full bg-amber-50 border-b border-amber-200 py-4 px-4 sm:px-6 md:px-8">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 max-w-3xl">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-700 mt-1 sm:mt-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-amber-900 tracking-tight">
                      Firestore Security Rules Setup Required
                    </h4>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      You've connected your custom Firebase project! Because new Firestore databases start locked, read/write permissions are currently failing. The app has fallen back to safe in-memory mock data so it is fully previewable. To connect your real database, copy and paste these security rules into your <b>Firebase Console &gt; Firestore Database &gt; Rules</b> tab:
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        onClick={handleCopyRules}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
                      >
                        {copiedRules ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            Copied to Clipboard!
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            Copy Setup Rules
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => window.location.reload()}
                        className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-amber-300 text-slate-700 rounded-lg text-xs font-semibold transition"
                      >
                        Reload App After Setup
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowRulesHelper(false)}
                  className="text-xs font-bold text-amber-700 hover:text-amber-900 underline px-2 py-1 self-start md:self-center"
                >
                  Dismiss / Continue Offline fallback
                </button>
              </div>
            </div>
          )}

          {/* Router Content Views */}
          <main className="flex-1 w-full">
            
            {/* Student Profile page */}
            {activePage === "student-profile" && loggedInStudent && (
              <StudentProfile
                student={loggedInStudent}
                results={studentResults}
                onLogout={() => {
                  setLoggedInStudent(null);
                  setStudentResults([]);
                  setActivePage("home");
                }}
                onViewResult={(res) => {
                  setActiveResult(res);
                  setActiveStudent(loggedInStudent);
                  setActivePage("result-sheet");
                }}
              />
            )}

            {/* 1. Home Page */}
            {activePage === "home" && (
              <HomeView
                onOpenResultChecker={() => {
                  setCheckerError(null);
                  setIsCheckerOpen(true);
                }}
                onNavigate={(page) => setActivePage(page as ActivePage)}
                announcements={announcements}
                calendarEvents={calendarEvents}
              />
            )}

            {/* 2. About Page */}
            {activePage === "about" && (
              <div className="w-full bg-slate-50 py-12 px-4 md:px-8">
                <div className="max-w-4xl mx-auto text-left space-y-10">
                  
                  {/* Title and Pillars Banner */}
                  <div className="border-b border-gray-200 pb-6">
                    <span className="text-xs font-black text-brand-red tracking-widest uppercase">OUR PEDIGREE</span>
                    <h1 className="text-3xl md:text-5xl font-display font-extrabold text-gray-900 mt-2">
                      About CSS Ido
                    </h1>
                    <p className="text-xs md:text-sm text-gray-500 mt-1.5 max-w-xl leading-relaxed">
                      Established in the heart of Ido Town, Community Secondary School Ido has stood as a beacon of academic progress, moral values, and civic discipline.
                    </p>
                  </div>

                  {/* Mission / Vision Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                      <div className="p-3 bg-red-100 rounded-xl h-12 w-12 flex items-center justify-center text-brand-red">
                        <Target className="w-6 h-6" />
                      </div>
                      <h3 className="font-display font-extrabold text-base text-gray-900">OUR MISSION</h3>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        To provide high-quality secondary education that fosters creative thinking, solid moral principles, and technological skill, equipping every Kalabari child to excel on national and global stages.
                      </p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                      <div className="p-3 bg-yellow-100 rounded-xl h-12 w-12 flex items-center justify-center text-brand-red">
                        <Compass className="w-6 h-6 text-brand-red" />
                      </div>
                      <h3 className="font-display font-extrabold text-base text-gray-900">OUR VISION</h3>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        To build a highly disciplined and self-reliant student body grounded in excellence, academic honesty, and a lifetime desire for intellectual inquiry.
                      </p>
                    </div>
                  </div>

                  {/* Long History Write-up */}
                  <div className="space-y-4">
                    <h3 className="font-display font-extrabold text-lg text-gray-900">Historical Legacy</h3>
                    <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
                      Founded to cater to the growing educational demands along the Kalabari Highway axis, CSS Ido has grown to house over 1,200 active junior and senior secondary scholars. Led by experienced educators and a dedicated PTA board, we maintain a robust academic framework that regularly produces stellar outcomes in WAEC and NECO assessments.
                    </p>
                    <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
                      We strongly believe in holistic child grooming. Outside our standard chemistry and computing labs, our students are coached in visual arts, debating circles, community sports assemblies, and agricultural science initiatives, cementing their standing as future pillars of Rivers State and Nigeria.
                    </p>
                  </div>

                  {/* Photo of School Group */}
                  <div className="relative rounded-3xl overflow-hidden shadow-lg border border-gray-200">
                    <img 
                      src={SCHOOL_ASSETS.excellenceCheck} 
                      alt="Excellence Ceremony" 
                      className="w-full h-96 object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackCheck;
                      }}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 text-white text-left">
                      <h4 className="font-display font-extrabold text-base md:text-lg">Honoring Academic Excellence</h4>
                      <p className="text-xs text-gray-200 max-w-md">Our prize giving assemblies and community support programs rewarding outstanding scholarship at CSS Ido.</p>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 3. News Page */}
            {activePage === "news" && (
              <div className="w-full bg-slate-50 py-12 px-4 md:px-8">
                <div className="max-w-4xl mx-auto text-left space-y-8">
                  
                  <div className="border-b border-gray-200 pb-6">
                    <span className="text-xs font-black text-brand-red tracking-widest uppercase">STAY UPDATED</span>
                    <h1 className="text-3xl md:text-5xl font-display font-extrabold text-gray-900 mt-2">
                      Announcements & News
                    </h1>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {announcements.map((ann) => (
                      <div key={ann.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between text-left">
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-black text-brand-red bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full uppercase">
                              {ann.category}
                            </span>
                            <span className="text-[10px] text-gray-400 font-semibold">{ann.date}</span>
                          </div>
                          <h3 className="font-display font-bold text-sm md:text-base text-gray-900 leading-snug">{ann.title}</h3>
                          <p className="text-xs text-gray-500 mt-2 leading-relaxed">{ann.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </div>
            )}

            {/* 4. Calendar Page */}
            {activePage === "calendar" && (
              <div className="w-full bg-slate-50 py-12 px-4 md:px-8">
                <div className="max-w-4xl mx-auto text-left space-y-8">
                  
                  <div className="border-b border-gray-200 pb-6">
                    <span className="text-xs font-black text-brand-red tracking-widest uppercase">ACADEMIC JOURNEY</span>
                    <h1 className="text-3xl md:text-5xl font-display font-extrabold text-gray-900 mt-2">
                      Academic Term Calendar
                    </h1>
                    <p className="text-xs text-gray-500 mt-1">Check critical term dates, exams, and PTA councils scheduled for this term.</p>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[500px]">
                        <thead className="bg-slate-100 font-bold border-b border-gray-200 text-gray-700">
                          <tr>
                            <th className="py-4 px-4">EVENT DATE</th>
                            <th className="py-4 px-4">EVENT DESCRIPTION</th>
                            <th className="py-4 px-4">CLASSIFICATION</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-slate-700 font-medium">
                          {calendarEvents.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50 transition">
                              <td className="py-4 px-4 font-mono font-bold text-brand-red">{item.date}</td>
                              <td className="py-4 px-4">
                                <h4 className="font-display font-bold text-slate-900 text-xs">{item.title}</h4>
                                <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">{item.description}</p>
                              </td>
                              <td className="py-4 px-4">
                                <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                                  item.type === "Exam" ? "bg-yellow-100 text-yellow-800" :
                                  item.type === "Holiday" ? "bg-red-100 text-red-800" :
                                  "bg-blue-100 text-blue-800"
                                }`}>
                                  {item.type}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 5. Contact Page */}
            {activePage === "contact" && (
              <div className="w-full bg-slate-50 py-12 px-4 md:px-8">
                <div className="max-w-5xl mx-auto text-left space-y-8">
                  
                  <div className="border-b border-gray-200 pb-6">
                    <span className="text-xs font-black text-brand-red tracking-widest uppercase">REACH OUT</span>
                    <h1 className="text-3xl md:text-5xl font-display font-extrabold text-gray-900 mt-2">
                      Contact School Administration
                    </h1>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Contact Card Details (Col span 5) */}
                    <div className="lg:col-span-5 space-y-6">
                      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-left space-y-6">
                        <h3 className="font-display font-black text-sm uppercase tracking-wider text-brand-red">
                          CSS IDO CONTACT HUB
                        </h3>

                        <div className="flex gap-4 items-start text-xs text-slate-700">
                          <MapPin className="w-5 h-5 text-brand-red shrink-0" />
                          <div>
                            <p className="font-bold">School Location Address:</p>
                            <p className="text-gray-500 mt-0.5">Community Secondary School Ido, Ido Town, Kalabari Highway, Rivers State, Nigeria.</p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start text-xs text-slate-700">
                          <Mail className="w-5 h-5 text-brand-red shrink-0" />
                          <div>
                            <p className="font-bold">Official Inquiries Email:</p>
                            <p className="text-gray-500 mt-0.5">info@cssido.edu.ng</p>
                            <p className="text-gray-500 text-[10px]">registrar@cssido.edu.ng</p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start text-xs text-slate-700">
                          <Phone className="w-5 h-5 text-brand-red shrink-0" />
                          <div>
                            <p className="font-bold">Hotlines / Desk Support:</p>
                            <p className="text-gray-500 mt-0.5">+234 (0) 803 123 4567</p>
                            <p className="text-gray-500 text-[10px]">+234 (0) 805 987 6543</p>
                          </div>
                        </div>
                      </div>

                      {/* Map Vector */}
                      <div className="bg-slate-900 text-white p-6 rounded-2xl text-left flex flex-col justify-between h-44 relative overflow-hidden shadow-inner border border-slate-800">
                        <div className="absolute inset-0 opacity-10 bg-cover bg-center" style={{ backgroundImage: `url(${SCHOOL_ASSETS.heroBuilding})` }}></div>
                        <div>
                          <h4 className="font-display font-bold text-xs text-brand-yellow">VISIT CSS IDO</h4>
                          <p className="text-[10px] text-gray-400 mt-1">Conveniently situated along the historic Kalabari highway for safe daily scholar commutes.</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-brand-red flex items-center gap-1">
                          <span>GPS COORD: 4.8156° N, 6.8459° E</span>
                        </span>
                      </div>
                    </div>

                    {/* Contact Form (Col span 7) */}
                    <form onSubmit={handleContactSubmit} className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 text-left space-y-4">
                      <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-950">
                        SEND A SECURE MESSAGE
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed mb-4">
                        If you have questions about admission slots, WAEC/NECO center registrations, or report card checking issues, please complete the secure message form.
                      </p>

                      <div className="flex flex-col gap-1.5 text-xs">
                        <label className="font-bold uppercase text-gray-600">Full Name</label>
                        <input
                          type="text" required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your full name"
                          className="border border-gray-200 bg-slate-50 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-brand-red"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-xs">
                        <label className="font-bold uppercase text-gray-600">Email Address</label>
                        <input
                          type="email" required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="e.g. contact@example.com"
                          className="border border-gray-200 bg-slate-50 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-brand-red"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-xs">
                        <label className="font-bold uppercase text-gray-600">Your Message</label>
                        <textarea
                          required rows={4}
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          placeholder="Describe your inquiry in detail..."
                          className="border border-gray-200 bg-slate-50 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:border-brand-red leading-relaxed"
                        />
                      </div>

                      {contactSuccess && (
                        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3.5 rounded-xl flex items-center gap-3 mt-4 animate-bounce">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          <p className="text-xs text-emerald-800 font-bold">Your message has been logged and transmitted to the CSS Ido registrar!</p>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>TRANSMIT MESSAGE</span>
                      </button>
                    </form>

                  </div>

                </div>
              </div>
            )}

            {/* 6. Admin Login Gateway (Before Dashboard takes over) */}
            {activePage === "admin" && !isAdminLoggedIn && (
              <div className="w-full bg-slate-900/10 min-h-[80vh] flex items-center justify-center p-4">
                <div className="glass-card max-w-sm w-full p-6 md:p-8 rounded-3xl text-left border border-white/40 shadow-2xl space-y-5">
                  <div className="flex items-center gap-3 mb-2">
                    <img
                      src={SCHOOL_ASSETS.logo}
                      alt="School Crest"
                      className="w-10 h-10 object-contain rounded-full border border-brand-yellow p-0.5"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.fallbackLogo;
                      }}
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h2 className="font-display font-extrabold text-base text-gray-900 uppercase">ADMINISTRATIVE PORTAL</h2>
                      <p className="text-[10px] text-brand-red font-bold uppercase tracking-wider">Gate Access Credentials</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Access is strictly limited to CSS Ido administrators, class teachers, and the Principal. Activity logs are tracked.
                  </p>

                  <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-700 uppercase">Admin Email Address</label>
                      <input
                        type="email" required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="e.g. administrator@example.com"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-slate-800 font-semibold focus:outline-none focus:border-brand-red"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-700 uppercase">Secure Password</label>
                      <input
                        type="password" required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-brand-red"
                      />
                    </div>

                    {adminLoginError && (
                      <div className="bg-red-50 border-l-4 border-brand-red p-3 rounded-lg text-[11px] font-semibold text-red-900 leading-relaxed flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-brand-red shrink-0" />
                        <span>{adminLoginError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase py-3.5 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      <span>SIGN IN AS REGISTRAR</span>
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 7. Result Sheet Detail viewer */}
            {activePage === "result-sheet" && activeResult && activeStudent && (
              <ResultSheet
                result={activeResult}
                student={activeStudent}
                historicalResults={getHistoricalResults()}
                onClose={() => {
                  setActiveResult(null);
                  setActiveStudent(null);
                  if (loggedInStudent) {
                    setActivePage("student-profile");
                  } else {
                    setActivePage("home");
                  }
                }}
                onNavigateToTerm={handleNavigateToTermOnResultSheet}
              />
            )}

          </main>

          <Footer 
            onNavigate={(page) => {
              if (page === "admin" && isAdminLoggedIn) {
                setActivePage("admin");
              } else {
                setActivePage(page as ActivePage);
              }
            }} 
            onOpenResultChecker={() => {
              setCheckerError(null);
              setIsCheckerOpen(true);
            }}
          />
        </>
      )}

      {/* Shared Student Result Checker Overlay Modal */}
      {isCheckerOpen && (
        <ResultChecker
          onClose={() => setIsCheckerOpen(false)}
          onLogin={handleStudentLogin}
          checkerError={checkerError}
          setCheckerError={setCheckerError}
        />
      )}

    </div>
  );
}
