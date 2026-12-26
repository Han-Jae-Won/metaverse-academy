import type { HallId } from "./halls";

export type GuestbookEntry = {
  id: string;
  name: string;
  hall: HallId;
  text: string;
  likes: number;
  createdAt: string;
};
