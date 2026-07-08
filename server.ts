import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { DEFAULT_STUDENT_LIST, StudentInfo } from "./src/data/studentList";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Simple File Database
const DB_FILE = path.join(process.cwd(), "students_db.json");
const ADMIN_CONFIG_FILE = path.join(process.cwd(), "admin_config.json");

let students: StudentInfo[] = [];
let adminPassword = "admin1234"; // Default admin password

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      students = JSON.parse(data);
      console.log(`Loaded ${students.length} students from DB file.`);
      
      // Auto-synchronize or enrich the existing database with the official oldId mappings from the PDF
      const hasOldId = students.length > 0 && students[0].oldId !== undefined;
      if (!hasOldId || students.length !== DEFAULT_STUDENT_LIST.length) {
        console.log("Synchronizing student database with official PDF mapping (including oldId)...");
        // Maintain viewedAt/password if they exist, but update IDs and oldIds to match PDF
        const mergedStudents = DEFAULT_STUDENT_LIST.map(defStudent => {
          const existing = students.find(s => s.name === defStudent.name && (s.id === defStudent.id || s.oldId === defStudent.oldId));
          return {
            ...defStudent,
            password: existing?.password || defStudent.password,
            viewedAt: existing?.viewedAt || defStudent.viewedAt
          };
        });
        students = mergedStudents;
        saveDB();
      }
    } else {
      students = [...DEFAULT_STUDENT_LIST];
      saveDB();
      console.log(`Created new DB file with ${students.length} default students.`);
    }

    if (fs.existsSync(ADMIN_CONFIG_FILE)) {
      const config = JSON.parse(fs.readFileSync(ADMIN_CONFIG_FILE, "utf-8"));
      adminPassword = config.adminPassword || "admin1234";
    } else {
      fs.writeFileSync(ADMIN_CONFIG_FILE, JSON.stringify({ adminPassword }), "utf-8");
    }
  } catch (err) {
    console.error("Error reading DB:", err);
    students = [...DEFAULT_STUDENT_LIST];
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(students, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing DB:", err);
  }
}

function saveAdminConfig() {
  try {
    fs.writeFileSync(ADMIN_CONFIG_FILE, JSON.stringify({ adminPassword }, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving admin config:", err);
  }
}

// Initial DB Load
loadDB();

// --- Student Authentication APIs ---

// 1. Check Student ID Status (registered vs unregistered)
app.post("/api/student/check-status", (req: Request, res: Response) => {
  const { id, name } = req.body;
  if (!id || !name) {
    return res.status(400).json({ error: "학번과 이름을 모두 입력해주세요." });
  }

  // Exact lookup (strip whitespace)
  const targetId = String(id).trim();
  const targetName = String(name).trim();

  // Find by New Student ID or Name
  const student = students.find(s => s.id === targetId && s.name === targetName);
  if (!student) {
    return res.status(404).json({ error: "일치하는 학생 정보를 찾을 수 없습니다. 학번과 이름을 다시 확인해 주세요." });
  }

  res.json({
    exists: true,
    id: student.id,
    name: student.name,
    // Always mark as registered so we go straight to the login step where they enter their old ID as password
    isRegistered: true
  });
});

// 2. Register Password (Bypassed in dual-ID mode, kept for compatibility)
app.post("/api/student/register-password", (req: Request, res: Response) => {
  const { id, name, password } = req.body;
  if (!id || !name || !password) {
    return res.status(400).json({ error: "학번, 이름, 사용할 비밀번호를 모두 입력해주세요." });
  }

  const targetId = String(id).trim();
  const targetName = String(name).trim();

  const studentIndex = students.findIndex(s => s.id === targetId && s.name === targetName);
  if (studentIndex === -1) {
    return res.status(404).json({ error: "일치하는 학생 정보를 찾을 수 없습니다." });
  }

  students[studentIndex].password = String(password).trim();
  students[studentIndex].viewedAt = new Date().toISOString();
  saveDB();

  res.json({
    success: true,
    message: "비밀번호가 성공적으로 등록되었습니다."
  });
});

// 3. Student Login (Verifies New Student ID + Old Student ID as password)
app.post("/api/student/login", (req: Request, res: Response) => {
  const { id, name, password } = req.body;
  if (!id || !name || !password) {
    return res.status(400).json({ error: "학번, 이름, 구학번을 모두 입력해주세요." });
  }

  const targetId = String(id).trim();
  const targetName = String(name).trim();
  const targetPwd = String(password).trim();

  const studentIndex = students.findIndex(s => s.id === targetId && s.name === targetName);
  if (studentIndex === -1) {
    return res.status(404).json({ error: "학번 또는 이름이 일치하지 않습니다. 다시 입력해 주십시오." });
  }

  const student = students[studentIndex];
  
  // The 'password' acts as the 구학번 (Old Student ID).
  const correctOldId = student.oldId ? String(student.oldId).trim() : "";
  
  const isMatch = (targetPwd === correctOldId) || (student.password && targetPwd === String(student.password).trim());
  if (!isMatch) {
    return res.status(401).json({ error: "구학번이 일치하지 않습니다. 본인의 구학번(5자리)을 올바르게 입력해 주세요." });
  }

  // Update viewed status if not set
  if (!student.viewedAt) {
    students[studentIndex].viewedAt = new Date().toISOString();
    saveDB();
  }

  res.json({
    success: true,
    student: {
      id: student.id,
      name: student.name,
      url: student.url,
      viewedAt: student.viewedAt
    }
  });
});

// --- Admin Portal APIs ---

// Helper auth middleware/check
const verifyAdminToken = (req: Request, res: Response, next: any) => {
  const authHeader = req.headers.authorization;
  if (authHeader === `Bearer ${adminPassword}`) {
    return next();
  }
  return res.status(401).json({ error: "어드민 인증에 실패했습니다." });
};

// 1. Admin Login
app.post("/api/admin/login", (req: Request, res: Response) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: "비밀번호를 입력해주세요." });
  }

  if (String(password).trim() === adminPassword) {
    res.json({
      success: true,
      token: adminPassword
    });
  } else {
    res.status(401).json({ error: "비밀번호가 일치하지 않습니다." });
  }
});

