import type { Landmark } from "./landmarks";

/**
 * The 51 countries and territories that the landmarks stand in, for the travel information hall.
 * Nothing here changes from week to week: weather, clocks and exchange rates are looked up live.
 * Entry rules and safety notices do change, so the hall links to the foreign ministry instead of repeating them.
 */
export type Country = {
  /** ISO code. Saved with the account, so never change it. */
  id: string;
  flag: string;
  name: string;
  capital: string;
  /** Of the capital. */
  at: [lat: number, lon: number];
  tz: string;
  langs: string[];
  /** A greeting: as written there, and roughly how it sounds. */
  hello: [string, string];
  money: string;
  /** Currency code, for the live rate. */
  code: string;
  food: [name: string, what: string];
  tip: string;
};

type Row = [id: string, flag: string, name: string, capital: string, lat: number, lon: number, tz: string, langs: string, hello: string, sound: string, money: string, code: string, food: string, what: string, tip: string];

const ROWS: Row[] = [
  // Asia
  ["KR", "🇰🇷", "대한민국", "서울", 37.57, 126.98, "Asia/Seoul", "한국어", "안녕하세요", "안녕하세요", "원", "KRW", "비빔밥", "밥에 나물과 고추장을 넣어 비벼 먹어요.", "집에 들어갈 때 신발을 벗어요."],
  ["JP", "🇯🇵", "일본", "도쿄", 35.68, 139.69, "Asia/Tokyo", "일본어", "こんにちは", "곤니치와", "엔", "JPY", "초밥", "식초로 간한 밥에 생선을 올려요.", "전철 안에서는 전화 통화를 하지 않아요."],
  ["CN", "🇨🇳", "중국", "베이징", 39.9, 116.4, "Asia/Shanghai", "중국어", "你好", "니하오", "위안", "CNY", "자오쯔", "고기와 채소로 속을 채운 만두예요. 설날에도 먹어요.", "음식을 가운데 놓고 여럿이 나눠 먹어요."],
  ["TW", "🇹🇼", "대만", "타이베이", 25.03, 121.57, "Asia/Taipei", "중국어", "你好", "니하오", "대만 달러", "TWD", "샤오룽바오", "얇은 피 안에 뜨거운 국물이 든 만두예요.", "지하철에서는 물도 음식도 먹지 않아요."],
  ["IN", "🇮🇳", "인도", "뉴델리", 28.61, 77.21, "Asia/Kolkata", "힌디어,영어", "नमस्ते", "나마스테", "인도 루피", "INR", "커리와 난", "향신료를 넣은 커리에 납작한 빵을 찍어 먹어요.", "가슴 앞에 두 손을 모으고 인사해요."],
  ["NP", "🇳🇵", "네팔", "카트만두", 27.72, 85.32, "Asia/Kathmandu", "네팔어", "नमस्ते", "나마스테", "네팔 루피", "NPR", "달바트", "콩 수프와 밥, 채소 반찬을 한 접시에 담아요.", "불탑은 시계 방향으로 돌아요."],
  ["KH", "🇰🇭", "캄보디아", "프놈펜", 11.56, 104.92, "Asia/Phnom_Penh", "크메르어", "សួស្តី", "수어스데이", "리엘", "KHR", "아목", "코코넛 밀크와 향신료로 부드럽게 찐 생선이에요.", "사원에서는 어깨와 무릎을 가리는 옷을 입어요."],
  ["MY", "🇲🇾", "말레이시아", "쿠알라룸푸르", 3.14, 101.69, "Asia/Kuala_Lumpur", "말레이어", "Apa khabar", "아파 카바르", "링깃", "MYR", "나시 르막", "코코넛 밀크로 지은 밥이에요.", "무언가를 가리킬 때 집게손가락 대신 엄지를 써요."],
  ["SG", "🇸🇬", "싱가포르", "싱가포르", 1.29, 103.85, "Asia/Singapore", "영어,중국어,말레이어,타밀어", "Hello", "헬로", "싱가포르 달러", "SGD", "칠리크랩", "매콤달콤한 소스에 볶은 게 요리예요.", "전철에서는 음식을 먹으면 벌금을 내요."],
  ["ID", "🇮🇩", "인도네시아", "자카르타", -6.21, 106.85, "Asia/Jakarta", "인도네시아어", "Halo", "할로", "루피아", "IDR", "나시고렝", "달콤짭짤한 간장으로 볶은 밥이에요.", "물건은 오른손으로 주고받아요."],
  ["TH", "🇹🇭", "태국", "방콕", 13.76, 100.5, "Asia/Bangkok", "태국어", "สวัสดี", "사왓디", "바트", "THB", "팟타이", "새우와 땅콩을 넣어 볶은 쌀국수예요.", "귀엽다고 남의 머리를 만지면 실례예요."],
  ["MM", "🇲🇲", "미얀마", "네피도", 19.76, 96.08, "Asia/Yangon", "버마어", "မင်္ဂလာပါ", "밍글라바", "짯", "MMK", "모힝가", "생선 국물에 말아 먹는 쌀국수예요.", "절에서는 신발과 양말을 모두 벗어요."],
  ["VN", "🇻🇳", "베트남", "하노이", 21.03, 105.85, "Asia/Ho_Chi_Minh", "베트남어", "Xin chào", "신 짜오", "동", "VND", "퍼", "고기 국물에 말아 먹는 쌀국수예요.", "길에 오토바이가 아주 많으니 어른 손을 잡고 건너요."],
  ["AE", "🇦🇪", "아랍에미리트", "아부다비", 24.45, 54.38, "Asia/Dubai", "아랍어", "السلام عليكم", "앗살라무 알라이쿰", "디르함", "AED", "대추야자", "사막에서도 잘 자라는 아주 단 열매예요.", "사람을 사진에 담기 전에 꼭 먼저 물어봐요."],
  ["JO", "🇯🇴", "요르단", "암만", 31.95, 35.93, "Asia/Amman", "아랍어", "السلام عليكم", "앗살라무 알라이쿰", "요르단 디나르", "JOD", "만사프", "양고기에 요구르트 소스를 끼얹은 잔치 음식이에요.", "손님에게 차나 커피를 자주 권해요."],
  // Europe
  ["FR", "🇫🇷", "프랑스", "파리", 48.86, 2.35, "Europe/Paris", "프랑스어", "Bonjour", "봉주르", "유로", "EUR", "크루아상", "버터를 겹겹이 넣어 구운 빵이에요.", "가게에 들어가면 먼저 “봉주르” 하고 인사해요."],
  ["GB", "🇬🇧", "영국", "런던", 51.51, -0.13, "Europe/London", "영어", "Hello", "헬로", "파운드", "GBP", "피시 앤드 칩스", "생선튀김에 감자튀김을 곁들여요.", "차가 왼쪽으로 다녀요. 길을 건널 때 오른쪽부터 봐요."],
  ["IT", "🇮🇹", "이탈리아", "로마", 41.9, 12.5, "Europe/Rome", "이탈리아어", "Ciao", "차오", "유로", "EUR", "피자", "나폴리에서 유명해져 온 세계로 퍼졌어요.", "성당에 들어갈 때는 어깨와 무릎을 가려요."],
  ["ES", "🇪🇸", "스페인", "마드리드", 40.42, -3.7, "Europe/Madrid", "스페인어", "Hola", "올라", "유로", "EUR", "파에야", "넓은 팬에 해산물이나 고기를 넣어 지은 노란 밥이에요.", "저녁을 밤 9시쯤 늦게 먹어요."],
  ["DE", "🇩🇪", "독일", "베를린", 52.52, 13.41, "Europe/Berlin", "독일어", "Hallo", "할로", "유로", "EUR", "브레첼", "매듭처럼 꼬아 구운 짭짤한 빵이에요.", "빈 병을 가게에 돌려주면 보증금을 받아요."],
  ["GR", "🇬🇷", "그리스", "아테네", 37.98, 23.73, "Europe/Athens", "그리스어", "Γεια σας", "야 사스", "유로", "EUR", "수블라키", "고기를 꼬치에 꿰어 구워요.", "손바닥을 쫙 펴서 남에게 내밀면 실례예요."],
  ["RU", "🇷🇺", "러시아", "모스크바", 55.76, 37.62, "Europe/Moscow", "러시아어", "Здравствуйте", "즈드라스트부이테", "루블", "RUB", "블리니", "얇게 부친 팬케이크에 잼이나 크림을 싸 먹어요.", "꽃을 선물할 때는 홀수로 줘요."],
  ["TR", "🇹🇷", "튀르키예", "앙카라", 39.93, 32.86, "Europe/Istanbul", "튀르키예어", "Merhaba", "메르하바", "리라", "TRY", "케밥", "양념한 고기를 불에 구워요.", "모스크에 들어갈 때는 신발을 벗어요."],
  ["BE", "🇧🇪", "벨기에", "브뤼셀", 50.85, 4.35, "Europe/Brussels", "네덜란드어,프랑스어,독일어", "Bonjour", "봉주르", "유로", "EUR", "와플", "바삭하게 구워 설탕이나 과일을 올려요.", "브뤼셀의 길 이름은 두 가지 말로 적혀 있어요."],
  ["NL", "🇳🇱", "네덜란드", "암스테르담", 52.37, 4.9, "Europe/Amsterdam", "네덜란드어", "Goedendag", "후던다흐", "유로", "EUR", "스트로프바펄", "얇은 와플 두 장 사이에 시럽을 넣은 과자예요.", "자전거 길에 서 있으면 위험해요."],
  ["VA", "🇻🇦", "바티칸", "바티칸 시국", 41.9, 12.45, "Europe/Vatican", "이탈리아어,라틴어", "Buongiorno", "부온조르노", "유로", "EUR", "로마식 파스타", "나라 둘레가 모두 로마라서 로마 음식을 먹어요.", "세계에서 가장 작은 나라예요. 걸어서 둘러볼 수 있어요."],
  ["CH", "🇨🇭", "스위스", "베른", 46.95, 7.45, "Europe/Zurich", "독일어,프랑스어,이탈리아어,로만슈어", "Grüezi", "그뤼에치", "스위스 프랑", "CHF", "퐁뒤", "녹인 치즈에 빵을 찍어 먹어요.", "일요일에는 가게가 대부분 쉬어요."],
  ["PT", "🇵🇹", "포르투갈", "리스본", 38.72, -9.14, "Europe/Lisbon", "포르투갈어", "Olá", "올라", "유로", "EUR", "파스텔 드 나타", "겉은 바삭하고 속은 부드러운 에그타르트예요.", "리스본은 언덕이 많아서 편한 신발이 좋아요."],
  ["IS", "🇮🇸", "아이슬란드", "레이캬비크", 64.15, -21.94, "Atlantic/Reykjavik", "아이슬란드어", "Halló", "할로", "크로나", "ISK", "스키르", "요구르트처럼 떠먹는 걸쭉한 유제품이에요.", "온천 수영장에 들어가기 전에 꼭 비누로 씻어요."],
  // Africa
  ["EG", "🇪🇬", "이집트", "카이로", 30.04, 31.24, "Africa/Cairo", "아랍어", "السلام عليكم", "앗살라무 알라이쿰", "이집트 파운드", "EGP", "코샤리", "밥, 마카로니, 콩에 토마토소스를 얹어요.", "물건은 오른손으로 주고받아요."],
  ["MG", "🇲🇬", "마다가스카르", "안타나나리보", -18.88, 47.51, "Indian/Antananarivo", "말라가시어,프랑스어", "Salama", "살라마", "아리아리", "MGA", "로마자바", "소고기와 푸른 잎채소를 넣고 끓인 국이에요.", "조상의 무덤을 손가락으로 가리키지 않아요."],
  ["TZ", "🇹🇿", "탄자니아", "도도마", -6.16, 35.75, "Africa/Dar_es_Salaam", "스와힐리어,영어", "Jambo", "잠보", "탄자니아 실링", "TZS", "우갈리", "옥수숫가루를 되직하게 쪄서 반찬과 먹어요.", "사파리에서는 차에서 내리지 않고 조용히 봐요."],
  ["ZA", "🇿🇦", "남아프리카공화국", "프리토리아", -25.75, 28.19, "Africa/Johannesburg", "줄루어,코사어,아프리칸스어,영어", "Sawubona", "사우보나", "랜드", "ZAR", "보보티", "다진 고기 위에 달걀물을 부어 구워요.", "수도가 셋이에요. 케이프타운과 블룸폰테인도 수도예요."],
  ["ZM", "🇿🇲", "잠비아", "루사카", -15.39, 28.32, "Africa/Lusaka", "영어,냔자어,벰바어", "Muli bwanji", "물리 브완지", "콰차", "ZMW", "은시마", "옥수숫가루로 만든 떡 같은 밥이에요.", "빅토리아 폭포 가까이 가면 옷이 흠뻑 젖어요. 비옷을 챙겨요."],
  ["ML", "🇲🇱", "말리", "바마코", 12.64, -8, "Africa/Bamako", "밤바라어,프랑스어", "I ni ce", "이니체", "세파 프랑", "XOF", "티가데게나", "땅콩 소스로 끓인 고기 스튜예요.", "젠네 사람들은 해마다 함께 진흙을 발라 모스크를 고쳐요."],
  ["MA", "🇲🇦", "모로코", "라바트", 34.02, -6.84, "Africa/Casablanca", "아랍어,아마지그어", "Salam", "살람", "모로코 디르함", "MAD", "쿠스쿠스", "좁쌀처럼 작은 밀 알갱이를 쪄서 채소와 먹어요.", "손님에게 달콤한 민트차를 대접해요."],
  ["ET", "🇪🇹", "에티오피아", "아디스아바바", 9.03, 38.74, "Africa/Addis_Ababa", "암하라어", "ሰላም", "셀람", "비르", "ETB", "인제라", "새콤하고 폭신한 큰 부침개에 반찬을 싸 먹어요.", "한 해가 열세 달인 달력을 써요."],
  ["ZW", "🇿🇼", "짐바브웨", "하라레", -17.83, 31.05, "Africa/Harare", "쇼나어,은데벨레어,영어", "Mhoro", "모로", "짐바브웨 골드", "ZWG", "사자", "옥수숫가루로 만든 되직한 죽이에요. 동물 사자가 아니에요!", "고마울 때 손뼉을 가볍게 쳐요."],
  // North America
  ["US", "🇺🇸", "미국", "워싱턴 D.C.", 38.9, -77.04, "America/New_York", "영어", "Hello", "헬로", "미국 달러", "USD", "햄버거", "빵 사이에 고기와 채소를 넣어요.", "식당에서는 음식값과 따로 팁을 내요."],
  ["CA", "🇨🇦", "캐나다", "오타와", 45.42, -75.7, "America/Toronto", "영어,프랑스어", "Hello", "헬로", "캐나다 달러", "CAD", "푸틴", "감자튀김에 치즈와 고기 소스를 끼얹어요.", "물건 포장에 영어와 프랑스어가 함께 적혀 있어요."],
  ["MX", "🇲🇽", "멕시코", "멕시코시티", 19.43, -99.13, "America/Mexico_City", "스페인어", "Hola", "올라", "멕시코 페소", "MXN", "타코", "옥수수 부침에 고기와 채소를 싸 먹어요.", "밥 먹는 사람을 보면 “부엔 프로베초(맛있게 드세요)”라고 해요."],
  // South America
  ["BR", "🇧🇷", "브라질", "브라질리아", -15.79, -47.88, "America/Sao_Paulo", "포르투갈어", "Olá", "올라", "헤알", "BRL", "페이조아다", "검은콩과 고기를 푹 끓인 요리예요.", "엄지를 들면 “좋아요, 고마워요”라는 뜻이에요."],
  ["PE", "🇵🇪", "페루", "리마", -12.05, -77.04, "America/Lima", "스페인어,케추아어", "Hola", "올라", "솔", "PEN", "세비체", "생선을 레몬즙에 재워 새콤하게 먹어요.", "쿠스코처럼 높은 곳에서는 숨이 차니 천천히 걸어요."],
  ["AR", "🇦🇷", "아르헨티나", "부에노스아이레스", -34.6, -58.38, "America/Argentina/Buenos_Aires", "스페인어", "Hola", "올라", "아르헨티나 페소", "ARS", "엠파나다", "고기나 치즈로 속을 채워 구운 반달 모양 파이예요.", "친구끼리 마테차 한 잔을 돌려 마셔요."],
  ["VE", "🇻🇪", "베네수엘라", "카라카스", 10.48, -66.9, "America/Caracas", "스페인어", "Hola", "올라", "볼리바르", "VES", "아레파", "옥수숫가루로 구운 둥근 빵에 속을 채워요.", "앙헬 폭포는 깊은 숲속에 있어서 배를 타고 가요."],
  ["BO", "🇧🇴", "볼리비아", "수크레", -19.03, -65.26, "America/La_Paz", "스페인어,케추아어,아이마라어", "Hola", "올라", "볼리비아노", "BOB", "살테냐", "국물이 든 구운 만두예요.", "헌법에 적힌 수도는 수크레이고, 정부는 라파스에 있어요."],
  ["EC", "🇪🇨", "에콰도르", "키토", -0.18, -78.47, "America/Guayaquil", "스페인어,케추아어", "Hola", "올라", "미국 달러", "USD", "로크로", "감자와 치즈로 끓인 수프예요.", "갈라파고스에서는 동물과 2m 떨어져서 봐요."],
  ["CL", "🇨🇱", "칠레", "산티아고", -33.45, -70.67, "America/Santiago", "스페인어", "Hola", "올라", "칠레 페소", "CLP", "파스텔 데 초클로", "다진 고기 위에 으깬 옥수수를 덮어 구워요.", "이스터섬의 모아이는 눈으로만 봐요. 만지면 안 돼요."],
  // Oceania
  ["AU", "🇦🇺", "호주", "캔버라", -35.28, 149.13, "Australia/Sydney", "영어", "G'day", "그다이", "호주 달러", "AUD", "미트파이", "고기로 속을 채운 손바닥만 한 파이예요.", "햇볕이 아주 강해서 모자와 선크림을 꼭 챙겨요."],
  ["NZ", "🇳🇿", "뉴질랜드", "웰링턴", -41.29, 174.78, "Pacific/Auckland", "영어,마오리어", "Kia ora", "키아 오라", "뉴질랜드 달러", "NZD", "항이", "땅속에 뜨거운 돌을 넣고 익힌 마오리 음식이에요.", "마오리 사람들은 코와 이마를 맞대고 인사해요."],
  ["PF", "🇵🇫", "프랑스령 폴리네시아", "파페에테", -17.54, -149.57, "Pacific/Tahiti", "프랑스어,타히티어", "Ia ora na", "이아 오라 나", "퍼시픽 프랑", "XPF", "푸아송 크뤼", "생선을 라임즙과 코코넛 밀크에 버무려요.", "바닷속 산호를 밟거나 가져가지 않아요."],
];

