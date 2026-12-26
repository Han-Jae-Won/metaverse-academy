import { settle, shortBy, shortMessage } from "../purchase";
import type { Money } from "./saved";

export type WalletActions = {
  addCoins: (n: number, reason?: string) => void;
  /** Pays for something, or says how many coins are missing. `id` null: used up, so it can be bought again. */
  buy: (id: string | null, price: number) => boolean;
};

type Get = () => Money & { showToast: (msg: string) => void };

/** `set` takes only this part's fields, so a change here can't touch progress or looks. */
export const walletActions = (set: (change: Partial<Money>) => void, get: Get): WalletActions => ({
  addCoins: (n, reason) => {
    set({ coins: get().coins + n });
    if (reason) get().showToast(`🪙 +${n} ${reason}`);
  },
  buy: (id, price) => {
    const { coins, owned, showToast } = get();
    const after = settle({ coins, owned }, id, price);
    if (after) set(after);
    else showToast(shortMessage(shortBy(coins, price)));
    return !!after;
  },
});
