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
  tiger: { clue: { en: "It is a big orange cat with black stripes.", ko: "검은 줄무늬가 있는 커다란 주황색 고양잇과 동물이에요." }, others: ["lion", "zebra", "panda"], say: { en: "The tiger is strong.", ko: "호랑이는 힘이 세요." } },
  hippo: { clue: { en: "It has a huge mouth, and it rests in the water.", ko: "입이 아주 크고 물속에서 쉬어요." }, others: ["giraffe", "lion", "koala"], say: { en: "The hippo is in the water.", ko: "하마가 물속에 있어요." } },
  kangaroo: { clue: { en: "It hops, and it carries its baby in a pouch.", ko: "깡충깡충 뛰고 아기를 주머니에 넣고 다녀요." }, others: ["rabbit", "monkey", "zebra"], say: { en: "The kangaroo can hop.", ko: "캥거루는 깡충 뛸 수 있어요." } },
  koala: { clue: { en: "It is gray, and it sleeps in a tree almost all day.", ko: "회색이고 거의 하루 종일 나무에서 자요." }, others: ["elephant", "monkey", "hippo"], say: { en: "The koala is sleepy.", ko: "코알라는 졸려요." } },
  crocodile: { clue: { en: "It has a long mouth with many sharp teeth.", ko: "긴 입에 날카로운 이빨이 많아요." }, others: ["flamingo", "rabbit", "elephant"], say: { en: "The crocodile has big teeth.", ko: "악어는 이빨이 커요." } },
  seal: { clue: { en: "It has flippers and whiskers, and it swims in cold water.", ko: "지느러미발과 수염이 있고 차가운 물에서 헤엄쳐요." }, others: ["crocodile", "koala", "flamingo"], say: { en: "The seal likes fish.", ko: "물범은 물고기를 좋아해요." } },
  cheetah: { clue: { en: "It has black spots, and it runs very fast.", ko: "검은 점무늬가 있고 아주 빨리 달려요." }, others: ["tiger", "elephant", "koala"], say: { en: "The cheetah is so fast!", ko: "치타는 정말 빨라요!" } },
  rhino: { clue: { en: "It has thick gray skin and horns on its nose.", ko: "피부가 두꺼운 회색이고 코에 뿔이 있어요." }, others: ["hippo", "giraffe", "monkey"], say: { en: "The rhino has a big horn.", ko: "코뿔소는 뿔이 커요." } },
  gorilla: { clue: { en: "It is a big black ape, and it beats its chest.", ko: "커다란 검은 유인원이고 가슴을 두드려요." }, others: ["wolf", "lion", "flamingo"], say: { en: "The gorilla is very strong.", ko: "고릴라는 힘이 아주 세요." } },
  wolf: { clue: { en: "It looks like a big dog, and it howls at night.", ko: "커다란 개처럼 생겼고 밤에 길게 울어요." }, others: ["gorilla", "rhino", "rabbit"], say: { en: "The wolf is howling.", ko: "늑대가 울고 있어요." } },
};

/** The clue as a question for the review monsters, with names in place of pictures. */
export function zooQuiz(id: AnimalKind, nameOf: (id: AnimalKind) => string): QuizQuestion {
  const c = ZOO_CARDS[id];
  return { q: `동물원에서 들은 문장이에요. 어떤 동물일까요?\n${c.clue.en}`, choices: [id, ...c.others].map(nameOf), answer: 0, explain: `${c.clue.en} = ${c.clue.ko}` };
}
