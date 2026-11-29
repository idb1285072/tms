/** Normalizes grammar answers by collapsing whitespace, trimming, and ignoring trailing period/case. */
export function normalizeGrammarAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\.+$/, '')
    .toLowerCase();
}

/** Evaluates a student's fill-in-the-blank or sentence transformation answer. */
export function checkGrammarAnswer(userAnswer: string, expectedAnswer: string): boolean {
  const normalizedUser = normalizeGrammarAnswer(userAnswer);
  const normalizedExpected = normalizeGrammarAnswer(expectedAnswer);
  if (!normalizedUser) return false;
  return normalizedUser === normalizedExpected;
}
