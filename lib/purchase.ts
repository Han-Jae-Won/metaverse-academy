/**
 * The one rule for spending coins. Prices stay with the things they belong to
 * (lib/shop.ts, lib/room.ts, lib/band.ts, lib/postcard.ts, lib/labScience.ts).
 */
export type Wallet = { coins: number; owned: string[] };

/** How many coins are missing; 0 when there are enough. */
export const shortBy = (coins: number, price: number) => Math.max(0, price - coins);

export const shortMessage = (short: number, tip = "강의, 게임, 보물찾기로 모아 봐요!") => `코인이 ${short}개 모자라요. ${tip}`;

/**
 * The wallet after buying, or null when there are not enough coins.
 * `id` is kept for good, and paying twice for it is impossible; null is for things that get used up, like seeds.
 */
export function settle({ coins, owned }: Wallet, id: string | null, price: number): Wallet | null {
  if (id !== null && owned.includes(id)) return { coins, owned };
  if (shortBy(coins, price)) return null;
  return { coins: coins - price, owned: id === null ? owned : [...owned, id] };
}
