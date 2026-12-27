import type { Sky } from "./lifeQuestions";

const SKY: Record<Sky, [en: string, ko: string]> = {
  clear: ["It's clear in", "맑아요"],
  cloud: ["It's cloudy in", "흐려요"],
  fog: ["It's foggy in", "안개가 꼈어요"],
  rain: ["It's raining in", "비가 와요"],
  snow: ["It's snowing in", "눈이 와요"],
  storm: ["There's a thunderstorm in", "천둥 번개가 쳐요"],
};

/** Today's weather as one would say it. */
export function weatherTalk(city: string, en: string, sky: Sky, temp: number) {
  const degrees = `${temp < 0 ? "minus " : ""}${Math.abs(temp)} degree${Math.abs(temp) === 1 ? "" : "s"}`;
  return { en: `${SKY[sky][0]} ${en}. It's ${degrees}.`, ko: `${city}, 지금 ${SKY[sky][1]}. ${temp < 0 ? "영하 " : ""}${Math.abs(temp)}도예요.` };
}

/** The Korean grades for fine dust (PM2.5, µg/m³). */
export function dustGrade(pm25: number): { word: string; face: string } {
  if (pm25 <= 15) return { word: "좋음", face: "😀" };
  if (pm25 <= 35) return { word: "보통", face: "🙂" };
  if (pm25 <= 75) return { word: "나쁨", face: "😷" };
  return { word: "매우 나쁨", face: "🤢" };
}
