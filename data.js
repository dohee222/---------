// ─── Parties ───────────────────────────────────────────────────────────────
const PARTIES = {
  PPP:  { key:'PPP',  name:'국민의힘',      color:'#E61E2B', bg:'rgba(230,30,43,0.18)'  },
  DP:   { key:'DP',   name:'더불어민주당',   color:'#004EA2', bg:'rgba(0,78,162,0.18)'   },
  RP:   { key:'RP',   name:'조국혁신당',     color:'#7B2B9B', bg:'rgba(123,43,155,0.18)' },
  REF:  { key:'REF',  name:'개혁신당',       color:'#FF6B00', bg:'rgba(255,107,0,0.18)'  },
  IND:  { key:'IND',  name:'무소속',         color:'#6B7280', bg:'rgba(107,114,128,0.18)'},
};

// ─── Korea bubble map positions (SVG viewBox 300×430) ──────────────────────
const MAP_POSITIONS = {
  seoul:     { x:132, y:80,  r:17, label:'서울'  },
  incheon:   { x:98,  y:88,  r:16, label:'인천'  },
  gyeonggi:  { x:128, y:118, r:40, label:'경기'  },
  gangwon:   { x:205, y:88,  r:34, label:'강원'  },
  chungnam:  { x:88,  y:175, r:28, label:'충남'  },
  sejong:    { x:133, y:168, r:13, label:'세종'  },
  daejeon:   { x:134, y:192, r:15, label:'대전'  },
  chungbuk:  { x:172, y:168, r:27, label:'충북'  },
  gyeongbuk: { x:228, y:182, r:40, label:'경북'  },
  jeonbuk:   { x:95,  y:238, r:30, label:'전북'  },
  daegu:     { x:215, y:240, r:18, label:'대구'  },
  jeonnam:   { x:100, y:298, r:36, label:'전남'  },
  gwangju:   { x:116, y:280, r:15, label:'광주'  },
  gyeongnam: { x:215, y:292, r:35, label:'경남'  },
  ulsan:     { x:255, y:262, r:16, label:'울산'  },
  busan:     { x:250, y:298, r:18, label:'부산'  },
  jeju:      { x:118, y:375, r:24, label:'제주'  },
};

// ─── Helper: make candidate ─────────────────────────────────────────────────
function c(no, name, party, age, gender, votes, votePct, status, edu, career, pledges) {
  return { no, name, party, age, gender, votes, votePct, status, profile:{ edu, career }, pledges };
}

