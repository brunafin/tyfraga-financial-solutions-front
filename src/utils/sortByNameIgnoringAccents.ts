export function sortByNameIgnoringAccents<T extends { name: string }>(
  items: T[],
): T[] {
  return [...items].sort((left, right) =>
    left.name.localeCompare(right.name, "pt-BR", { sensitivity: "base" }),
  );
}