export const COUNTRIES: Country[] = ROWS.map(([id, flag, name, capital, lat, lon, tz, langs, hello, sound, money, code, food, what, tip]) => ({
  id, flag, name, capital, at: [lat, lon], tz, langs: langs.split(","), hello: [hello, sound], money, code, food: [food, what], tip,
}));

export const countryOf = (id: string) => COUNTRIES.find((c) => c.id === id);

/** Whether a landmark stands there. One on a border ("캐나다·미국 국경") belongs to both. */
export const standsIn = (l: Pick<Landmark, "flag" | "city">, c: Country) => l.flag === c.flag || l.city.split(" ")[0].split("·").includes(c.name);

const SEOUL: Country["at"] = [37.57, 126.98];
/** Straight-line distance over the globe, in km. */
export function kmBetween(a: Country["at"], b: Country["at"] = SEOUL) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * rad) / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(((b[1] - a[1]) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Minutes a time zone is ahead of UTC at `now`; daylight saving included. */
function offset(tz: string, now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(now).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(now.getTime() / 60000) * 60000) / 60000);
}
/** Minutes a time zone is ahead of Seoul; negative when it is behind. */
export const minutesAhead = (tz: string, now = new Date()) => offset(tz, now) - offset("Asia/Seoul", now);
/** "한국보다 8시간 느려요" */
export function timeGap(tz: string, now = new Date()) {
  const d = minutesAhead(tz, now);
  if (!d) return "한국과 시각이 같아요";
  const [h, m] = [Math.floor(Math.abs(d) / 60), Math.abs(d) % 60];
  return `한국보다 ${[h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" ")} ${d < 0 ? "느려요" : "빨라요"}`;
}

