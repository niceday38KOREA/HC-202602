import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, Send, BrainCircuit, GraduationCap, CheckCircle2, 
  ChevronRight, ArrowRight, Award, AlertTriangle, BookOpen, User, HelpCircle, Loader2
} from "lucide-react";
import { SUBJECT_CATALOG, MAJOR_GROUPS } from "../data/subjectCatalog";
import { AnalysisReport, ChatMessage, Subject, MajorGroup } from "../types";

interface AICounselorProps {
  studentName: string;
}

export default function AICounselor({ studentName }: AICounselorProps) {
  // Tabs: "select" (subject planning), "report" (AI diagnostics), "chat" (1:1 expert consultation)
  const [activeTab, setActiveTab] = useState<"select" | "report" | "chat">("select");
  const [selectedMajorGroup, setSelectedMajorGroup] = useState<MajorGroup>(MAJOR_GROUPS[0]);
  const [plannedSubjects, setPlannedSubjects] = useState<string[]>([]);
  
  // Analysis report state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll in chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSelectMajor = (group: MajorGroup) => {
    setSelectedMajorGroup(group);
    // Auto-fill essential subjects to guide the student as a helpful default
    const defaults = group.essentialSubjects;
    setPlannedSubjects(defaults);
    setAnalysisReport(null);
  };

  const toggleSubject = (name: string) => {
    if (plannedSubjects.includes(name)) {
      setPlannedSubjects(plannedSubjects.filter((s) => s !== name));
    } else {
      setPlannedSubjects([...plannedSubjects, name]);
    }
    setAnalysisReport(null);
  };

  // 1. Diagnostics Run
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisReport(null);
    setActiveTab("report");

    try {
      const res = await fetch("/api/gemini/analyze-curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          major: selectedMajorGroup.name,
          careerInterest: `${selectedMajorGroup.name} 연계 진로 준비`,
          plannedSubjects: plannedSubjects
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAnalysisReport(data);
      } else {
        alert(data.error || "과목 진단 중 에러가 발생했습니다.");
        setActiveTab("select");
      }
    } catch (err: any) {
      alert("서버 연결에 실패했습니다: " + err.message);
      setActiveTab("select");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Chat Send
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatSending) return;

    const userMsgText = chatInput;
    setChatInput("");

    const newMsg: ChatMessage = {
      id: String(Date.now()),
      role: "user",
      content: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setIsChatSending(true);

    try {
      // Create simplified history
      const historyPayload = chatMessages.map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: historyPayload,
          message: userMsgText,
          major: selectedMajorGroup.name,
          plannedSubjects: plannedSubjects
        })
      });

      const data = await res.json();
      if (res.ok) {
        const botMsg: ChatMessage = {
          id: String(Date.now() + 1),
          role: "model",
          content: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages((prev) => [...prev, botMsg]);
      } else {
        const errMsg: ChatMessage = {
          id: String(Date.now() + 1),
          role: "model",
          content: `죄송합니다. 오류가 발생했습니다: ${data.error}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages((prev) => [...prev, errMsg]);
      }
    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: "model",
        content: `네트워크 오류가 발생했습니다: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Preset quick questions for chat
  const handleQuickQuestion = (q: string) => {
    setChatInput(q);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden flex flex-col h-full min-h-[600px]">
      {/* Tab bar */}
      <div className="flex bg-slate-50 border-b border-slate-100 p-1">
        <button
          onClick={() => setActiveTab("select")}
          className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === "select"
              ? "bg-white text-indigo-600 shadow-xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          과목 설계 및 희망 전공 선택
        </button>
        <button
          onClick={() => {
            if (!analysisReport && !isAnalyzing) {
              handleRunAnalysis();
            } else {
              setActiveTab("report");
            }
          }}
          className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === "report"
              ? "bg-white text-indigo-600 shadow-xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <BrainCircuit className="w-4 h-4 text-indigo-500" />
          AI 학종 적합도 진단
        </button>
        <button
          onClick={() => {
            setActiveTab("chat");
            if (chatMessages.length === 0) {
              setChatMessages([
                {
                  id: "welcome",
                  role: "model",
                  content: `안녕하세요, **${studentName}** 학생! 수석 입학사정관이자 20년 경력의 진로진학 전문가 AI입니다. 
지금 선택한 **${selectedMajorGroup.name}**과 이수 예정 과목들을 보니, 학생의 진로 계획에 대해 깊은 영감이 생기네요.

3학년 교육과정 선택 시 내신 성적 관리, 수능 과목 지정 사항, 혹은 학생부 세부능력 및 특기사항(세특) 기재 주제 등 궁금한 점이 있으시다면 언제든 편하게 물어보세요!`,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ]);
            }
          }}
          className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === "chat"
              ? "bg-white text-indigo-600 shadow-xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sparkles className="w-4 h-4 text-indigo-500" />
          1:1 AI 진로 상담실
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* TAB 1: SUBJECT SELECTOR */}
        {activeTab === "select" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-800 mb-1">희망 계열 및 전공 설정</h3>
              <p className="text-xs text-slate-400">학종에서 어떤 전공을 기준으로 학생의 과목 설계를 분석할지 선택해 주세요.</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                {MAJOR_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    onClick={() => handleSelectMajor(group)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedMajorGroup.id === group.id
                        ? "bg-indigo-50 border-indigo-200 text-indigo-800 shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span className="text-xs font-bold block">{group.name}</span>
                    <span className="text-[10px] text-slate-400 mt-1 block truncate">
                      {group.exampleMajors.join(", ")}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Major details */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60">
              <span className="text-xs font-bold text-indigo-600 uppercase block mb-1">💡 {selectedMajorGroup.name} 가이드</span>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedMajorGroup.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-200">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 block mb-1">입학사정관 지정 핵심 이수 과목:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedMajorGroup.essentialSubjects.map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-semibold">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 block mb-1">이수 시 가산점 추천 과목:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedMajorGroup.recommendedSubjects.map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Subject check list */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-base font-bold text-slate-800">3학년에 배우고 싶은 선택과목 담기</h3>
                <span className="text-xs text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded-full">
                  선택됨: {plannedSubjects.length}개 과목
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                {SUBJECT_CATALOG.filter(s => s.type !== "공통").map((subject) => {
                  const isChecked = plannedSubjects.includes(subject.name);
                  return (
                    <div
                      key={subject.id}
                      onClick={() => toggleSubject(subject.name)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        isChecked
                          ? "bg-indigo-50/40 border-indigo-200 shadow-xs"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="pt-0.5">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                          isChecked ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                        }`}>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-800">{subject.name}</span>
                          <span className="text-[9px] px-1 py-0.5 rounded bg-slate-100 text-slate-500 font-medium">
                            {subject.category} | {subject.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{subject.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleRunAnalysis}
                disabled={plannedSubjects.length === 0}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-xs"
              >
                AI 교육과정 설계 진단 시작하기
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: AI DIAGNOSTIC REPORT */}
        {activeTab === "report" && (
          <div className="space-y-6">
            {isAnalyzing ? (
              <div className="py-20 text-center space-y-3">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-800">전공 연계 시뮬레이션을 실행 중입니다...</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Gemini AI 입학사정관이 전공 이수 가이드라인, 학생부 세특 키워드, 그리고 서울대 등 주요 대학들의 이수 핵심 권장 과목들과 대조 및 설계 평가를 진행하고 있습니다.
                </p>
              </div>
            ) : !analysisReport ? (
              <div className="py-16 text-center">
                <BrainCircuit className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500 mb-4">선택한 과목 정보에 대한 진단 결과가 아직 없습니다.</p>
                <button
                  onClick={handleRunAnalysis}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                >
                  과목 설계 분석 실행하기
                </button>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                {/* Result header cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Score circle */}
                  <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white border-4 border-indigo-600 flex items-center justify-center shadow-xs">
                      <span className="text-xl font-extrabold text-indigo-700">{analysisReport.suitabilityScore}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-indigo-500 uppercase block">수강 설계 점수</span>
                      <span className="text-sm font-extrabold text-slate-800">학종 전공 적합성</span>
                    </div>
                  </div>

                  {/* Rating summary */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 md:col-span-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">입학사정관 총평</span>
                    <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                      "{analysisReport.evaluationSummary}"
                    </p>
                  </div>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-100 space-y-3">
                    <h4 className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5 uppercase">
                      <Award className="w-4 h-4 text-emerald-600" />
                      수강 조합 강점 분석 (Strengths)
                    </h4>
                    <ul className="space-y-2">
                      {analysisReport.strengths.map((st, idx) => (
                        <li key={idx} className="text-xs text-emerald-900 leading-relaxed flex items-start gap-1.5">
                          <span className="text-emerald-500 mt-0.5">•</span>
                          {st}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="bg-amber-50/40 p-5 rounded-2xl border border-amber-100 space-y-3">
                    <h4 className="text-xs font-extrabold text-amber-800 flex items-center gap-1.5 uppercase">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      진로 준비 누락/보완 요인 (Gaps)
                    </h4>
                    <ul className="space-y-2">
                      {analysisReport.weaknesses.map((we, idx) => (
                        <li key={idx} className="text-xs text-amber-900 leading-relaxed flex items-start gap-1.5">
                          <span className="text-amber-500 mt-0.5">•</span>
                          {we}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Recommended Additions */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 uppercase border-b border-slate-100 pb-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    가점 확보를 위한 추가 추천 과목
                  </h4>
                  <div className="space-y-3 divide-y divide-slate-100">
                    {analysisReport.recommendedAdditions.map((item, idx) => (
                      <div key={idx} className="pt-2.5 first:pt-0">
                        <span className="text-xs font-bold text-indigo-700 block mb-0.5">{item.name}</span>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SeTeuk Suggestions */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 uppercase border-b border-slate-100 pb-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    교과 세특 연계 추천 자율 탐구 활동 주제
                  </h4>
                  <p className="text-[10px] text-slate-400 mb-3">수업 활동 중 아래 주제에 대한 심층 조사 보고서를 기획하여 담임/교과 선생님께 어필해 보세요.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysisReport.learningDirections.map((topic, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                        <span className="font-bold text-indigo-500">{idx+1}.</span>
                        <span>{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grade Advice */}
                <div className="bg-indigo-900 text-indigo-100 p-5 rounded-2xl border border-indigo-950 space-y-2">
                  <span className="text-[10px] font-bold text-indigo-300 block uppercase tracking-wider">교과 등급 관리 및 수능 대비 조언</span>
                  <p className="text-xs leading-relaxed font-medium">
                    {analysisReport.gradeStrategyAdvice}
                  </p>
                </div>

                {/* Link to chat for further advice */}
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500">진단 결과에 대해 더 세부적인 로드맵을 설계하고 싶으신가요?</span>
                  <button
                    onClick={() => {
                      setActiveTab("chat");
                      setChatMessages((prev) => [
                        ...prev,
                        {
                          id: String(Date.now()),
                          role: "model",
                          content: `방금 진단된 과목 설계를 분석해 보았습니다. 학종 전공 적합성 점수는 **${analysisReport.suitabilityScore}점** 입니다. 
추천받으신 과목(${analysisReport.recommendedAdditions.map(a => a.name).join(", ")})이나 탐구 활동 계획에 대해 더 자세히 조율하고 싶거나 궁금하신 점이 있으시면 편하게 질문해 주세요!`,
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      ]);
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 cursor-pointer flex items-center gap-1 shadow-sm"
                  >
                    AI 1:1 상담 계속하기
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: 1:1 LIVE CHAT */}
        {activeTab === "chat" && (
          <div className="flex flex-col h-[520px]">
            {/* Messages body */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                >
                  <div className={`flex items-start gap-2.5 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.role === "user" ? "bg-slate-200 text-slate-600" : "bg-indigo-600 text-white"
                    }`}>
                      {msg.role === "user" ? <User className="w-4 h-4" /> : <BrainCircuit className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                        msg.role === "user"
                          ? "bg-slate-800 text-white rounded-tr-none"
                          : "bg-white text-slate-800 border border-slate-200 rounded-tl-none whitespace-pre-wrap"
                      }`}>
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1 px-1 text-right">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {isChatSending && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center animate-pulse">
                      <BrainCircuit className="w-4 h-4" />
                    </div>
                    <div className="p-3 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-xs text-xs text-slate-400 flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                      입학사정관 선생님이 답변을 작성하고 있습니다...
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions Pre-sets */}
            <div className="mb-3">
              <span className="text-[10px] font-bold text-slate-400 block mb-1">💡 추천 질문:</span>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                {[
                  "학종 합격을 위해 가장 영향력 있는 과목은 뭔가요?",
                  "수능 최저학력기준 대비 수학 선택 팁을 주세요.",
                  "진로 계획이 바뀌었는데 과목 설계를 새로 짜야 할까요?",
                  "공동 교육과정 이수가 학종 평가에 반영되나요?"
                ].map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickQuestion(q)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer shrink-0 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="교과 전공 수강신청에 대해 무엇이든 편하게 물어보세요..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={isChatSending}
                className="flex-1 px-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={isChatSending || !chatInput.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
