export const year = (r) => (r.end || r.start).slice(0, 4);
export const duration = (r) =>
  r.start && r.end.length === 10
    ? (Date.parse(r.end) - Date.parse(r.start)) / 86400000
    : null;
export function totals(rows) {
  let m = {};
  for (let r of rows) m[year(r)] = (m[year(r)] || 0) + 1;
  return m;
}
