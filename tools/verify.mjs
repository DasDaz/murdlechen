// Brute-force check that the clues in puzzle have exactly one solution.
// Run: node tools/verify.mjs
const S = ['caganer', 'tio', 'gluhwein', 'mistletoe'];
const T = ['nutcracker', 'stocking', 'candycane', 'paper'];
const L = ['balcony', 'tree', 'kitchen', 'chimney'];

const height = { caganer: 8, tio: 30, gluhwein: 190, mistletoe: 25 };
const outdoor = { balcony: true, tree: false, kitchen: false, chimney: false };
const hasOven = { kitchen: true };
const fabric = { stocking: true };
const wooden = { tio: true };

const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

const clues = [
  // 1 The suspect on the balcony is shorter than 10 cm.
  (t, l) => S.every(s => l[s] !== 'balcony' || height[s] < 10),
  // 2 The nutcracker was found outdoors.
  (t, l) => S.every(s => t[s] !== 'nutcracker' || outdoor[l[s]]),
  // 3 Baron von Glühwein refuses to go near the chimney.
  (t, l) => l.gluhwein !== 'chimney',
  // 4 Whoever had the candy cane was in the room with an oven.
  (t, l) => S.every(s => t[s] !== 'candycane' || hasOven[l[s]]),
  // 5 Miss Mistletoe never touched the candy cane.
  (t, l) => t.mistletoe !== 'candycane',
  // 6 The stocking was nowhere near the chimney.
  (t, l) => S.every(s => t[s] !== 'stocking' || l[s] !== 'chimney'),
  // 7 The wooden suspect was holding something made of fabric.
  (t, l) => S.every(s => !wooden[s] || fabric[t[s]]),
];

const sols = [];
for (const tp of perms(T)) for (const lp of perms(L)) {
  const t = Object.fromEntries(S.map((s, i) => [s, tp[i]]));
  const l = Object.fromEntries(S.map((s, i) => [s, lp[i]]));
  if (clues.every(c => c(t, l))) sols.push({ t, l });
}
console.log(`${sols.length} solution(s)`);
for (const { t, l } of sols) for (const s of S) console.log(`  ${s} – ${t[s]} – ${l[s]}`);

// Each clue should be needed
clues.forEach((_, i) => {
  let n = 0;
  for (const tp of perms(T)) for (const lp of perms(L)) {
    const t = Object.fromEntries(S.map((s, j) => [s, tp[j]]));
    const l = Object.fromEntries(S.map((s, j) => [s, lp[j]]));
    if (clues.every((c, k) => k === i || c(t, l))) n++;
  }
  console.log(`without clue ${i + 1}: ${n} solution(s)`);
});
