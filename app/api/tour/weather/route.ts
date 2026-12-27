import { NextResponse } from "next/server";
import { capitalWeather } from "@/lib/tour-weather";

export async function GET() {
  try {
    return NextResponse.json(await capitalWeather(), { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
  } catch (e) {
    console.error("tour weather", e);
    return NextResponse.json({ error: "지금은 날씨를 가져오지 못했어요." }, { status: 502 });
  }
}
