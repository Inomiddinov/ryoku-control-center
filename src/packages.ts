import type { Row } from "./api";

export function installedPage(rows: Row[], filter: string, requested: number) {
  const needle = filter.trim().toLowerCase();
  const matching = needle
    ? rows.filter(({ id, name }) =>
        [id, name].some((value) => value.toLowerCase().includes(needle)),
      )
    : rows;
  const size = 50;
  const count = matching.length;
  const pages = Math.max(1, Math.ceil(count / size));
  const index = Math.max(0, Math.min(requested, pages - 1));
  return {
    rows: matching.slice(index * size, (index + 1) * size),
    index,
    pages,
    count,
  };
}
