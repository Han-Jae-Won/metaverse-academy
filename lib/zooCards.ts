import type { AnimalKind } from "./animals";
import type { QuizQuestion } from "./courses/types";

/** Observation cards: hear the name, find the animal a sentence describes, say a line. One card for each animal in the zoo. */
export type ZooCard = {
  /** Describes this animal and none of `others`. */
  clue: { en: string; ko: string };
  /** The other pictures on the card. */
  others: [AnimalKind, AnimalKind, AnimalKind];
  say: { en: string; ko: string };
};
/** Once for each animal, and once for the whole set. */
export const CARD_REWARD = 8;
export const CARDS_BONUS = 30;

export const ZOO_CARDS: Record<AnimalKind, ZooCard> = {
  lion: { clue: { en: "It has a big mane around its face.", ko: "얼굴 둘레에 커다란 갈기가 있어요." }, others: ["bear", "zebra", "monkey"], say: { en: "I see a lion.", ko: "사자가 보여요." } },
  elephant: { clue: { en: "It has a long trunk and big ears.", ko: "코가 길고 귀가 커요." }, others: ["rabbit", "giraffe", "bear"], say: { en: "The elephant is very big.", ko: "코끼리는 아주 커요." } },
  giraffe: { clue: { en: "It has a very long neck.", ko: "목이 아주 길어요." }, others: ["panda", "lion", "elephant"], say: { en: "The giraffe is so tall!", ko: "기린은 키가 정말 커요!" } },
  panda: { clue: { en: "It is black and white, and it eats bamboo.", ko: "검은색과 흰색이고 대나무를 먹어요." }, others: ["zebra", "penguin", "bear"], say: { en: "The panda is eating.", ko: "판다가 먹고 있어요." } },
  penguin: { clue: { en: "It is a bird, but it can't fly.", ko: "새인데 날지 못해요." }, others: ["flamingo", "panda", "rabbit"], say: { en: "The penguin can swim.", ko: "펭귄은 헤엄칠 수 있어요." } },
  monkey: { clue: { en: "It climbs trees with its hands and feet.", ko: "손과 발로 나무를 타요." }, others: ["elephant", "zebra", "penguin"], say: { en: "The monkey likes bananas.", ko: "원숭이는 바나나를 좋아해요." } },
  zebra: { clue: { en: "It looks like a horse with stripes.", ko: "줄무늬가 있는 말처럼 생겼어요." }, others: ["panda", "giraffe", "lion"], say: { en: "The zebra has stripes.", ko: "얼룩말은 줄무늬가 있어요." } },
  rabbit: { clue: { en: "It is small, and it has long ears.", ko: "몸이 작고 귀가 길어요." }, others: ["elephant", "bear", "penguin"], say: { en: "The rabbit can jump.", ko: "토끼는 뛸 수 있어요." } },
  bear: { clue: { en: "It is big and brown, and it sleeps all winter.", ko: "몸집이 크고 갈색이며 겨울 내내 자요." }, others: ["panda", "monkey", "flamingo"], say: { en: "The bear is sleeping.", ko: "곰이 자고 있어요." } },
  flamingo: { clue: { en: "It is a pink bird with long legs.", ko: "다리가 긴 분홍색 새예요." }, others: ["penguin", "giraffe", "rabbit"], say: { en: "The flamingo is pink.", ko: "플라밍고는 분홍색이에요." } },
};

/** The clue as a question for the review monsters, with names in place of pictures. */
export function zooQuiz(id: AnimalKind, nameOf: (id: AnimalKind) => string): QuizQuestion {
  const c = ZOO_CARDS[id];
  return { q: `동물원에서 들은 문장이에요. 어떤 동물일까요?\n${c.clue.en}`, choices: [id, ...c.others].map(nameOf), answer: 0, explain: `${c.clue.en} = ${c.clue.ko}` };
}
