export type AssistantCacheLanguage = "en" | "fr" | "mg";

export type CacheableAssistantQuestion = {
  language: AssistantCacheLanguage;
  tokens: string[];
};

export type AssistantAnswerCacheEntry = CacheableAssistantQuestion & {
  contextHash: string;
  answer: string;
  createdAt: number;
};

const STOP_WORDS = new Set([
  "a",
  "about",
  "afaka",
  "ahoana",
  "avec",
  "are",
  "astech",
  "ary",
  "au",
  "aux",
  "be",
  "can",
  "ce",
  "combien",
  "comment",
  "de",
  "des",
  "do",
  "does",
  "du",
  "en",
  "est",
  "et",
  "for",
  "have",
  "how",
  "ianareo",
  "inona",
  "in",
  "is",
  "la",
  "le",
  "les",
  "manao",
  "ny",
  "of",
  "on",
  "ou",
  "pour",
  "propose",
  "proposent",
  "proposez",
  "quel",
  "quelle",
  "quelles",
  "quels",
  "sont",
  "the",
  "to",
  "un",
  "une",
  "ve",
  "vous",
  "vos",
  "votre",
  "what",
  "where",
  "which",
  "with",
  "you",
  "your",
  "à",
]);

const LANGUAGE_MARKERS: Record<AssistantCacheLanguage, Set<string>> = {
  en: new Set(["are", "can", "does", "how", "what", "which", "where", "you", "your"]),
  fr: new Set([
    "avez",
    "combien",
    "comment",
    "est",
    "quel",
    "quels",
    "quelle",
    "quelles",
    "sont",
    "votre",
    "vos",
  ]),
  mg: new Set(["ahoana", "afaka", "ianareo", "inona", "manao", "manana", "ny", "tolotra", "ve"]),
};

const PERSONAL_DETAILS =
  /\b(ma maison|mon adresse|mon budget|mon nom|mon numéro|mon projet|mon terrain|my address|my budget|my house|my name|my phone|my project|my plot|je m'appelle|my name is|my phone number|ny adiresiko|ny anarako|ny taniko|ny tetikasako|ny tranoko|ny teti-bolako)\b/i;
const EMAIL_ADDRESS = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const PHONE_NUMBER = /(?:\+?\d[\d\s().-]{7,}\d)/;

function getLanguage(tokens: string[]): AssistantCacheLanguage | null {
  const scores = Object.entries(LANGUAGE_MARKERS).map(([language, markers]) => ({
    language: language as AssistantCacheLanguage,
    score: tokens.filter((token) => markers.has(token)).length,
  }));
  scores.sort((left, right) => right.score - left.score);
  if (scores[0]?.score === 0 || scores[0]?.score === scores[1]?.score) return null;
  return scores[0]?.language ?? null;
}

export function getCacheableAssistantQuestion(question: string): CacheableAssistantQuestion | null {
  if (
    question.length > 350 ||
    EMAIL_ADDRESS.test(question) ||
    PHONE_NUMBER.test(question) ||
    PERSONAL_DETAILS.test(question) ||
    /\d/.test(question)
  ) {
    return null;
  }

  const words =
    question
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .match(/\p{L}+/gu) ?? [];
  const language = getLanguage(words);
  if (!language) return null;

  const tokens = [
    ...new Set(
      words
        .map((word) => (word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word))
        .filter((word) => word.length > 2 && !STOP_WORDS.has(word)),
    ),
  ].sort();
  if (tokens.length < 3) return null;

  return { language, tokens };
}

export function findCachedAssistantAnswer(
  question: CacheableAssistantQuestion,
  entries: AssistantAnswerCacheEntry[],
  contextHash: string,
  now = Date.now(),
): AssistantAnswerCacheEntry | null {
  const normalized = question.tokens.join(" ");
  const validEntries = entries
    .filter(
      (entry) =>
        entry.contextHash === contextHash &&
        entry.language === question.language &&
        now - entry.createdAt < 30 * 24 * 60 * 60 * 1000,
    )
    .sort((left, right) => right.createdAt - left.createdAt);

  const exactMatch = validEntries.find((entry) => entry.tokens.join(" ") === normalized);
  if (exactMatch) return exactMatch;

  let bestMatch: AssistantAnswerCacheEntry | null = null;
  let bestScore = 0;
  const questionTokens = new Set(question.tokens);
  for (const entry of validEntries) {
    const entryTokens = new Set(entry.tokens);
    const intersection = [...questionTokens].filter((token) => entryTokens.has(token)).length;
    const union = new Set([...questionTokens, ...entryTokens]).size;
    const score = union ? intersection / union : 0;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  return bestScore >= 0.78 ? bestMatch : null;
}