// ─── All 17 regions ─────────────────────────────────────────────────────────
const REGIONS = [
  {
    id:'seoul', name:'서울', fullName:'서울특별시', mapKey:'seoul',
    totalVoters:8312456, countingPct:88.5,
    candidates:[
      c(1,'이민혁','PPP',62,'남',2156789,47.2,'leading',
        '서울대 법학','전 행정부시장, 前 국회의원 3선',
        [{cat:'교통',txt:'지하철 요금 단계적 인하 및 신규 노선 확대'},
         {cat:'경제',txt:'스타트업 육성 펀드 1조 원 조성'},
         {cat:'복지',txt:'무상 어린이집 확대 및 돌봄 사각지대 해소'}]),
      c(2,'박서연','DP',55,'여',1987654,43.5,'trailing',
        '연세대 경제학','前 국회의원, 서울시 경제정책실장',
        [{cat:'주거',txt:'공공임대주택 10만 호 추가 공급'},
         {cat:'교육',txt:'공공 돌봄 학원 전 자치구 운영'},
         {cat:'환경',txt:'2030 탄소중립 실현 로드맵'}]),
      c(3,'정재현','RP',48,'남',421234,9.3,'trailing',
        '고려대 정치외교학','前 시민단체 대표, 국회의원 보좌관',
        [{cat:'경제',txt:'재벌 개혁 및 중소기업 상생 지원'},
         {cat:'복지',txt:'기본소득 시범 도입'}]),
    ]
  },
  {
    id:'busan', name:'부산', fullName:'부산광역시', mapKey:'busan',
    totalVoters:2876543, countingPct:91.2,
    candidates:[
      c(1,'강준호','PPP',60,'남',876543,58.3,'winning',
        '부산대 경영학','前 국회의원, 부산시 기획실장',
        [{cat:'경제',txt:'가덕도 신공항 조기 개항 지원'},
         {cat:'관광',txt:'부산 글로벌 허브 도시 조성'}]),
      c(2,'최은지','DP',52,'여',578234,38.4,'trailing',
        '부산외대 국제학','前 국회의원',
        [{cat:'복지',txt:'청년 주거 지원 확대'},
         {cat:'환경',txt:'해양환경 보호 강화'}]),
    ]
  },
  {
    id:'daegu', name:'대구', fullName:'대구광역시', mapKey:'daegu',
    totalVoters:1923456, countingPct:85.3,
    candidates:[
      c(1,'윤성훈','PPP',64,'남',723456,67.4,'winning',
        '영남대 행정학','前 대구시 행정부시장',
        [{cat:'경제',txt:'대구 AI 산업 클러스터 조성'},
         {cat:'교통',txt:'대구~경북 광역교통망 확충'}]),
      c(2,'김미경','DP',50,'여',295678,27.5,'trailing',
        '계명대 사회복지학','前 구의원',
        [{cat:'복지',txt:'대구형 복지 허브 구축'}]),
    ]
  },
  {
    id:'incheon', name:'인천', fullName:'인천광역시', mapKey:'incheon',
    totalVoters:2456789, countingPct:79.8,
    candidates:[
      c(1,'오재민','PPP',58,'남',712345,51.8,'leading',
        '인하대 경제학','前 인천시 정무부시장',
        [{cat:'경제',txt:'인천 국제물류허브 경쟁력 강화'},
         {cat:'교통',txt:'GTX-B 노선 2027년 개통 지원'}]),
      c(2,'이수정','DP',54,'여',612345,44.5,'trailing',
        '서울대 행정학','前 국회의원',
        [{cat:'주거',txt:'인천 원도심 재생 사업 확대'},
         {cat:'교육',txt:'인천형 교육 혁신 모델'}]),
    ]
  },
  {
    id:'gwangju', name:'광주', fullName:'광주광역시', mapKey:'gwangju',
    totalVoters:1134567, countingPct:93.1,
    candidates:[
      c(1,'강기범','DP',57,'남',456789,68.9,'winning',
        '전남대 법학','前 광주시 경제부시장',
        [{cat:'경제',txt:'광주형 일자리 모델 확산'},
         {cat:'문화',txt:'5·18 기념문화 세계화'}]),
      c(2,'박철호','PPP',61,'남',156789,23.6,'trailing',
        '조선대 행정학','前 구청장',
        [{cat:'교통',txt:'광주 도시철도 2호선 조기 완공'}]),
    ]
  },
  {
    id:'daejeon', name:'대전', fullName:'대전광역시', mapKey:'daejeon',
    totalVoters:1156789, countingPct:82.6,
    candidates:[
      c(1,'홍석준','PPP',59,'남',378956,56.2,'leading',
        '충남대 공학','前 대전시 경제과학부시장',
        [{cat:'경제',txt:'대전 과학도시 브랜드 강화'},
         {cat:'교통',txt:'도심 트램 조기 완공'}]),
      c(2,'김태영','DP',53,'남',268754,39.9,'trailing',
        '연세대 경제학','前 국회의원',
        [{cat:'복지',txt:'청년 취업 지원 강화'}]),
    ]
  },
  {
    id:'ulsan', name:'울산', fullName:'울산광역시', mapKey:'ulsan',
    totalVoters:892345, countingPct:87.4,
    candidates:[
      c(1,'장성민','PPP',56,'남',298765,59.3,'leading',
        '울산대 경제학','前 울산시 경제부시장',
        [{cat:'경제',txt:'전기차·배터리 산업 클러스터 조성'},
         {cat:'환경',txt:'탄소중립 제조업 전환 지원'}]),
      c(2,'박상민','DP',51,'남',189234,37.5,'trailing',
        '한양대 행정학','前 구의원',
        [{cat:'복지',txt:'노동자 복지 강화'}]),
    ]
  },
  {
    id:'sejong', name:'세종', fullName:'세종특별자치시', mapKey:'sejong',
    totalVoters:398765, countingPct:74.2,
    candidates:[
      c(1,'이정우','PPP',54,'남',112345,52.1,'leading',
        '서울대 행정학','前 세종시 정책기획관',
        [{cat:'교통',txt:'BRT 노선 확대 및 자율주행 도입'},
         {cat:'교육',txt:'행복도시 교육환경 개선'}]),
      c(2,'임서현','DP',49,'여',96234,44.7,'trailing',
        '고려대 도시계획학','前 국회의원 보좌관',
        [{cat:'주거',txt:'세종 2단계 주거지 신속 공급'}]),
    ]
  },
  {
    id:'gyeonggi', name:'경기', fullName:'경기도', mapKey:'gyeonggi',
    totalVoters:11234567, countingPct:76.3,
    candidates:[
      c(1,'최원철','DP',61,'남',2876543,46.8,'leading',
        '서울대 경제학','前 경기도 경제부지사',
        [{cat:'교통',txt:'GTX 노선 전 시·군 확대'},
         {cat:'경제',txt:'경기북부 특별자치도 추진'},
         {cat:'복지',txt:'경기도형 기본주택 3만 호 공급'}]),
      c(2,'김용석','PPP',58,'남',2712345,44.1,'trailing',
        '연세대 법학','前 국회의원 4선',
        [{cat:'경제',txt:'반도체 클러스터 경기 유치'},
         {cat:'교육',txt:'공교육 경쟁력 강화'}]),
    ]
  },
  {
    id:'gangwon', name:'강원', fullName:'강원특별자치도', mapKey:'gangwon',
    totalVoters:1345678, countingPct:89.7,
    candidates:[
      c(1,'박동현','PPP',60,'남',467890,60.8,'winning',
        '강원대 행정학','前 강원도 기획조정실장',
        [{cat:'관광',txt:'강원 동계스포츠 관광 활성화'},
         {cat:'경제',txt:'2024 동계청소년올림픽 유산 활용'}]),
      c(2,'이하은','DP',55,'여',278654,36.2,'trailing',
        '한국외대 국제학','前 도의원',
        [{cat:'복지',txt:'강원 의료 취약 지역 지원'}]),
    ]
  },
  {
    id:'chungbuk', name:'충북', fullName:'충청북도', mapKey:'chungbuk',
    totalVoters:1256789, countingPct:83.5,
    candidates:[
      c(1,'전성호','PPP',63,'남',389456,54.2,'leading',
        '충북대 행정학','前 충북도 행정부지사',
        [{cat:'경제',txt:'충북 반도체 산업 생태계 구축'},
         {cat:'교통',txt:'충청권 광역철도망 조기 완공'}]),
      c(2,'박명수','DP',57,'남',298765,41.6,'trailing',
        '서원대 경제학','前 국회의원',
        [{cat:'농업',txt:'청년 농업인 정착 지원 확대'}]),
    ]
  },
  {
    id:'chungnam', name:'충남', fullName:'충청남도', mapKey:'chungnam',
    totalVoters:1789456, countingPct:80.1,
    candidates:[
      c(1,'김동준','PPP',61,'남',567890,55.8,'leading',
        '공주대 행정학','前 충남도 경제부지사',
        [{cat:'경제',txt:'내포신도시 발전 계획 추진'},
         {cat:'환경',txt:'서해안 해양관광 활성화'}]),
      c(2,'이재현','DP',54,'남',412345,40.5,'trailing',
        '한밭대 경영학','前 국회의원',
        [{cat:'농업',txt:'충남 농촌 활성화 종합계획'}]),
    ]
  },
  {
    id:'jeonbuk', name:'전북', fullName:'전북특별자치도', mapKey:'jeonbuk',
    totalVoters:1456789, countingPct:90.3,
    candidates:[
      c(1,'오준석','DP',62,'남',567890,66.2,'winning',
        '전북대 법학','前 전북도 행정부지사',
        [{cat:'경제',txt:'전북 새만금 개발 가속화'},
         {cat:'농업',txt:'스마트 농업 혁신 클러스터 조성'}]),
      c(2,'이도형','PPP',57,'남',201234,23.5,'trailing',
        '원광대 경영학','前 군의원',
        [{cat:'교통',txt:'전북 고속도로 확충'}]),
    ]
  },
  {
    id:'jeonnam', name:'전남', fullName:'전라남도', mapKey:'jeonnam',
    totalVoters:1534678, countingPct:92.8,
    candidates:[
      c(1,'박영록','DP',64,'남',612345,71.4,'winning',
        '전남대 행정학','前 전남도 경제부지사',
        [{cat:'에너지',txt:'전남 해상풍력 글로벌 거점 조성'},
         {cat:'관광',txt:'남해안 블루이코노미 개발'}]),
      c(2,'최선희','PPP',53,'여',196789,22.9,'trailing',
        '순천대 경제학','前 도의원',
        [{cat:'농업',txt:'청정 전남 브랜드 강화'}]),
    ]
  },
  {
    id:'gyeongbuk', name:'경북', fullName:'경상북도', mapKey:'gyeongbuk',
    totalVoters:2134567, countingPct:86.9,
    candidates:[
      c(1,'이철수','PPP',65,'남',812345,68.3,'winning',
        '경북대 법학','前 경북도 행정부지사',
        [{cat:'경제',txt:'경북 원자력 에너지 산업 거점 조성'},
         {cat:'교통',txt:'TK 광역철도 추진'}]),
      c(2,'문재영','DP',54,'남',267890,22.5,'trailing',
        '안동대 경영학','前 국회의원',
        [{cat:'문화',txt:'안동 세계문화유산 관광 활성화'}]),
    ]
  },
  {
    id:'gyeongnam', name:'경남', fullName:'경상남도', mapKey:'gyeongnam',
    totalVoters:2678945, countingPct:84.7,
    candidates:[
      c(1,'박완희','PPP',60,'남',867890,56.4,'leading',
        '경상대 행정학','前 경남도 기획관리실장',
        [{cat:'경제',txt:'창원 방산·항공 산업 클러스터 육성'},
         {cat:'교통',txt:'남부내륙고속철도 조기 완공 지원'}]),
      c(2,'김희연','DP',56,'여',612345,39.8,'trailing',
        '경남대 사회학','前 국회의원',
        [{cat:'복지',txt:'경남 복지 사각지대 해소'}]),
    ]
  },
  {
    id:'jeju', name:'제주', fullName:'제주특별자치도', mapKey:'jeju',
    totalVoters:567890, countingPct:88.2,
    candidates:[
      c(1,'고영호','DP',57,'남',198765,61.2,'winning',
        '제주대 관광학','前 제주도 문화관광부지사',
        [{cat:'관광',txt:'제주 관광 질적 성장 전환'},
         {cat:'환경',txt:'제주 탄소중립 섬 실현'}]),
      c(2,'강민수','PPP',62,'남',112345,34.6,'trailing',
        '연세대 경제학','前 국회의원',
        [{cat:'교통',txt:'제주 제2공항 조기 완공 지원'}]),
    ]
  },
];

