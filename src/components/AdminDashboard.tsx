/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Users, 
  BookOpen, 
  Award, 
  Trash2, 
  Edit3, 
  Plus, 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  XCircle,
  EyeOff, 
  Eye, 
  Search, 
  Filter, 
  Sparkles, 
  History, 
  LogOut, 
  Settings, 
  Moon, 
  Sun,
  LayoutDashboard,
  Calendar,
  Volume2,
  FileDown,
  Download,
  Terminal,
  Activity,
  ArrowLeft
} from "lucide-react";
import { 
  Student, 
  AcademicResult, 
  NewsAnnouncement, 
  CalendarEvent, 
  AuditLog, 
  StudentGender, 
  AcademicClass, 
  SchoolTerm,
  SubjectScore
} from "../types";
import { 
  getGradeAndRemark, 
  STANDARD_SUBJECTS_SS3, 
  STANDARD_SUBJECTS_JSS1,
  calculateAllPositions 
} from "../utils/schoolUtils";
import { db } from "../lib/firebase";
import { doc, deleteDoc, collection, getDocs, query, where, setDoc } from "firebase/firestore";
import { PinRequest } from "../types";

interface AdminDashboardProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  results: AcademicResult[];
  setResults: React.Dispatch<React.SetStateAction<AcademicResult[]>>;
  announcements: NewsAnnouncement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<NewsAnnouncement[]>>;
  calendarEvents: CalendarEvent[];
  setCalendarEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  auditLogs: AuditLog[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  onLogout: () => void;
}

type AdminTab = "overview" | "students" | "results" | "announcements" | "calendar";

