import React, { useState, useEffect } from "react";
import { 
  QrCode, 
  Search, 
  GraduationCap, 
  CheckCircle2, 
  Send, 
  UserCheck, 
  Lock, 
  Copy, 
  ExternalLink, 
  LogOut, 
  ChevronRight, 
  Sparkles, 
  BookOpen, 
  AlertCircle,
  HelpCircle,
  Plus,
  Trash2,
  TrendingUp,
  Clock,
  ArrowLeft,
  ShieldCheck,
  User,
  Key,
  Calendar,
  ShieldAlert,
  FileText,
  Camera,
  AlertTriangle,
  Check
} from "lucide-react";
import { SUBJECT_CATALOG, MAJOR_GROUPS } from "./data/subjectCatalog";
import { STUDENT_LIST, Student, needsSocialScienceReview } from "./data/students";
import { AnalysisReport, ChatMessage, Subject, MajorGroup } from "./types";
import AdminPortal from "./components/AdminPortal";

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<false | "student" | "admin">(false);
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [loginError, setLoginError] = useState("");
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [authStep, setAuthStep] = useState<"check-status" | "register" | "login" | "admin-login">("check-status");
  const [authLoading, setAuthLoading] = useState(false);

  // Curriculum & Major State
  const [selectedMajorId, setSelectedMajorId] = useState<string>("engineering");
  const [plannedSubjects, setPlannedSubjects] = useState<string[]>([]);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<"all" | 1 | 2 | 3 | 4>("all");
  
  // AI Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
  const [analysisError, setAnalysisError] = useState("");

  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatSending, setIsChatSending] = useState(false);

  // Tab State for Left Bento Area
  const [activeLeftTab, setActiveLeftTab] = useState<"qr" | "encyclopedia" | "manual">("qr");

  // Tab State for Landing page Information Center
  const [landingTab, setLandingTab] = useState<"schedule" | "security" | "manual">("schedule");

  // How-to-register Guide Modal State
  const [showManualModal, setShowManualModal] = useState(false);

  // Load sample student profiles automatically for demonstration purposes
  const handleQuickDemoLogin = async (demoStudent: Student) => {
    setLoginError("");
    setAuthLoading(true);
    setStudentId(demoStudent.id);
    setStudentName(demoStudent.name);
    setPassword(demoStudent.defaultPassword);

    try {
      // 1. Check status
      const res = await fetch("/api/student/check-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: demoStudent.id, name: demoStudent.name })
      });
      const data = await res.json();
      
      if (res.ok && !data.isRegistered) {
        // Register default password
        await fetch("/api/student/register-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: demoStudent.id, name: demoStudent.name, password: demoStudent.defaultPassword })
        });
      }

      // 2. Login
      const loginRes = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: demoStudent.id, name: demoStudent.name, password: demoStudent.defaultPassword })
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || "데모 로그인에 실패했습니다.");
      }

      const backendStudent = loginData.student;
      const fallbackGroup = demoStudent.suggestedMajorGroup || "engineering";

      const mappedStudent: Student = {
        id: backendStudent.id,
        name: backendStudent.name,
        sugangUrl: backendStudent.url,
        defaultPassword: demoStudent.defaultPassword,
        suggestedMajorGroup: fallbackGroup
      };

      setCurrentStudent(mappedStudent);
      setIsLoggedIn("student");
      setAuthStep("login");
      
      // Auto-select major
      setSelectedMajorId(fallbackGroup);
      const majorData = MAJOR_GROUPS.find(g => g.id === fallbackGroup);
      if (majorData) {
        setPlannedSubjects([...majorData.essentialSubjects]);
      }
    } catch (err: any) {
      setLoginError(err.message || "데모 동기화 중 오류가 발생했습니다.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 1: Check Student ID and Name Status
  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !studentName) {
      setLoginError("학번과 이름을 모두 입력해주세요.");
      return;
    }
    setLoginError("");
    setAuthLoading(true);

    try {
      const res = await fetch("/api/student/check-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentId.trim(), name: studentName.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "일치하는 학생 정보를 찾지 못했습니다.");
      }

      if (data.isRegistered) {
        setAuthStep("login");
      } else {
        setAuthStep("register");
      }
    } catch (err: any) {
      setLoginError(err.message || "서버와 연결할 수 없습니다.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 2a: Register Password for First Time Login
  const handleRegisterPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setLoginError("비밀번호와 확인 비밀번호를 모두 입력해주세요.");
      return;
    }
    if (password !== confirmPassword) {
      setLoginError("비밀번호가 서로 일치하지 않습니다.");
      return;
    }
    if (password.length < 4) {
      setLoginError("비밀번호는 최소 4자리 이상이어야 합니다.");
      return;
    }
    setLoginError("");
    setAuthLoading(true);

    try {
      const registerRes = await fetch("/api/student/register-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentId.trim(), name: studentName.trim(), password: password.trim() })
      });
      const registerData = await registerRes.json();
      if (!registerRes.ok) {
        throw new Error(registerData.error || "비밀번호 설정에 실패했습니다.");
      }

      // Automatically log in after registration
      const loginRes = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentId.trim(), name: studentName.trim(), password: password.trim() })
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || "자동 로그인에 실패했습니다. 수동 로그인을 시도해 주세요.");
      }

      const backendStudent = loginData.student;
      const fallbackGroup = STUDENT_LIST.find(s => s.id === backendStudent.id)?.suggestedMajorGroup || "engineering";

      const mappedStudent: Student = {
        id: backendStudent.id,
        name: backendStudent.name,
        sugangUrl: backendStudent.url,
        defaultPassword: password.trim(),
        suggestedMajorGroup: fallbackGroup
      };

      setCurrentStudent(mappedStudent);
      setIsLoggedIn("student");
      
      // Auto-select major group
      setSelectedMajorId(fallbackGroup);
      const majorData = MAJOR_GROUPS.find(g => g.id === fallbackGroup);
      if (majorData) {
        setPlannedSubjects([...majorData.essentialSubjects]);
      }
    } catch (err: any) {
      setLoginError(err.message || "서버와 연결할 수 없습니다.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 2b: Standard Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setLoginError("비밀번호를 입력해주세요.");
      return;
    }
    setLoginError("");
    setAuthLoading(true);

    try {
      const loginRes = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: studentId.trim(), name: studentName.trim(), password: password.trim() })
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || "로그인에 실패했습니다.");
      }

      const backendStudent = loginData.student;
      const fallbackGroup = STUDENT_LIST.find(s => s.id === backendStudent.id)?.suggestedMajorGroup || "engineering";

      const mappedStudent: Student = {
        id: backendStudent.id,
        name: backendStudent.name,
        sugangUrl: backendStudent.url,
        defaultPassword: password.trim(),
        suggestedMajorGroup: fallbackGroup
      };

      setCurrentStudent(mappedStudent);
      setIsLoggedIn("student");
      
      // Auto-select major group
      setSelectedMajorId(fallbackGroup);
      const majorData = MAJOR_GROUPS.find(g => g.id === fallbackGroup);
      if (majorData) {
        setPlannedSubjects([...majorData.essentialSubjects]);
      }
    } catch (err: any) {
      setLoginError(err.message || "학번 또는 비밀번호가 올바르지 않습니다.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Admin Login Logic
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPasswordInput) {
      setLoginError("관리자 비밀번호를 입력해주세요.");
      return;
    }
    setLoginError("");
    setAuthLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPasswordInput.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "어드민 비밀번호가 일치하지 않습니다.");
      }

      setAdminToken(data.token);
      setIsLoggedIn("admin");
    } catch (err: any) {
      setLoginError(err.message || "서버와 연결할 수 없습니다.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentStudent(null);
    setStudentId("");
    setStudentName("");
    setPassword("");
    setConfirmPassword("");
    setAdminPasswordInput("");
    setAdminToken("");
    setPlannedSubjects([]);
    setAnalysisReport(null);
    setChatMessages([]);
    setAuthStep("check-status");
    setLoginError("");
  };

  // Copy Link to clipboard helper
  const [copied, setCopied] = useState(false);
  const handleCopyLink = () => {
    if (!currentStudent) return;
    navigator.clipboard.writeText(currentStudent.sugangUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Add / Remove planned subjects
  const toggleSubject = (subjectName: string) => {
    if (plannedSubjects.includes(subjectName)) {
      setPlannedSubjects(prev => prev.filter(s => s !== subjectName));
    } else {
      setPlannedSubjects(prev => [...prev, subjectName]);
    }
  };

  // Trigger Gemini Analysis
  const handleAnalyzeCurriculum = async () => {
    if (!currentStudent) return;
    setIsAnalyzing(true);
    setAnalysisError("");
    setAnalysisReport(null);

    const majorGroup = MAJOR_GROUPS.find(g => g.id === selectedMajorId);
    const majorName = majorGroup ? majorGroup.name : "미정 계열";

    try {
      const response = await fetch("/api/gemini/analyze-curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          major: majorName,
          careerInterest: `${currentStudent.name} 학생의 맞춤 학업 로드맵 및 수강신청 설계안`,
          plannedSubjects: plannedSubjects
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "과목 분석 중 에러가 발생했습니다.");
      }

      const report: AnalysisReport = await response.json();
      setAnalysisReport(report);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "서버와 통신할 수 없거나 Gemini API 설정이 되어있지 않습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Chat message sending
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentStudent) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsChatSending(true);

    const majorGroup = MAJOR_GROUPS.find(g => g.id === selectedMajorId);
    const majorName = majorGroup ? majorGroup.name : "미정 계열";

    try {
      const chatHistory = chatMessages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: chatHistory,
          message: userMsg.content,
          major: majorName,
          plannedSubjects: plannedSubjects
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "메시지 응답 중 오류가 발생했습니다.");
      }

      const data = await response.json();
      
      const systemMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.text,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      };

      setChatMessages(prev => [...prev, systemMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: `죄송합니다. 오류가 발생했습니다: ${err.message || "서버 연결에 실패했습니다."}`,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsChatSending(false);
    }
  };

  // URL 쿼리 파라미터를 통한 간편 자동 로그인 처리 (?studentId=학번 또는 ?guest=true)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlStudentId = params.get("studentId") || params.get("id");
    const isGuest = params.get("guest") === "true";

    if (urlStudentId) {
      const matched = STUDENT_LIST.find(s => s.id === urlStudentId);
      if (matched) {
        handleQuickDemoLogin(matched);
      }
    } else if (isGuest) {
      const defaultGuest = STUDENT_LIST[0]; // 김담희 학생 프로필을 기본값으로 사용
      if (defaultGuest) {
        handleQuickDemoLogin(defaultGuest);
      }
    }
  }, []);

  // Initialize consultation chat with welcome message once student logged in
  useEffect(() => {
    if (isLoggedIn === "student" && currentStudent) {
      const studentClass = currentStudent.id.substring(0, 3); // "201" -> 2학년 1반
      const studentNum = parseInt(currentStudent.id.substring(3)); // "16" -> 16번
      
      setChatMessages([
        {
          id: "welcome",
          role: "model",
          content: `반갑습니다! **${currentStudent.name}** 학생 (${studentClass}반 ${studentNum}번)을 위한 맞춤형 고등학교 교육과정 선택 설계 서비스입니다.
          
현재 희망 전공이 **${MAJOR_GROUPS.find(g => g.id === selectedMajorId)?.name || "지정되지 않음"}**으로 로드되었습니다.
          
궁금한 점이 있으신가요? 예를 들어 아래 주제들을 저에게 물어보세요!
- *"이 전공을 위해 꼭 들어야 하는 사회/과학 선택 과목이 무엇인가요?"*
- *"진로선택 과목을 이수할 때 내신 등급 관리는 어떻게 해야 유리한가요?"*
- *"컴퓨터공학과 진학을 희망하는데, 기하와 확률과통계 중 무엇이 더 중요할까요?"*`,
          timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  }, [isLoggedIn, currentStudent]);

  const selectedMajorGroup = MAJOR_GROUPS.find(g => g.id === selectedMajorId);

  // 용인홍천고 3학년 수강신청 실시간 요건 검증 계산 (2026학년도 2학년 대상 개정 반영)
  const group1Selected = SUBJECT_CATALOG.filter(s => s.group === 1 && plannedSubjects.includes(s.name));
  const group2Selected = SUBJECT_CATALOG.filter(s => s.group === 2 && plannedSubjects.includes(s.name));
  const group3Selected = SUBJECT_CATALOG.filter(s => s.group === 3 && plannedSubjects.includes(s.name));
  const group4Selected = SUBJECT_CATALOG.filter(s => s.group === 4 && plannedSubjects.includes(s.name));

  const isGroup1Ok = group1Selected.length === 1;
  const isGroup2Ok = group2Selected.length === 1;
  const isGroup3Ok = group3Selected.length === 7;
  const isGroup4Ok = group4Selected.length === 8;

  // 기초교과군(국영수) 제한: 1, 2학기 전체(그룹 3 + 그룹 4) 합산하여 10과목 이하
  const baseSubjectsSelected = [...group3Selected, ...group4Selected].filter(
    s => s.category === "국어" || s.category === "수학" || s.category === "영어"
  );
  const baseCount = baseSubjectsSelected.length;
  const isBaseLimitOk = baseCount <= 10;

  // 탐구영역 필수: 전체 선택 과목 중 사회 최소 1과목, 과학 최소 1과목 필수 포함
  const socialSelectedCount = [...group3Selected, ...group4Selected].filter(s => s.category === "사회").length;
  const scienceSelectedCount = [...group3Selected, ...group4Selected].filter(s => s.category === "과학").length;
  const isExplorationOk = socialSelectedCount >= 1 && scienceSelectedCount >= 1;

  const isAllValid = isGroup1Ok && isGroup2Ok && isGroup3Ok && isGroup4Ok && isBaseLimitOk;

  // Filter and search subjects for simulator
  const filteredSubjects = SUBJECT_CATALOG.filter((sub) => {
    // Group filter
    if (selectedGroupFilter !== "all" && sub.group !== selectedGroupFilter) {
      return false;
    }
    // Search query
    if (subjectSearch.trim() !== "") {
      const q = subjectSearch.toLowerCase().trim();
      const matchName = sub.name.toLowerCase().includes(q);
      const matchCategory = sub.category.toLowerCase().includes(q);
      const matchMajor = sub.recommendedMajors.some(m => m.toLowerCase().includes(q));
      return matchName || matchCategory || matchMajor;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800">
      
      {/* Header Bar */}
      <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-indigo-200">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight text-slate-900 flex items-center gap-2">
              2026학년도 2학년 용인홍천고 3학년 수강신청 개별 주소 안내
              <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded-md border border-indigo-100">
                개별 설계 및 QR 조회
              </span>
            </h1>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
              <span>Yongin Hongcheon High School Course Registration & AI PR System</span>
              <span className="text-slate-300">•</span>
              <span className="font-extrabold text-slate-500">제작자: 용인홍천고 2학년부</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn && (
            <div className="flex items-center gap-2">
              <div className="bg-slate-100 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                <span className="text-[11px] font-bold text-slate-700">
                  {isLoggedIn === "admin" ? "관리자 마스터" : `${currentStudent?.name} 학생 (${currentStudent?.id})`}
                </span>
              </div>
              
              <button
                onClick={handleLogout}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                title="로그아웃"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {!isLoggedIn && (
            <button
              onClick={() => {
                setLoginError("");
                setAuthStep(authStep === "admin-login" ? "check-status" : "admin-login");
              }}
              className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              {authStep === "admin-login" ? "학생 로그인" : "교사 관리자 모드"}
            </button>
          )}
        </div>
      </header>

      {/* Main Container Wrapper */}
      {!isLoggedIn ? (
        /* ==================== 1. LANDING & LOGIN VIEW ==================== */
        <div className="flex-1 flex flex-col lg:flex-row items-stretch max-w-7xl w-full mx-auto p-4 md:p-6 gap-6 my-auto">
          
          {/* Landing Side (Left): Info Center & Demo Students */}
          <div className="flex-1 flex flex-col justify-between p-6 md:p-8 bg-white rounded-3xl border border-slate-200 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-full border border-indigo-100 uppercase tracking-wide">
                <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
                용인홍천고 전용 시스템 개통
              </div>
              
              <div className="relative mt-4">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                  2026학년도 2학년 대상<br />
                  <span className="text-indigo-600">3학년 맞춤형 수강신청 가이드</span>
                </h2>
                <div className="text-right text-[11px] font-extrabold text-slate-500 mt-1">
                  제작자: 용인홍천고 2학년부
                </div>
              </div>
              
              <p className="text-slate-500 text-xs md:text-sm mt-3 leading-relaxed">
                우리 학교 3학년 과정에 개설되는 정규 교과목을 가이드라인에 맞게 시뮬레이션하고, 개별 QR 코드와 접속 주소를 조회하는 통합 학생 안내 포털입니다.
              </p>

              {/* Guide center with tabs */}
              <div className="mt-6 border border-slate-150 rounded-2xl overflow-hidden bg-slate-50">
                <div className="flex border-b border-slate-150 bg-slate-100/80 p-1">
                  <button
                    onClick={() => setLandingTab("schedule")}
                    className={`flex-1 py-2 text-center text-xs font-bold rounded-lg cursor-pointer transition-all ${
                      landingTab === "schedule" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    핵심 수강신청 일정
                  </button>
                  <button
                    onClick={() => setLandingTab("security")}
                    className={`flex-1 py-2 text-center text-xs font-bold rounded-lg cursor-pointer transition-all ${
                      landingTab === "security" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    계정 및 QR 수칙
                  </button>
                </div>

                <div className="p-4 min-h-[140px]">
                  {landingTab === "schedule" && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                        <div>
                          <p className="font-bold text-slate-800">7.8(수) ~ 7.14(화)</p>
                          <p className="text-[11px] text-slate-500">교과서 전시회 및 과목 탐색 주간 (2층 로비)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                        <div>
                          <p className="font-bold text-amber-600">7.10(금) 09:00 ~ 7.14(화) 17:00</p>
                          <p className="text-[11px] text-slate-500 font-medium">실시간 본 수강신청 기간 (★기한 엄수 필수)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                        <div>
                          <p className="font-bold text-slate-800">8.13(목) ~ 8.18(화)</p>
                          <p className="text-[11px] text-slate-500">수강신청 확정 및 2차 내역 미세 조정</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {landingTab === "security" && (
                    <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                      <div className="flex gap-2">
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <p>
                          <strong>QR코드 캡처 보관:</strong> 7월 10일 담임선생님께 배부받은 개별 QR코드는 2학기 수강변경 기간에도 그대로 사용되므로, 캡처하거나 즉시 사진으로 찍어 보관하세요.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <p>
                          <strong>로그인 보안 엄수:</strong> 배부받은 고유 URL 및 초기 비밀번호가 유출되면 타인이 신청 내용을 임의로 변경할 위험이 있으니 타인 공개를 절대 금지합니다.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Demo Students (Bento Item) */}
            <div className="mt-6 pt-5 border-t border-slate-200">
              <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5">
                데모 테스트용 샘플 학생 프로필 (원클릭 접속)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {STUDENT_LIST.slice(0, 4).map((student) => (
                  <button
                    key={student.id}
                    onClick={() => handleQuickDemoLogin(student)}
                    className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl transition-all text-left cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-900">
                        {student.name}
                      </span>
                      <span className="text-[9px] text-slate-400">{student.id}</span>
                    </div>
                    <span className="text-[9px] text-indigo-600 font-bold mt-1">
                      {MAJOR_GROUPS.find(g => g.id === student.suggestedMajorGroup)?.name || "학습 설계"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Login Side (Right): Form Card */}
          <div className="w-full lg:w-[420px] bg-white rounded-3xl border-2 border-slate-900 p-6 md:p-8 flex flex-col justify-center shadow-md animate-fade-in">
            {authStep === "admin-login" ? (
              /* 교사 관리자 로그인 */
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 mx-auto border border-rose-100">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-3 tracking-tight">교사 교육과정 관리자 로그인</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    학생 명렬 업로드 및 개별 QR 주소 발급용 마스터 비번을 입력하세요.
                  </p>
                </div>

                {loginError && (
                  <div className="p-3 bg-rose-50 text-rose-700 rounded-xl border border-rose-150 text-xs font-bold flex gap-2 items-center">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">관리자 비밀번호</label>
                  <input
                    type="password"
                    placeholder="마스터 비밀번호 입력..."
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {authLoading ? "관리자 인증 중..." : "마스터 접속하기"}
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginError("");
                    setAuthStep("check-status");
                  }}
                  className="w-full text-center text-xs text-slate-400 hover:text-slate-600 transition-colors py-2 cursor-pointer"
                >
                  학생 본인 조회 화면으로 돌아가기
                </button>
              </form>
            ) : (
              /* 학생 로그인 단계 */
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto border border-indigo-100">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-3 tracking-tight">학생 본인 수강조회 및 인증</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    본인의 학번과 이름을 입력하여 QR 및 계획 주소를 조회합니다.
                  </p>
                </div>

                {loginError && (
                  <div className="p-3 bg-rose-50 text-rose-700 rounded-xl border border-rose-150 text-xs font-bold flex gap-2 items-center">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                {authStep === "check-status" && (
                  <form onSubmit={handleCheckStatus} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">학번 5자리</label>
                      <input
                        type="text"
                        placeholder="예: 20116"
                        maxLength={5}
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">이름</label>
                      <input
                        type="text"
                        placeholder="예: 홍길동"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      {authLoading ? "조회하는 중..." : "인증 절차 시작"}
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-slate-200"></div>
                      <span className="flex-shrink mx-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">또는</span>
                      <div className="flex-grow border-t border-slate-200"></div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickDemoLogin(STUDENT_LIST[0])}
                      disabled={authLoading}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg transform active:scale-[0.98]"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                      게스트로 1초 만에 바로 입장하기
                    </button>

                    <div className="pt-2 border-t border-dashed border-slate-200 mt-2">
                      <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                        💡 <strong>자동 접속 팁:</strong> 주소 뒤에 <code>?guest=true</code>를 붙여서 공유하면 로그인 화면을 건너뛰고 게스트로 바로 접속됩니다. (예: <code>?studentId=20101</code> 등을 붙이면 해당 학번으로 바로 자동 로그인됩니다.)
                      </p>
                    </div>
                  </form>
                )}

                {authStep === "register" && (
                  <form onSubmit={handleRegisterPassword} className="space-y-3">
                    <div className="p-3 bg-indigo-50 text-indigo-800 rounded-xl border border-indigo-150 text-[11px] leading-relaxed">
                      <p className="font-bold">계정 최초 등록 대상자입니다.</p>
                      <p className="opacity-90 mt-0.5">향후 3학년 수강신청 변경 및 수정을 원활히 제어하기 위해 <strong>본인 비밀번호(최소 4자리)</strong>를 등록해 주세요.</p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">비밀번호 설정</label>
                      <input
                        type="password"
                        placeholder="4자리 이상 입력..."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">비밀번호 확인</label>
                      <input
                        type="password"
                        placeholder="설정한 비밀번호 재입력..."
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      {authLoading ? "설정 저장 중..." : "비밀번호 설정 및 완료"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLoginError("");
                        setAuthStep("check-status");
                      }}
                      className="w-full text-center text-xs text-slate-400 hover:text-slate-600 transition-colors py-1 cursor-pointer"
                    >
                      이전 단계로
                    </button>
                  </form>
                )}

                {authStep === "login" && (
                  <form onSubmit={handleLogin} className="space-y-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-700">{studentName} 학생</p>
                        <p className="text-[10px] text-slate-400">학번: {studentId}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-bold rounded-full border border-emerald-100">
                        본인 등록 계정
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">비밀번호</label>
                      <input
                        type="password"
                        placeholder="이전에 설정한 비밀번호 입력..."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      {authLoading ? "로그인 중..." : "학생 전용 포털 입장"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLoginError("");
                        setAuthStep("check-status");
                      }}
                      className="w-full text-center text-xs text-slate-400 hover:text-slate-600 transition-colors py-1 cursor-pointer"
                    >
                      학생 본인 조회 페이지로 돌아가기
                    </button>
                  </form>
                )}
              </div>
            )}

          </div>
        </div>
      ) : isLoggedIn === "admin" ? (
        /* ==================== 3. ADMIN PORTAL VIEW ==================== */
        <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 animate-fade-in">
          <AdminPortal token={adminToken} onLogout={handleLogout} />
        </div>
      ) : (
        /* ==================== 2. MAIN 2-COLUMN DASHBOARD ==================== */
        <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-12 gap-6 animate-fade-in">

          {/* ================= TOP HIGHLIGHT: TIMELINE & SECURITY RULES (Span 12) ================= */}
          <div className="col-span-12 bg-[#FAF5FF] rounded-3xl p-5 border border-purple-100 flex flex-col md:flex-row gap-5 shadow-xs">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 text-purple-900 font-extrabold text-xs mb-2">
                <Calendar className="w-4.5 h-4.5 text-purple-600 animate-bounce" />
                <span className="text-sm font-black text-purple-950">수강신청 핵심 일정 및 중요 타임라인 (2026학년도 2학년 대상)</span>
              </div>
              <div className="space-y-3 mt-3">
                {/* 1단계: 교과서 전시회 */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-3.5 rounded-2xl border border-purple-100/80 shadow-3xs hover:shadow-xs transition-all">
                  <div className="bg-purple-50 text-purple-700 font-black text-xs px-3.5 py-1.5 rounded-xl shrink-0 text-center sm:w-[130px]">
                    7.8(수) ~ 7.14(화)
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <BookOpen className="w-4 h-4 text-purple-500 shrink-0" />
                    <span>교과서 전시회 및 과목 탐색 주간 <span className="text-slate-400 font-medium">(2층 로비)</span></span>
                  </div>
                </div>

                {/* 2단계: 실시간 수강신청 */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-indigo-600 p-3.5 rounded-2xl border border-indigo-700 shadow-2xs hover:shadow-xs transition-all relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 pointer-events-none group-hover:scale-110 transition-transform duration-500"></div>
                  <div className="bg-white text-indigo-700 font-black text-xs px-3.5 py-1.5 rounded-xl shrink-0 text-center sm:w-[130px] shadow-3xs">
                    7.10(금) ~ 7.14(화)
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between flex-1 gap-2 text-xs font-black text-white z-10 w-full">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
                      <span>학생 본인 실시간 수강신청 <span className="text-indigo-100 font-medium text-[11px]">(기한 필수 엄수)</span></span>
                    </div>
                    <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2.5 py-1 rounded-md shadow-3xs flex items-center gap-0.5 shrink-0 self-start sm:self-auto animate-pulse">
                      ★ 중요 기한
                    </span>
                  </div>
                </div>

                {/* 3단계: 내역 조정 */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-3.5 rounded-2xl border border-purple-100/80 shadow-3xs hover:shadow-xs transition-all">
                  <div className="bg-slate-100 text-slate-600 font-black text-xs px-3.5 py-1.5 rounded-xl shrink-0 text-center sm:w-[130px]">
                    8.13(목) ~ 8.18(화)
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>수강신청 내역 조정 및 최종 확정 기간</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 bg-white p-4 rounded-2xl border border-purple-100 shadow-3xs">
              <div className="flex items-center gap-1.5 text-rose-800 font-extrabold text-xs mb-2">
                <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 animate-pulse" />
                <span className="text-xs font-black text-rose-900">수강계정 보안 수칙 및 관리 요령 (필독)</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                7월 10일 담임선생님께 배부받은 고유 QR 및 개별 URL은 2학기 수강변경 기간에도 그대로 사용되니 즉시 <strong>사진으로 촬영해 안전하게 보관</strong>하시고, 비밀번호를 1234에서 본인 고유 번호로 즉시 수정해 유출되지 않도록 엄수바랍니다.
              </p>
            </div>
          </div>

          {/* ================= LEFT COLUMN: PERSONAL QR CODE & PORTALS (Span 6) ================= */}
          <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
            
            {/* 1. PERSONAL QR CODE CARD */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs animate-fade-in">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-black rounded-full border border-indigo-100 uppercase tracking-wide">
                    수강신청 연결 QR 및 주소
                  </span>
                  <span className="text-[10px] font-bold text-rose-600">보안등급: 상</span>
                </div>
                
                <h3 className="mt-3 text-base font-extrabold text-slate-950 tracking-tight leading-snug">
                  {currentStudent?.name} 학생 전용 QR코드
                </h3>
                
                <p className="mt-1 text-[11px] text-slate-500 leading-normal">
                  모바일로 아래 QR을 스캔하면 본인의 3학년 수강 계획이 자동 동기화되어 실시간 수강신청 사이트로 즉시 연동됩니다.
                </p>

                {/* QR Image Display */}
                <div className="my-5 flex justify-center bg-indigo-50/30 p-5 rounded-3xl border-2 border-indigo-100/80 shadow-3xs">
                  <div className="text-center relative">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=210x210&data=${encodeURIComponent(currentStudent?.sugangUrl || "")}`}
                      alt="Student Personal QR Code"
                      className="w-[210px] h-[210px] object-contain block mx-auto bg-white border-2 border-indigo-600 p-2.5 rounded-2xl shadow-sm hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="mt-3.5 text-[11px] font-black text-indigo-600 tracking-wider flex items-center justify-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                      </span>
                      본인 수강신청 연동 활성화
                    </div>
                  </div>
                </div>

                {/* URL Link */}
                <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 mb-2 text-left">
                  <p className="text-[8px] font-bold text-slate-400 uppercase">개인 고유 접속 주소</p>
                  <p className="text-[10px] font-mono text-slate-700 select-all truncate mt-0.5 break-all">
                    {currentStudent?.sugangUrl}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-3">
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 border border-slate-200 shadow-3xs"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? "복사 완료" : "주소 복사"}
                  </button>
                  <button
                    onClick={() => setShowManualModal(true)}
                    className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 border-2 border-red-300 shadow-xs animate-pulse hover:animate-none"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-red-600" />
                    신청방법 안내
                  </button>
                </div>
                <a
                  href={currentStudent?.sugangUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95 text-center shadow-md"
                >
                  <ExternalLink className="w-4 h-4 text-white" />
                  실시간 수강신청 바로가기
                </a>
              </div>

              {currentStudent && needsSocialScienceReview(currentStudent.id) && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-left animate-fade-in">
                  <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-extrabold text-amber-900">수강신청 검토 필수 안내</h4>
                    <p className="text-[11px] font-black text-amber-800 mt-0.5">
                      3학년 과목 수강 선택 시 사회/과학 과목 검토 필수
                    </p>
                    <p className="text-[9px] text-amber-600 leading-normal mt-1 font-medium">
                      ※ 해당 학생은 3학년 수강신청 시 사회 및 과학 탐구 최소 이수 기준 충족 여부를 확인하기 위해 담임 교사 혹은 교육과정 부서의 상담 및 사전 검토가 필요합니다.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 3. STUDENT RESOURCES / GUIDES */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-extrabold text-slate-800">추천 진로진학 공식 포털</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                <a
                  href="https://more.goe.go.kr/hagjeomje/index.do"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 rounded-xl flex items-center justify-between transition-all group text-[11px]"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 group-hover:text-indigo-800">경기 고교학점제</h4>
                    <p className="text-[9px] text-slate-400">경기도교육청 고교학점제 공식 종합 지원 포털</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                </a>

                <a
                  href="https://inoutcorp.kr/brand/highbible"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 rounded-xl flex items-center justify-between transition-all group text-[11px]"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 group-hover:text-indigo-800">고교학점제 바이블</h4>
                    <p className="text-[9px] text-slate-400">선택과목 세부 특징 및 학종 합격 전략</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                </a>

                <a
                  href="https://more.goe.go.kr/jinhak/index.do"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 rounded-xl flex items-center justify-between transition-all group text-[11px]"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 group-hover:text-indigo-800">경기진학정보센터</h4>
                    <p className="text-[9px] text-slate-400">경기도교육청 제공 대학별 교과 권장 이수 기준</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                </a>

                <a
                  href="https://www.career.go.kr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-150 rounded-xl flex items-center justify-between transition-all group text-[11px]"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 group-hover:text-indigo-800">커리어넷</h4>
                    <p className="text-[9px] text-slate-400">국가진로정보포털, 직업·학과 정보 및 맞춤형 진로상담</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                </a>
              </div>
            </div>

          </div>

          {/* ================= RIGHT COLUMN: MANUAL & INSTRUCTIONS (Span 6) ================= */}
          <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
            
            {/* 3. STEP-BY-STEP USE INSTRUCTION (Manual Card) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col animate-fade-in">
              <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="text-xs font-extrabold text-slate-900">실시간 공식 수강신청 사이트 이용 요령 및 수칙</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-600">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                    1. 주소 접속
                  </p>
                  <p className="mt-1 pl-2.5 leading-relaxed">
                    실시간 수강신청 전용 사이트인 <a href="https://yihongcheon-h.goeyi.kr" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold underline hover:text-indigo-800">yihongcheon-h.goeyi.kr</a> 에 접속합니다.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                    2. 로그인 진행
                  </p>
                  <p className="mt-1 pl-2.5 leading-relaxed">
                    ID에는 <span className="font-bold text-slate-800">학번 5자리</span>를 입력하고, 초기 비밀번호는 <span className="font-bold text-indigo-600">1234</span>를 입력하여 로그인합니다.
                  </p>
                </div>

                <div className="p-3 bg-rose-50/40 rounded-xl border border-rose-100 text-rose-950 col-span-1 md:col-span-2">
                  <p className="font-extrabold text-rose-900 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-pulse"></span>
                    3. 비밀번호 즉시 변경 (필수 수칙)
                  </p>
                  <p className="mt-1 pl-2.5 leading-relaxed text-slate-700">
                    계정 도용 방지를 위해 로그인 직후 우측 상단 <strong className="text-rose-700">회원정보수정</strong> 메뉴로 진입하여 개인 비밀번호를 반드시 수정하시기 바랍니다.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                    4. 메뉴 이동 및 과목 선택
                  </p>
                  <p className="mt-1 pl-2.5 leading-relaxed">
                    로그인 후 상단 <span className="font-bold text-slate-800">[고교학점제] → [고교학점제 신청/확인] → [신청하기]</span>를 차례대로 선택하여 진입합니다.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="font-extrabold text-slate-900 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                    5. 지정 그룹별 수강 신청 및 저장
                  </p>
                  <div className="mt-1 pl-2.5 leading-relaxed space-y-1">
                    <p className="text-slate-500 text-[10px]">우리 학교의 3학년 수강 기준에 맞춰 정확하게 선택하세요:</p>
                    <ul className="list-disc list-inside text-slate-500 text-[10px] pl-0.5 space-y-0.5">
                      <li>그룹 1 (1학기): 중국문화, 일본문화, 데이터과학 중 <span className="font-bold text-slate-700">택 1</span></li>
                      <li>그룹 2 (2학기): 관광중국어, 관광일본어, 소프트웨어와생활 중 <span className="font-bold text-slate-700">택 1</span></li>
                      <li>그룹 3 (1학기): 과목군 중 자유롭게 <span className="font-bold text-slate-700">택 7</span></li>
                      <li>그룹 4 (2학기): 과목군 중 자유롭게 <span className="font-bold text-slate-700">택 8</span></li>
                    </ul>
                    <p className="font-bold text-slate-800 text-[10px] mt-1">※ 국영수(기초교과군) 과목은 1,2학기 합산하여 최대 10과목 이하로 제한됩니다.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. SCIENCE PRE-REQUISITE ALERT BOX (과학 위계성 및 위계 준수) */}
            <div className="bg-rose-50/30 border border-rose-200 rounded-3xl p-6 shadow-xs animate-fade-in flex flex-col">
              <div className="flex items-center gap-2 pb-3 border-b border-rose-100">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <h3 className="text-xs font-black text-rose-950">과학 교과군 이수 계통(위계성) 안내 필독</h3>
              </div>

              <div className="mt-3 text-[11px] text-slate-700 leading-relaxed">
                <p className="font-extrabold text-slate-900 flex items-center gap-1 mb-3">
                  ★ 하위 과목 미이수 시 상위 과목(진로선택 및 실험) 수강 불가 수칙을 준수해야 합니다.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-2">
                  <div className="space-y-2">
                    <div className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold mt-0.5">•</span>
                      <p><strong>전자기와 양자:</strong> 물리학 이수 필수</p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold mt-0.5">•</span>
                      <p><strong>생물의 유전:</strong> 생명과학 이수 필수</p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold mt-0.5">•</span>
                      <p><strong>실험 과목(물/화/생/지 실험):</strong> 해당 과학I + II + 실험과목 모두 이수 조건</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold mt-0.5">•</span>
                      <p><strong>화학반응의 세계:</strong> 화학 이수 필수</p>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold mt-0.5">•</span>
                      <p><strong>행성 우주 과학:</strong> 지구과학 이수 필수</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* How-to-register Guide Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl border-2 border-indigo-600 shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto flex flex-col animate-scale-in">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="font-extrabold text-slate-950 text-xs sm:text-sm md:text-base">
                  용인홍천고 3학년 수강신청 방법 및 수칙 안내
                </h3>
              </div>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto bg-slate-50 flex-1">
              {/* Actual physical paper sheet simulator */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 max-w-3xl mx-auto space-y-6 text-slate-800 relative font-sans">
                
                {/* Official Header */}
                <div className="text-center border-b-4 border-double border-indigo-600 pb-4">
                  <h4 className="text-sm md:text-xl font-black text-slate-900 tracking-tight leading-tight">
                    용인홍천고등학교 2027학년도 교육과정 수강 신청 방법
                  </h4>
                  <div className="mt-2 text-[11px] sm:text-xs font-bold text-rose-700 bg-rose-50/80 inline-block px-4 py-1.5 rounded-full border border-rose-100">
                    ⏱️ 신청 기간: 2026. 7. 10(금) 00:00 ~ 2026. 7. 14(화) 23:30
                  </div>
                  <p className="mt-2 text-[10px] sm:text-[11px] text-rose-600 font-extrabold text-center leading-normal animate-pulse">
                    ※ 수강신청 기간 중에만 신청할 수 있습니다. 신청기간을 꼭 지켜주시기 바랍니다.
                  </p>
                </div>

                {/* Two-Column Document Mockup */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start text-[11px] leading-relaxed">
                  
                  {/* LEFT COLUMN: Entry, Main Screen, and Subject Selection Grouping */}
                  <div className="space-y-6">
                    {/* Step 1 */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-white shadow-3xs space-y-3">
                      <div className="font-extrabold text-slate-900 flex items-start gap-1.5">
                        <span className="w-4.5 h-4.5 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">1</span>
                        <span>
                          담임선생님께서 배부해주신 <span className="text-indigo-600 font-black underline">개인별 QR코드</span>를 통해 아래 수강 신청 사이트에 접속합니다.
                          <span className="text-slate-400 font-medium block text-[10px] mt-0.5">(별도의 아이디와 비밀번호는 없음)</span>
                        </span>
                      </div>
                      
                      {/* Simulated QR Code Handout Graphic */}
                      <div className="flex flex-col items-center bg-slate-50 p-3 rounded-xl border border-slate-100 relative">
                        <div className="bg-white border-2 border-indigo-200 p-2 rounded-xl shadow-3xs text-center relative w-24 h-24 flex items-center justify-center">
                          {/* Inner Mockup QR with "예시" watermark */}
                          <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=https://more.goe.go.kr/hagjeomje" 
                            alt="QR Demo" 
                            className="w-16 h-16 opacity-70"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-white/90">
                            <span className="text-[14px] font-black text-rose-600 border-4 border-rose-600 rounded-lg px-2 py-0.5 rotate-[-12deg] tracking-wider">
                              예시
                            </span>
                          </div>
                        </div>
                        <p className="mt-2 text-[10px] text-rose-600 font-extrabold leading-normal text-center">
                          ※ 수강 신청 변경 기간에도 동일한 QR코드를 사용하여 접속해야 하므로 <span className="underline">사진을 촬영하여 보관</span>해 둘 것
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-white shadow-3xs space-y-2.5">
                      <div className="font-extrabold text-slate-900 flex items-start gap-1.5">
                        <span className="w-4.5 h-4.5 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">2</span>
                        <span>
                          <span className="text-indigo-600 font-black">[수강신청]</span>을 클릭합니다.
                        </span>
                      </div>

                      {/* Mockup of School Portal Mobile UI showing "수강신청" with heavy red box */}
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                        <div className="text-[8px] text-slate-400 font-bold text-left mb-1.5 border-b border-slate-200 pb-1 flex items-center justify-between">
                          <span>🏫 용인홍천고 고교학점제</span>
                          <span className="text-[7px] text-indigo-500 font-extrabold">로그인 완료</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-2">
                          {/* Highlighted item with a bold red frame mimicking the hand-drawn red indicator */}
                          <div className="relative flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border-2 border-rose-500 shadow-2xs ring-4 ring-rose-100 animate-pulse">
                            <div className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-black text-[7px] px-1 rounded-full scale-90">
                              클릭!
                            </div>
                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center border border-indigo-100">
                              <FileText className="w-4 h-4 text-indigo-600" />
                            </div>
                            <span className="text-[9px] font-black text-slate-900 mt-1.5">수강신청</span>
                          </div>

                          <div className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-slate-100 opacity-60">
                            <div className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500 mt-1.5">편성표</span>
                          </div>

                          <div className="flex flex-col items-center justify-center p-2.5 bg-white rounded-xl border border-slate-100 opacity-60">
                            <div className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500 mt-1.5">시간표</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 3 Grouping Table */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-white shadow-3xs space-y-2.5">
                      <div className="font-extrabold text-slate-900 flex items-start gap-1.5">
                        <span className="w-4.5 h-4.5 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">3</span>
                        <span>
                          그룹별로 본인이 선택하고자 하는 과목을 <span className="text-indigo-600 font-black">택 과목수에 맞게 클릭</span>합니다.
                        </span>
                      </div>
                      
                      {/* Selection Table mimicking the image's layout */}
                      <div className="overflow-hidden border border-slate-200 rounded-xl shadow-3xs text-center">
                        <div className="grid grid-cols-2 bg-indigo-50/80 font-black text-indigo-950 py-1.5 text-[10px] border-b border-slate-200">
                          <div>과목 그룹구분</div>
                          <div className="border-l border-indigo-200/50">선택 제한 규정</div>
                        </div>
                        <div className="divide-y divide-slate-100">
                          <div className="grid grid-cols-2 py-1.5 text-[10px] hover:bg-slate-50 transition-colors">
                            <div className="font-extrabold text-slate-700">학생선택 A</div>
                            <div className="font-black text-rose-600 border-l border-slate-100">택 1</div>
                          </div>
                          <div className="grid grid-cols-2 py-1.5 text-[10px] hover:bg-slate-50 transition-colors">
                            <div className="font-extrabold text-slate-700">학생선택 B</div>
                            <div className="font-black text-rose-600 border-l border-slate-100">택 1</div>
                          </div>
                          <div className="grid grid-cols-2 py-1.5 text-[10px] hover:bg-slate-50 transition-colors">
                            <div className="font-extrabold text-slate-700">학생선택 C</div>
                            <div className="font-black text-rose-600 border-l border-slate-100">택 7</div>
                          </div>
                          <div className="grid grid-cols-2 py-1.5 text-[10px] hover:bg-slate-50 transition-colors">
                            <div className="font-extrabold text-slate-700">학생선택 D</div>
                            <div className="font-black text-rose-600 border-l border-slate-100">택 8</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Limits Warnings, Subject selection mockup, Submit and adjustment */}
                  <div className="space-y-6">
                    {/* Crucial Blue Warning Box (Matches blue asterisks from uploaded handout) */}
                    <div className="border-2 border-indigo-100 rounded-xl p-3 bg-indigo-50/30 space-y-2">
                      <div className="font-black text-indigo-900 flex items-center gap-1.5 border-b border-indigo-100 pb-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        <span>수강 과목 이수 필수 준수 사항</span>
                      </div>
                      <div className="space-y-1.5 pl-0.5 text-slate-700 font-bold">
                        <p className="text-indigo-700 flex items-start gap-1">
                          <span className="text-indigo-600 shrink-0">※</span>
                          <span>국어 / 수학 / 영어 과목은 1, 2학기 합하여 <span className="bg-amber-100 px-1 text-slate-950 font-black rounded border border-amber-200">최대 10개까지만 선택</span> 가능</span>
                        </p>
                        <p className="text-indigo-700 flex items-start gap-1">
                          <span className="text-indigo-600 shrink-0">※</span>
                          <span>사회 / 과학 과목은 2, 3학년 전체 선택과목 중 <span className="bg-indigo-100 px-1 text-indigo-950 font-black rounded border border-indigo-200">사회 1과목, 과학 1과목은 반드시 포함</span>해야 함</span>
                        </p>
                      </div>
                    </div>

                    {/* Subject selection UI screenshot mockup */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-white shadow-3xs space-y-2">
                      <p className="text-[10px] font-bold text-slate-400">과목 선택 시스템 화면 (예시)</p>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 space-y-1.5 text-[9px]">
                        <div className="flex justify-between items-center bg-indigo-100/50 p-1.5 rounded border border-indigo-200 text-indigo-950 font-black">
                          <span>학생선택 A (최소 1 - 최대 1)</span>
                          <span className="text-indigo-600">선택 과목수: 0</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between p-1.5 bg-white border border-slate-200 rounded text-slate-700">
                            <span className="font-bold">데이터 과학</span>
                            <div className="flex gap-1">
                              <span className="px-1 bg-slate-100 text-slate-500 rounded-xs scale-90">진로선택</span>
                              <span className="px-1 border border-indigo-200 text-indigo-600 bg-indigo-50 font-black rounded-xs scale-90">3학점</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between p-1.5 bg-white border border-slate-200 rounded text-slate-700">
                            <span className="font-bold">정보 문화</span>
                            <div className="flex gap-1">
                              <span className="px-1 bg-slate-100 text-slate-500 rounded-xs scale-90">융합선택</span>
                              <span className="px-1 border border-indigo-200 text-indigo-600 bg-indigo-50 font-black rounded-xs scale-90">3학점</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 4 & Red Highlight Box for Submission */}
                    <div className="border border-slate-200 rounded-xl p-3 bg-white shadow-3xs space-y-2.5">
                      <div className="font-extrabold text-slate-900 flex items-start gap-1.5">
                        <span className="w-4.5 h-4.5 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">4</span>
                        <span>
                          아래로 스크롤하여 내 신청현황을 확인하고, <span className="text-rose-600 font-black">[수강 신청 제출]</span>을 클릭합니다.
                        </span>
                      </div>

                      {/* Mockup of submit panel with prominent RED HIGHLIGHT border, matching the hand-drawn red outline in the uploaded sheet */}
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                        <p className="text-[8px] font-bold text-slate-400 text-left mb-1.5">내 신청현황 리스트</p>
                        <div className="bg-white border border-slate-200 rounded-lg p-2.5 text-[9px] text-slate-500 mb-2.5 text-left font-bold">
                          <div>데이터 과학 (3학점), 정보 문화 (3학점)...</div>
                          <div className="mt-1 border-t border-dashed border-slate-200 pt-1 text-slate-950 flex justify-between font-black text-[10px]">
                            <span>학점합계</span>
                            <span>28학점</span>
                          </div>
                        </div>
                        
                        {/* Red outlined submission box representing the original guide's highlighted area */}
                        <div className="border-4 border-rose-500 p-1.5 rounded-xl bg-rose-50/30 animate-pulse relative">
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-rose-500 text-white font-black text-[8px] px-2 py-0.5 rounded-full shadow-2xs">
                            반드시 클릭해서 최종 제출!
                          </div>
                          <div className="flex justify-center gap-2">
                            <span className="px-2.5 py-1.5 bg-rose-500 text-white font-black text-[9px] rounded-lg shadow-3xs opacity-80 shrink-0">
                              취소 ✖
                            </span>
                            <span className="flex-1 py-1.5 bg-indigo-600 text-white font-black text-[9px] rounded-lg shadow-xs flex items-center justify-center gap-1">
                              수강 신청 제출 💾
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Warning (Edit / Adjustment info) */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <p className="font-extrabold text-slate-800 text-[10px]">🔄 수강 신청 기간 중 수정 방법:</p>
                      <p className="text-[10px] text-slate-600 font-bold leading-normal">
                        처음 화면에서 <span className="text-indigo-600 underline">[수강신청]</span>을 클릭하여 위와 동일한 방법으로 언제든지 수정 및 재제출이 가능합니다.
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex justify-end shrink-0 rounded-b-3xl">
              <button
                onClick={() => setShowManualModal(false)}
                className="px-5 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-3xs active:scale-95"
              >
                안내 확인 완료
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer Bar */}
      <footer className="h-12 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[10px] text-slate-400 mt-auto">
        <p>© 2026 고교 교육과정 설계 전문가 시스템. All rights reserved.</p>
        <div className="flex gap-4">
          <span>데이터 고교학점제 2022 개정 개편안 완벽 반영</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            시스템 실시간 안정적 작동 중
          </span>
        </div>
      </footer>

    </div>
  );
}