// ─── Historical comparison data ──────────────────────────────────────────────
const HISTORICAL = [
  { election:'제7회(2018)', PPP:2, DP:14, others:1 },
  { election:'제8회(2022)', PPP:12, DP:5, others:0 },
  { election:'제9회(2026)', PPP:8, DP:8, others:1 },
];

// ─── Mock news ───────────────────────────────────────────────────────────────
const NEWS = [
  { id:1, title:'개표 70% 시점, 여야 초박빙… 경기·인천 결과에 주목', source:'연합뉴스', time:'20:45', category:'속보', summary:'현재까지 개표 결과 국민의힘과 더불어민주당이 각 8석씩 팽팽히 맞서고 있는 가운데, 경기·인천의 최종 결과에 이목이 집중되고 있다.' },
  { id:2, title:'수도권 3곳 초접전… 이민혁·박서연 득표율 차 3.7%p', source:'KBS', time:'20:32', category:'속보', summary:'서울·인천·경기 모두 5%p 이내 초접전 양상을 보이며 막판까지 결과를 예측하기 어려운 상황이다.' },
  { id:3, title:'경남·충남 국민의힘 우세 확정… 영남권 결집 뚜렷', source:'MBC', time:'20:18', category:'분석', summary:'영남권에서는 국민의힘이 강세를 보이며 부산·경북·경남에서 확실한 우위를 점하고 있다.' },
  { id:4, title:'전남·전북·광주 더불어민주당 대세 흔들리지 않아', source:'SBS', time:'20:05', category:'속보', summary:'호남권 3개 지역에서 더불어민주당 후보들이 60% 이상의 득표율로 압도적 우세를 보이고 있다.' },
  { id:5, title:'조국혁신당, 수도권 3자 구도로 캐스팅보트 가능성', source:'JTBC', time:'19:52', category:'분석', summary:'조국혁신당 후보들이 서울·경기에서 10% 내외를 득표하며 초접전 지역에서 캐스팅보트 역할을 할 가능성이 제기되고 있다.' },
  { id:6, title:'역대 최저 투표율 탈피? 오후 6시 기준 38.2%', source:'YTN', time:'18:00', category:'투표율', summary:'오후 6시 기준 전국 투표율은 38.2%로 집계됐으며, 사전투표 포함 시 최종 투표율은 52% 내외로 예측된다.' },
];

const ANALYSIS = [
  { id:1, title:'수도권 표심의 변화: 2022년 대비 무엇이 달랐나', author:'이정훈 (한국정치학회)', date:'2026-06-05', summary:'이번 선거에서 수도권은 2022년과는 사뭇 다른 양상을 보였다. 물가, 주거, 청년 일자리 등 민생 의제가 표심을 좌우한 것으로 분석된다.' },
  { id:2, title:'호남 고정표 vs 영남 결집: 지역주의는 여전한가', author:'박지수 (서울대 사회학과)', date:'2026-06-05', summary:'제9회 지방선거에서도 지역 기반 투표 성향은 뚜렷했지만, 20~30대를 중심으로 탈지역주의 투표 행태가 증가하는 추세가 관찰됐다.' },
];