// 2. Change Admin Password
app.post("/api/admin/change-password", verifyAdminToken, (req: Request, res: Response) => {
  const { newPassword } = req.body;
  if (!newPassword || String(newPassword).trim().length < 4) {
    return res.status(400).json({ error: "새 비밀번호는 최소 4자 이상이어야 합니다." });
  }

  adminPassword = String(newPassword).trim();
  saveAdminConfig();
  res.json({ success: true, message: "관리자 비밀번호가 성공적으로 변경되었습니다." });
});

// 3. Get Student List
app.get("/api/admin/students", verifyAdminToken, (req: Request, res: Response) => {
  res.json({ students });
});

// 4. Update Student
app.post("/api/admin/update-student", verifyAdminToken, (req: Request, res: Response) => {
  const { id, name, url } = req.body;
  if (!id || !name || !url) {
    return res.status(400).json({ error: "학번, 이름, 개별 URL은 필수 입력 사항입니다." });
  }

  const targetId = String(id).trim();
  const studentIndex = students.findIndex(s => s.id === targetId);

  if (studentIndex === -1) {
    // Create new
    const newStudent: StudentInfo = { id: targetId, name: String(name).trim(), url: String(url).trim() };
    students.push(newStudent);
  } else {
    // Edit existing
    students[studentIndex].name = String(name).trim();
    students[studentIndex].url = String(url).trim();
  }

  saveDB();
  res.json({ success: true, message: "학생 정보가 저장되었습니다." });
});

// 5. Reset Student Password
app.post("/api/admin/reset-password", verifyAdminToken, (req: Request, res: Response) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: "학번이 지정되지 않았습니다." });
  }

  const studentIndex = students.findIndex(s => s.id === String(id).trim());
  if (studentIndex === -1) {
    return res.status(404).json({ error: "학생을 찾을 수 없습니다." });
  }

  students[studentIndex].password = undefined;
  students[studentIndex].viewedAt = undefined;
  saveDB();

  res.json({ success: true, message: "비밀번호 및 조회 이력이 성공적으로 초기화되었습니다." });
});

