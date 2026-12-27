/**
 * Headlines come straight from outside, and learners of every age read them. Ones about death, violence
 * or crime are folded away first; the reader can unfold them. Word lists only: some will slip through.
 */
const KO =
  /사망|숨져|숨진|숨졌|숨지|살해|살인|피살|시신|참변|참사|압사|익사|추락사|성폭|성추행|성범죄|성매매|성착취|강간|몰카|음란|자살|극단적 선택|학대|마약|폭행|흉기|총격|총기|총살|테러|폭탄|폭격|공습|사상자|희생자|고문|처형|사형|납치|인질|방화범|유혈|미사일|격추|교전|학살|전사자|스토킹|목숨|투신|유서|매몰|실종|비명횡사/;
const EN =
  /\b(kill(s|ed|er|ers|ing|ings)?|dead|deadly|deaths?|dies|died|dying|murder\w*|homicide|stab(s|bed|bing|bings)|shoot(s|ing|ings)|shot dead|gun(man|men|fire)|rap(ed|es|ist|ists)|sexual\w*|sex|suicid\w*|bomb(s|ed|er|ers|ing|ings)?|(?<!cyber[- ])attack(s|ed|ers?|ing)?|terror\w*|massacre\w*|genocide|hostages?|execut(ed|ions?)|tortur\w*|abus(e|ed|es|er|ers|ive)|corpses?|bodies|unidentified body|crash(ed|es)?|drown\w*|assassin\w*|missiles?|air ?strikes?|drone strikes?|strikes|invasion|invad\w*|casualties|wounded|victims?|kidnap\w*|slaughter\w*|slain|porn\w*|cocaine|heroin|overdose|war crimes?|war|manslaughter|lynch\w*)\b/i;
/** The commonest words in the other languages of the search trends. */
const OTHER = /殺|死亡|死去|遺体|逮捕|\b(asesin\w*|muert[eoa]s?|homicid\w*|tué(e|s|es)?|morts?|meurtre\w*|viol|attentat\w*|mort[eoa]s?|assassinat\w*|morre\w*|estupr\w*)(?![\p{L}])/iu;

export const isHeavy = (...texts: (string | undefined)[]) => texts.some((t) => !!t && (KO.test(t) || EN.test(t) || OTHER.test(t)));
