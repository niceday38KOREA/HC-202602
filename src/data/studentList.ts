import { STUDENT_ID_MAP } from "./studentIdMap";

export interface StudentInfo {
  id: string; // 신학번 (e.g. "20101")
  name: string; // 이름 (e.g. "김담희")
  url: string; // 개인별 수강신청 주소
  oldId?: string; // 구학번 (e.g. "10821")
  password?: string; // 로그인 확인을 위한 비밀번호 (구학번)
  viewedAt?: string; // 최초 조회 시간
}

export const DEFAULT_STUDENT_LIST: StudentInfo[] = Object.values(STUDENT_ID_MAP).map(student => {
  const cleanName = student.name.trim();
  const token = `auth_${student.newId}`;
  return {
    id: student.newId,
    name: cleanName,
    oldId: student.oldId,
    url: `https://sugang.school.hs.kr/apply?studentId=${student.newId}&token=${token}`
  };
});
