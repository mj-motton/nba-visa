export function normalizeSearchTerm(query: string) {
  const normalized = query
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  return `%${normalized}%`;
}
