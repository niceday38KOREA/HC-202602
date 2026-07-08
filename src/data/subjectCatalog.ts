import { Subject, MajorGroup } from "../types";

export const SUBJECT_CATALOG: Subject[] = [
  // ==================== [그룹 1] 3학년 1학기 택 1 (외국어 / IT) ====================
  {
    id: "g1-china-culture",
    name: "중국 문화",
    category: "외국어",
    type: "진로선택",
    group: 1,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "중국의 대중문화, 역사, 전통 예술, 비즈니스 에티켓 등을 배우며 글로벌 다문화 이해도와 아시아 지역 소통 역량을 키우는 과목입니다.",
    recommendedMajors: ["중어중문학과", "국제학과", "외교학과", "관광경영학과", "무역학과"]
  },
  {
    id: "g1-japan-culture",
    name: "일본 문화",
    category: "외국어",
    type: "진로선택",
    group: 1,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "애니메이션, 전통 예술, 축제, 음식 문화 등 일본의 다양한 문화적 특색을 탐구하며 인접국 간 상호 이해와 글로벌 리터러시를 기릅니다.",
    recommendedMajors: ["일어일문학과", "동아시아학과", "국제통상학과", "문화콘텐츠학과", "일러스트레이션"]
  },
  {
    id: "g1-data-science",
    name: "데이터 과학",
    category: "정보",
    type: "진로선택",
    group: 1,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "데이터를 수집, 가공, 시각화하고 통계적 분석 기법을 실무 데이터셋에 응용하여 일상과 비즈니스의 합리적인 의사결정 역량을 기르는 과목입니다.",
    recommendedMajors: ["컴퓨터공학과", "통계학과", "데이터사이언스학과", "소프트웨어학과", "경영학과"]
  },

  // ==================== [그룹 2] 3학년 2학기 택 1 (외국어 / IT) ====================
  {
    id: "g2-tourism-china",
    name: "관광 중국어",
    category: "외국어",
    type: "진로선택",
    group: 2,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "관광, 호텔, 공항, 가이드 실무 현장에서 즉각적으로 사용할 수 있는 구어 회화와 중국 관광 트렌드 및 글로벌 에티켓을 익히는 실무 과목입니다.",
    recommendedMajors: ["중어중문학과", "관광경영학과", "호텔경영학과", "글로벌비즈니스학과"]
  },
  {
    id: "g2-tourism-japan",
    name: "관광 일본어",
    category: "외국어",
    type: "진로선택",
    group: 2,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "일본 여행 안내, 비행 서비스, 호텔 예약, 현지 상황 대응 회화 등 실용 비즈니스와 일상 대화에 바로 적용 가능한 실습형 과목입니다.",
    recommendedMajors: ["일어일문학과", "관광경영학과", "항공서비스학과", "호텔경영학과"]
  },
  {
    id: "g2-software-life",
    name: "소프트웨어와 생활",
    category: "정보",
    type: "진로선택",
    group: 2,
    units: 2,
    evaluationType: "3단계",
    isSuneung: false,
    description: "프로그래밍 기초 및 소프트웨어 알고리즘 설계를 배워 우리 일상의 소소하고 다양한 문제들을 혁신적 아이디어로 자동화하고 해결하는 과목입니다.",
    recommendedMajors: ["컴퓨터공학과", "소프트웨어공학과", "인공지능학과", "스마트시티학과", "로봇공학과"]
  },

  // ==================== [그룹 3] 3학년 1학기 택 7 ====================
  // 국어
  {
    id: "g3-kor-lit-video",
    name: "문학과 영상",
    category: "국어",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "고전 및 현대 소설을 연극, 영화, 뉴미디어 시각화 매체 등 영상 텍스트와 비교 분석하며 인문학적 비평 능력과 스토리텔링 크리에이션 역량을 학습합니다.",
    recommendedMajors: ["국어국문학과", "미디어커뮤니케이션학과", "영화영상학과", "문화콘텐츠학과", "예술학부"]
  },
  // 수학
  {
    id: "g3-math-calculus2",
    name: "미적분Ⅱ",
    category: "수학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "수학Ⅱ의 미적분 기초 위에 초월함수의 미적분 및 미분방정식을 더하고 다차원 좌표계에서의 면적을 계산하며 현대 공학과 기초과학 정밀 해석의 뼈대를 다집니다.",
    recommendedMajors: ["기계공학과", "전기전자공학부", "화학공학과", "물리학과", "수학과", "의예과"]
  },
  {
    id: "g3-math-geometry",
    name: "기하",
    category: "수학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "이차곡선, 평면벡터, 공간도형과 공간좌표를 깊이 있게 배우며, 3차원 공간상의 입체적인 물리 설계를 직관적이고 수치적으로 구현하는 능력의 바탕이 됩니다.",
    recommendedMajors: ["기계공학과", "전자공학과", "건축공학과", "우주항공공학과", "토목공학과"]
  },
  {
    id: "g3-math-advanced-algebra",
    name: "고급 대수",
    category: "수학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "연립일차방정식과 행렬, 벡터공간과 선형변환, 고윳값과 고유벡터 등 대학 수준의 선형대수학 기초 이론을 탐구하는 학술 지향 수학 과목입니다.",
    recommendedMajors: ["수학과", "통계학과", "데이터사이언스학과", "인공지능학과", "산업공학과"]
  },
  {
    id: "g3-math-discrete",
    name: "이산 수학",
    category: "수학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "정수론적 계산, 순서도와 순환 관계, 그래프 이론 등 디지털 연산 장치인 컴퓨터 하드웨어 및 소프트웨어 연산 작동 원리의 핵심 기초 이론을 다집니다.",
    recommendedMajors: ["컴퓨터공학과", "소프트웨어학과", "인공지능학과", "암호정보보안", "시스템공학과"]
  },
  // 영어
  {
    id: "g3-eng-reading-writing",
    name: "영어독해와 작문",
    category: "영어",
    type: "일반선택",
    group: 3,
    units: 3,
    evaluationType: "5단계+9등급",
    isSuneung: true,
    description: "세련된 글로벌 시사 지문 분석과 영문 편지, 학술 초록 등 영작문 요령을 체득하여 영어권 학술 리터러시를 다집니다.",
    recommendedMajors: ["영어영문학과", "영어교육과", "국제통상학과", "외교학과", "글로벌학과"]
  },
  {
    id: "g3-eng-advanced",
    name: "심화 영어",
    category: "영어",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "대학 원서 읽기, 전문 아카데믹 에세이 출간, 자유로운 시사 토론 기법을 배우며 전공 영역에서의 탁월한 글로벌 소통 가교 역할을 수행합니다.",
    recommendedMajors: ["영어영문학과", "국제학부", "번역학과", "호텔경영학과", "글로벌비즈니스"]
  },
  // 사회
  {
    id: "g3-soc-law",
    name: "법과 사회",
    category: "사회",
    type: "일반선택",
    group: 3,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "민법상의 생활 계약, 형법과 인권 보장, 헌법 정신과 법치주의, 노동법 상의 근로 권리 등을 배우며 현대 사회 시민으로서의 법적 지혜를 닦습니다.",
    recommendedMajors: ["법학과", "행정학과", "공공인재학과", "경찰행정학과", "사학과"]
  },
  {
    id: "g3-soc-city-future",
    name: "도시의 미래 탐구",
    category: "사회",
    type: "융합선택",
    group: 3,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "도시화와 주거 분화, 기후위기 속 스마트 에코 시티 솔루션, 젠트리피케이션, 미래 초연결 복합 공간 설계 및 거버넌스를 탐구하는 종합 사회 과학 과목입니다.",
    recommendedMajors: ["도시계획학과", "지리학과", "부동산자산관리", "건축학과", "환경조경공학"]
  },
  {
    id: "g3-soc-intl-relations",
    name: "국제관계의 이해",
    category: "사회",
    type: "융합선택",
    group: 3,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "국제연합(UN)의 한계와 평화 유지 활동, 다자간 자유 무역 협정, 기후변화 협약의 이행, 국가 간 영토 및 역사 분쟁을 통찰력 있게 분석합니다.",
    recommendedMajors: ["정치외교학과", "국제학과", "외교학과", "사학과", "미디어커뮤니케이션"]
  },
  {
    id: "g3-soc-modern-ethics",
    name: "현대 사회와 윤리",
    category: "사회",
    type: "일반선택",
    group: 3,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "생명 복제와 연명의료, 가짜 뉴스와 정보화 역기능, 자본 분배 정의 등 현대 기술 사회가 마주한 다양한 실천 윤리 쟁점을 윤리학자들의 논변으로 고찰합니다.",
    recommendedMajors: ["의예과", "생명과학과", "철학과", "윤리교육과", "간호학과", "신문방송학과"]
  },
  {
    id: "g3-soc-issue-search",
    name: "사회문제 탐구",
    category: "사회",
    type: "융합선택",
    group: 3,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "저출산 고령화, 소득 양극화, 다문화 사회 갈등 같은 실재적 사회문제를 조명하고, 모둠 소논문(R&E) 연구 보고서 도출을 통해 실천 방안을 수립하는 과목입니다.",
    recommendedMajors: ["사회학과", "사회복지학과", "행정학과", "통계학과", "도시사회학"]
  },
  // 과학
  {
    id: "g3-sci-electromagnet-quantum",
    name: "전자기와 양자",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "전기장과 자기장의 상호작용, 전자기 유도 필터, 광전 효과와 물질파, 양자 중첩과 디지털 연산 메커니즘 등 물리 이론의 현대 하이테크 응용을 학습합니다.",
    recommendedMajors: ["물리학과", "전자공학과", "반도체학과", "기계공학과", "신소재공학과", "인공지능"]
  },
  {
    id: "g3-sci-chem-world",
    name: "화학반응의 세계",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "기체 확산 분자 운동론, 엔탈피와 화학 반응 자발성, 산 염기 가역 반응, 에너지 보존 법칙을 공부하여 첨단 2차전지 배터리 전지의 기본 원리를 해독합니다.",
    recommendedMajors: ["화학공학과", "화학과", "약학과", "의예과", "나노소재공학", "신소재"]
  },
  {
    id: "g3-sci-bio-genetics",
    name: "생물의 유전",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "유전자와 뉴클레오타이드, 염색체 교차와 가계도 확률 분석, DNA 전사와 번역 조절, 분자 생물 가위 기술과 백신 플랫폼까지 생명의 비밀을 탐색합니다.",
    recommendedMajors: ["생명공학과", "의학·치의예과", "약학과", "간호학과", "식품생명공학", "수의학과"]
  },
  {
    id: "g3-sci-planet-cosmology",
    name: "행성 우주 과학",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "외계 행성 탐사 추적법, 허블 법칙과 암흑 물질 이론, 기상 인공위성 이미지 기상 판독 등 무한한 미지의 세계를 과학적 모델링과 데이터로 파헤칩니다.",
    recommendedMajors: ["천문우주학과", "기상시스템학과", "지질환경과학과", "항공우주공학과", "드론시스템"]
  },
  {
    id: "g3-sci-physics-lab",
    name: "물리학 실험",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "공학적 하드웨어 센서(MBL), 가속도 분석, 교류 회로 측정 실험을 직접 설계하여 데이터를 엑셀 처리하고 평균 오차 정규 분포 가설을 직접 검증하는 특화 실험입니다.",
    recommendedMajors: ["기계공학", "전기전자공학부", "반도체공학과", "나노소재공학", "물리"]
  },
  {
    id: "g3-sci-chemistry-lab",
    name: "화학 실험",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "미지의 물질 pH 적정 분석, 고분자 아스피린 에스테르화 화학 합성, 열화학 에너지 방출 실험을 직접 제어하고 학술 양식 보고서를 출간하는 실증 과목입니다.",
    recommendedMajors: ["화학공학과", "고분자신소재", "의학계열", "약학과", "화장품뷰티"]
  },
  {
    id: "g3-sci-bio-lab",
    name: "생명과학 실험",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "효소 활성 인자 통제, 미생물 시편 세포 분열 고배율 관찰, 전기영동 유전자 DNA 증폭 탐구, 장기 기관 해부 실습을 설계하고 검증 연구하는 과목입니다.",
    recommendedMajors: ["의예·치의예과", "약학과", "생명과학과", "생명공학", "간호학과", "수의예과"]
  },
  {
    id: "g3-sci-earth-lab",
    name: "지구과학 실험",
    category: "과학",
    type: "진로선택",
    group: 3,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "지층 편광 분석, 위성 기상 분석 시뮬레이션, 천체 관측 계측 데이터를 처리하여 천문·기후·환경 모델링 능력을 다각적으로 함양합니다.",
    recommendedMajors: ["지질공학과", "기상기후학과", "해양과학과", "천문물리", "환경건설공학"]
  },
  // 교양
  {
    id: "g3-liberal-essay",
    name: "논술",
    category: "교양",
    type: "융합선택",
    group: 3,
    units: 3,
    evaluationType: "P/F",
    isSuneung: false,
    description: "다차원 학술 텍스트 분석, 전공 융합적 가설 서술 요령, 명쾌하고 군더더기 없는 논증적 글쓰기를 연마하는 성취도 산출 없는 교양 과목입니다.",
    recommendedMajors: ["인문계열", "사회과학대학", "대입 논술 전형 대비 트랙", "사범대학"]
  },

  // ==================== [그룹 4] 3학년 2학기 택 8 ====================
  // 국어
  {
    id: "g4-kor-unmae-life",
    name: "언어생활 탐구",
    category: "국어",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "국어의 음운·형태 변화, 대중 가사와 SNS 텍스트 속 언어사회학적 분화 연구, 인공지능 자연어 언어학 적용 사례를 다각도로 공부합니다.",
    recommendedMajors: ["국어국문학과", "영어학과", "언어학과", "교육학과", "미디어"]
  },
  {
    id: "g4-kor-debate-write",
    name: "독서토론과 글쓰기",
    category: "국어",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "고전 명저를 선독하여 학술 토론을 발제하고, 찬반 세미나를 거쳐 스스로의 독립적인 비평 에세이를 집필 및 투고해 보는 의사소통 완성형 교과입니다.",
    recommendedMajors: ["인문계열 전체", "법학과", "정치외교학과", "사학과", "철학과", "교육학과"]
  },
  // 수학
  {
    id: "g4-math-stats",
    name: "실용 통계",
    category: "수학",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "여론조사 표본 추출, 스포츠 승률 가설 검정, 데이터 회귀 모델 분석 등 실무 통계 패키지와 수치 분석 기법을 실생활 시나리오에 융합 적용하는 수학입니다.",
    recommendedMajors: ["통계학과", "데이터사이언스", "경영학과", "경제학과", "의예과", "사회학과"]
  },
  {
    id: "g4-math-culture",
    name: "수학과 문화",
    category: "수학",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "수메르 행렬의 탄생부터 음악 작곡의 수학 비율, 미술 원근법 투영 기하학, 인공지능 블록체인 서명까지 수학이 주도한 문명 발달사를 흥미롭게 파헤칩니다.",
    recommendedMajors: ["수학과", "사학과", "철학과", "미술학부", "건축공학", "산업공학"]
  },
  // 영어
  {
    id: "g4-eng-reading-writing2",
    name: "심화영어독해와 작문",
    category: "영어",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "외신 영문 보도 분석, 세련된 무역 영어 메일링 기법, 학술 연구 결과에 관한 논박 영작 등 실무 최고급 아카데믹 커뮤니케이션 능력을 완성합니다.",
    recommendedMajors: ["영어영문학과", "영어교육과", "무역학과", "국제학과", "외교통상"]
  },
  {
    id: "g4-eng-world-culture",
    name: "세계 문화와 영어",
    category: "영어",
    type: "진로선택",
    group: 4,
    units: 3,
    evaluationType: "3단계",
    isSuneung: false,
    description: "다채로운 국가들의 영문 단편선 분석, 글로벌 트렌드 연설문 정독을 통해 유려한 비언어적 뉘앙스와 성숙한 세계 시민 소양을 다집니다.",
    recommendedMajors: ["국제관계학과", "영미문학", "비교문화학과", "항공관광레저"]
  },
  // 사회 (★ 과목 - 5단계 평가)
  {
    id: "g4-soc-ethics-search",
    name: "윤리문제 탐구",
    category: "사회",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "안락사, 인공지능 자율주행의 딜레마, 세대 갈등과 분배 정의 등 심도 깊은 인류 공동의 윤리적 숙제를 독서 세미나와 발표로 풀어냅니다.",
    recommendedMajors: ["윤리교육과", "의예과", "철학과", "생명공학과", "행정학", "간호학과"]
  },
  {
    id: "g4-soc-travel-geo",
    name: "여행지리",
    category: "사회",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "테마별 여행 경로 기획, 지리 정보 체계(GIS)를 접목한 로컬 기후 경관 분석, 지속 가능한 생태 관광 로드맵을 창의적으로 설계합니다.",
    recommendedMajors: ["지리학과", "관광경영학과", "도시공학과", "에코조경학", "예체능계열"]
  },
  {
    id: "g4-soc-finance-econ",
    name: "금융과 경제 생활",
    category: "사회",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "금리 변동과 부동산 채권 변동성, 세무 절차와 포트폴리오 자산 배분 전략, 소비자 신용과 소득 설계를 실무 데이터를 통해 생동감 있게 학습합니다.",
    recommendedMajors: ["경영학과", "경제학과", "세무회계학과", "금융공학과", "통계학과"]
  },
  // 과학 (★ 과목 - 5단계 평가)
  {
    id: "g4-sci-climate-change",
    name: "기후변화와 환경생태",
    category: "과학",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "해수면 상승 시나리오 수치 데이터 예측, 신재생 저탄소 에너지 기술, 종 다양성 유지와 생태 모니터링 기법을 실증적으로 연마합니다.",
    recommendedMajors: ["환경공학과", "기상청기후트랙", "에너지공학", "조경생태학", "생물과학"]
  },
  {
    id: "g4-sci-fusion-research",
    name: "융합과학탐구",
    category: "과학",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "5단계",
    isSuneung: false,
    description: "물리, 화학, 생명, 지구과학의 경계를 초월하여, 현대 기술의 꽃인 나노 바이오 헬스케어, 스마트 그리드 등의 주제를 융복합적 프로젝트로 수행합니다.",
    recommendedMajors: ["첨단융합학부", "나노신소재공학", "바이오메디컬공학", "에너지공학부"]
  },
  // 교양
  {
    id: "g4-liberal-logic",
    name: "논리와 사고",
    category: "교양",
    type: "융합선택",
    group: 4,
    units: 3,
    evaluationType: "P/F",
    isSuneung: false,
    description: "삼단논법 및 기호논리학 법칙, 알고리즘 분기 설계의 조건문 설계 등 무결점의 지적 추론 능력을 함양하는 평점 산출 없는 패스제 과목입니다.",
    recommendedMajors: ["철학과", "컴퓨터공학과", "수학과", "인공지능", "로스쿨 진학 준비"]
  }
];

