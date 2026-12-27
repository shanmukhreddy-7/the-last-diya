// The first lamp is the source. Each strand can carry fire once.
export const puzzles = [];
function stage(name, points, walk, fuel = 0, lotus = []) {
  const edges = walk.slice(1).map((v, i) => [walk[i], v]);
  puzzles.push({ name, points, edges, fuel, lotus });
}
function ring(n, r = 34, offset = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((i + offset) * 2 * Math.PI) / n;
    return [50 + Math.sin(a) * r, 50 - Math.cos(a) * r];
  });
}
stage("First Light", ring(4), [0, 1, 2, 3, 0]);
stage(
  "Twin Flames",
  [
    [50, 50],
    [18, 29],
    [18, 71],
    [82, 29],
    [82, 71],
  ],
  [0, 1, 2, 0, 3, 4, 0],
);
stage("The Courtyard", [...ring(4), [50, 50]], [0, 1, 2, 3, 0, 4, 2]);
stage("Lotus Gate", ring(6), [0, 1, 2, 3, 4, 5, 0], 4, [2]);
stage(
  "River Steps",
  [...ring(6), [50, 50]],
  [0, 1, 2, 3, 4, 5, 0, 6, 3],
  4,
  [2, 5],
);
stage(
  "Marigold",
  [...ring(8), [50, 50]],
  [0, 1, 2, 3, 4, 5, 6, 7, 0, 8, 4],
  5,
  [3, 6],
);
function petals(name, n, fuel, lotus) {
  const path = [0];
  for (let i = 0; i < n; i++) path.push(i + n, (i + 1) % n);
  for (let i = 1; i <= n; i++) path.push(i % n);
  stage(name, [...ring(n, 22), ...ring(n, 40, 0.5)], path, fuel, lotus);
}
petals("Peacock Garden", 4, 5, [2, 6]);
petals("Palace of Stars", 5, 5, [6, 8]);
petals("The Last Diya", 6, 5, [7, 9, 11]);
export function solve(p, path = [0], used = new Set(), oil = p.fuel) {
  if (used.size === p.edges.length) return [];
  if (p.fuel && !oil) return null;
  const from = path.at(-1);
  for (const [id, edge] of p.edges.entries()) {
    if (used.has(id) || !edge.includes(from)) continue;
    const target = edge.find((v) => v !== from);
    const refill = p.lotus.includes(target) && !path.includes(target);
    const rest = solve(
      p,
      [...path, target],
      new Set([...used, id]),
      refill ? p.fuel : oil - 1,
    );
    if (rest) return [target, ...rest];
  }
  return null;
}
