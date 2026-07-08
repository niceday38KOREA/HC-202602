import React, { useState } from "react";
import { Search, BookOpen, GraduationCap, CheckCircle2 } from "lucide-react";
import { SUBJECT_CATALOG } from "../data/subjectCatalog";
import { Subject } from "../types";

interface SubjectEncyclopediaProps {
  onSelectSubject?: (subject: Subject) => void;
  selectedIds?: string[];
}

export default function SubjectEncyclopedia({ onSelectSubject, selectedIds = [] }: SubjectEncyclopediaProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");

  const categories = ["all", "국어", "수학", "영어", "사회", "과학", "기타/교양"];
  const types = ["all", "공통", "일반선택", "진로선택", "융합선택"];

  const filteredSubjects = SUBJECT_CATALOG.filter((sub) => {
    const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          sub.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || sub.category === selectedCategory;
    const matchesType = selectedType === "all" || sub.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div id="encyclopedia-root" className="flex flex-col h-full">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-1 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          과목 대백과사전
        </h3>
        <p className="text-xs text-slate-500">
          고등학교에서 이수할 수 있는 교과군별 대표 과목들의 상세 설명과 전공 연계성을 확인하세요.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="과목명 또는 관련 키워드 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-medium text-slate-400 mr-1">교과군:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat === "all" ? "전체" : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-medium text-slate-400 mr-1">이수구분:</span>
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                selectedType === type
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {type === "all" ? "전체" : type}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of subjects */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 max-h-[500px]">
        {filteredSubjects.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <Search className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">필터에 매칭되는 과목이 없습니다.</p>
          </div>
        ) : (
          filteredSubjects.map((subject) => {
            const isSelected = selectedIds.includes(subject.name);
            return (
              <div
                key={subject.id}
                className={`p-4 rounded-xl border transition-all ${
                  isSelected 
                    ? "bg-indigo-50/50 border-indigo-200 shadow-sm" 
                    : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        subject.category === '국어' ? 'bg-amber-100 text-amber-700' :
                        subject.category === '수학' ? 'bg-sky-100 text-sky-700' :
                        subject.category === '영어' ? 'bg-emerald-100 text-emerald-700' :
                        subject.category === '사회' ? 'bg-purple-100 text-purple-700' :
                        subject.category === '과학' ? 'bg-rose-100 text-rose-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {subject.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium">
                        {subject.type}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">{subject.name}</h4>
                  </div>

                  {onSelectSubject && (
                    <button
                      onClick={() => onSelectSubject(subject)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                        isSelected
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-sm"
                      }`}
                      disabled={isSelected}
                    >
                      {isSelected ? "선택됨" : "담기"}
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{subject.description}</p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center flex-wrap gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-500 mr-0.5" />
                  <span className="text-[10px] font-medium text-slate-400 mr-1">추천 전공:</span>
                  {subject.recommendedMajors.map((maj, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200"
                    >
                      {maj}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
