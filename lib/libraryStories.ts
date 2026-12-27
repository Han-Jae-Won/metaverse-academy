/**
 * The reading room of the library: twelve old stories, told again for this site in Korean and in English.
 * Every original is long out of copyright, and the words here are our own, not taken from a translation.
 * Nothing here depends on the browser, so scripts/library.test.mjs can read every page.
 *
 * To add a story, add one block to STORIES. The first option of a question is the right one; `order` is in the right order.
 */
export type ShelfId = "aesop" | "korea" | "world";
export type StoryPage = { ko: string; en: string };
export type StoryQuestion = {
  /** Found in the text, worked out from it, or the meaning of a word in it. */
  kind: "fact" | "why" | "word";
  q: string;
  options: [string, string, string, string];
  why: string;
};
export type LibraryStory = {
  id: string;
  shelf: ShelfId;
  title: string;
  en: string;
  /** Where the story comes from. */
  from: string;
  emoji: string;
  /** Cloth colour of the cover, dark enough for white letters. */
  cover: string;
  minutes: number;
  pages: StoryPage[];
  order: [string, string, string, string];
  questions: StoryQuestion[];
  /** Something to talk about. There is no right answer. */
  think: string;
};

export const SHELVES: { id: ShelfId; name: string; line: string }[] = [
  { id: "aesop", name: "이솝 우화", line: "짧고 쉬운 이야기" },
  { id: "korea", name: "우리 옛이야기", line: "할머니가 들려주던 이야기" },
  { id: "world", name: "세계 명작", line: "조금 긴 이야기" },
];

export const KIND_NAME: Record<StoryQuestion["kind"], string> = { fact: "내용 찾기", why: "까닭 생각하기", word: "낱말 뜻" };

const p = (ko: string, en: string): StoryPage => ({ ko, en });
const q = (kind: StoryQuestion["kind"], text: string, options: StoryQuestion["options"], why: string): StoryQuestion => ({ kind, q: text, options, why });

