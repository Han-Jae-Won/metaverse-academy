"use client";

import { CARS, SHIPS, TRAINS, useRides } from "@/lib/rides";

/** Choose the train, ship and car for your trips. */
export function RidePicker({ trains, ships = false }: { trains: boolean; ships?: boolean }) {
  const { car, train, ship, setCar, setTrain, setShip } = useRides();
  return (
    <section className="mb-4 rounded-2xl bg-slate-50 p-4">
      {trains && (
        <div className="mb-3">
          <Row title="🚆 탈 기차" note="아시아, 유럽 갈 때" list={TRAINS} value={train} onPick={setTrain} />
        </div>
      )}
      {ships && (
        <div className="mb-3">
          <Row title="🚢 탈 배" note="바다 건너 다른 섬 갈 때" list={SHIPS} value={ship} onPick={setShip} />
        </div>
      )}
      <Row title="🚗 탈 자동차" note="같은 섬 안에서" list={CARS} value={car} onPick={setCar} />
    </section>
  );
}

function Row<K extends string>({ title, note, list, value, onPick }: { title: string; note: string; list: { id: K; name: string; emoji: string }[]; value: K | null; onPick: (k: K | null) => void }) {
  const chip = (id: K | null, label: string) => (
    <button
      key={id ?? "any"}
      onClick={() => onPick(id)}
      aria-pressed={value === id}
      className={`min-h-9 whitespace-nowrap rounded-full px-3 text-sm font-semibold pointer-coarse:min-h-11 ${value === id ? "bg-ink text-white" : "bg-white text-slate-700 shadow-sm hover:bg-slate-100"}`}
    >
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={title}>
      <h3 className="mb-2 font-bold text-ink">
        {title} <span className="text-xs font-medium text-slate-500">{note}</span>
      </h3>
      <div className="flex flex-wrap gap-1.5 max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1">
        {chip(null, "🎲 매번 다르게")}
        {list.map((v) => chip(v.id, `${v.emoji} ${v.name}`))}
      </div>
    </div>
  );
}