// 6. Delete Student
app.post("/api/admin/delete-student", verifyAdminToken, (req: Request, res: Response) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: "학번이 지정되지 않았습니다." });
  }

  const prevLen = students.length;
  students = students.filter(s => s.id !== String(id).trim());

  if (students.length === prevLen) {
    return res.status(404).json({ error: "삭제할 학생 정보를 찾지 못했습니다." });
  }

  saveDB();
  res.json({ success: true, message: "학생 정보가 성공적으로 삭제되었습니다." });
});

// 7. Bulk Upload (TSV or CSV style or JSON structure)
app.post("/api/admin/bulk-upload", verifyAdminToken, (req: Request, res: Response) => {
  const { list } = req.body; // Array of { id, name, url }
  if (!Array.isArray(list)) {
    return res.status(400).json({ error: "올바르지 않은 양식의 리스트입니다." });
  }

  let updateCount = 0;
  let insertCount = 0;

  list.forEach((item: any) => {
    if (!item.id || !item.name || !item.url) return;

    const targetId = String(item.id).trim();
    const targetName = String(item.name).trim();
    const targetUrl = String(item.url).trim();

    const idx = students.findIndex(s => s.id === targetId);
    if (idx !== -1) {
      students[idx].name = targetName;
      students[idx].url = targetUrl;
      updateCount++;
    } else {
      students.push({
        id: targetId,
        name: targetName,
        url: targetUrl
      });
      insertCount++;
    }
  });

  saveDB();
  res.json({
    success: true,
    message: `일괄 업로드가 완료되었습니다. (새로 등록: ${insertCount}명, 기존 정보 갱신: ${updateCount}명)`
  });
});

// 8. Reset All Passwords (Danger!)
app.post("/api/admin/reset-all", verifyAdminToken, (req: Request, res: Response) => {
  students.forEach(s => {
    s.password = undefined;
    s.viewedAt = undefined;
  });
  saveDB();
  res.json({ success: true, message: "모든 학생의 비밀번호 및 조회 로그가 완전히 초기화되었습니다." });
});


// --- Gemini Academic / Counseling APIs ---

