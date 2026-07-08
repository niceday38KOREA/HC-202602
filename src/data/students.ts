export interface Student {
  id: string; // e.g., "20101"
  name: string; // e.g., "김담희"
  sugangUrl: string; // Dynamic individualized registration URL
  defaultPassword: string; // last 4 digits or custom PIN
  suggestedMajorGroup?: string; // engineering, medical, etc.
}

export const STUDENT_LIST: Student[] = [
  // 1반
  { id: "20101", name: "김담희", sugangUrl: "https://sugang.highschool.edu/register?studentId=20101&key=sec_dh82", defaultPassword: "0101", suggestedMajorGroup: "humanities" },
  { id: "20102", name: "김지효", sugangUrl: "https://sugang.highschool.edu/register?studentId=20102&key=sec_jh19", defaultPassword: "0102", suggestedMajorGroup: "medical" },
  { id: "20103", name: "나효린", sugangUrl: "https://sugang.highschool.edu/register?studentId=20103&key=sec_hr33", defaultPassword: "0103", suggestedMajorGroup: "arts_sports" },
  { id: "20104", name: "박예나", sugangUrl: "https://sugang.highschool.edu/register?studentId=20104&key=sec_yn45", defaultPassword: "0104", suggestedMajorGroup: "business_econ" },
  { id: "20105", name: "소수민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20105&key=sec_sm11", defaultPassword: "0105", suggestedMajorGroup: "natural_science" },
  { id: "20106", name: "송채윤", sugangUrl: "https://sugang.highschool.edu/register?studentId=20106&key=sec_cy92", defaultPassword: "0106", suggestedMajorGroup: "education" },
  { id: "20107", name: "이레", sugangUrl: "https://sugang.highschool.edu/register?studentId=20107&key=sec_le77", defaultPassword: "0107", suggestedMajorGroup: "humanities" },
  { id: "20108", name: "이리윤", sugangUrl: "https://sugang.highschool.edu/register?studentId=20108&key=sec_ly56", defaultPassword: "0108", suggestedMajorGroup: "medical" },
  { id: "20109", name: "이소민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20109&key=sec_sm04", defaultPassword: "0109", suggestedMajorGroup: "business_econ" },
  { id: "20110", name: "정지영", sugangUrl: "https://sugang.highschool.edu/register?studentId=20110&key=sec_jy31", defaultPassword: "0110", suggestedMajorGroup: "engineering" },
  { id: "20111", name: "조하율", sugangUrl: "https://sugang.highschool.edu/register?studentId=20111&key=sec_hy89", defaultPassword: "0111", suggestedMajorGroup: "arts_sports" },
  { id: "20112", name: "최다윈", sugangUrl: "https://sugang.highschool.edu/register?studentId=20112&key=sec_dw20", defaultPassword: "0112", suggestedMajorGroup: "engineering" },
  { id: "20113", name: "하연진", sugangUrl: "https://sugang.highschool.edu/register?studentId=20113&key=sec_yj65", defaultPassword: "0113", suggestedMajorGroup: "natural_science" },
  { id: "20114", name: "홍예나", sugangUrl: "https://sugang.highschool.edu/register?studentId=20114&key=sec_yn44", defaultPassword: "0114", suggestedMajorGroup: "education" },
  { id: "20115", name: "김정우", sugangUrl: "https://sugang.highschool.edu/register?studentId=20115&key=sec_jw80", defaultPassword: "0115", suggestedMajorGroup: "engineering" },
  { id: "20116", name: "김태윤", sugangUrl: "https://sugang.highschool.edu/register?studentId=20116&key=sec_ty12", defaultPassword: "0116", suggestedMajorGroup: "engineering" },
  { id: "20117", name: "박범건", sugangUrl: "https://sugang.highschool.edu/register?studentId=20117&key=sec_bg50", defaultPassword: "0117", suggestedMajorGroup: "natural_science" },
  { id: "20118", name: "송시후", sugangUrl: "https://sugang.highschool.edu/register?studentId=20118&key=sec_sh88", defaultPassword: "0118", suggestedMajorGroup: "engineering" },
  { id: "20119", name: "송재민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20119&key=sec_jm15", defaultPassword: "0119", suggestedMajorGroup: "business_econ" },
  { id: "20120", name: "신건호", sugangUrl: "https://sugang.highschool.edu/register?studentId=20120&key=sec_gh61", defaultPassword: "0120", suggestedMajorGroup: "engineering" },
  { id: "20121", name: "신민재", sugangUrl: "https://sugang.highschool.edu/register?studentId=20121&key=sec_mj09", defaultPassword: "0121", suggestedMajorGroup: "medical" },
  { id: "20122", name: "신지훈", sugangUrl: "https://sugang.highschool.edu/register?studentId=20122&key=sec_jh74", defaultPassword: "0122", suggestedMajorGroup: "engineering" },
  { id: "20123", name: "윤라온", sugangUrl: "https://sugang.highschool.edu/register?studentId=20123&key=sec_ro43", defaultPassword: "0123", suggestedMajorGroup: "arts_sports" },
  { id: "20124", name: "이윤서", sugangUrl: "https://sugang.highschool.edu/register?studentId=20124&key=sec_ys01", defaultPassword: "0124", suggestedMajorGroup: "medical" },
  { id: "20125", name: "이준서", sugangUrl: "https://sugang.highschool.edu/register?studentId=20125&key=sec_js37", defaultPassword: "0125", suggestedMajorGroup: "engineering" },
  { id: "20126", name: "이현준", sugangUrl: "https://sugang.highschool.edu/register?studentId=20126&key=sec_hj99", defaultPassword: "0126", suggestedMajorGroup: "engineering" },
  { id: "20127", name: "정솔민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20127&key=sec_sm33", defaultPassword: "0127", suggestedMajorGroup: "business_econ" },
  { id: "20128", name: "한주혁", sugangUrl: "https://sugang.highschool.edu/register?studentId=20128&key=sec_jh71", defaultPassword: "0128", suggestedMajorGroup: "engineering" },
  { id: "20129", name: "허유찬", sugangUrl: "https://sugang.highschool.edu/register?studentId=20129&key=sec_yc06", defaultPassword: "0129", suggestedMajorGroup: "medical" },
  { id: "20130", name: "홍현승", sugangUrl: "https://sugang.highschool.edu/register?studentId=20130&key=sec_hs55", defaultPassword: "0130", suggestedMajorGroup: "engineering" },
  { id: "20131", name: "황보우민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20131&key=sec_wm81", defaultPassword: "0131", suggestedMajorGroup: "engineering" },

  // 2반
  { id: "20201", name: "김나림", sugangUrl: "https://sugang.highschool.edu/register?studentId=20201&key=sec_nr14", defaultPassword: "0201", suggestedMajorGroup: "medical" },
  { id: "20202", name: "김류이", sugangUrl: "https://sugang.highschool.edu/register?studentId=20202&key=sec_ri02", defaultPassword: "0202", suggestedMajorGroup: "arts_sports" },
  { id: "20203", name: "김주아", sugangUrl: "https://sugang.highschool.edu/register?studentId=20203&key=sec_ja89", defaultPassword: "0203", suggestedMajorGroup: "humanities" },
  { id: "20204", name: "남은서", sugangUrl: "https://sugang.highschool.edu/register?studentId=20204&key=sec_es77", defaultPassword: "0204", suggestedMajorGroup: "education" },
  { id: "20205", name: "설지은", sugangUrl: "https://sugang.highschool.edu/register?studentId=20205&key=sec_je55", defaultPassword: "0205", suggestedMajorGroup: "natural_science" },
  { id: "20206", name: "송수아", sugangUrl: "https://sugang.highschool.edu/register?studentId=20206&key=sec_sa12", defaultPassword: "0206", suggestedMajorGroup: "business_econ" },
  { id: "20207", name: "양지연", sugangUrl: "https://sugang.highschool.edu/register?studentId=20207&key=sec_jy90", defaultPassword: "0207", suggestedMajorGroup: "medical" },
  { id: "20208", name: "염희정", sugangUrl: "https://sugang.highschool.edu/register?studentId=20208&key=sec_hj43", defaultPassword: "0208", suggestedMajorGroup: "humanities" },
  { id: "20209", name: "이채연", sugangUrl: "https://sugang.highschool.edu/register?studentId=20209&key=sec_cy22", defaultPassword: "0209", suggestedMajorGroup: "education" },
  { id: "20210", name: "권범진", sugangUrl: "https://sugang.highschool.edu/register?studentId=20210&key=sec_bj98", defaultPassword: "0210", suggestedMajorGroup: "engineering" },
  { id: "20211", name: "김현우", sugangUrl: "https://sugang.highschool.edu/register?studentId=20211&key=sec_hw54", defaultPassword: "0211", suggestedMajorGroup: "engineering" },
  { id: "20212", name: "김현준", sugangUrl: "https://sugang.highschool.edu/register?studentId=20212&key=sec_hj03", defaultPassword: "0212", suggestedMajorGroup: "natural_science" },
  { id: "20213", name: "박대원", sugangUrl: "https://sugang.highschool.edu/register?studentId=20213&key=sec_dw44", defaultPassword: "0213", suggestedMajorGroup: "engineering" },
  { id: "20214", name: "박중건", sugangUrl: "https://sugang.highschool.edu/register?studentId=20214&key=sec_jg87", defaultPassword: "0214", suggestedMajorGroup: "business_econ" },
  { id: "20215", name: "박지민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20215&key=sec_jm36", defaultPassword: "0215", suggestedMajorGroup: "medical" },

  // 3반
  { id: "20301", name: "김세형", sugangUrl: "https://sugang.highschool.edu/register?studentId=20301&key=sec_sh33", defaultPassword: "0301", suggestedMajorGroup: "engineering" },
  { id: "20302", name: "박서연", sugangUrl: "https://sugang.highschool.edu/register?studentId=20302&key=sec_sy21", defaultPassword: "0302", suggestedMajorGroup: "education" },
  { id: "20303", name: "박세은", sugangUrl: "https://sugang.highschool.edu/register?studentId=20303&key=sec_se89", defaultPassword: "0303", suggestedMajorGroup: "medical" },
  { id: "20304", name: "안지우", sugangUrl: "https://sugang.highschool.edu/register?studentId=20304&key=sec_jw62", defaultPassword: "0304", suggestedMajorGroup: "humanities" },
  { id: "20305", name: "이연수", sugangUrl: "https://sugang.highschool.edu/register?studentId=20305&key=sec_ys50", defaultPassword: "0305", suggestedMajorGroup: "business_econ" },
  { id: "20306", name: "임소정", sugangUrl: "https://sugang.highschool.edu/register?studentId=20306&key=sec_sj71", defaultPassword: "0306", suggestedMajorGroup: "natural_science" },

  // 4반
  { id: "20401", name: "강채민", sugangUrl: "https://sugang.highschool.edu/register?studentId=20401&key=sec_cm92", defaultPassword: "0401", suggestedMajorGroup: "engineering" },
  { id: "20402", name: "고민정", sugangUrl: "https://sugang.highschool.edu/register?studentId=20402&key=sec_mj41", defaultPassword: "0402", suggestedMajorGroup: "business_econ" },
  { id: "20403", name: "공서연", sugangUrl: "https://sugang.highschool.edu/register?studentId=20403&key=sec_sy38", defaultPassword: "0403", suggestedMajorGroup: "medical" },

  // 5반
  { id: "20501", name: "김나윤", sugangUrl: "https://sugang.highschool.edu/register?studentId=20501&key=sec_ny55", defaultPassword: "0501", suggestedMajorGroup: "medical" },
  { id: "20502", name: "김시은", sugangUrl: "https://sugang.highschool.edu/register?studentId=20502&key=sec_se21", defaultPassword: "0502", suggestedMajorGroup: "humanities" },
  { id: "20503", name: "김유나", sugangUrl: "https://sugang.highschool.edu/register?studentId=20503&key=sec_yn99", defaultPassword: "0503", suggestedMajorGroup: "business_econ" }
];

