// A good way to finish in darts, where the last dart must be a double or the bull.
const singles = Array.from({ length: 20 }, (_, i) => [`${i + 1}`, i + 1, 0.5])
const trebles = Array.from({ length: 20 }, (_, i) => [`T${i + 1}`, (i + 1) * 3, { 20: 1.6, 19: 1.8, 18: 1.9, 17: 1.95 }[i + 1] ?? 2.2])
const scoring = [...singles, ...trebles, ["25", 25, 1.5], ["Bull", 50, 2.6]]
const easy = { 20: 0, 16: 0, 8: 0.2, 10: 0.2, 12: 0.2, 18: 0.2, 4: 0.3, 2: 0.4, 6: 0.4, 14: 0.4, 1: 1 }
const doubles = [...Array.from({ length: 20 }, (_, i) => [`D${i + 1}`, (i + 1) * 2, easy[i + 1] ?? 0.8]), ["Bull", 50, 2.6]]

export function finish(left, darts = 3) {
  let found
  for (let n = 1; n <= darts; n++) {
    let best = null
    const go = (rest, names, cost, max) => {
      if (names.length === n - 1) {
        const last = doubles.find((d) => d[1] === rest)
        if (last && (!best || cost + last[2] < best.cost)) best = { cost: cost + last[2], names: [...names, last[0]] }
        return
      }
      // The higher score comes first, so every way is looked at once.
      for (const [name, points, c] of scoring) if (points <= max && points < rest) go(rest - points, [...names, name], cost + c, points)
    }
    go(left, [], 0, 60)
    // With a dart to spare, a double is safer than the bull.
    if (best && !(best.names.at(-1) === "Bull" && n < darts)) return best.names
    found ??= best?.names
  }
  return found ?? null
}

export const chart = Array.from({ length: 169 }, (_, i) => 170 - i).map((n) => [n, finish(n)])
