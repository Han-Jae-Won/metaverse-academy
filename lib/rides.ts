"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Cars, trains and ships you can ride. Models are in components/scene/carModels.ts, trainModels.ts and shipModels.ts. */
export type CarKind = "sedan" | "taxi" | "bus" | "sports" | "police" | "fire" | "camper" | "truck";
export type TrainKind = "regular" | "ktx" | "steam" | "metro" | "freight" | "tour";
export type ShipKind = "ferry" | "cruise" | "speedboat" | "yacht" | "pirate" | "tug";
type Info<K> = { id: K; name: string; emoji: string };

export const CARS: Info<CarKind>[] = [
  { id: "sedan", name: "승용차", emoji: "🚗" },
  { id: "taxi", name: "택시", emoji: "🚕" },
  { id: "bus", name: "버스", emoji: "🚌" },
  { id: "sports", name: "스포츠카", emoji: "🏎️" },
  { id: "police", name: "경찰차", emoji: "🚓" },
  { id: "fire", name: "소방차", emoji: "🚒" },
  { id: "camper", name: "캠핑카", emoji: "🚐" },
  { id: "truck", name: "트럭", emoji: "🚚" },
];
export const TRAINS: Info<TrainKind>[] = [
  { id: "regular", name: "일반 기차", emoji: "🚆" },
  { id: "ktx", name: "고속열차", emoji: "🚄" },
  { id: "steam", name: "증기기관차", emoji: "🚂" },
  { id: "metro", name: "지하철", emoji: "🚇" },
  { id: "freight", name: "화물열차", emoji: "🛤️" },
  { id: "tour", name: "꼬마 관광열차", emoji: "🚋" },
];
export const SHIPS: Info<ShipKind>[] = [
  { id: "ferry", name: "여객선", emoji: "⛴️" },
  { id: "cruise", name: "크루즈", emoji: "🛳️" },
  { id: "speedboat", name: "쾌속정", emoji: "🚤" },
  { id: "yacht", name: "요트", emoji: "⛵" },
  { id: "pirate", name: "해적선", emoji: "🏴‍☠️" },
  { id: "tug", name: "통통배", emoji: "🛥️" },
];

type State = {
  /** null: a different one every time. */
  car: CarKind | null;
  train: TrainKind | null;
  ship: ShipKind | null;
  setCar: (car: CarKind | null) => void;
  setTrain: (train: TrainKind | null) => void;
  setShip: (ship: ShipKind | null) => void;
};
export const useRides = create<State>()(
  persist(
    (set) => ({
      car: null,
      train: null,
      ship: null,
      setCar: (car) => set({ car }),
      setTrain: (train) => set({ train }),
      setShip: (ship) => set({ ship }),
    }),
    {
      name: "metaverse-academy-rides-v1",
      partialize: (s) => ({ car: s.car, train: s.train, ship: s.ship }),
    },
  ),
);

/** Any of the list except the one that came last. */
export function another<K>(list: Info<K>[], last: K | null, rnd = Math.random): K {
  const rest = list.filter((v) => v.id !== last);
  return rest[Math.floor(rnd() * rest.length)].id;
}

/** What is being ridden now, or was ridden last. */
export const riding: { car: CarKind | null; train: TrainKind | null; ship: ShipKind | null } = {
  car: null,
  train: null,
  ship: null,
};
/** Call when setting off. Returns the vehicle to announce. */
export function board(mode: "car" | "train" | "ship") {
  const mine = useRides.getState();
  if (mode === "car") {
    riding.car = CARS.find((c) => c.id === mine.car)?.id ?? another(CARS, riding.car);
    return CARS.find((c) => c.id === riding.car)!;
  }
  if (mode === "ship") {
    riding.ship = SHIPS.find((s) => s.id === mine.ship)?.id ?? another(SHIPS, riding.ship);
    return SHIPS.find((s) => s.id === riding.ship)!;
  }
  riding.train = TRAINS.find((t) => t.id === mine.train)?.id ?? another(TRAINS, riding.train);
  return TRAINS.find((t) => t.id === riding.train)!;
}