export function needsSocialScienceReview(id: string): boolean {
  if (!id) return false;
  const classNum = id.substring(0, 3);
  if (["201", "202", "203", "204"].includes(classNum)) {
    return true;
  }
  
  const reviewRequiredIds = new Set([
    // Class 5
    "20512", "20514", "20522", "20524", "20527", "20528", "20529", "20530", "20531",
    // Class 6
    "20601", "20602", "20603", "20605", "20607", "20608", "20609", "20610", "20611", "20614", "20616", "20617", "20626", "20627", "20630",
    // Class 7
    "20703", "20707", "20708", "20711", "20716", "20718", "20722", "20725",
    // Class 8
    "20804", "20805", "20810", "20812", "20813", "20816", "20818", "20825",
    // Class 9
    "20901", "20902", "20904", "20906", "20910", "20911", "20912", "20916", "20917", "20918", "20920", "20924",
    // Class 10
    "21014", "21015", "21018",
    // Class 11
    "21102", "21108", "21112", "21115", "21118", "21124", "21125", "21126", "21130",
    // Class 12
    "21201", "21202", "21205", "21206", "21207", "21208", "21209", "21211", "21212", "21214", "21215", "21216", "21217", "21225", "21227", "21229",
    // Class 13
    "21301", "21302", "21303", "21304", "21305", "21307", "21308", "21309", "21310", "21311", "21312", "21313", "21314", "21316", "21317", "21319", "21320", "21321", "21322", "21323", "21324", "21325", "21326", "21328", "21329", "21330"
  ]);

  return reviewRequiredIds.has(id);
}

