/** Words that keep coming up in English news, with the meaning they usually have there. */
const WORDS: Record<string, string> = {
  according: "~에 따르면", agree: "동의하다", agreement: "합의", aid: "도움, 원조", airport: "공항", ancient: "아주 오래된", announce: "발표하다", artist: "예술가", astronaut: "우주 비행사", athlete: "운동선수", audience: "관객", author: "작가", award: "상",
  ban: "금지하다", billion: "10억", border: "국경", bridge: "다리", budget: "예산", business: "사업", campaign: "캠페인", capital: "수도", celebrate: "축하하다", century: "세기, 100년", championship: "선수권 대회", charity: "자선 단체", choir: "합창단", citizen: "시민", climate: "기후", coast: "해안", collapse: "무너지다", company: "회사", composer: "작곡가", concern: "걱정", council: "의회", countryside: "시골", crew: "승무원", customer: "손님", cyclone: "사이클론",
  damage: "피해", data: "자료", decade: "10년", decision: "결정", defeat: "이기다, 패배", delay: "미루다", demand: "요구, 수요", desert: "사막", device: "기기", dinosaur: "공룡", disaster: "재난", discover: "발견하다", disease: "병", disrupt: "방해하다", drought: "가뭄",
  earthquake: "지진", economic: "경제의", economy: "경제", election: "선거", electricity: "전기", emergency: "비상 상황", emperor: "황제", energy: "에너지", engineer: "기술자", environment: "환경", evidence: "증거", exhibition: "전시회", expert: "전문가", explorer: "탐험가",
  factory: "공장", famous: "유명한", festival: "축제", flight: "비행, 항공편", flood: "홍수", forecast: "예보", foreign: "외국의", forest: "숲", fossil: "화석", founded: "세워진", freedom: "자유", fuel: "연료", future: "미래",
  galaxy: "은하", glacier: "빙하", global: "전 세계의", goal: "목표, 골", government: "정부", growth: "성장", habitat: "서식지", harbour: "항구", health: "건강", heatwave: "폭염", historic: "역사적인", hospital: "병원", hurricane: "허리케인",
  increase: "늘다, 증가", independence: "독립", industry: "산업", influence: "영향", injure: "다치게 하다", island: "섬", invent: "발명하다", journalist: "기자", journey: "여행", judge: "판사", king: "왕", kingdom: "왕국", language: "언어", launch: "시작하다, 발사하다", law: "법", lawyer: "변호사", leader: "지도자", legal: "법의", legislation: "법안", mayor: "시장(도시 대표)", medicine: "약", million: "100만", minister: "장관", mission: "임무", moon: "달", mountain: "산", movie: "영화", museum: "박물관", musician: "음악가",
  nation: "나라", native: "토박이의", northeast: "북동쪽", novel: "소설", nuclear: "핵의, 원자력의", ocean: "바다", official: "공무원, 공식적인", opera: "오페라", orbit: "궤도", parliament: "의회", passenger: "승객", peace: "평화", planet: "행성", police: "경찰", politician: "정치인", pollution: "오염", population: "인구", powerful: "강력한", prayer: "기도", president: "대통령", prince: "왕자", princess: "공주", prison: "감옥", protect: "지키다", protest: "시위", publish: "펴내다", queen: "여왕",
  railway: "철도", rainforest: "열대 우림", rebel: "반란군", recover: "회복하다", refugee: "난민", release: "내놓다, 풀어 주다", religious: "종교의", remain: "남아 있다", report: "보고하다, 보도", republic: "공화국", rescue: "구조하다", researcher: "연구원", resign: "물러나다", restore: "되돌리다", rival: "경쟁자", rocket: "로켓", route: "길, 노선", royal: "왕실의",
  satellite: "위성", scientist: "과학자", season: "시즌, 계절", security: "안전, 보안", ship: "배", shortage: "부족", society: "사회", soldier: "군인", spacecraft: "우주선", species: "(생물의) 종", spokesperson: "대변인", stadium: "경기장", storm: "폭풍", success: "성공", suggest: "제안하다", support: "지지하다", surgery: "수술", survey: "조사", survive: "살아남다", tariff: "관세", telescope: "망원경", temple: "사원", theatre: "극장", thousand: "1,000", threat: "위협", tour: "투어", tournament: "대회", trade: "무역", traffic: "교통", travel: "여행", treasure: "보물", treaty: "조약", trial: "재판, 시험", trophy: "우승컵", truce: "휴전", ceasefire: "휴전",
  universe: "우주", university: "대학교", vaccine: "백신", victory: "승리", village: "마을", visitor: "방문객", volcano: "화산", volunteer: "자원봉사자", vote: "투표", warn: "경고하다", weather: "날씨", whale: "고래", wildfire: "산불", wildlife: "야생 동물", winner: "우승자", worldwide: "전 세계에", zoo: "동물원",
};

/** The dictionary form of a word in a sentence: "warns" → "warn", "discoveries" → "discovery". */
function baseOf(word: string): string | null {
  const w = word.toLowerCase();
  const forms = [w, w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/ed$/, ""), w.replace(/d$/, ""), w.replace(/ied$/, "y"), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/([a-z])\1(ed|ing)$/, "$1")];
  return forms.find((f) => Object.hasOwn(WORDS, f)) ?? null;
}

export type NewsWord = { en: string; ko: string };
/** Up to `max` useful words from a text, in the order they appear. */
export function wordsIn(text: string, max = 4): NewsWord[] {
  const out: NewsWord[] = [];
  for (const [token] of text.matchAll(/[A-Za-z]{3,}/g)) {
    const en = baseOf(token);
    if (en && !out.some((w) => w.en === en)) out.push({ en, ko: WORDS[en] });
    if (out.length === max) break;
  }
  return out;
}
