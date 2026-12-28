import { Check } from "lucide-react";

/** The frame of the chosen one among several cards: thick, on top of the usual `border-2`. The card also needs `relative` and a PickedMark. */
export const PICKED = "border-accent bg-accent/10 text-ink ring-2 ring-accent";

/** A tick in the corner, so the choice shows without telling colours apart. */
export function PickedMark() {
  return (
    <span aria-hidden className="absolute -right-1.5 -top-1.5 z-[1] flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-accent text-white">
      <Check size={14} strokeWidth={4} />
    </span>
  );
}
