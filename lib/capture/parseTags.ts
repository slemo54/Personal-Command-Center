export function parseTags(input: string): string[] {
  const tags = input
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  return Array.from(new Set(tags));
}


