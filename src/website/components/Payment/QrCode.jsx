const SIZE = 25

const isFinder = (x, y) => {
  const inBox = (bx, by) => x >= bx && x < bx + 7 && y >= by && y < by + 7
  return inBox(0, 0) || inBox(SIZE - 7, 0) || inBox(0, SIZE - 7)
}

const finderCell = (x, y) => {
  const lx = x % (SIZE - 7) === x ? x : x - (SIZE - 7)
  const ly = y % (SIZE - 7) === y ? y : y - (SIZE - 7)
  const edge = lx === 0 || lx === 6 || ly === 0 || ly === 6
  const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4
  return edge || core
}

const buildCells = (seed) => {
  let state = [...seed].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) >>> 0
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
  const cells = []
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const on = isFinder(x, y) ? finderCell(x, y) : random() > 0.5
      if (on) cells.push([x, y])
    }
  }
  return cells
}

export default function QrCode({ value, label }) {
  const cells = buildCells(value)
  return (
    <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect x="-2" y="-2" width={SIZE + 4} height={SIZE + 4} fill="#fff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#062a66" />
      ))}
      <rect x={SIZE / 2 - 3} y={SIZE / 2 - 3} width="6" height="6" rx="1" fill="#fff" />
      <rect x={SIZE / 2 - 2.2} y={SIZE / 2 - 2.2} width="4.4" height="4.4" rx="1" fill="#e31e24" />
    </svg>
  )
}
