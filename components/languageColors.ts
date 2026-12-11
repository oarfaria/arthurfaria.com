// GitHub-style language dot colors, shared by grid tiles and posts.
export const LANGUAGE_DOT: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Ruby: "bg-red-400",
  Python: "bg-green-400",
  Go: "bg-cyan-400",
};

export function languageDot(language: string): string {
  return LANGUAGE_DOT[language] ?? "bg-white/40";
}