export const MAJOR_GROUPS: MajorGroup[] = [
  {
    id: "engineering",
    name: "공학 계열 트랙",
    description: "기계, 반도체, 화학, 컴퓨터 등 실생활 편의와 첨단 산업 발전을 이끄는 기술 과학 인재 양성 트랙입니다.",
    exampleMajors: ["컴퓨터공학과", "기계공학과", "신소재공학과", "화학공학과", "전기전자공학과"],
    essentialSubjects: ["미적분Ⅱ", "기하", "전자기와 양자", "화학반응의 세계"],
    recommendedSubjects: ["데이터 과학", "소프트웨어와 생활", "고급 대수", "이산 수학", "물리학 실험", "화학 실험", "융합과학탐구"]
  },
  {
    id: "medical",
    name: "의학·생명 보건 트랙",
    description: "인체 생리와 항상성, 유전공학, 약리학 등 생명 건강 증진과 바이오 첨단 산업의 미래를 밝히는 트랙입니다.",
    exampleMajors: ["의예과", "약학과", "생명공학과", "간호학과", "화학과", "임상병리과"],
    essentialSubjects: ["화학반응의 세계", "생물의 유전", "생명과학 실험", "화학 실험"],
    recommendedSubjects: ["데이터 과학", "미적분Ⅱ", "현대 사회와 윤리", "생물의 유전", "윤리문제 탐구", "기후변화와 환경생태"]
  },
  {
    id: "business_econ",
    name: "경영·경제·사회과학 트랙",
    description: "기업 전략, 금융 분석, 시장 예측, 법과 행정 등 합리적인 사회 제도 설계와 데이터 경영 분석을 공부하는 트랙입니다.",
    exampleMajors: ["경영학과", "경제학과", "행정학과", "미디어커뮤니케이션학과", "정치외교학과"],
    essentialSubjects: ["법과 사회", "금융과 경제 생활", "사회문제 탐구", "실용 통계"],
    recommendedSubjects: ["데이터 과학", "도시의 미래 탐구", "국제관계의 이해", "소프트웨어와 생활", "논술"]
  },
  {
    id: "humanities",
    name: "인문·어문·교육 트랙",
    description: "언어 리터러시, 문학적 가치관 성찰, 역사적 맥락 분석과 미래 교육 혁신을 이끄는 문학·사학·철학·교육 인재 트랙입니다.",
    exampleMajors: ["국어국문학과", "영어영문학과", "사학과", "철학과", "교육학과", "초등교육과"],
    essentialSubjects: ["문학과 영상", "영어독해와 작문", "언어생활 탐구", "독서토론과 글쓰기"],
    recommendedSubjects: ["중국 문화", "관광 일본어", "국제관계의 이해", "논술", "논리와 사고"]
  },
  {
    id: "arts_sports",
    name: "예체능 실기 트랙",
    description: "음악, 미술, 디자인, 스포츠 등 창의 예술과 신체 단련, 문화 복지를 선도하는 전문 크리에이터 및 체육 트랙입니다.",
    exampleMajors: ["디자인학과", "체육학과", "작곡과", "스포츠과학과", "조형예술학과"],
    essentialSubjects: ["문학과 영상", "관광 일본어", "여행지리"],
    recommendedSubjects: ["중국 문화", "소프트웨어와 생활", "도시의 미래 탐구", "논리와 사고"]
  }
];
