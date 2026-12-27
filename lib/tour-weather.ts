import "server-only";
import { COUNTRIES } from "./countries";
import { skyOf, wmo } from "./feeds";
import type { CityWeather } from "./lifeQuestions";

/** Weather now in every capital of the travel information hall, by country id. One request for all, kept for half an hour. */
export async function capitalWeather(): Promise<Record<string, CityWeather>> {
  const lat = COUNTRIES.map((c) => c.at[0]).join(",");
  const lon = COUNTRIES.map((c) => c.at[1]).join(",");
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`, {
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 1800 },
  });
  if (!res.ok) throw new Error(`open-meteo ${res.status}`);
  const data = (await res.json()) as { current: { temperature_2m: number; weather_code: number } }[];
  return Object.fromEntries(
    data.map((d, i) => {
      const c = COUNTRIES[i];
      const [icon, word] = wmo(d.current.weather_code);
      const temp = Math.round(d.current.temperature_2m);
      return [c.id, { city: c.capital, flag: c.flag, temp, sky: skyOf(d.current.weather_code), badge: `${icon} ${temp}° ${word}` }];
    }),
  );
}