// 1. Analyze curriculum plan
app.post("/api/gemini/analyze-curriculum", async (req: Request, res: Response) => {
  if (!ai) {
    return res.status(500).json({ 
      error: "Gemini API key is not configured. Please configure it in the Secrets panel." 
    });
  }

  const { major, careerInterest, plannedSubjects } = req.body;

  if (!major) {
    return res.status(400).json({ error: "희망 전공이 지정되지 않았습니다." });
  }

  try {
    const prompt = `고등학교 교육과정 선택 전문가로서, 다음 학생이 3학년 때 이수하려는 과목 선택(수강신청 계획)에 대한 '수강신청 PR 가이드라인'과 '과목별 수강 전략 보고서'를 아주 긍정적고 고무적이며 실천하기 쉽게 작성해 주세요. 
학생부종합전형의 수치적 평가나 등수를 가르는 적합도 점수가 아닌, 이 학생이 선택한 과목들이 어떤 학업적 시너지를 내는지 홍보(PR)하고 학습 가이드를 제공하는 데 집중해 주십시오.

[학생 정보]
- 희망 학과/전공: ${major}
- 학생 진로 및 세부 관심사: ${careerInterest || "지정되지 않음"}
- 선택 계획 과목: ${plannedSubjects && plannedSubjects.length > 0 ? plannedSubjects.join(", ") : "선택과목 없음"}

다음 JSON 형식 스키마에 정확히 맞추어 결과를 한국어로 출력하세요:
{
  "suitabilityScore": 100, // 0~100 정수 (선택 과목들이 교육과정 이수 조건 및 선택 트랙에 얼마나 모범적이고 알맞게 조화를 이루는지 나타내는 이수 완성도 점수)
  "evaluationSummary": "선택 과목 구성이 완벽히 조화를 이루는 것에 대한 칭찬 및 수강신청 PR 한마디",
  "strengths": ["선택한 과목 조합이 지닌 가장 뛰어난 학업적 강점 및 역량 PR 포인트 1", "학업 역량 PR 포인트 2"],
  "weaknesses": ["선택 과목을 학습할 때 미리 대비하거나 겨울방학 중 선수학습이 추천되는 학습 보완점 1", "학습 보완점 2"],
  "recommendedAdditions": [
    { "name": "추천과목명", "reason": "이 과목을 수강하면 본인의 목표를 위해 추가적으로 어필할 수 있는 학업적 역량 및 학습 방향" }
  ],
  "learningDirections": ["수강 중 실제 교과 탐구활동에서 다루면 나의 학업 열정을 풍부하게 보여줄 수 있는 추천 탐구활동 주제 1", "추천 탐구활동 주제 2"],
  "gradeStrategyAdvice": "이 선택 과목들의 내신 학습 요령, 공부 꿀팁 및 효과적인 수강 시간표 관리 조언"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["suitabilityScore", "evaluationSummary", "strengths", "weaknesses", "recommendedAdditions", "learningDirections", "gradeStrategyAdvice"],
          properties: {
            suitabilityScore: { type: Type.INTEGER, description: "Curriculum major suitability score" },
            evaluationSummary: { type: Type.STRING, description: "Detailed high-quality professional summary of suitability" },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of curriculum strengths"
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of curriculum core gaps"
            },
            recommendedAdditions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "reason"],
                properties: {
                  name: { type: Type.STRING, description: "Name of the recommended elective" },
                  reason: { type: Type.STRING, description: "Detailed academic rationale" }
                }
              },
              description: "Suggested subjects that are missing or highly beneficial"
            },
            learningDirections: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Suggested student-record (SeTeuk) academic research topics and ideas"
            },
            gradeStrategyAdvice: { type: Type.STRING, description: "Strategic academic survival tips regarding grading curve and exam focus" }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    const report = JSON.parse(text.trim());
    res.json(report);
  } catch (err: any) {
    console.error("Analysis API Error:", err);
    res.status(500).json({ error: "과목 진단에 실패했습니다: " + err.message });
  }
});

// 2. Expert Consultation Chat
app.post("/api/gemini/chat", async (req: Request, res: Response) => {
  if (!ai) {
    return res.status(500).json({ 
      error: "Gemini API key is not configured. Please configure it in the Secrets panel." 
    });
  }

  const { history, message, major, plannedSubjects } = req.body;

  try {
    const contextPrompt = `너는 고등학교 교육과정 선택 전문가(수석 입학사정관 및 진로진학 부장교사 경력 20년)이자 AI 교육과정 설계 상담사야.
학생이 자신의 희망 전공과 진로 목표에 알맞은 일반선택, 진로선택, 융합선택 과목을 설계하고, 효율적인 대입 전략을 짤 수 있도록 깊이 있고 따뜻한 조언을 해줘.
현재 한국의 고등학교 교육과정 구조(공통, 일반선택, 진로선택, 융합선택 및 고교학점제)와 대학별 학생부종합전형 핵심 평가 역량(학업역량, 진로역량, 공동체역량)을 완전히 숙지하고 있어야 해.

[학생 현재 정보]
- 목표 전공/학과: ${major || "아직 고민 중"}
- 선택 계획한 과목: ${plannedSubjects && plannedSubjects.length > 0 ? plannedSubjects.join(", ") : "아직 선택하지 않음"}

답변 작성 지침:
1. 현실적인 고등학교 교육과정 과목명들을 정확하게 언급하며 연계 방안을 알려줘.
2. 학생부 세특 기록 관점(어떤 자율 탐구를 기획하면 좋은지 등)에서 과목 학습 방향을 귀띔해줘.
3. 내신 성적 등급 계산에 대한 부담감이나 진로 변경에 따른 과목 재설계 고민에 공감하고 실질적인 대안(공동교육과정, 독서 활동 등)을 제시해줘.
4. 존댓말로 품격 있고 신뢰감이 느껴지며 다정하게 대답해줘. 가독성을 위해 마크다운 문법(굵은 글씨, 글머리 기호)을 적절하게 써줘.`;

    const chatHistoryFormatted = (history || []).map((h: any) => ({
      role: h.role === "user" ? "user" as const : "model" as const,
      parts: [{ text: h.content }]
    }));

    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: contextPrompt,
      },
      history: chatHistoryFormatted
    });

    const response = await chat.sendMessage({ message: message });
    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Chat API Error:", err);
    res.status(500).json({ error: "상담 과정 중 오류가 발생했습니다: " + err.message });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