export const STORIES: LibraryStory[] = [
  /* ---------------- Aesop ---------------- */
  {
    id: "crow",
    shelf: "aesop",
    title: "까마귀와 물병",
    en: "The Crow and the Jug",
    from: "이솝 우화",
    emoji: "🐦‍⬛",
    cover: "#33526b",
    minutes: 2,
    pages: [
      p("비가 오지 않는 여름이었어요. 까마귀는 목이 말라 하루 종일 물을 찾아다녔어요.", "It was a summer without rain. A thirsty crow looked for water all day."),
      p("그러다 마당에 놓인 물병을 보았어요. 안을 들여다보니 바닥에 물이 조금 남아 있었어요.", "Then it saw a jug in a yard. There was a little water at the bottom."),
      p("까마귀는 부리를 넣어 보았지만 물에 닿지 않았어요. 물병은 목이 길고 좁았거든요. 밀어서 넘어뜨리려고 해도 너무 무거웠어요.", "The crow put its beak in, but it could not reach the water. The neck of the jug was long and narrow. It tried to push the jug over, but the jug was too heavy."),
      p("까마귀는 잠시 가만히 생각했어요. 그리고 작은 돌을 하나 물어다 물병에 퐁당 떨어뜨렸어요.", "The crow stopped and thought for a while. Then it picked up a small stone and dropped it into the jug."),
      p("하나, 또 하나. 돌이 쌓일 때마다 물이 조금씩 올라왔어요.", "One stone, then another. Each time, the water rose a little."),
      p("마침내 물이 물병 입구까지 찼어요. 까마귀는 시원한 물을 실컷 마시고 날아갔어요.", "At last the water came up to the top. The crow drank all it wanted and flew away."),
    ],
    order: ["까마귀가 물을 찾아다녔어요", "부리가 물에 닿지 않았어요", "돌을 물병에 떨어뜨렸어요", "올라온 물을 마셨어요"],
    questions: [
      q("fact", "까마귀가 처음에 물을 마시지 못한 까닭은 무엇인가요?", ["물병의 목이 길고 좁아서", "물이 너무 뜨거워서", "다른 새가 막아서", "물병이 비어 있어서"], "물은 바닥에 조금 있었고, 길고 좁은 목 때문에 부리가 닿지 않았어요."),
      q("why", "돌을 넣자 물이 올라온 까닭은 무엇일까요?", ["돌이 자리를 차지해 물이 밀려 올라가서", "돌에서 물이 나와서", "비가 내려서", "물병이 점점 작아져서"], "돌이 물속에서 자리를 차지하면 물은 그만큼 위로 밀려 올라가요."),
      q("word", "‘실컷 마셨다’는 어떤 뜻인가요?", ["마시고 싶은 만큼 마음껏 마셨다", "아주 조금만 마셨다", "급하게 마시다 흘렸다", "억지로 마셨다"], "‘실컷’은 마음에 찰 만큼 한껏이라는 뜻이에요."),
    ],
    think: "힘으로 안 되던 일을 생각을 바꾸어 해낸 적이 있나요?",
  },
  {
    id: "wind",
    shelf: "aesop",
    title: "북풍과 해님",
    en: "The North Wind and the Sun",
    from: "이솝 우화",
    emoji: "🌬️",
    cover: "#a1521d",
    minutes: 2,
    pages: [
      p("북풍과 해님이 누가 더 힘이 센지 다투었어요. 북풍은 큰소리로 자기가 세상에서 제일 세다고 했어요.", "The North Wind and the Sun argued about who was stronger. The Wind said loudly that he was the strongest in the world."),
      p("그때 외투를 입은 나그네가 길을 걸어왔어요. 해님이 말했어요. “저 사람의 외투를 벗기는 쪽이 이기는 걸로 하자.”", "Just then a traveler in a coat came down the road. “Whoever can take off his coat is the winner,” said the Sun."),
      p("북풍이 먼저 나섰어요. 있는 힘을 다해 쌩쌩 바람을 불었어요.", "The Wind went first. He blew as hard as he could."),
      p("하지만 바람이 세질수록 나그네는 외투를 더 꼭 여몄어요. 북풍은 지쳐서 그만두고 말았어요.", "But the harder he blew, the tighter the traveler held his coat. At last the Wind was tired and gave up."),
      p("이번에는 해님 차례였어요. 해님은 구름 사이로 나와 따뜻한 볕을 가만가만 비추었어요.", "Now it was the Sun's turn. She came out from the clouds and shone gently."),
      p("나그네는 이마의 땀을 닦더니 외투를 벗었어요. 그리고 나무 그늘에 앉아 쉬었어요.", "The traveler wiped his face and took off his coat. Then he sat down to rest under a tree."),
    ],
    order: ["북풍과 해님이 다투었어요", "북풍이 세게 바람을 불었어요", "해님이 따뜻하게 비추었어요", "나그네가 외투를 벗었어요"],
    questions: [
      q("fact", "바람이 세지자 나그네는 어떻게 했나요?", ["외투를 더 꼭 여몄어요", "외투를 벗었어요", "집으로 돌아갔어요", "외투를 북풍에게 주었어요"], "추워진 나그네는 외투를 더 단단히 여몄어요."),
      q("why", "해님이 이긴 까닭은 무엇일까요?", ["나그네가 스스로 벗고 싶어지게 해서", "북풍보다 목소리가 커서", "나그네와 미리 약속해서", "외투를 태워 버려서"], "억지로 벗기지 않고, 더워진 나그네가 스스로 벗게 했어요."),
      q("word", "옷을 ‘여미다’는 무슨 뜻인가요?", ["벌어진 옷깃을 바로 모으다", "옷을 빨아서 널다", "옷을 새로 사다", "옷을 뒤집어 입다"], "‘여미다’는 벌어진 옷깃이나 자락을 가지런히 모은다는 뜻이에요."),
    ],
    think: "누군가를 설득할 때 나는 북풍에 가까운가요, 해님에 가까운가요?",
  },
  {
    id: "lion",
    shelf: "aesop",
    title: "사자와 생쥐",
    en: "The Lion and the Mouse",
    from: "이솝 우화",
    emoji: "🦁",
    cover: "#8a5a14",
    minutes: 2,
    pages: [
      p("사자가 나무 아래에서 낮잠을 자고 있었어요. 작은 생쥐가 그만 사자의 코 위로 달려가고 말았어요.", "A lion was sleeping under a tree. By mistake, a little mouse ran across his nose."),
      p("잠에서 깬 사자가 커다란 발로 생쥐를 꾹 눌렀어요. “놓아주시면 언젠가 꼭 은혜를 갚을게요!” 생쥐가 떨며 말했어요.", "The lion woke up and put his big paw on the mouse. “Please let me go, and one day I will help you!” said the mouse, shaking."),
      p("“너처럼 작은 녀석이 나를 돕는다고?” 사자는 크게 웃었어요. 하지만 생쥐를 놓아주었어요.", "“You? So small, and you will help me?” The lion laughed. But he let the mouse go."),
      p("며칠 뒤 사자가 사냥꾼의 그물에 걸렸어요. 몸부림을 칠수록 그물은 더 조여 왔어요. 사자의 울음소리가 숲에 울렸어요.", "A few days later, the lion was caught in a hunter's net. The more he fought, the tighter it became. His roar filled the forest."),
      p("그 소리를 들은 생쥐가 달려왔어요. 그리고 작은 이로 굵은 밧줄을 갉기 시작했어요.", "The mouse heard him and came running. With her small teeth, she began to cut the thick ropes."),
      p("툭, 툭, 밧줄이 끊어졌어요. 사자는 그물에서 빠져나와 생쥐에게 고개를 숙였어요. “고맙다, 작은 친구야.”", "One by one, the ropes broke. The lion was free, and he bowed to the mouse. “Thank you, my little friend.”"),
    ],
    order: ["생쥐가 사자를 깨웠어요", "사자가 생쥐를 놓아주었어요", "사자가 그물에 걸렸어요", "생쥐가 밧줄을 끊었어요"],
    questions: [
      q("fact", "생쥐는 어떻게 사자를 구했나요?", ["이로 밧줄을 갉아 끊었어요", "사냥꾼을 쫓아냈어요", "다른 사자를 불러왔어요", "칼을 가져왔어요"], "생쥐는 작은 이로 굵은 밧줄을 하나씩 갉아 끊었어요."),
      q("why", "사자가 처음에 크게 웃은 까닭은 무엇일까요?", ["작은 생쥐가 자기를 도울 수 없다고 생각해서", "생쥐가 우스운 춤을 추어서", "낮잠을 잘 자서 기분이 좋아서", "생쥐가 간지럽혀서"], "“너처럼 작은 녀석이 나를 돕는다고?”라는 말에서 사자의 생각을 알 수 있어요."),
      q("word", "‘은혜를 갚다’는 무슨 뜻인가요?", ["받은 도움에 보답하다", "빌린 돈을 잃어버리다", "잘못을 숨기다", "약속을 잊다"], "고마운 도움을 받은 뒤 나도 도움으로 돌려주는 것을 말해요."),
    ],
    think: "나보다 어리거나 작은 누군가에게 도움을 받은 적이 있나요?",
  },
  {
    id: "ant",
    shelf: "aesop",
    title: "개미와 비둘기",
    en: "The Ant and the Dove",
    from: "이솝 우화",
    emoji: "🐜",
    cover: "#3c6b45",
    minutes: 2,
    pages: [
      p("개미가 물을 마시러 냇가에 내려갔다가 발을 헛디뎠어요. 개미는 물살에 휩쓸려 떠내려갔어요.", "An ant went down to a stream to drink, but she slipped. The water carried her away."),
      p("나뭇가지에 앉아 있던 비둘기가 그 모습을 보았어요. 비둘기는 얼른 나뭇잎 하나를 따서 물에 떨어뜨렸어요.", "A dove in a tree saw her. Quickly, the dove picked a leaf and dropped it on the water."),
      p("개미는 나뭇잎 위로 기어올랐어요. 나뭇잎은 배처럼 떠서 개미를 물가에 데려다주었어요.", "The ant climbed onto the leaf. It floated like a boat and brought her safely to the bank."),
      p("얼마 뒤 한 사냥꾼이 살금살금 나무로 다가왔어요. 비둘기를 잡으려고 활을 겨누었지만 비둘기는 눈치채지 못했어요.", "Soon after, a hunter came quietly to the tree. He pointed his bow at the dove, but the dove did not notice."),
      p("그때 개미가 사냥꾼의 발뒤꿈치를 꽉 물었어요. “아야!” 사냥꾼이 소리치며 활을 떨어뜨렸어요.", "Then the ant bit the hunter hard on his heel. “Ouch!” he cried, and dropped his bow."),
      p("그 소리에 놀란 비둘기는 하늘 높이 날아올랐어요. 비둘기는 개미의 머리 위를 한 바퀴 돌며 고맙다고 인사했어요.", "The dove heard him and flew high into the sky. She made a circle over the ant to say thank you."),
    ],
    order: ["개미가 물에 빠졌어요", "비둘기가 나뭇잎을 떨어뜨렸어요", "사냥꾼이 비둘기를 겨누었어요", "개미가 발뒤꿈치를 물었어요"],
    questions: [
      q("fact", "비둘기는 개미에게 무엇을 떨어뜨려 주었나요?", ["나뭇잎", "밧줄", "돌멩이", "깃털"], "개미는 물에 뜬 나뭇잎을 배처럼 타고 살아났어요."),
      q("why", "개미가 사냥꾼을 문 까닭은 무엇일까요?", ["비둘기에게 위험을 알리려고", "배가 고파서", "사냥꾼이 개미를 밟아서", "물을 빼앗겨서"], "사냥꾼이 소리치자 비둘기가 위험을 알고 날아갈 수 있었어요."),
      q("word", "‘눈치채지 못했다’는 무슨 뜻인가요?", ["알아차리지 못했다", "눈이 나빠졌다", "잠에서 깨지 못했다", "말을 하지 못했다"], "‘눈치채다’는 낌새를 보고 알아차린다는 뜻이에요."),
    ],
    think: "작은 친절이 돌고 돌아 나에게 다시 온 적이 있나요?",
  },

  /* ---------------- Korean folk tales ---------------- */
  {
    id: "persimmon",
    shelf: "korea",
    title: "호랑이와 곶감",
    en: "The Tiger and the Dried Persimmon",
    from: "우리나라 옛이야기",
    emoji: "🐯",
    cover: "#a8431f",
    minutes: 3,
    pages: [
      p("눈 내리는 겨울밤, 배고픈 호랑이가 마을로 내려왔어요. 불이 켜진 방에서 아기 우는 소리가 들렸어요.", "One snowy night, a hungry tiger came down to a village. He heard a baby crying in a room with a light."),
      p("“뚝! 밖에 호랑이가 왔다!” 어머니가 달랬어요. 호랑이는 깜짝 놀랐어요. ‘내가 온 걸 어떻게 알았지?’ 그런데 아기는 울음을 그치지 않았어요.", "“Hush! A tiger is outside!” said the mother. The tiger was surprised. ‘How does she know I am here?’ But the baby did not stop crying."),
      p("“자, 여기 곶감이다!” 그러자 아기가 울음을 뚝 그쳤어요. 호랑이는 몸을 떨었어요. ‘곶감이 누구지? 나보다 훨씬 무서운 놈인가 보다!’", "“Look, here is a gotgam!” said the mother, and the baby stopped at once. The tiger shook with fear. ‘Who is Gotgam? It must be much scarier than me!’"),
      p("호랑이는 외양간에 숨었어요. 마침 소도둑이 들어와 어둠 속에서 등을 더듬었어요. “이 소가 아주 토실토실하구나.” 도둑은 호랑이 등에 올라탔어요.", "The tiger hid in the cowshed. Just then a cow thief came in and felt his back in the dark. “What a nice fat cow!” The thief climbed onto the tiger."),
      p("‘곶감이 나를 잡았다!’ 호랑이는 정신없이 달렸어요. 날이 밝아 자기가 탄 것이 호랑이인 것을 본 도둑도 까무러칠 뻔했어요.", "‘Gotgam has caught me!’ The tiger ran and ran. When the sun came up, the thief saw that he was riding a tiger, and he nearly fainted."),
      p("도둑은 나뭇가지를 붙잡고 매달렸어요. 등이 가벼워진 호랑이는 뒤도 안 돌아보고 산속으로 달아났어요. “휴, 곶감한테서 겨우 살았네!”", "The thief grabbed a branch and hung on. The tiger felt lighter and ran into the mountains without looking back. “Phew, I got away from Gotgam!”"),
    ],
    order: ["호랑이가 마을로 내려왔어요", "아기가 곶감을 보고 울음을 그쳤어요", "소도둑이 호랑이 등에 올라탔어요", "도둑이 나뭇가지에 매달렸어요"],
    questions: [
      q("fact", "아기는 무엇 때문에 울음을 그쳤나요?", ["곶감", "호랑이", "소도둑", "눈"], "호랑이가 왔다는 말에는 계속 울었지만 곶감을 주자 뚝 그쳤어요."),
      q("why", "호랑이가 곶감을 무서워한 까닭은 무엇일까요?", ["곶감을 자기보다 무서운 짐승으로 알아서", "곶감을 먹고 배탈이 나서", "곶감이 큰 소리를 내서", "어머니가 곶감을 던져서"], "호랑이는 곶감이 무엇인지 몰라서 아기가 겁먹었다고 잘못 생각했어요."),
      q("word", "‘외양간’은 어떤 곳인가요?", ["소나 말을 기르는 곳", "쌀을 넣어 두는 곳", "밥을 짓는 곳", "손님이 자는 방"], "외양간은 소나 말을 넣어 기르는 곳이에요."),
    ],
    think: "잘 몰라서 무서워했는데 알고 보니 별것 아니었던 것이 있나요?",
  },
  {
    id: "rabbit",
    shelf: "korea",
    title: "토끼의 간",
    en: "The Rabbit's Liver",
    from: "우리나라 옛이야기",
    emoji: "🐰",
    cover: "#1f6673",
    minutes: 3,
    pages: [
      p("바닷속 용왕님이 큰 병에 걸렸어요. 의원은 토끼의 간을 먹어야 낫는다고 했어요. 충성스러운 자라가 토끼 그림을 품고 땅으로 올라갔어요.", "The Dragon King under the sea was very sick. The doctor said that only a rabbit's liver could cure him. A loyal turtle took a picture of a rabbit and went up to the land."),
      p("자라는 산에서 토끼를 만났어요. “용궁에 가면 맛있는 음식도 많고 높은 벼슬도 준다네.” 토끼는 솔깃해서 자라 등에 올라탔어요.", "The turtle met a rabbit in the hills. “In the sea palace there is wonderful food, and you will have a high position.” The rabbit liked the idea and climbed onto his back."),
      p("용궁에 도착하자 병사들이 토끼를 에워쌌어요. “네 간을 꺼내야겠다!” 토끼는 가슴이 철렁했지만 얼른 꾀를 냈어요.", "When they arrived, soldiers stood all around the rabbit. “We need your liver!” The rabbit's heart sank, but he quickly thought of a trick."),
      p("“이런, 미리 말씀하시지요! 제 간은 귀해서 볕 좋은 바위에 널어 두고 왔답니다. 얼른 가서 가져오겠습니다.” 토끼가 태연하게 말했어요.", "“Oh, why didn't you tell me before? My liver is so special that I left it on a sunny rock. I will go and get it,” said the rabbit calmly."),
      p("용왕은 그 말을 믿고 자라에게 토끼를 데려다주라고 했어요. 자라는 다시 토끼를 업고 바다를 건넜어요.", "The king believed him and told the turtle to take him back. So the turtle carried the rabbit across the sea again."),
      p("땅에 닿자마자 토끼는 깡충 뛰어내렸어요. “간을 넣었다 뺐다 하는 짐승이 어디 있니!” 토끼는 웃으며 숲속으로 사라졌어요.", "The moment they reached the land, the rabbit jumped off. “What animal can take its liver out and put it back?” He laughed and disappeared into the forest."),
    ],
    order: ["용왕이 큰 병에 걸렸어요", "토끼가 자라를 따라 용궁에 갔어요", "토끼가 간을 두고 왔다고 말했어요", "토끼가 숲속으로 달아났어요"],
    questions: [
      q("fact", "토끼는 자기 간이 어디에 있다고 말했나요?", ["볕 좋은 바위 위", "나무 구멍 속", "자라의 등 위", "집 안 상자 속"], "토끼는 간을 바위에 널어 두고 왔다고 둘러댔어요."),
      q("why", "토끼가 자라를 따라간 까닭은 무엇일까요?", ["맛있는 음식과 벼슬이 탐나서", "용왕의 병을 고쳐 주고 싶어서", "수영을 배우고 싶어서", "자라가 억지로 끌고 가서"], "자라의 달콤한 말에 솔깃해서 위험을 살피지 못했어요."),
      q("word", "‘태연하게’ 말했다는 것은 어떤 모습인가요?", ["아무렇지 않은 듯이", "엉엉 울면서", "버럭 화를 내면서", "아주 작은 목소리로"], "‘태연하다’는 놀랄 만한 일에도 아무렇지 않은 듯하다는 뜻이에요."),
    ],
    think: "자라의 마음은 어땠을까요? 자라의 눈으로 이야기를 다시 해 보세요.",
  },
  {
    id: "brothers",
    shelf: "korea",
    title: "의좋은 형제",
    en: "The Two Good Brothers",
    from: "우리나라 옛이야기",
    emoji: "🌾",
    cover: "#7a6212",
    minutes: 3,
    pages: [
      p("옛날 어느 마을에 사이좋은 형제가 살았어요. 둘은 함께 농사를 짓고, 가을이 되면 볏단을 똑같이 나누었어요.", "Long ago, two brothers lived in a village and loved each other. They farmed together, and in autumn they shared the rice equally."),
      p("밤이 되자 형이 생각했어요. ‘아우는 새로 살림을 차렸으니 쌀이 더 필요할 거야.’ 형은 볏단을 지고 가 아우의 볏가리에 몰래 쌓았어요.", "That night the older brother thought, ‘He has just started a new home. He needs more rice.’ He carried some of his rice and secretly put it on his brother's pile."),
      p("아우도 생각했어요. ‘형님은 식구가 많으니 쌀이 더 필요하실 거야.’ 아우도 볏단을 지고 가 형의 볏가리에 몰래 쌓았어요.", "The younger brother thought, too. ‘He has a big family. He needs more rice.’ He also carried some rice and secretly put it on his brother's pile."),
      p("아침이 되자 둘은 고개를 갸웃했어요. 분명히 볏단을 옮겼는데 조금도 줄지 않았거든요. 다음 날 밤에도, 그다음 날 아침에도 똑같았어요.", "In the morning, both were puzzled. They had moved the rice, but their piles were not any smaller. It was the same the next night and the next morning."),
      p("셋째 날 밤, 둘은 또 볏단을 지고 나섰어요. 그러다 길 한가운데서 딱 마주쳤어요. 구름이 걷히고 달빛이 두 사람을 비추었어요.", "On the third night, they set out again with rice on their backs. In the middle of the road, they met. The clouds opened, and the moon shone on them both."),
      p("“아우야, 너였구나!” “형님이셨군요!” 형제는 볏단을 내려놓고 서로 꼭 끌어안았어요.", "“Brother, it was you!” “And it was you!” They put down the rice and held each other tight."),
    ],
    order: ["볏단을 똑같이 나누었어요", "서로 몰래 볏단을 가져다 놓았어요", "볏단이 줄지 않아 이상하게 여겼어요", "달빛 아래에서 마주쳤어요"],
    questions: [
      q("fact", "형은 왜 아우에게 쌀이 더 필요하다고 생각했나요?", ["새로 살림을 차려서", "농사를 망쳐서", "식구가 많아서", "장사를 시작해서"], "식구가 많다는 것은 아우가 형을 걱정한 까닭이에요. 형은 아우가 새살림을 차려서 걱정했어요."),
      q("why", "볏단을 옮겼는데도 줄지 않은 까닭은 무엇일까요?", ["서로 비슷한 만큼 가져다 놓아서", "밤에 벼가 더 자라서", "이웃이 도와주어서", "옮긴 것이 꿈이어서"], "내가 가져다 놓은 만큼 상대도 몰래 가져다 놓았어요."),
      q("word", "‘의좋은’ 형제는 어떤 형제인가요?", ["서로 정답고 사이가 좋은 형제", "옷을 잘 입는 형제", "키가 비슷한 형제", "늘 겨루는 형제"], "‘의좋다’는 서로 정이 두텁고 사이가 좋다는 뜻이에요."),
    ],
    think: "가족이나 친구에게 몰래 해 주고 싶은 일이 있나요?",
  },
  {
    id: "millstone",
    shelf: "korea",
    title: "소금 나오는 맷돌",
    en: "Why the Sea Is Salty",
    from: "우리나라 옛이야기",
    emoji: "🧂",
    cover: "#2d5591",
    minutes: 3,
    pages: [
      p("옛날 어느 임금님에게 신기한 맷돌이 있었어요. “나와라, 쌀!” 하면 쌀이 나오고, “그쳐라!” 하면 뚝 그쳤어요. 임금님은 배고픈 백성에게 쌀을 나누어 주었어요.", "Long ago, a king had a magic millstone. “Come out, rice!” he said, and rice came out. “Stop!” he said, and it stopped. The king gave the rice to hungry people."),
      p("욕심 많은 도둑이 이 소문을 들었어요. 도둑은 밤에 몰래 궁궐에 들어가 맷돌을 훔쳤어요. 그리고 배를 타고 먼바다로 달아났어요.", "A greedy thief heard about it. At night he went into the palace and stole the millstone. Then he ran away on a boat, far out to sea."),
      p("‘무엇을 나오게 할까? 그래, 소금이 좋겠다!’ 그 시절 소금은 아주 비쌌거든요. “나와라, 소금!”", "‘What should I ask for? Yes, salt!’ In those days, salt was very expensive. “Come out, salt!”"),
      p("맷돌이 빙글빙글 돌며 새하얀 소금을 쏟아 냈어요. 도둑은 부자가 될 생각에 덩실덩실 춤을 추었어요.", "The millstone turned round and round, and white salt poured out. The thief danced, thinking of how rich he would be."),
      p("소금은 금세 배에 가득 쌓였어요. 배가 기우뚱했지만 도둑은 너무 놀라 멈추는 말이 떠오르지 않았어요.", "Soon the boat was full of salt. It began to tip over, but the thief was so frightened that he could not remember the word to stop it."),
      p("배는 소금과 함께 바닷속으로 가라앉았어요. 맷돌은 지금도 바다 밑에서 돌고 있대요. 그래서 바닷물이 짜다고 해요.", "The boat sank into the sea with all the salt. They say the millstone is still turning at the bottom. That is why the sea is salty."),
    ],
    order: ["임금님이 쌀을 나누어 주었어요", "도둑이 맷돌을 훔쳤어요", "맷돌에서 소금이 쏟아졌어요", "배가 바닷속으로 가라앉았어요"],
    questions: [
      q("fact", "도둑이 소금을 나오게 한 까닭은 무엇인가요?", ["그 시절에는 소금이 비싸서", "소금을 좋아해서", "임금님이 시켜서", "바다를 짜게 만들고 싶어서"], "소금이 아주 비쌌기 때문에 팔아서 부자가 되려고 했어요."),
      q("why", "이 옛이야기는 무엇을 설명하려고 만들었을까요?", ["바닷물이 짠 까닭", "배를 만드는 방법", "쌀을 기르는 방법", "춤이 생겨난 까닭"], "옛사람들이 상상으로 만든 까닭이에요. 실제 바다의 소금기는 대부분 땅의 바위에서 녹아 나온 거예요."),
      q("word", "‘맷돌’은 무엇에 쓰는 물건인가요?", ["곡식을 가는 데", "옷을 다리는 데", "물을 긷는 데", "불을 피우는 데"], "맷돌은 둥근 돌 두 짝을 포개고 돌려서 곡식을 가는 도구예요."),
    ],
    think: "나에게 신기한 맷돌이 있다면 무엇을 나오게 하고, 누구와 나눌까요?",
  },

  /* ---------------- World classics, shortened ---------------- */
  {
    id: "emperor",
    shelf: "world",
    title: "벌거벗은 임금님",
    en: "The Emperor's New Clothes",
    from: "안데르센, 1837년",
    emoji: "👑",
    cover: "#6a3f86",
    minutes: 4,
    pages: [
      p("새 옷을 무척 좋아하는 임금님이 있었어요. 어느 날 두 사기꾼이 찾아와 세상에서 가장 멋진 천을 짤 수 있다고 했어요. “이 천은 어리석은 사람에게는 보이지 않습니다.”", "There was an emperor who loved new clothes. One day two swindlers came and said they could make the finest cloth in the world. “Foolish people cannot see this cloth,” they said."),
      p("임금님은 많은 돈을 주었어요. 두 사람은 빈 베틀 앞에 앉아 천을 짜는 시늉만 했어요.", "The emperor gave them a lot of money. The two men sat at empty looms and only pretended to work."),
      p("궁금해진 임금님이 나이 든 신하를 보냈어요. 신하의 눈에는 아무것도 보이지 않았어요. 하지만 어리석다는 말을 들을까 봐 “참으로 아름답습니다!” 하고 말했어요.", "The emperor was curious and sent an old minister. The minister could see nothing at all. But he was afraid that people would call him a fool, so he said, “How beautiful!”"),
      p("임금님의 눈에도 천은 보이지 않았어요. ‘내가 어리석단 말인가? 아무도 알면 안 돼!’ 임금님은 고개를 끄덕이며 마음에 든다고 했어요.", "The emperor could not see the cloth, either. ‘Am I a fool? Nobody must know!’ He nodded and said that he liked it very much."),
      p("행진하는 날이 되었어요. 임금님은 보이지 않는 옷을 입고 거리를 걸었어요. 사람들은 속으로 이상하게 여기면서도 멋진 옷이라고 외쳤어요.", "The day of the parade came. The emperor walked through the streets in clothes that nobody could see. People thought it was strange, but they all shouted that the clothes were wonderful."),
      p("그때 한 아이가 말했어요. “임금님이 아무것도 안 입었어요!” 사람들이 하나둘 웅성거리기 시작했어요.", "Then a child said, “But he has nothing on!” One by one, people began to whisper."),
      p("마침내 모두가 외쳤어요. “아무것도 안 입으셨다!” 임금님은 그 말이 맞다는 것을 알았어요. 그래도 고개를 더 꼿꼿이 들고 끝까지 걸어갔답니다.", "At last everyone cried, “He has nothing on!” The emperor knew they were right. But he held his head even higher and walked on to the end."),
    ],
    order: ["사기꾼들이 천을 짤 수 있다고 했어요", "신하가 아름답다고 거짓말했어요", "임금님이 행진을 했어요", "아이가 본 대로 말했어요"],
    questions: [
      q("fact", "사기꾼들은 그 천이 누구에게 보이지 않는다고 했나요?", ["어리석은 사람", "나이 든 사람", "가난한 사람", "어린아이"], "그래서 아무도 보이지 않는다고 말하지 못했어요."),
      q("why", "신하가 거짓말을 한 까닭은 무엇일까요?", ["어리석은 사람으로 보일까 봐", "사기꾼과 친구여서", "임금님을 골려 주려고", "천이 정말 아름다워서"], "남이 나를 어떻게 볼지 두려워서 본 대로 말하지 못했어요."),
      q("word", "‘시늉만 했다’는 무슨 뜻인가요?", ["하는 척만 했다", "아주 열심히 했다", "여러 번 다시 했다", "몰래 끝냈다"], "‘시늉’은 어떤 모양이나 움직임을 흉내 내어 꾸미는 짓이에요."),
    ],
    think: "모두가 맞다고 할 때 혼자 아니라고 말하기는 왜 어려울까요?",
  },
  {
    id: "prince",
    shelf: "world",
    title: "행복한 왕자",
    en: "The Happy Prince",
    from: "오스카 와일드, 1888년",
    emoji: "🐦",
    cover: "#2b5c7c",
    minutes: 4,
    pages: [
      p("도시 한가운데 높은 기둥 위에 왕자의 동상이 서 있었어요. 온몸은 금으로 덮여 있고, 두 눈은 사파이어, 칼자루에는 붉은 루비가 박혀 있었어요.", "High above the city stood a statue of a prince. He was covered in gold. His eyes were sapphires, and there was a red ruby on his sword."),
      p("따뜻한 남쪽으로 가던 제비가 동상의 발치에서 쉬었어요. 그런데 물방울이 툭 떨어졌어요. 왕자가 울고 있었어요. “여기서는 도시의 슬픈 일이 모두 보인단다.”", "A swallow was flying south, where it is warm. He stopped to rest at the statue's feet. A drop of water fell on him. The prince was crying. “From here I can see all the sadness of my city.”"),
      p("왕자는 아픈 아이가 있는 집에 루비를 가져다주라고 부탁했어요. 제비는 하룻밤만 돕기로 했어요. 이상하게도, 날은 추운데 마음은 따뜻했어요.", "The prince asked him to take the ruby to a house with a sick child. The swallow agreed to help for just one night. It was strange. The night was cold, but he felt warm inside."),
      p("다음 날에도, 그다음 날에도 왕자는 부탁했어요. 사파이어 눈은 가난한 작가와 성냥팔이 소녀에게 갔어요. 이제 왕자는 앞을 볼 수 없었어요.", "The prince asked again the next day, and the next. His sapphire eyes went to a poor writer and a little girl who sold matches. Now the prince could not see."),
      p("“이제 제가 왕자님 곁에 있을게요.” 제비는 떠나지 않았어요. 제비는 도시를 날아다니며 본 것을 들려주고, 왕자의 금 조각을 떼어 배고픈 사람들에게 나누어 주었어요.", "“I will stay with you now,” said the swallow. He flew over the city and told the prince what he saw. He took off the prince's gold, piece by piece, and gave it to hungry people."),
      p("눈이 내리고 얼음이 얼었어요. 제비는 자기가 곧 죽을 것을 알았어요. 왕자에게 마지막 인사를 하고 발치에 떨어졌어요. 그 순간 동상 안에서 무언가 쩍 갈라지는 소리가 났어요. 납으로 된 왕자의 심장이었어요.", "Snow came, and then ice. The swallow knew that he was going to die. He said goodbye to the prince and fell at his feet. At that moment, something cracked inside the statue. It was the prince's lead heart."),
      p("사람들은 초라해진 동상을 녹였지만 심장은 녹지 않았어요. 하느님이 천사에게 도시에서 가장 귀한 것 두 가지를 가져오라고 했어요. 천사는 납 심장과 죽은 제비를 가져왔답니다.", "People melted the shabby statue, but the heart would not melt. God asked an angel for the two most precious things in the city. The angel brought the lead heart and the dead bird."),
    ],
    order: ["제비가 동상 발치에서 쉬었어요", "루비를 아픈 아이의 집에 가져갔어요", "왕자가 앞을 볼 수 없게 되었어요", "제비가 왕자 발치에 떨어졌어요"],
    questions: [
      q("fact", "왕자의 두 눈은 무엇으로 되어 있었나요?", ["사파이어", "루비", "금", "납"], "눈은 사파이어, 칼자루에는 루비, 몸은 금, 심장은 납이었어요."),
      q("why", "제비가 남쪽으로 떠나지 않은 까닭은 무엇일까요?", ["앞을 못 보는 왕자 곁에 있고 싶어서", "날개를 다쳐서", "길을 잃어버려서", "금을 더 갖고 싶어서"], "왕자가 두 눈을 내어 주자 제비는 “곁에 있을게요” 하고 말했어요."),
      q("word", "‘초라해진’ 동상은 어떤 모습일까요?", ["볼품없고 보잘것없는 모습", "더 크고 화려한 모습", "새로 칠한 모습", "멀리 옮겨진 모습"], "금과 보석을 모두 나누어 주어 겉모습이 볼품없어졌어요."),
    ],
    think: "천사는 왜 그 두 가지를 가장 귀하다고 생각했을까요?",
  },
  {
    id: "magi",
    shelf: "world",
    title: "크리스마스 선물",
    en: "The Gift of the Magi",
    from: "오 헨리, 1905년",
    emoji: "🎁",
    cover: "#1f6b4f",
    minutes: 4,
    pages: [
      p("크리스마스 전날, 델라는 돈을 세 번이나 세어 보았어요. 1달러 87센트. 사랑하는 남편 짐의 선물을 사기에는 턱없이 모자랐어요.", "It was the day before Christmas. Della counted her money three times. One dollar and eighty-seven cents. It was far too little for a present for Jim, the husband she loved."),
      p("가난한 두 사람에게도 자랑거리가 두 가지 있었어요. 하나는 할아버지 때부터 내려온 짐의 금시계였고, 하나는 폭포처럼 긴 델라의 머리카락이었어요.", "They were poor, but they were proud of two things. One was Jim's gold watch, which had been his grandfather's. The other was Della's hair, long like a waterfall."),
      p("델라는 거울 앞에 한참 서 있다가 거리로 나갔어요. 그리고 머리카락을 잘라 20달러에 팔았어요.", "Della stood at the mirror for a long time. Then she went out, had her hair cut off, and sold it for twenty dollars."),
      p("두 시간 동안 가게를 돌아다닌 끝에 딱 맞는 선물을 찾았어요. 짐의 시계에 달 멋진 시곗줄이었어요. 짐은 낡은 가죽끈이 부끄러워 시계를 몰래 꺼내 보곤 했거든요.", "She looked in shops for two hours, and at last she found the right present. It was a fine chain for Jim's watch. Jim's old strap was made of leather, and he was shy about taking the watch out."),
      p("저녁에 짐이 돌아왔어요. 짐은 델라의 짧은 머리를 보고 그 자리에 멈추어 섰어요. 그리고 말없이 꾸러미 하나를 내밀었어요.", "In the evening, Jim came home. He saw Della's short hair and stood still. Then, without a word, he held out a package."),
      p("안에는 델라가 오랫동안 갖고 싶어 하던 머리빗이 들어 있었어요. 이제는 빗을 긴 머리가 없었지요. 델라는 웃으며 말했어요. “내 머리는 아주 빨리 자라요, 짐!”", "Inside were the combs that Della had wanted for so long. But now she had no long hair to wear them in. Della smiled and said, “My hair grows very fast, Jim!”"),
      p("델라가 시곗줄을 내밀었어요. 짐은 의자에 앉아 빙그레 웃었어요. “우리 선물은 잠시 넣어 둡시다. 당신 빗을 사려고 시계를 팔았거든요.”", "Della held out the watch chain. Jim sat down and smiled. “Let's put our presents away for a while. I sold the watch to buy your combs.”"),
    ],
    order: ["델라가 돈을 세어 보았어요", "델라가 머리카락을 팔았어요", "짐이 머리빗을 건넸어요", "짐이 시계를 팔았다고 말했어요"],
    questions: [
      q("fact", "델라는 짐에게 줄 선물로 무엇을 샀나요?", ["시곗줄", "머리빗", "가죽끈", "새 시계"], "짐의 금시계에 달 멋진 시곗줄을 샀어요."),
      q("why", "두 선물을 당장 쓸 수 없게 된 까닭은 무엇인가요?", ["서로를 위해 가장 아끼는 것을 팔아서", "선물이 망가져서", "크기가 맞지 않아서", "선물을 잃어버려서"], "델라는 머리카락을, 짐은 시계를 팔아 서로의 선물을 샀어요."),
      q("word", "‘턱없이 모자랐다’는 무슨 뜻인가요?", ["아주 많이 모자랐다", "조금 남았다", "딱 맞았다", "모자란 줄 몰랐다"], "‘턱없이’는 알맞은 정도에서 크게 벗어나게라는 뜻이에요."),
    ],
    think: "쓸 수 없게 된 선물이지만 두 사람은 정말 손해를 본 걸까요?",
  },
  {
    id: "leaf",
    shelf: "world",
    title: "마지막 잎새",
    en: "The Last Leaf",
    from: "오 헨리, 1907년",
    emoji: "🍃",
    cover: "#6b4a2a",
    minutes: 4,
    pages: [
      p("화가들이 모여 사는 뉴욕의 작은 동네에 수와 존시가 함께 살았어요. 겨울이 다가오던 11월, 존시가 폐렴에 걸려 자리에 누웠어요.", "Sue and Johnsy lived together in a small part of New York where many artists lived. In November, as winter came near, Johnsy fell ill with pneumonia."),
      p("의사가 수에게 말했어요. “나으려면 스스로 살고 싶어 해야 합니다.” 하지만 존시는 창밖만 바라보며 숫자를 거꾸로 세고 있었어요. “열둘, 열하나, 열……”", "The doctor said to Sue, “To get well, she must want to live.” But Johnsy only looked out of the window and counted backward. “Twelve, eleven, ten...”"),
      p("맞은편 벽의 담쟁이에서 떨어지는 잎을 세는 것이었어요. “마지막 잎이 떨어지면 나도 떠날 거야.” 존시가 힘없이 말했어요.", "She was counting the leaves falling from the ivy on the wall outside. “When the last leaf falls, I will go, too,” Johnsy said weakly."),
      p("아래층에는 베어먼이라는 늙은 화가가 살았어요. 늘 걸작을 그리겠다고 말했지만 한 번도 시작하지 못했어요. 수의 이야기를 들은 베어먼은 그런 바보 같은 생각이 어디 있느냐며 화를 냈어요.", "Downstairs lived an old painter called Behrman. He always said he would paint a masterpiece, but he had never begun. When Sue told him about Johnsy, he was angry. What a foolish idea!"),
      p("그날 밤 차가운 비바람이 몰아쳤어요. 아침에 창 가리개를 올리자 벽에는 잎이 하나 남아 있었어요. 다음 날 밤에도 비가 쏟아졌지만 그 잎은 그대로 매달려 있었어요.", "That night there was cold wind and heavy rain. In the morning, they opened the blind, and one leaf was still on the wall. The next night it rained hard again, but the leaf was still there."),
      p("존시는 오래도록 그 잎을 바라보았어요. “죽고 싶어 하다니 내가 잘못했어. 수프 좀 줄래?” 그날부터 존시는 조금씩 나아졌어요.", "Johnsy looked at the leaf for a long time. “It was wrong of me to want to die. May I have some soup?” From that day, she slowly got better."),
      p("며칠 뒤 수가 말했어요. “베어먼 할아버지가 폐렴으로 돌아가셨어. 비 오던 밤에 밖에서 흠뻑 젖으셨대. 저 잎이 왜 바람에도 흔들리지 않는지 궁금하지 않았니? 마지막 잎이 떨어진 밤에 할아버지가 벽에 그려 놓으신 거야. 저것이 그분의 걸작이야.”", "A few days later, Sue said, “Mr. Behrman has died of pneumonia. He was out in the rain that night, and he was wet through. Didn't you wonder why that leaf never moves in the wind? He painted it on the wall the night the last leaf fell. It is his masterpiece.”"),
    ],
    order: ["존시가 폐렴에 걸렸어요", "존시가 떨어지는 잎을 세었어요", "비바람에도 잎 하나가 남아 있었어요", "수가 잎의 비밀을 알려 주었어요"],
    questions: [
      q("fact", "마지막 잎이 바람에도 흔들리지 않은 까닭은 무엇인가요?", ["벽에 그린 그림이어서", "실로 묶어 두어서", "꽁꽁 얼어 있어서", "바람이 불지 않아서"], "베어먼이 비 오는 밤에 벽에 그려 놓은 잎이었어요."),
      q("why", "수가 그 잎을 ‘걸작’이라고 부른 까닭은 무엇일까요?", ["한 사람에게 살고 싶은 마음을 되찾아 주어서", "아주 비싸게 팔려서", "크기가 가장 커서", "유명한 화가가 칭찬해서"], "작은 잎 하나였지만 존시가 다시 살고 싶어지게 했어요."),
      q("word", "‘걸작’은 무슨 뜻인가요?", ["매우 뛰어난 작품", "그리다 만 그림", "아주 작은 그림", "남의 것을 베낀 작품"], "‘걸작’은 매우 훌륭한 작품이라는 뜻이에요."),
    ],
    think: "누군가의 작은 행동이 나에게 큰 힘이 된 적이 있나요?",
  },
];

export const storyOf = (id: string) => STORIES.find((s) => s.id === id);

/** Sentences of a page, to underline one. A line spoken inside “ ” or ‘ ’ stays whole. */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  let from = 0;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "“" || c === "‘") depth++;
    // in English ’ is also an apostrophe, so it never closes more than was opened
    else if (c === "”" || c === "’") depth = Math.max(0, depth - 1);
    const end = /[.!?]/.test(c) || ((c === "”" || c === "’") && /[.!?]/.test(text[i - 1] ?? ""));
    if (end && !depth && text[i + 1] === " ") {
      out.push(text.slice(from, i + 1));
      from = i + 2;
    }
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/** The underlined sentence as text, or null when the story has changed since. */
export function lineAt(id: string, at: string | undefined): string | null {
  if (!at) return null;
  const [page, line] = at.split(".").map(Number);
  const text = storyOf(id)?.pages[page]?.ko;
  return (text && sentencesOf(text)[line]) || null;
}