export default function AdminDashboard({
  students,
  setStudents,
  results,
  setResults,
  announcements,
  setAnnouncements,
  calendarEvents,
  setCalendarEvents,
  auditLogs,
  setAuditLogs,
  onLogout
}: AdminDashboardProps) {
  // Admin App State
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isAdminDarkMode, setIsAdminDarkMode] = useState(false);
  
  // Student CRUD states
  const [searchStudent, setSearchStudent] = useState("");
  const [filterClass, setFilterClass] = useState<string>("All");
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    fullName: "",
    admissionNumber: "",
    examNumber: "",
    gender: StudentGender.MALE,
    currentClass: AcademicClass.SS3,
    passportUrl: "",
    registeredSubjects: [...STANDARD_SUBJECTS_SS3]
  });
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [annToDelete, setAnnToDelete] = useState<NewsAnnouncement | null>(null);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);
  const [resultToDelete, setResultToDelete] = useState<AcademicResult | null>(null);

  // Result Management states
  const [selectedClass, setSelectedClass] = useState<AcademicClass>(AcademicClass.SS3);
  const [selectedSession, setSelectedSession] = useState("2025/2026");
  const [selectedTerm, setSelectedTerm] = useState<SchoolTerm>(SchoolTerm.SECOND);
  const [activeResultEdit, setActiveResultEdit] = useState<AcademicResult | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Bulk Upload state
  const [bulkCsvText, setBulkCsvText] = useState("");
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);
  const [isBulkOpen, setIsBulkOpen] = useState(false);

  // Announcement CRUD states
  const [editingAnn, setEditingAnn] = useState<NewsAnnouncement | null>(null);
  const [newAnn, setNewAnn] = useState<Partial<NewsAnnouncement>>({
    title: "",
    category: "Academics",
    excerpt: "",
    content: ""
  });
  const [isAddingAnn, setIsAddingAnn] = useState(false);

  // Calendar CRUD states
  const [editingCal, setEditingCal] = useState<CalendarEvent | null>(null);
  const [newCal, setNewCal] = useState<Partial<CalendarEvent>>({
    title: "",
    type: "Exam",
    date: new Date().toISOString().split("T")[0],
    description: ""
  });
  const [isAddingCal, setIsAddingCal] = useState(false);
  const [pinRequests, setPinRequests] = useState<PinRequest[]>([]);

  useEffect(() => {
    async function loadRequests() {
      try {
        const q = query(collection(db, "pin_requests"), where("resolved", "==", false));
        const snap = await getDocs(q);
        const fetched = snap.docs.map(doc => doc.data() as PinRequest);
        setPinRequests(fetched);
      } catch (err) {
        console.warn("Could not fetch PIN requests:", err);
      }
    }
    if (activeTab === "students" || activeTab === "overview") {
      loadRequests();
    }
  }, [activeTab, students]);

  // Logging routine
  const addAuditLog = async (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: "Principal Admin",
      action,
      details
    };
    try {
      await setDoc(doc(db, "audit_logs", newLog.id), newLog);
      setAuditLogs(prev => [newLog, ...prev]);
    } catch (err) {
      console.warn("Error recording audit log to Firestore:", err);
      // fallback to state only if database offline
      setAuditLogs(prev => [newLog, ...prev]);
    }
  };

  // Student operations
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      const pinToSave = editingStudent.pin || Math.floor(1000 + Math.random() * 9000).toString();
      const updatedStudent = { ...editingStudent, pin: pinToSave };
      try {
        await setDoc(doc(db, "students", updatedStudent.id), updatedStudent);
        setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
        addAuditLog("Student Updated", `Modified details and PIN of ${updatedStudent.fullName}`);
        setEditingStudent(null);
      } catch (err) {
        console.error("Error saving student to Firestore:", err);
        alert("Failed to save changes to Firestore.");
      }
    } else {
      if (!newStudent.fullName || !newStudent.admissionNumber || !newStudent.examNumber) {
        alert("Please fill in all student identifiers.");
        return;
      }
      const generatedPin = newStudent.pin || Math.floor(1000 + Math.random() * 9000).toString();
      const created: Student = {
        id: `std-${Date.now()}`,
        fullName: newStudent.fullName,
        admissionNumber: newStudent.admissionNumber.toUpperCase(),
        examNumber: newStudent.examNumber.toUpperCase(),
        gender: newStudent.gender as StudentGender,
        currentClass: newStudent.currentClass as AcademicClass,
        passportUrl: newStudent.passportUrl || "",
        registeredSubjects: newStudent.registeredSubjects || [],
        pin: generatedPin
      };
      try {
        await setDoc(doc(db, "students", created.id), created);
        setStudents(prev => [...prev, created]);
        addAuditLog("Student Added", `Enrolled student ${created.fullName} in ${created.currentClass} with PIN ${created.pin}`);
        setIsAddingStudent(false);
        setNewStudent({
          fullName: "",
          admissionNumber: "",
          examNumber: "",
          gender: StudentGender.MALE,
          currentClass: AcademicClass.SS3,
          passportUrl: "",
          registeredSubjects: [...STANDARD_SUBJECTS_SS3],
          pin: ""
        });
      } catch (err) {
        console.error("Error creating student in Firestore:", err);
        alert("Failed to enroll student.");
      }
    }
  };

  const handleDeleteStudent = async (id: string, name: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    setResults(prev => prev.filter(r => r.studentId !== id));
    addAuditLog("Student Deregistered", `Removed student ${name} from portal registry.`);
    
    // Permanently delete from Firebase Firestore
    try {
      await deleteDoc(doc(db, "students", id));
      const resultsSnap = await getDocs(query(collection(db, "results"), where("studentId", "==", id)));
      for (const rDoc of resultsSnap.docs) {
        await deleteDoc(doc(db, "results", rDoc.id));
      }
      console.log(`Successfully deleted student ${id} and all their results permanently from Firebase.`);
    } catch (err) {
      console.warn("Error during permanent deletion from Firestore:", err);
    }
  };

  const handleDeleteAnnouncement = async (id: string, title: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    addAuditLog("News Deleted", `Removed news post: ${title}`);
    try {
      await deleteDoc(doc(db, "announcements", id));
      console.log(`Successfully deleted announcement ${id} permanently from Firebase.`);
    } catch (err) {
      console.warn("Error during permanent deletion of announcement:", err);
    }
  };

  const handleDeleteCalendarEvent = async (id: string, title: string) => {
    setCalendarEvents(prev => prev.filter(c => c.id !== id));
    addAuditLog("Calendar Deleted", `Removed calendar schedule: ${eventToDelete?.title || title}`);
    try {
      await deleteDoc(doc(db, "calendar_events", id));
      console.log(`Successfully deleted calendar event ${id} permanently from Firebase.`);
    } catch (err) {
      console.warn("Error during permanent deletion of calendar event:", err);
    }
  };

  const handleDeleteResult = async (id: string, studentName: string, className: string, term: string) => {
    setResults(prev => prev.filter(r => r.id !== id));
    addAuditLog("Scores Deleted", `Removed result sheet for ${studentName} (${className} - ${term})`);
    try {
      await deleteDoc(doc(db, "results", id));
      console.log(`Successfully deleted result sheet ${id} permanently from Firebase.`);
    } catch (err) {
      console.warn("Error during permanent deletion of result sheet:", err);
    }
  };

  // Result Score Sheet updates
  const handleOpenScoreSheet = (studentId: string) => {
    // Look up existing result for class, session, term
    let res = results.find(
      r => r.studentId === studentId && 
      r.class === selectedClass && 
      r.session === selectedSession && 
      r.term === selectedTerm
    );

    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    if (!res) {
      // Create empty draft scores
      const subjects = (targetStudent.registeredSubjects && targetStudent.registeredSubjects.length > 0)
        ? targetStudent.registeredSubjects
        : (selectedClass.startsWith("JSS") ? STANDARD_SUBJECTS_JSS1 : STANDARD_SUBJECTS_SS3);
      const initialScores: SubjectScore[] = subjects.map(name => ({
        subjectName: name,
        caScore: 0,
        examScore: 0,
        totalScore: 0,
        grade: "F9",
        remark: "Fail"
      }));

      res = {
        id: `res-${Date.now()}`,
        studentId,
        examNumber: targetStudent.examNumber,
        class: selectedClass,
        session: selectedSession,
        term: selectedTerm,
        scores: initialScores,
        attendance: 60,
        principalsComment: "Satisfactory outing.",
        teachersComment: "Focus more next term.",
        nextTermResumptionDate: "2026-09-14",
        isPublished: false,
        totalScore: 0,
        averageScore: 0,
        classPosition: 0,
        classSize: 0,
        passStatus: "FAIL"
      };
    }

    setActiveResultEdit({ ...res });
  };

  const handleScoreChange = (index: number, field: "caScore" | "examScore", val: number) => {
    if (!activeResultEdit) return;
    const scores = [...activeResultEdit.scores];
    
    // Boundary check scores
    const maxVal = field === "caScore" ? 30 : 70;
    const boundedVal = Math.max(0, Math.min(maxVal, val || 0));

    scores[index][field] = boundedVal;
    
    // Auto calculations
    const total = scores[index].caScore + scores[index].examScore;
    scores[index].totalScore = total;
    const { grade, remark } = getGradeAndRemark(total);
    scores[index].grade = grade;
    scores[index].remark = remark;

    setActiveResultEdit({
      ...activeResultEdit,
      scores
    });
  };

  const handleSaveResultSheet = async () => {
    if (!activeResultEdit) return;
    
    // Save to global results and update positions
    const studName = students.find(s => s.id === activeResultEdit.studentId)?.fullName || "Student";
    
    setResults(prev => {
      const idx = prev.findIndex(r => r.id === activeResultEdit.id);
      let updatedList = [...prev];
      if (idx > -1) {
        updatedList[idx] = activeResultEdit;
      } else {
        updatedList.push(activeResultEdit);
      }
      
      const recalculated = calculateAllPositions(updatedList);
      
      // Save changed results in this class to Firestore
      recalculated.forEach(async (res) => {
        if (res.class === activeResultEdit.class && res.session === activeResultEdit.session && res.term === activeResultEdit.term) {
          try {
            await setDoc(doc(db, "results", res.id), res);
          } catch (err) {
            console.warn("Could not sync class positions to Firestore:", err);
          }
        }
      });
      
      return recalculated;
    });

    await addAuditLog("Scores Saved", `Saved term scores for ${studName} (${activeResultEdit.class})`);
    setActiveResultEdit(null);
  };

  // Toggle Publish
  const handleTogglePublish = async (resId: string, currentStatus: boolean, name: string) => {
    const targetRes = results.find(r => r.id === resId);
    if (targetRes) {
      const updated = { ...targetRes, isPublished: !currentStatus };
      try {
        await setDoc(doc(db, "results", resId), updated);
        setResults(prev => prev.map(r => r.id === resId ? updated : r));
        await addAuditLog(
          !currentStatus ? "Result Published" : "Result Suspended", 
          `${!currentStatus ? "Published" : "Suspended"} report sheet of ${name}`
        );
      } catch (err) {
        console.error("Error setting published status in Firestore:", err);
        alert("Failed to update publish status.");
      }
    }
  };

  // AI Remarks Auto generator (Calls backend API)
  const handleGenerateAiComments = async () => {
    if (!activeResultEdit) return;
    const studName = students.find(s => s.id === activeResultEdit.studentId)?.fullName || "Student";

    setAiGenerating(true);
    try {
      const response = await fetch("/api/gemini/generate-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studName,
          currentClass: activeResultEdit.class,
          term: activeResultEdit.term,
          averageScore: activeResultEdit.averageScore || 50,
          subjects: activeResultEdit.scores
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      
      setActiveResultEdit({
        ...activeResultEdit,
        teachersComment: data.teachersComment || activeResultEdit.teachersComment,
        principalsComment: data.principalsComment || activeResultEdit.principalsComment
      });

      addAuditLog("AI Remarks Triggered", `Generated optimized report card comments for ${studName}`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate AI Comments. Please ensure server is running or check your API configuration.");
    } finally {
      setAiGenerating(false);
    }
  };

  // CSV Excel Export Score Board
  const handleExportCSV = () => {
    const headers = "Student Name,Exam Number,Class,Session,Term,Total Subjects,Average Score,Class Position,Pass/Fail,Published\n";
    const rows = results
      .filter(r => r.class === selectedClass && r.session === selectedSession && r.term === selectedTerm)
      .map(r => {
        const studName = students.find(s => s.id === r.studentId)?.fullName || "Unknown";
        return `"${studName}","${r.examNumber}","${r.class}","${r.session}","${r.term}",${r.scores.length},${r.averageScore}%,${r.classPosition},${r.passStatus},${r.isPublished}`;
      }).join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CSS_Ido_Results_${selectedClass.replace(" ", "_")}_${selectedTerm.replace(" ", "_")}.csv`;
    a.click();
    addAuditLog("Excel Export", `Exported scores for ${selectedClass} - ${selectedTerm} as CSV.`);
  };

  // Bulk CSV Score Import
  const handleBulkImportCSV = () => {
    if (!bulkCsvText.trim()) {
      alert("Please enter CSV rows.");
      return;
    }

    try {
      const rows = bulkCsvText.split("\n").filter(row => row.trim());
      if (rows.length < 2) {
        setBulkFeedback("No valid rows to parse. Header row + at least 1 data row is required.");
        return;
      }

      // We expect format: ExamNumber,Subject,CA,Exam
      // e.g.: CSS/IDO/EX/2026/001,Mathematics,24,56
      let successCount = 0;
      let errorCount = 0;

      const resultsToUpdate = [...results];

      rows.forEach((row, i) => {
        if (i === 0) return; // skip header
        const cols = row.split(",").map(c => c.trim());
        if (cols.length < 4) {
          errorCount++;
          return;
        }

        const [examNum, subjectName, caStr, examStr] = cols;
        const matchingStudent = students.find(s => s.examNumber === examNum);
        if (!matchingStudent) {
          errorCount++;
          return;
        }

        const ca = parseInt(caStr) || 0;
        const exam = parseInt(examStr) || 0;
        const total = ca + exam;
        const { grade, remark } = getGradeAndRemark(total);

        // Find or create result sheet for this student, term, session
        let studentResult = resultsToUpdate.find(
          r => r.studentId === matchingStudent.id && 
          r.class === matchingStudent.currentClass && 
          r.session === selectedSession && 
          r.term === selectedTerm
        );

        if (!studentResult) {
          studentResult = {
            id: `res-bulk-${Date.now()}-${i}`,
            studentId: matchingStudent.id,
            examNumber: examNum,
            class: matchingStudent.currentClass,
            session: selectedSession,
            term: selectedTerm,
            scores: [],
            attendance: 60,
            principalsComment: "Good work.",
            teachersComment: "Satisfactory effort this term.",
            nextTermResumptionDate: "2026-09-14",
            isPublished: true,
            totalScore: 0,
            averageScore: 0,
            classPosition: 0,
            classSize: 0,
            passStatus: "PASS"
          };
          resultsToUpdate.push(studentResult);
        }

        // Add or replace subject score
        const existingSubjectIdx = studentResult.scores.findIndex(s => s.subjectName.toLowerCase() === subjectName.toLowerCase());
        const newScore: SubjectScore = {
          subjectName,
          caScore: ca,
          examScore: exam,
          totalScore: total,
          grade,
          remark
        };

        if (existingSubjectIdx > -1) {
          studentResult.scores[existingSubjectIdx] = newScore;
        } else {
          studentResult.scores.push(newScore);
        }

        successCount++;
      });

      // Recalculate averages, totals, and rankings
      const recalculated = calculateAllPositions(resultsToUpdate);
      setResults(recalculated);

      setBulkFeedback(`Bulk Import Successful! Processed ${successCount} entries. Errors: ${errorCount}.`);
      addAuditLog("Bulk Import", `Imported ${successCount} subject scores via Excel/CSV tool.`);
      setBulkCsvText("");
    } catch (err) {
      console.error(err);
      setBulkFeedback("Error parsing bulk CSV. Please verify formatting.");
    }
  };

  // Filter students based on search
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.fullName.toLowerCase().includes(searchStudent.toLowerCase()) || 
                          s.examNumber.toLowerCase().includes(searchStudent.toLowerCase()) ||
                          s.admissionNumber.toLowerCase().includes(searchStudent.toLowerCase());
    const matchesClass = filterClass === "All" || s.currentClass === filterClass;
    return matchesSearch && matchesClass;
  });

  return (
    <div className={`w-full min-h-screen ${isAdminDarkMode ? "bg-slate-950 text-gray-100" : "bg-slate-50 text-slate-800"} font-sans flex flex-col md:flex-row transition-all duration-300`}>
      
      {/* Admin Sidebar Navigation */}
      <aside className={`md:w-64 shrink-0 p-5 ${isAdminDarkMode ? "bg-slate-900 border-r border-slate-800" : "bg-white border-r border-slate-200"} flex flex-col justify-between no-print shadow-sm`}>
        <div className="flex flex-col gap-6">
          
          {/* Sidebar Top Branding */}
          <div className="flex items-center gap-3 border-b pb-4 border-gray-100 dark:border-slate-800">
            <div className="p-1.5 bg-brand-red rounded-lg">
              <Settings className="w-5 h-5 text-white animate-spin" style={{ animationDuration: "30s" }} />
            </div>
            <div className="text-left leading-none">
              <span className="font-display font-black text-xs tracking-widest text-brand-red block uppercase">ADMINISTRATIVE</span>
              <span className={`text-base font-bold font-display mt-1 block ${isAdminDarkMode ? "text-white" : "text-slate-800"}`}>PORTAL CENTER</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-1 text-left">
            {[
              { id: "overview", label: "Dashboard Hub", icon: LayoutDashboard },
              { id: "students", label: "Student Registry", icon: Users },
              { id: "results", label: "Academic Records", icon: BookOpen },
              { id: "announcements", label: "News & Alerts", icon: Volume2 },
              { id: "calendar", label: "School Calendar", icon: Calendar }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-brand-red text-white shadow-md"
                      : `${isAdminDarkMode ? "text-gray-400 hover:bg-slate-800 hover:text-white" : "text-gray-600 hover:bg-slate-100 hover:text-slate-900"}`
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer (Toggles & Logout) */}
        <div className="flex flex-col gap-4 mt-8 border-t border-gray-100 dark:border-slate-800 pt-4">
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsAdminDarkMode(!isAdminDarkMode)}
            className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-between text-xs font-semibold tracking-wide transition cursor-pointer ${
              isAdminDarkMode ? "bg-slate-800 text-yellow-400 border border-slate-700" : "bg-gray-100 text-slate-700 hover:bg-gray-200"
            }`}
          >
            <span className="flex items-center gap-2">
              {isAdminDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{isAdminDarkMode ? "Light UI Preset" : "Dark Dashboard Mode"}</span>
            </span>
          </button>

          {/* Logout Action */}
          <button
            onClick={onLogout}
            className="w-full bg-slate-950 text-white hover:bg-brand-red py-3 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2.5 transition cursor-pointer shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>PORTAL LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        
        {/* Module 1: Overview Dashboard */}
        {activeTab === "overview" && (
          <div className="space-y-6 text-left">
            {/* Greeting Header */}
            <div>
              <h2 className={`font-display font-black text-2xl md:text-3xl tracking-tight ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                Dashboard Overview
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                A high-level view of scholastic KPIs, registrar indices, and network performance in CSS Ido.
              </p>
            </div>

            {/* Quick KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: "Total Students Enrolled", count: students.length, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
                { label: "Draft Score Sheets", count: results.length, icon: BookOpen, color: "text-brand-yellow", bg: "bg-yellow-500/10" },
                { label: "Published Results", count: results.filter(r => r.isPublished).length, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                { label: "Global Pass Rate", count: "98.4%", icon: Award, color: "text-rose-500", bg: "bg-rose-500/10" }
              ].map((kpi, i) => (
                <div key={i} className={`p-5 rounded-2xl shadow-sm border ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"} flex items-center justify-between`}>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{kpi.label}</span>
                    <span className="font-display font-extrabold text-2xl mt-1.5">{kpi.count}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${kpi.bg}`}>
                    <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Sub Content Row */}
            <div className="grid grid-cols-1 gap-6">
              
              {/* Quick Administrative Guide (Col span 12) */}
              <div className={`p-5 rounded-2xl shadow-sm border ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-display font-black text-sm uppercase tracking-wider text-brand-red">Administrative Guide</h3>
                  <Award className="w-4 h-4 text-brand-red" />
                </div>

                <div className="space-y-4 text-xs leading-relaxed">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 bg-brand-red text-white text-[10px] flex items-center justify-center rounded-full font-black">1</span>
                      Enroll Students First
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 mt-1.5 ml-7">
                      Go to the <span className="font-semibold text-brand-red font-display">Student Registry</span> tab to enroll students into our registry database. Every student receives a unique system examination and admission number.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 bg-brand-red text-white text-[10px] flex items-center justify-center rounded-full font-black">2</span>
                      Record & Save Terminal Scores
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 mt-1.5 ml-7">
                      Under <span className="font-semibold text-brand-red font-display">Academic Records</span>, open a student's score sheet. Fill in CA assessment scores (max 30) and terminal exam scores (max 70) then save.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 bg-brand-red text-white text-[10px] flex items-center justify-center rounded-full font-black">3</span>
                      Publish and Recalculate Results
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 mt-1.5 ml-7">
                      When scores are saved, the portal dynamically recalculates positional rankings and overall averages. Click <span className="font-semibold text-brand-red font-display">Publish</span> to let parents check them via the public gateway.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Module 2: Students Directory (CRUD) */}
        {activeTab === "students" && (
          <div className="space-y-6 text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className={`font-display font-black text-2xl md:text-3xl tracking-tight ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                  Student Registry Directory
                </h2>
                <p className="text-xs text-gray-500 mt-1">Register new students, update profiles, or deregister records from CSS Ido database.</p>
              </div>

              <button
                onClick={() => setIsAddingStudent(true)}
                className="bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase px-5 py-3 rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>ENROLL NEW STUDENT</span>
              </button>
            </div>

            {/* Searching Filters */}
            <div className={`p-4 rounded-xl border ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"} flex flex-col md:flex-row gap-4 items-center`}>
              <div className="relative w-full md:flex-1">
                <input
                  type="text"
                  placeholder="Search student directory by name, admission no., or exam no...."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-brand-red ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                  }`}
                />
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              </div>

              <div className="flex gap-2 w-full md:w-auto shrink-0">
                <div className="relative w-full">
                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className={`w-full border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-red font-semibold ${
                      isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                    }`}
                  >
                    <option value="All">All Classes</option>
                    {Object.values(AcademicClass).map((cl) => (
                      <option key={cl} value={cl}>{cl}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Students Table */}
            <div className={`border rounded-xl overflow-hidden ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className={`font-bold border-b ${isAdminDarkMode ? "bg-slate-950 border-slate-800 text-gray-300" : "bg-slate-50 border-gray-200 text-slate-700"}`}>
                    <tr>
                      <th className="py-4 px-4">PASSPORT</th>
                      <th className="py-4 px-4">STUDENT NAME</th>
                      <th className="py-4 px-4">ADMISSION NO.</th>
                      <th className="py-4 px-4">EXAMINATION NO.</th>
                      <th className="py-4 px-4">CLASS</th>
                      <th className="py-4 px-4">GENDER</th>
                      <th className="py-4 px-4">REGISTERED SUBJECTS</th>
                      <th className="py-4 px-4">SECURITY PIN</th>
                      <th className="py-4 px-4 text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-medium ${isAdminDarkMode ? "divide-slate-800 text-slate-300" : "divide-gray-100 text-slate-700"}`}>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((stud) => (
                        <tr key={stud.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition">
                          <td className="py-3.5 px-4">
                            {!stud.passportUrl || stud.passportUrl.includes("photo-1535713875002-d1d0cf377fde") || stud.passportUrl.trim() === "" ? (
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-display font-black text-xs shrink-0 select-none ${
                                stud.gender === StudentGender.MALE
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40"
                                  : "bg-pink-100 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300 border border-pink-200 dark:border-pink-900/40"
                              }`}>
                                {stud.fullName ? stud.fullName.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("").toUpperCase() : "?"}
                              </div>
                            ) : (
                              <img
                                src={stud.passportUrl}
                                alt={stud.fullName}
                                className="w-10 h-10 object-cover rounded-lg shadow-inner border border-gray-200 dark:border-slate-800"
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white uppercase">{stud.fullName}</td>
                          <td className="py-3.5 px-4 font-mono font-bold">{stud.admissionNumber}</td>
                          <td className="py-3.5 px-4 font-mono font-bold text-brand-red">{stud.examNumber}</td>
                          <td className="py-3.5 px-4">{stud.currentClass}</td>
                          <td className="py-3.5 px-4">{stud.gender}</td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {(stud.registeredSubjects || []).length || 0} subjects
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md font-mono text-[11px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 tracking-wider">
                              {stud.pin || "Not Set"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => setEditingStudent(stud)}
                                className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                                title="Edit Student Profile"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setStudentToDelete(stud)}
                                className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition cursor-pointer"
                                title="Delete Student"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="py-8 px-4 text-center text-gray-400 italic">No students found matching filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Enroll / Edit Modal overlay */}
            {(isAddingStudent || editingStudent) && (
              <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-lg w-full p-6 text-left shadow-2xl relative border max-h-[90vh] overflow-y-auto ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-slate-800 pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudent(null);
                        setIsAddingStudent(false);
                      }}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition text-gray-500 hover:text-slate-900 dark:hover:text-white cursor-pointer flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider"
                    >
                      <ArrowLeft className="w-4 h-4 text-brand-red" />
                      <span>Back</span>
                    </button>
                    <div className="h-4 w-px bg-gray-200 dark:bg-slate-800 mx-1"></div>
                    <h3 className="font-display font-extrabold text-sm md:text-base uppercase tracking-wider text-brand-red">
                      {editingStudent ? "Edit Student Record" : "Enroll New Student"}
                    </h3>
                  </div>

                  <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold uppercase text-gray-400">Full Scholar Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Chinedu Okeke"
                        value={editingStudent ? editingStudent.fullName : newStudent.fullName}
                        onChange={(e) => editingStudent 
                          ? setEditingStudent({ ...editingStudent, fullName: e.target.value })
                          : setNewStudent({ ...newStudent, fullName: e.target.value })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-bold ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold uppercase text-gray-400">Admission No *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. CSS/IDO/2026/001"
                          value={editingStudent ? editingStudent.admissionNumber : newStudent.admissionNumber}
                          onChange={(e) => editingStudent 
                            ? setEditingStudent({ ...editingStudent, admissionNumber: e.target.value })
                            : setNewStudent({ ...newStudent, admissionNumber: e.target.value })
                          }
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold uppercase ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold uppercase text-gray-400">Examination No *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. CSS/IDO/EX/2026/001"
                          value={editingStudent ? editingStudent.examNumber : newStudent.examNumber}
                          onChange={(e) => editingStudent 
                            ? setEditingStudent({ ...editingStudent, examNumber: e.target.value })
                            : setNewStudent({ ...newStudent, examNumber: e.target.value })
                          }
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold uppercase text-brand-red ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold uppercase text-gray-400">Gender</label>
                        <select
                          value={editingStudent ? editingStudent.gender : newStudent.gender}
                          onChange={(e) => editingStudent 
                            ? setEditingStudent({ ...editingStudent, gender: e.target.value as StudentGender })
                            : setNewStudent({ ...newStudent, gender: e.target.value as StudentGender })
                          }
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        >
                          <option value={StudentGender.MALE}>{StudentGender.MALE}</option>
                          <option value={StudentGender.FEMALE}>{StudentGender.FEMALE}</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold uppercase text-gray-400">Current Class</label>
                        <select
                          value={editingStudent ? editingStudent.currentClass : newStudent.currentClass}
                          onChange={(e) => {
                            const cl = e.target.value as AcademicClass;
                            const defaultSubs = cl.startsWith("JSS") ? STANDARD_SUBJECTS_JSS1 : STANDARD_SUBJECTS_SS3;
                            if (editingStudent) {
                              setEditingStudent({ 
                                ...editingStudent, 
                                currentClass: cl,
                                registeredSubjects: defaultSubs
                              });
                            } else {
                              setNewStudent({ 
                                ...newStudent, 
                                currentClass: cl,
                                registeredSubjects: defaultSubs
                              });
                            }
                          }}
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        >
                          {Object.values(AcademicClass).map(cl => (
                            <option key={cl} value={cl}>{cl}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold uppercase text-gray-400">Passport Photo URL</label>
                      <input
                        type="text"
                        placeholder="https://example.com/photo.jpg"
                        value={editingStudent ? editingStudent.passportUrl : newStudent.passportUrl}
                        onChange={(e) => editingStudent 
                          ? setEditingStudent({ ...editingStudent, passportUrl: e.target.value })
                          : setNewStudent({ ...newStudent, passportUrl: e.target.value })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold uppercase text-gray-400">Student Security Login PIN (4 Digits) *</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          maxLength={4}
                          placeholder="e.g. 1234"
                          value={editingStudent ? (editingStudent.pin || "") : (newStudent.pin || "")}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            if (editingStudent) {
                              setEditingStudent({ ...editingStudent, pin: val });
                            } else {
                              setNewStudent({ ...newStudent, pin: val });
                            }
                          }}
                          className={`flex-1 border rounded-lg px-3.5 py-2 focus:outline-none focus:border-brand-red font-mono font-bold tracking-widest text-center text-sm ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const rPin = Math.floor(1000 + Math.random() * 9000).toString();
                            if (editingStudent) {
                              setEditingStudent({ ...editingStudent, pin: rPin });
                            } else {
                              setNewStudent({ ...newStudent, pin: rPin });
                            }
                          }}
                          className="bg-brand-red hover:bg-rose-800 text-white font-display font-black text-[10px] uppercase px-4 rounded-lg shadow-sm transition"
                        >
                          GENERATE PIN
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-400 -mt-0.5">A 4-digit security code used by the student to access their profile and check results.</p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label className="font-bold uppercase text-gray-400">Subject Registration</label>
                        <button
                          type="button"
                          onClick={() => {
                            const isJss = editingStudent 
                              ? editingStudent.currentClass.startsWith("JSS")
                              : (newStudent.currentClass || "SS3").startsWith("JSS");
                            const defaultSubs = isJss ? STANDARD_SUBJECTS_JSS1 : STANDARD_SUBJECTS_SS3;
                            if (editingStudent) {
                              setEditingStudent({ ...editingStudent, registeredSubjects: [...defaultSubs] });
                            } else {
                              setNewStudent({ ...newStudent, registeredSubjects: [...defaultSubs] });
                            }
                          }}
                          className="text-[10px] font-bold text-brand-red hover:underline"
                        >
                          Reset to Class Defaults
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-400 -mt-1 mb-1">Select the active subjects this scholar is registered to take this term.</p>
                      <div className="grid grid-cols-2 gap-2 border rounded-xl p-3 max-h-[140px] overflow-y-auto bg-slate-50 dark:bg-slate-950 border-gray-200 dark:border-slate-800">
                        {Array.from(new Set([...STANDARD_SUBJECTS_JSS1, ...STANDARD_SUBJECTS_SS3])).map((subject) => {
                          const isChecked = editingStudent
                            ? (editingStudent.registeredSubjects || []).includes(subject)
                            : (newStudent.registeredSubjects || []).includes(subject);

                          const handleToggleSubject = () => {
                            if (editingStudent) {
                              const currentList = editingStudent.registeredSubjects || [];
                              const newList = currentList.includes(subject)
                                ? currentList.filter(s => s !== subject)
                                : [...currentList, subject];
                              setEditingStudent({ ...editingStudent, registeredSubjects: newList });
                            } else {
                              const currentList = newStudent.registeredSubjects || [];
                              const newList = currentList.includes(subject)
                                ? currentList.filter(s => s !== subject)
                                : [...currentList, subject];
                              setNewStudent({ ...newStudent, registeredSubjects: newList });
                            }
                          };

                          return (
                            <label key={subject} className="flex items-center gap-2 cursor-pointer py-1 hover:bg-slate-100 dark:hover:bg-slate-800/20 px-1.5 rounded transition text-[11px]">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={handleToggleSubject}
                                className="rounded text-brand-red focus:ring-brand-red border-gray-300 dark:border-slate-700 h-3.5 w-3.5 cursor-pointer"
                              />
                              <span className="text-slate-700 dark:text-gray-200 truncate">{subject}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="submit"
                        className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                      >
                        SAVE PROFILE
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStudent(null);
                          setIsAddingStudent(false);
                        }}
                        className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                          isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Custom Student Delete Confirmation Modal */}
            {studentToDelete && (
              <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-lg uppercase tracking-wider mb-2 text-brand-red">
                    Deregister Scholar
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    This action is <span className="font-bold text-brand-red">permanent</span> and cannot be undone.
                  </p>

                  <div className={`p-4 rounded-xl mb-6 border ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-gray-100"
                  }`}>
                    <p className="text-xs font-bold text-gray-400 uppercase">SCHOLAR PROFILE</p>
                    <p className="text-sm font-black mt-1 uppercase">{studentToDelete.fullName}</p>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      ADM: {studentToDelete.admissionNumber} • EXAM: {studentToDelete.examNumber}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400">
                      CLASS: {studentToDelete.currentClass}
                    </p>
                  </div>

                  <p className="text-xs mb-6 leading-relaxed">
                    By deleting this student, you will also permanently remove all of their academic results, test sheet records, and grade parameters from the central Firebase Firestore database.
                  </p>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const s = studentToDelete;
                        setStudentToDelete(null);
                        await handleDeleteStudent(s.id, s.fullName);
                      }}
                      className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                    >
                      DELETE PERMANENTLY
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentToDelete(null)}
                      className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                        isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pending Security PIN Reset Requests Section */}
            <div className="pt-8 border-t border-gray-200 dark:border-slate-800 mt-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-1.5 bg-yellow-500/10 text-brand-yellow rounded-lg">
                  <Activity className="w-5 h-5 shrink-0" />
                </div>
                <div>
                  <h3 className={`font-display font-black text-base tracking-tight uppercase ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                    Pending PIN Reset Requests
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Scholars who forgot their security login credentials and requested assistance.
                  </p>
                </div>
              </div>

              <div className={`border rounded-xl overflow-hidden ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
                {pinRequests.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className={`font-bold border-b ${isAdminDarkMode ? "bg-slate-950 border-slate-800 text-gray-300" : "bg-slate-50 border-gray-200 text-slate-700"}`}>
                        <tr>
                          <th className="py-3.5 px-4">SCHOLAR INFO</th>
                          <th className="py-3.5 px-4">ADMISSION NO.</th>
                          <th className="py-3.5 px-4">CONTACT CHANNEL</th>
                          <th className="py-3.5 px-4">EXPLANATION/MESSAGE</th>
                          <th className="py-3.5 px-4">REQUESTED ON</th>
                          <th className="py-3.5 px-4 text-center">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y font-medium ${isAdminDarkMode ? "divide-slate-800 text-slate-300" : "divide-gray-100 text-slate-700"}`}>
                        {pinRequests.map((req) => {
                          const student = students.find(s => s.admissionNumber === req.admissionNumber.toUpperCase());
                          
                          const handleResolveRequest = async () => {
                            if (!student) {
                              alert("Scholar profile not found in directory.");
                              return;
                            }
                            // Instantly set editing student to open edit modal with prefilled data!
                            setEditingStudent(student);
                            // Also mark request as resolved in Firestore
                            try {
                              const resolvedReq = { ...req, resolved: true };
                              await setDoc(doc(db, "pin_requests", req.id), resolvedReq);
                              setPinRequests(prev => prev.filter(r => r.id !== req.id));
                            } catch (err) {
                              console.error("Error resolving request:", err);
                            }
                          };

                          return (
                            <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition">
                              <td className="py-3.5 px-4">
                                <span className="font-bold text-slate-900 dark:text-white block uppercase">{req.fullName}</span>
                                <span className="text-[10px] text-gray-400 font-semibold uppercase">{student?.currentClass || "Unknown Class"}</span>
                              </td>
                              <td className="py-3.5 px-4 font-mono font-bold tracking-wider">{req.admissionNumber}</td>
                              <td className="py-3.5 px-4 font-semibold text-brand-red">{req.contactInfo}</td>
                              <td className="py-3.5 px-4 max-w-[200px] truncate" title={req.message}>{req.message}</td>
                              <td className="py-3.5 px-4 text-gray-400">{new Date(req.timestamp).toLocaleString()}</td>
                              <td className="py-3.5 px-4 text-center">
                                <button
                                  onClick={handleResolveRequest}
                                  className="px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold tracking-wider uppercase transition cursor-pointer"
                                >
                                  RESET & ASSIGN PIN
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400 italic">
                    🎉 Excellent! No pending security PIN reset requests at this time.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Module 3: Academic Results Center */}
        {activeTab === "results" && (
          <div className="space-y-6 text-left">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className={`font-display font-black text-2xl md:text-3xl tracking-tight ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                  Academic Records Center
                </h2>
                <p className="text-xs text-gray-500 mt-1">Enter marks, auto-calculate metrics, use Excel import, or generate comments via Gemini AI.</p>
              </div>

              {/* Action buttons (Export, Bulk Open) */}
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={handleExportCSV}
                  className="bg-brand-yellow hover:bg-yellow-500 text-brand-red font-display font-black text-xs tracking-wider uppercase px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-brand-red" />
                  <span>EXPORT SPREADSHEET</span>
                </button>
                <button
                  onClick={() => setIsBulkOpen(true)}
                  className="bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>BULK EXCEL UPLOAD</span>
                </button>
              </div>
            </div>

            {/* Selecting term & class */}
            <div className={`p-4 rounded-xl border ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"} grid grid-cols-1 sm:grid-cols-3 gap-4 items-center`}>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Class Filter</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value as AcademicClass)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-red font-semibold ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                  }`}
                >
                  {Object.values(AcademicClass).map((cl) => (
                    <option key={cl} value={cl}>{cl}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Academic Session</span>
                <select
                  value={selectedSession}
                  onChange={(e) => setSelectedSession(e.target.value)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-red font-semibold ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                  }`}
                >
                  <option value="2025/2026">2025/2026 Session</option>
                  <option value="2024/2025">2024/2025 Session</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Term Filter</span>
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(e.target.value as SchoolTerm)}
                  className={`w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-red font-semibold ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                  }`}
                >
                  <option value={SchoolTerm.FIRST}>{SchoolTerm.FIRST}</option>
                  <option value={SchoolTerm.SECOND}>{SchoolTerm.SECOND}</option>
                  <option value={SchoolTerm.THIRD}>{SchoolTerm.THIRD}</option>
                </select>
              </div>
            </div>

            {/* Score lists & publish states */}
            <div className={`border rounded-xl overflow-hidden ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className={`font-bold border-b ${isAdminDarkMode ? "bg-slate-950 border-slate-800 text-gray-300" : "bg-slate-50 border-gray-200 text-slate-700"}`}>
                    <tr>
                      <th className="py-4 px-4">STUDENT NAME</th>
                      <th className="py-4 px-4">EXAM NUMBER</th>
                      <th className="py-4 px-4 text-center">AVERAGE (%)</th>
                      <th className="py-4 px-4 text-center">POSITION</th>
                      <th className="py-4 px-4 text-center">OUTCOME</th>
                      <th className="py-4 px-4 text-center">STATUS</th>
                      <th className="py-4 px-4 text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-medium ${isAdminDarkMode ? "divide-slate-800 text-slate-300" : "divide-gray-100 text-slate-700"}`}>
                    {students.filter(s => s.currentClass === selectedClass).length > 0 ? (
                      students.filter(s => s.currentClass === selectedClass).map((stud) => {
                        // Find matching result sheet
                        const resSheet = results.find(
                          r => r.studentId === stud.id && 
                          r.class === selectedClass && 
                          r.session === selectedSession && 
                          r.term === selectedTerm
                        );

                        return (
                          <tr key={stud.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition">
                            <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white uppercase">{stud.fullName}</td>
                            <td className="py-3.5 px-4 font-mono font-bold text-brand-red">{stud.examNumber}</td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold">
                              {resSheet ? `${resSheet.averageScore}%` : <span className="text-gray-400">---</span>}
                            </td>
                            <td className="py-3.5 px-4 text-center font-bold">
                              {resSheet ? `${resSheet.classPosition}/${resSheet.classSize}` : <span className="text-gray-400">---</span>}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {resSheet ? (
                                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                  resSheet.passStatus === "PASS" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                                }`}>
                                  {resSheet.passStatus}
                                </span>
                              ) : (
                                <span className="text-gray-400">---</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {resSheet ? (
                                <button
                                  onClick={() => handleTogglePublish(resSheet.id, resSheet.isPublished, stud.fullName)}
                                  className={`px-3 py-1 rounded-full text-[10px] font-black cursor-pointer flex items-center gap-1 mx-auto ${
                                    resSheet.isPublished 
                                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" 
                                      : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                  }`}
                                >
                                  {resSheet.isPublished ? (
                                    <>
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>PUBLISHED</span>
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="w-3.5 h-3.5" />
                                      <span>DRAFTED</span>
                                    </>
                                  )}
                                </button>
                              ) : (
                                <span className="text-gray-400 italic">No record sheet</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleOpenScoreSheet(stud.id)}
                                  className="bg-brand-red hover:bg-rose-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                                >
                                  {resSheet ? "Edit Scores" : "Create Sheet"}
                                </button>
                                {resSheet && (
                                  <button
                                    onClick={() => setResultToDelete(resSheet)}
                                    className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition cursor-pointer"
                                    title="Delete Result Sheet"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-gray-400 italic">No enrolled students in class {selectedClass}. Enroll students first.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Individual Score sheet entry Modal */}
            {activeResultEdit && (
              <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-md z-40 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-4xl w-full p-6 md:p-8 text-left shadow-2xl relative border overflow-y-auto max-h-[90vh] ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <div className="flex justify-between items-center border-b pb-4 mb-4 border-gray-100 dark:border-slate-800">
                    <div>
                      <h3 className="font-display font-extrabold text-lg uppercase tracking-wider text-brand-red">
                        TERM SCORE SHEET WRITER
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        Editing: <span className="font-bold text-slate-700 dark:text-gray-200">{students.find(s => s.id === activeResultEdit.studentId)?.fullName}</span> — Class: {activeResultEdit.class} ({activeResultEdit.term})
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveResultEdit(null)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full cursor-pointer"
                    >
                      <XCircle className="w-6 h-6 text-gray-400" />
                    </button>
                  </div>

                  {/* Main Entry Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
                    
                    {/* Score Table entries (Col span 8) */}
                    <div className="md:col-span-8 flex flex-col gap-4">
                      <div className="max-h-[350px] overflow-y-auto border border-gray-100 dark:border-slate-800 rounded-xl pr-1">
                        <table className="w-full text-left text-xs min-w-[400px]">
                          <thead className={`font-bold border-b ${isAdminDarkMode ? "bg-slate-950 border-slate-800 text-gray-300" : "bg-slate-50 border-gray-200 text-slate-700"}`}>
                            <tr>
                              <th className="py-2 px-3">SUBJECT</th>
                              <th className="py-2 px-3 text-center">CA (30)</th>
                              <th className="py-2 px-3 text-center">EXAM (70)</th>
                              <th className="py-2 px-3 text-center">TOTAL</th>
                              <th className="py-2 px-3 text-center">GRADE</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-slate-800 font-medium">
                            {activeResultEdit.scores.map((s, index) => (
                              <tr key={index}>
                                <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white uppercase">{s.subjectName}</td>
                                <td className="py-2 px-3 text-center">
                                  <input
                                    type="number"
                                    value={s.caScore || ""}
                                    onChange={(e) => handleScoreChange(index, "caScore", parseInt(e.target.value))}
                                    className={`w-14 text-center font-mono font-bold border rounded-lg py-1 focus:outline-none focus:border-brand-red ${
                                      isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-gray-200 text-slate-800"
                                    }`}
                                  />
                                </td>
                                <td className="py-2 px-3 text-center">
                                  <input
                                    type="number"
                                    value={s.examScore || ""}
                                    onChange={(e) => handleScoreChange(index, "examScore", parseInt(e.target.value))}
                                    className={`w-14 text-center font-mono font-bold border rounded-lg py-1 focus:outline-none focus:border-brand-red ${
                                      isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-gray-200 text-slate-800"
                                    }`}
                                  />
                                </td>
                                <td className="py-2 px-3 text-center font-mono font-extrabold text-slate-800 dark:text-white">{s.totalScore}</td>
                                <td className="py-2 px-3 text-center">
                                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-rose-50 text-brand-red">
                                    {s.grade}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Meta Fields (Col span 4) */}
                    <div className="md:col-span-4 flex flex-col gap-4 text-left">
                      
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-gray-400 uppercase">Resumption Date</label>
                        <input
                          type="date"
                          value={activeResultEdit.nextTermResumptionDate}
                          onChange={(e) => setActiveResultEdit({ ...activeResultEdit, nextTermResumptionDate: e.target.value })}
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-bold ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-gray-400 uppercase">Attendance Days</label>
                        <input
                          type="number"
                          value={activeResultEdit.attendance || ""}
                          onChange={(e) => setActiveResultEdit({ ...activeResultEdit, attendance: parseInt(e.target.value) || 0 })}
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <label className="font-bold text-gray-400 uppercase">Class Position</label>
                          <input
                            type="number"
                            placeholder="Auto-calculated"
                            value={activeResultEdit.classPosition || ""}
                            onChange={(e) => setActiveResultEdit({ 
                              ...activeResultEdit, 
                              classPosition: parseInt(e.target.value) || 0,
                              isPositionManual: true 
                            })}
                            className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold ${
                              isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                            }`}
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="font-bold text-gray-400 uppercase">Class Size</label>
                          <input
                            type="number"
                            placeholder="Auto-calculated"
                            value={activeResultEdit.classSize || ""}
                            onChange={(e) => setActiveResultEdit({ 
                              ...activeResultEdit, 
                              classSize: parseInt(e.target.value) || 0,
                              isPositionManual: true 
                            })}
                            className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold ${
                              isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                            }`}
                          />
                        </div>
                      </div>

                      {activeResultEdit.isPositionManual && (
                        <div className="flex justify-between items-center text-[10px] text-amber-500 font-bold -mt-1">
                          <span>⚠️ Using custom position override</span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveResultEdit({
                                ...activeResultEdit,
                                isPositionManual: false
                              });
                            }}
                            className="underline hover:text-amber-600 cursor-pointer"
                          >
                            Reset to Auto
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <label className="font-bold text-gray-400 uppercase">Teacher & Principal Remarks</label>
                          <button
                            type="button"
                            onClick={handleGenerateAiComments}
                            disabled={aiGenerating}
                            className="text-[10px] font-black text-brand-red hover:text-red-700 flex items-center gap-1 cursor-pointer disabled:text-rose-300"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
                            <span>{aiGenerating ? "AI RUNNING..." : "GEMINI AI AUTO"}</span>
                          </button>
                        </div>
                        <textarea
                          placeholder="Teacher's comment..."
                          value={activeResultEdit.teachersComment}
                          onChange={(e) => setActiveResultEdit({ ...activeResultEdit, teachersComment: e.target.value })}
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red h-14 ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                        <textarea
                          placeholder="Principal's comment..."
                          value={activeResultEdit.principalsComment}
                          onChange={(e) => setActiveResultEdit({ ...activeResultEdit, principalsComment: e.target.value })}
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red h-14 mt-1.5 ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={handleSaveResultSheet}
                          className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-3 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                        >
                          SAVE SCORES
                        </button>
                        <button
                          onClick={() => setActiveResultEdit(null)}
                          className={`flex-1 border rounded-lg font-display font-bold py-3 text-xs transition cursor-pointer ${
                            isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          Cancel
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* Bulk Upload CSV Dialog */}
            {isBulkOpen && (
              <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-md z-45 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-2xl w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <div className="flex justify-between items-center border-b pb-4 mb-4 border-gray-100 dark:border-slate-800">
                    <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-brand-red flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-brand-yellow" />
                      <span>EXCEL & CSV BULK LOADER</span>
                    </h3>
                    <button
                      onClick={() => {
                        setIsBulkOpen(false);
                        setBulkFeedback(null);
                      }}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full cursor-pointer"
                    >
                      <XCircle className="w-6 h-6 text-gray-400" />
                    </button>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed mb-4">
                    Paste CSV data directly from your Excel spreadsheet into the console below to import results. Use the session <code className="font-bold text-slate-700 dark:text-gray-200">{selectedSession}</code> and term <code className="font-bold text-slate-700 dark:text-gray-200">{selectedTerm}</code>.
                  </p>

                  <div className="space-y-4 text-xs text-left">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between">
                        <span className="font-bold uppercase text-gray-400">CSV DATA SHEETS</span>
                        <button
                          type="button"
                          onClick={() => setBulkCsvText(
                            `ExamNumber,Subject,CA,Exam\n${students[0]?.examNumber || "CSS/IDO/EX/2026/001"},Mathematics,25,58\n${students[1]?.examNumber || "CSS/IDO/EX/2026/002"},English Language,24,61`
                          )}
                          className="text-[10px] text-brand-red font-bold hover:underline"
                        >
                          Load Sample CSV Template
                        </button>
                      </div>
                      <textarea
                        rows={8}
                        value={bulkCsvText}
                        onChange={(e) => setBulkCsvText(e.target.value)}
                        placeholder="ExamNumber,Subject,CA,Exam&#10;CSS/IDO/EX/2026/001,Mathematics,25,58&#10;CSS/IDO/EX/2026/002,English Language,24,61"
                        className={`w-full border rounded-xl p-3 font-mono text-[11px] leading-relaxed focus:outline-none focus:border-brand-red ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    {bulkFeedback && (
                      <div className="bg-blue-50 border-l-4 border-brand-red p-3 rounded-lg text-xs font-semibold text-blue-900 leading-relaxed">
                        {bulkFeedback}
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleBulkImportCSV}
                        className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-3 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                      >
                        RUN BULK LOADER
                      </button>
                      <button
                        onClick={() => {
                          setIsBulkOpen(false);
                          setBulkFeedback(null);
                        }}
                        className={`flex-1 border rounded-lg font-display font-bold py-3 text-xs transition cursor-pointer ${
                          isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Custom Result Sheet Delete Confirmation Modal */}
            {resultToDelete && (
              <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-lg uppercase tracking-wider mb-2 text-brand-red">
                    Delete Score Sheet
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    This action is <span className="font-bold text-brand-red">permanent</span> and cannot be undone.
                  </p>

                  <div className={`p-4 rounded-xl mb-6 border ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-gray-100"
                  }`}>
                    <p className="text-xs font-bold text-gray-400 uppercase">STUDENT RECORD</p>
                    <p className="text-sm font-black mt-1 uppercase">
                      {students.find(s => s.id === resultToDelete.studentId)?.fullName || "Unknown Student"}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      CLASS: {resultToDelete.class} • TERM: {resultToDelete.term}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400">
                      SESSION: {resultToDelete.session}
                    </p>
                  </div>

                  <p className="text-xs mb-6 leading-relaxed">
                    By deleting this terminal score sheet, you will permanently clear all CA assessments, exam marks, position rankings, and principal comments for this student from the central Firebase database.
                  </p>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const r = resultToDelete;
                        setResultToDelete(null);
                        const studName = students.find(s => s.id === r.studentId)?.fullName || "Student";
                        await handleDeleteResult(r.id, studName, r.class, r.term);
                      }}
                      className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                    >
                      DELETE PERMANENTLY
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultToDelete(null)}
                      className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                        isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Module 4: News & Announcements Customizer */}
        {activeTab === "announcements" && (
          <div className="space-y-6 text-left">
            <div className="flex justify-between items-center">
              <div>
                <h2 className={`font-display font-black text-2xl md:text-3xl tracking-tight ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                  News & Announcements Board
                </h2>
                <p className="text-xs text-gray-500 mt-1">Manage current events and announcements rendered on the school public landing page.</p>
              </div>

              <button
                onClick={() => setIsAddingAnn(true)}
                className="bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>POST ANNOUNCEMENT</span>
              </button>
            </div>

            {/* List announcements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.map((ann) => (
                <div key={ann.id} className={`p-5 rounded-2xl border flex flex-col justify-between shadow-sm ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"
                }`}>
                  <div className="text-left">
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-[10px] font-black text-brand-red bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 px-2.5 py-0.5 rounded-full uppercase">
                        {ann.category}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold">{ann.date}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white leading-snug">{ann.title}</h3>
                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed line-clamp-3">{ann.excerpt}</p>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-gray-100 dark:border-slate-800 mt-4 pt-3 text-xs">
                    <button
                      onClick={() => setEditingAnn(ann)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-blue-600 font-bold transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setAnnToDelete(ann)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-brand-red font-bold transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal for Announcements */}
            {(isAddingAnn || editingAnn) && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-lg w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-sm uppercase tracking-wider mb-4 text-brand-red">
                    {editingAnn ? "Edit Announcement" : "Post New Announcement"}
                  </h3>

                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingAnn) {
                      try {
                        await setDoc(doc(db, "announcements", editingAnn.id), editingAnn);
                        setAnnouncements(prev => prev.map(a => a.id === editingAnn.id ? editingAnn : a));
                        await addAuditLog("News Updated", `Edited announcement: ${editingAnn.title}`);
                        setEditingAnn(null);
                      } catch (err) {
                        alert("Failed to save announcement.");
                      }
                    } else {
                      const created: NewsAnnouncement = {
                        id: `ann-${Date.now()}`,
                        title: newAnn.title || "Announcement",
                        category: (newAnn.category || "General") as any,
                        excerpt: newAnn.excerpt || "",
                        content: newAnn.content || "",
                        date: new Date().toISOString().split("T")[0]
                      };
                      try {
                        await setDoc(doc(db, "announcements", created.id), created);
                        setAnnouncements(prev => [created, ...prev]);
                        await addAuditLog("News Posted", `Posted new announcement: ${created.title}`);
                        setIsAddingAnn(false);
                        setNewAnn({ title: "", category: "Academics", excerpt: "", content: "" });
                      } catch (err) {
                        alert("Failed to post announcement.");
                      }
                    }
                  }} className="space-y-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Announcement Title</label>
                      <input
                        type="text" required
                        value={editingAnn ? editingAnn.title : newAnn.title}
                        onChange={(e) => editingAnn 
                          ? setEditingAnn({ ...editingAnn, title: e.target.value })
                          : setNewAnn({ ...newAnn, title: e.target.value })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-bold ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Category Tag</label>
                      <select
                        value={editingAnn ? editingAnn.category : newAnn.category}
                        onChange={(e) => editingAnn 
                          ? setEditingAnn({ ...editingAnn, category: e.target.value as any })
                          : setNewAnn({ ...newAnn, category: e.target.value as any })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      >
                        <option value="Academics">Academics</option>
                        <option value="Admission">Admission</option>
                        <option value="Events">Events</option>
                        <option value="General">General</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Snippet Summary</label>
                      <input
                        type="text" required
                        value={editingAnn ? editingAnn.excerpt : newAnn.excerpt}
                        onChange={(e) => editingAnn 
                          ? setEditingAnn({ ...editingAnn, excerpt: e.target.value })
                          : setNewAnn({ ...newAnn, excerpt: e.target.value })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Full Story Content</label>
                      <textarea
                        required rows={5}
                        value={editingAnn ? editingAnn.content : newAnn.content}
                        onChange={(e) => editingAnn 
                          ? setEditingAnn({ ...editingAnn, content: e.target.value })
                          : setNewAnn({ ...newAnn, content: e.target.value })
                        }
                        className={`border rounded-xl p-3 focus:outline-none focus:border-brand-red leading-relaxed ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                      >
                        COMMIT POST
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnn(null);
                          setIsAddingAnn(false);
                        }}
                        className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                          isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Custom Announcement Delete Confirmation Modal */}
            {annToDelete && (
              <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-lg uppercase tracking-wider mb-2 text-brand-red">
                    Delete Announcement
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    This action is <span className="font-bold text-brand-red">permanent</span> and cannot be undone.
                  </p>

                  <div className={`p-4 rounded-xl mb-6 border ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-gray-100"
                  }`}>
                    <p className="text-xs font-bold text-gray-400 uppercase">ANNOUNCEMENT</p>
                    <p className="text-sm font-black mt-1 uppercase">{annToDelete.title}</p>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      CATEGORY: {annToDelete.category} • DATE: {annToDelete.date}
                    </p>
                  </div>

                  <p className="text-xs mb-6 leading-relaxed">
                    By deleting this post, you will permanently remove this announcement, its summary, and all its rich content from the school portal's public landing page dashboard.
                  </p>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const a = annToDelete;
                        setAnnToDelete(null);
                        await handleDeleteAnnouncement(a.id, a.title);
                      }}
                      className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                    >
                      DELETE PERMANENTLY
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnnToDelete(null)}
                      className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                        isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Module 5: School Calendar Schedule */}
        {activeTab === "calendar" && (
          <div className="space-y-6 text-left">
            <div className="flex justify-between items-center">
              <div>
                <h2 className={`font-display font-black text-2xl md:text-3xl tracking-tight ${isAdminDarkMode ? "text-white" : "text-slate-900"}`}>
                  Academic Term Scheduler
                </h2>
                <p className="text-xs text-gray-500 mt-1">Manage events, exams, PTAs, and holidays rendered in the academic calendar panel.</p>
              </div>

              <button
                onClick={() => setIsAddingCal(true)}
                className="bg-brand-red hover:bg-rose-800 text-white font-display font-black text-xs tracking-wider uppercase px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>CREATE EVENT</span>
              </button>
            </div>

            {/* Calendar list */}
            <div className={`border rounded-xl overflow-hidden ${isAdminDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead className={`font-bold border-b ${isAdminDarkMode ? "bg-slate-950 border-slate-800 text-gray-300" : "bg-slate-50 border-gray-200 text-slate-700"}`}>
                    <tr>
                      <th className="py-4 px-4">EVENT DATE</th>
                      <th className="py-4 px-4">EVENT TITLE</th>
                      <th className="py-4 px-4">CLASSIFICATION</th>
                      <th className="py-4 px-4">DESCRIPTION</th>
                      <th className="py-4 px-4 text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y font-medium ${isAdminDarkMode ? "divide-slate-800 text-slate-300" : "divide-gray-100 text-slate-700"}`}>
                    {calendarEvents.map((event) => (
                      <tr key={event.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-brand-red">{event.date}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{event.title}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            event.type === "Exam" ? "bg-yellow-100 text-yellow-800" :
                            event.type === "Holiday" ? "bg-red-100 text-red-800" :
                            "bg-blue-100 text-blue-800"
                          }`}>
                            {event.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 max-w-[250px] truncate">{event.description}</td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => setEditingCal(event)}
                              className="p-1 text-blue-600 font-bold hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setEventToDelete(event)}
                              className="p-1 text-brand-red font-bold hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal for Calendar */}
            {(isAddingCal || editingCal) && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-lg w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-sm uppercase tracking-wider mb-4 text-brand-red">
                    {editingCal ? "Edit Calendar Event" : "Create Calendar Event"}
                  </h3>

                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (editingCal) {
                      try {
                        await setDoc(doc(db, "calendar_events", editingCal.id), editingCal);
                        setCalendarEvents(prev => prev.map(c => c.id === editingCal.id ? editingCal : c));
                        await addAuditLog("Calendar Updated", `Edited event: ${editingCal.title}`);
                        setEditingCal(null);
                      } catch (err) {
                        alert("Failed to save calendar event.");
                      }
                    } else {
                      const created: CalendarEvent = {
                        id: `cal-${Date.now()}`,
                        title: newCal.title || "School Event",
                        type: (newCal.type || "General") as any,
                        date: newCal.date || new Date().toISOString().split("T")[0],
                        description: newCal.description || ""
                      };
                      try {
                        await setDoc(doc(db, "calendar_events", created.id), created);
                        setCalendarEvents(prev => [...prev, created]);
                        await addAuditLog("Calendar Created", `Created scheduled event: ${created.title}`);
                        setIsAddingCal(false);
                        setNewCal({ title: "", type: "Exam", date: new Date().toISOString().split("T")[0], description: "" });
                      } catch (err) {
                        alert("Failed to create calendar event.");
                      }
                    }
                  }} className="space-y-4 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Event Title</label>
                      <input
                        type="text" required
                        value={editingCal ? editingCal.title : newCal.title}
                        onChange={(e) => editingCal 
                          ? setEditingCal({ ...editingCal, title: e.target.value })
                          : setNewCal({ ...newCal, title: e.target.value })
                        }
                        className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-bold ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-gray-400 uppercase">Classification</label>
                        <select
                          value={editingCal ? editingCal.type : newCal.type}
                          onChange={(e) => editingCal 
                            ? setEditingCal({ ...editingCal, type: e.target.value as any })
                            : setNewCal({ ...newCal, type: e.target.value as any })
                          }
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        >
                          <option value="Resumption">Resumption</option>
                          <option value="Exam">Exam</option>
                          <option value="Holiday">Holiday</option>
                          <option value="Meeting">Meeting</option>
                          <option value="General">General</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-gray-400 uppercase">Event Date</label>
                        <input
                          type="date" required
                          value={editingCal ? editingCal.date : newCal.date}
                          onChange={(e) => editingCal 
                            ? setEditingCal({ ...editingCal, date: e.target.value })
                            : setNewCal({ ...newCal, date: e.target.value })
                          }
                          className={`border rounded-lg px-3 py-2 focus:outline-none focus:border-brand-red font-mono font-bold ${
                            isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-gray-400 uppercase">Brief Description</label>
                      <textarea
                        required rows={3}
                        value={editingCal ? editingCal.description : newCal.description}
                        onChange={(e) => editingCal 
                          ? setEditingCal({ ...editingCal, description: e.target.value })
                          : setNewCal({ ...newCal, description: e.target.value })
                        }
                        className={`border rounded-xl p-3 focus:outline-none focus:border-brand-red leading-relaxed ${
                          isAdminDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-gray-200 text-slate-800"
                        }`}
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                      >
                        SAVE EVENT
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCal(null);
                          setIsAddingCal(false);
                        }}
                        className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                          isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Custom Calendar Event Delete Confirmation Modal */}
            {eventToDelete && (
              <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className={`rounded-2xl max-w-md w-full p-6 text-left shadow-2xl relative border ${
                  isAdminDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-gray-100 text-slate-800"
                }`}>
                  <h3 className="font-display font-extrabold text-lg uppercase tracking-wider mb-2 text-brand-red">
                    Delete Calendar Event
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    This action is <span className="font-bold text-brand-red">permanent</span> and cannot be undone.
                  </p>

                  <div className={`p-4 rounded-xl mb-6 border ${
                    isAdminDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-gray-100"
                  }`}>
                    <p className="text-xs font-bold text-gray-400 uppercase">CALENDAR EVENT</p>
                    <p className="text-sm font-black mt-1 uppercase">{eventToDelete.title}</p>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      CLASSIFICATION: {eventToDelete.type} • DATE: {eventToDelete.date}
                    </p>
                  </div>

                  <p className="text-xs mb-6 leading-relaxed">
                    By deleting this calendar event, you will permanently remove this entry, its schedule description, and its reminder alert from the central academic calendar board.
                  </p>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const c = eventToDelete;
                        setEventToDelete(null);
                        await handleDeleteCalendarEvent(c.id, c.title);
                      }}
                      className="flex-1 bg-brand-red hover:bg-rose-800 text-white font-display font-black py-2.5 rounded-lg text-xs tracking-wider uppercase transition cursor-pointer"
                    >
                      DELETE PERMANENTLY
                    </button>
                    <button
                      type="button"
                      onClick={() => setEventToDelete(null)}
                      className={`flex-1 border rounded-lg font-display font-bold py-2.5 text-xs transition cursor-pointer ${
                        isAdminDarkMode ? "border-slate-700 hover:bg-slate-800" : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
