import React, { useState, useEffect } from "react";
import { 
  Users, Key, ShieldCheck, RefreshCw, Trash2, Edit3, Plus, 
  Upload, CheckCircle, AlertCircle, Search, Download, Settings, LogOut, ChevronRight
} from "lucide-react";
import { StudentInfo } from "../data/studentList";

interface AdminPortalProps {
  onLogout: () => void;
  token: string;
}

export default function AdminPortal({ onLogout, token }: AdminPortalProps) {
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Edit/Add Student Form state
  const [isEditing, setIsEditing] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Partial<StudentInfo>>({ id: "", name: "", url: "" });

  // Bulk Upload state
  const [bulkInput, setBulkInput] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Admin settings state
  const [newAdminPassword, setNewAdminPassword] = useState("");

  const classes = ["all", "201", "202", "203", "204", "205", "206", "207", "208", "209", "210", "211", "212", "213"];

  // Load students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setStudents(data.students);
      } else {
        showStatus("error", data.error || "학생 목록을 불러오지 못했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "서버 연결에 실패했습니다: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  // 1. Reset Student Password
  const handleResetPassword = async (id: string, name: string) => {
    if (!confirm(`[${id} ${name}] 학생의 비밀번호와 조회 이력을 정말 초기화하시겠습니까?\n초기화 시 학생은 다시 신규 등록 절차를 밟아야 합니다.`)) {
      return;
    }

    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", `${name} 학생의 계정이 초기화되었습니다.`);
        fetchStudents();
      } else {
        showStatus("error", data.error || "초기화에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // 2. Delete Student
  const handleDeleteStudent = async (id: string, name: string) => {
    if (!confirm(`[${id} ${name}] 학생을 목록에서 영구적으로 삭제하시겠습니까?`)) {
      return;
    }

    try {
      const res = await fetch("/api/admin/delete-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", "학생 정보가 완전히 삭제되었습니다.");
        fetchStudents();
      } else {
        showStatus("error", data.error || "삭제에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // 3. Save / Update Student Details
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent.id || !editingStudent.name || !editingStudent.url) {
      showStatus("error", "모든 항목을 올바르게 채워주세요.");
      return;
    }

    try {
      const res = await fetch("/api/admin/update-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(editingStudent)
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", "학생 정보가 저장되었습니다.");
        setIsEditing(false);
        setEditingStudent({ id: "", name: "", url: "" });
        fetchStudents();
      } else {
        showStatus("error", data.error || "저장에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // 4. Change Admin Password
  const handleChangeAdminPassword = async () => {
    if (!newAdminPassword || newAdminPassword.length < 4) {
      showStatus("error", "새 관리자 비밀번호는 최소 4자 이상이어야 합니다.");
      return;
    }

    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword: newAdminPassword })
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", "관리자 비밀번호가 성공적으로 변경되었습니다.");
        setNewAdminPassword("");
      } else {
        showStatus("error", data.error || "비밀번호 변경에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // 5. Bulk Upload
  const handleBulkUpload = async () => {
    if (!bulkInput.trim()) {
      showStatus("error", "데이터를 입력해 주세요.");
      return;
    }

    // Parse lines
    const lines = bulkInput.split("\n");
    const parsedList: { id: string; name: string; url: string }[] = [];

    lines.forEach((line) => {
      // support tab, comma or space-separated values
      let parts = line.split("\t");
      if (parts.length < 3) parts = line.split(",");
      if (parts.length < 3) parts = line.split(/\s+/); // fallback to spaces

      if (parts.length >= 3) {
        const id = parts[0].trim();
        const name = parts[1].trim();
        const url = parts.slice(2).join(" ").trim(); // remaining parts make the URL

        // Simple validation of student ID format (e.g. 5 digits)
        if (id && name && url && id.length >= 4) {
          parsedList.push({ id, name, url });
        }
      }
    });

    if (parsedList.length === 0) {
      showStatus("error", "올바른 양식의 데이터를 찾을 수 없습니다. 예시 양식을 확인해 주세요.");
      return;
    }

    try {
      const res = await fetch("/api/admin/bulk-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ list: parsedList })
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", data.message || "일괄 등록이 완료되었습니다.");
        setShowBulkModal(false);
        setBulkInput("");
        fetchStudents();
      } else {
        showStatus("error", data.error || "일괄 등록에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // 6. Reset All Passwords
  const handleResetAll = async () => {
    if (!confirm("⚠️ [경고] 모든 학생의 비밀번호 설정과 조회 현황을 정말 완전히 초기화하시겠습니까?\n이 작업은 되돌릴 수 없으며, 모든 학생이 수강신청 QR을 조회하려면 새로운 비밀번호를 다시 설정해야 합니다.")) {
      return;
    }

    try {
      const res = await fetch("/api/admin/reset-all", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        showStatus("success", "모든 학생 데이터가 초기화되었습니다.");
        fetchStudents();
      } else {
        showStatus("error", data.error || "초기화에 실패했습니다.");
      }
    } catch (err: any) {
      showStatus("error", "네트워크 오류: " + err.message);
    }
  };

  // Statistics calculations
  const totalStudents = students.length;
  const registeredStudents = students.filter(s => !!s.viewedAt || !!s.password).length;
  const unregisteredStudents = totalStudents - registeredStudents;
  const registrationRate = totalStudents > 0 ? Math.round((registeredStudents / totalStudents) * 100) : 0;

  // Filters application
  const filteredStudents = students.filter((student) => {
    const matchesClass = selectedClass === "all" || student.id.startsWith(selectedClass);
    const matchesSearch = 
      student.name.includes(searchTerm) || 
      student.id.includes(searchTerm) ||
      (student.oldId && student.oldId.includes(searchTerm)) ||
      student.url.includes(searchTerm);
    return matchesClass && matchesSearch;
  });

  // Export to simple CSV
  const exportCSV = () => {
    const headers = "신학번,이름,구학번,개별URL,조회여부,최초조회시간\n";
    const rows = students.map(s => 
      `"${s.id}","${s.name}","${s.oldId || ''}","${s.url}","${(s.viewedAt || s.password) ? '조회완료' : '미조회'}","${s.viewedAt || ''}"`
    ).join("\n");
    
    const blob = new Blob(["\uFEFF" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `수강신청_조회현황_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            수강신청 QR 시스템 관리자 포털
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            개인별 수강신청 QR 주소를 관리하고, 실시간 조회/비밀번호 등록 현황을 모니터링할 수 있습니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setIsEditing(true);
              setEditingStudent({ id: "", name: "", url: "" });
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            학생 개별 등록
          </button>
          <button
            onClick={() => setShowBulkModal(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Upload className="w-4 h-4" />
            엑셀/CSV 일괄 등록
          </button>
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            CSV 내보내기
          </button>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            로그아웃
          </button>
        </div>
      </div>

      {/* Status Notifications */}
      {statusMsg && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 animate-fade-in ${
          statusMsg.type === "success" 
            ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
            : "bg-rose-50 border-rose-100 text-rose-800"
        }`}>
          {statusMsg.type === "success" ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-rose-500" />}
          <span className="text-sm font-medium">{statusMsg.text}</span>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1">총 등록 학생 수</span>
            <span className="text-2xl font-bold text-slate-800">{totalStudents}명</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-slate-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1">비밀번호 등록 (조회 완료)</span>
            <span className="text-2xl font-bold text-emerald-600">{registeredStudents}명</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1">미조회 (미등록)</span>
            <span className="text-2xl font-bold text-amber-500">{unregisteredStudents}명</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-amber-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100">
          <span className="text-xs font-semibold text-slate-400 block mb-1">실시간 전체 조회율</span>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold text-indigo-600">{registrationRate}%</span>
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${registrationRate}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Contents Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Filtering and Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800">학생 정보 관리 명단</h3>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-xs font-semibold rounded-lg text-slate-600 focus:outline-none"
              >
                <option value="all">학년 전체 학반</option>
                {classes.filter(c => c !== "all").map(c => (
                  <option key={c} value={c}>{c.slice(1, 3)}반</option>
                ))}
              </select>
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="이름/학번 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 bg-slate-50/50">
                  <th className="py-3 px-4">신학번</th>
                  <th className="py-3 px-4">이름</th>
                  <th className="py-3 px-4">구학번 (비밀번호)</th>
                  <th className="py-3 px-4">수강신청 개별 URL</th>
                  <th className="py-3 px-4">조회 상태</th>
                  <th className="py-3 px-4 text-right">관리 작업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
                      학생 명단을 동기화하고 있습니다...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      검색 조건과 일치하는 학생이 없습니다.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.slice(0, 100).map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-600">{student.id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{student.name}</td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-500">{student.oldId || "-"}</td>
                      <td className="py-3 px-4">
                        <div className="max-w-[180px] truncate text-xs font-mono text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer" title={student.url}>
                          {student.url}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {(student.viewedAt || student.password) ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            조회완료
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                            미조회
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => {
                            setEditingStudent(student);
                            setIsEditing(true);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-slate-100 transition-all cursor-pointer inline-flex items-center"
                          title="학생 정보 수정"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(student.id, student.name)}
                          className="p-1 text-slate-400 hover:text-amber-600 rounded hover:bg-slate-100 transition-all cursor-pointer inline-flex items-center"
                          title="비밀번호 & 조회현황 초기화"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student.id, student.name)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 transition-all cursor-pointer inline-flex items-center"
                          title="학생 영구 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filteredStudents.length > 100 && (
            <p className="text-xs text-slate-400 text-center mt-2">
              한 번에 최대 100명의 학생까지 보여집니다. 특정 학반을 필터링하거나 검색을 이용하여 더 찾아보세요.
            </p>
          )}
        </div>

        {/* Right Side: Edit Form / Quick Settings */}
        <div className="space-y-6">
          {/* Edit / Add Panel */}
          {isEditing && (
            <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-6 animate-fade-in">
              <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                {editingStudent.id ? "학생 정보 수정" : "새로운 학생 개별 추가"}
              </h3>
              <form onSubmit={handleSaveStudent} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">학반 번호 (5자리 고유값)</label>
                  <input
                    type="text"
                    placeholder="예: 20101 (2학년 1반 1번)"
                    disabled={!!students.find(s => s.id === editingStudent.id)} // id modification protection
                    value={editingStudent.id || ""}
                    onChange={(e) => setEditingStudent({ ...editingStudent, id: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">학생 이름</label>
                  <input
                    type="text"
                    placeholder="예: 김담희"
                    value={editingStudent.name || ""}
                    onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">수강신청 개별 고유 URL</label>
                  <textarea
                    rows={3}
                    placeholder="예: https://sugang.school.hs.kr/apply?id=20101&key=abc..."
                    value={editingStudent.url || ""}
                    onChange={(e) => setEditingStudent({ ...editingStudent, url: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all"
                  >
                    저장하기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditingStudent({ id: "", name: "", url: "" });
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold cursor-pointer transition-all"
                  >
                    취소
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Quick Settings Panel */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Settings className="w-5 h-5 text-slate-500" />
              서버 관리 기능
            </h3>

            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">어드민 비밀번호 변경</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="새로운 어드민 비밀번호"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="flex-1 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={handleChangeAdminPassword}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer"
                >
                  변경
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-2">위험 구역 (Danger Zone)</h4>
              <button
                onClick={handleResetAll}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold text-xs rounded-lg transition-all cursor-pointer"
              >
                모든 학생 패스워드 & 로그 초기화
              </button>
              <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                ※ 위 버튼을 누르면 업로드된 학생 명단은 유지되나, 모든 학생들의 로그인 패스워드 설정이 날아갑니다. 새로운 학기나 학과 배치 시에만 사용해 주세요.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                엑셀 / CSV / 텍스트 일괄 업로드
              </h3>
              <button 
                onClick={() => setShowBulkModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-500 leading-relaxed">
                엑셀이나 구글 스프레드시트의 행들을 그대로 복사(Ctrl+C)하여 아래 칸에 붙여넣기(Ctrl+V) 하시면 자동으로 파싱하여 일괄 동기화됩니다.
              </p>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[11px] font-bold text-slate-600 block mb-1">📋 입력 형식 (탭, 콤마, 또는 공백 구분):</span>
                <code className="text-[10px] text-slate-500 block font-mono">
                  20101 김담희 https://sugang.school.hs.kr/apply?id=20101<br />
                  20102 김지효 https://sugang.school.hs.kr/apply?id=20102
                </code>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">학생 리스트 데이터 입력</label>
              <textarea
                rows={10}
                placeholder="여기에 복사한 데이터를 붙여넣으세요...&#10;예) 20101	김담희	https://sugang.hs.kr/20101"
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={handleBulkUpload}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-xs"
              >
                일괄 파싱 및 등록하기
              </button>
              <button
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-lg transition-all cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