export type CountryQuiz = { prompt: string; options: string[]; answer: number; explain: string };

/** One question about the country. Wrong answers are never right there too, such as a greeting in a language people also speak. */
export function countryQuiz(c: Country, rnd: () => number = Math.random): CountryQuiz {
  const kind = c.capital.startsWith(c.name) ? "hello" : (["capital", "hello", "food"] as const)[Math.floor(rnd() * 3)];
  const show = (x: Country) => (kind === "capital" ? x.capital : kind === "food" ? x.food[0] : `${x.hello[0]} (${x.hello[1]})`);
  const seen = new Set([kind === "hello" ? c.hello[1] : show(c)]);
  const wrong = shuffle(COUNTRIES, rnd).filter((x) => {
    const key = kind === "hello" ? x.hello[1] : show(x);
    if (x.id === c.id || seen.has(key) || (kind === "hello" && x.langs.some((l) => c.langs.includes(l)))) return false;
    seen.add(key);
    return true;
  });
  const options = shuffle([c, ...wrong.slice(0, 2)], rnd);
  return {
    prompt: { capital: `${c.name}의 수도는 어디일까요?`, hello: `${c.name}에서는 어떻게 인사할까요?`, food: `${c.name}에서 맛볼 음식은 무엇일까요?` }[kind],
    options: options.map(show),
    answer: options.indexOf(c),
    explain: { capital: `${c.name}의 수도는 ${c.capital}!`, hello: `${c.hello[0]}, 소리는 “${c.hello[1]}”에 가까워요.`, food: `${c.food[0]}: ${c.food[1]}` }[kind],
  };
}

export function shuffle<T>(list: T[], rnd: () => number = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
