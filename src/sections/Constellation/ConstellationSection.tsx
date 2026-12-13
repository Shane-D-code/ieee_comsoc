import { useState } from 'react'
import { networkNodes, nodeConnections } from '../../data/network'

const POSITIONS: Record<string, { x: number; y: number }> = {
  'wireless-communication': { x: 400, y: 228 },
  '5g': { x: 188, y: 112 },
  iot: { x: 604, y: 120 },
  'signal-processing': { x: 148, y: 326 },
  networking: { x: 650, y: 314 },
  'technical-events': { x: 300, y: 404 },
  'student-initiatives': { x: 512, y: 414 },
  'chapter-activities': { x: 694, y: 202 },
}

const edges = Object.entries(nodeConnections).flatMap(([from, targets]) =>
  targets
    .filter((to) => from < to)
    .map((to) => ({ from, to }))
    .filter(({ from: a, to: b }) => POSITIONS[a] && POSITIONS[b]),
)

export default function ConstellationSection() {
  const [activeId, setActiveId] = useState<string | null>(null)

  return (
    <section
      id="constellation"
      aria-labelledby="constellation-title"
      className="bg-[#F9EEE2] py-24 md:py-32"
    >
      <div className="container-shell">
        <div className="max-w-2xl">
          <p className="section-label">Interests</p>
          <h2
            id="constellation-title"
            className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
          >
            Our constellation
          </h2>
          <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
            The ideas and activities that orbit the chapter — each a node in the network we
            build together.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.38fr_0.62fr] lg:items-center lg:gap-10">
          <div className="hidden border border-[#D9CFC0] bg-[#FFF9F2] p-4 lg:block">
            <svg viewBox="0 0 820 500" className="h-auto w-full" aria-hidden="true">
              <defs>
                <pattern id="constGrid" width="50" height="50" patternUnits="userSpaceOnUse">
                  <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#D9CFC0" strokeWidth="0.5" opacity="0.4" />
                </pattern>
                <radialGradient id="constGlow">
                  <stop offset="0%" stopColor="#6689B5" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#6689B5" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect x="0" y="0" width="820" height="500" fill="url(#constGrid)" />
              <circle cx="400" cy="228" r="150" fill="url(#constGlow)" />

              {edges.map(({ from, to }) => {
                const a = POSITIONS[from]
                const b = POSITIONS[to]
                const connected = activeId === from || activeId === to
                return (
                  <line
                    key={`${from}-${to}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className="constellation-edge"
                    stroke={connected ? '#1B3157' : '#6689B5'}
                    strokeWidth={connected ? 1.5 : 1}
                    opacity={activeId ? (connected ? 0.9 : 0.14) : 0.32}
                  />
                )
              })}

              {networkNodes.map((node) => {
                const position = POSITIONS[node.id]
                if (!position) return null
                const isHub = node.id === 'wireless-communication'
                const isActive = activeId === node.id
                const isNeighbour = edges.some(
                  ({ from, to }) =>
                    (from === activeId && to === node.id) ||
                    (to === activeId && from === node.id),
                )
                const dimmed = Boolean(activeId) && !isActive && !isNeighbour
                const radius = isHub ? 25 : 17

                return (
                  <g
                    key={node.id}
                    className="constellation-node"
                    opacity={dimmed ? 0.34 : 1}
                    onMouseEnter={() => setActiveId(node.id)}
                    onMouseLeave={() => setActiveId(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={position.x}
                      cy={position.y}
                      r={radius}
                      fill={isHub || isActive ? '#1B3157' : '#F9EEE2'}
                      stroke={isHub || isActive ? '#1B3157' : '#6689B5'}
                      strokeWidth={isActive ? 1.6 : 1}
                    />
                    <circle
                      cx={position.x}
                      cy={position.y}
                      r={isHub ? 5 : 3.5}
                      fill={isHub ? '#C69A61' : isActive ? '#D7E3F2' : '#4A6E9B'}
                    />
                    <text
                      x={position.x}
                      y={position.y + (position.y < 260 ? -33 : 39)}
                      textAnchor="middle"
                      fill="#1B3157"
                      opacity={isActive ? 1 : 0.92}
                      style={{
                        fontSize: 15,
                        fontFamily: "'Cormorant Garamond', Georgia, serif",
                        fontWeight: isActive ? 600 : 500,
                      }}
                    >
                      {node.title}
                    </text>
                    <text
                      x={position.x}
                      y={position.y + (position.y < 260 ? -17 : 55)}
                      textAnchor="middle"
                      fill="#626B7C"
                      style={{
                        fontSize: 9,
                        fontFamily: "'IBM Plex Mono', monospace",
                        letterSpacing: '0.1em',
                      }}
                    >
                      {node.category.toUpperCase()}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div>
            <div className="mb-5 hidden items-center gap-3 lg:flex">
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-[#4A6E9B]">
                Trace a node
              </span>
              <span className="h-px flex-1 bg-[#D9CFC0]" aria-hidden="true" />
            </div>

            <ul className="relative border-l border-[#D9CFC0] pl-6 lg:border-l-0 lg:pl-0">
              {networkNodes.map((node, index) => {
                const active = activeId === node.id
                return (
                  <li key={node.id} className="relative pb-1 lg:pb-0">
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute -left-[27px] top-4 h-2.5 w-2.5 rounded-full border transition-colors lg:hidden',
                        active
                          ? 'border-[#1B3157] bg-[#1B3157]'
                          : 'border-[#6689B5] bg-[#F9EEE2]',
                      ].join(' ')}
                    />
                    <button
                      type="button"
                      onMouseEnter={() => setActiveId(node.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(node.id)}
                      onBlur={() => setActiveId(null)}
                      aria-pressed={active}
                      className={[
                        'group flex w-full items-baseline gap-3 border-b border-transparent py-3 text-left transition-colors lg:border-b-[#E8DFD1] lg:px-3',
                        active
                          ? 'text-[#1B3157] lg:bg-[#F3EBDD]'
                          : 'text-[#1B3157] lg:hover:bg-[#F3EBDD]/60',
                      ].join(' ')}
                    >
                      <span className="w-6 shrink-0 font-mono text-[0.52rem] tabular-nums tracking-[0.1em] text-[#626B7C]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-xl leading-tight">
                          {node.title}
                        </span>
                        <span className="mt-0.5 block font-mono text-[0.52rem] uppercase tracking-[0.18em] text-[#4A6E9B]">
                          {node.category}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={[
                          'hidden h-1.5 w-1.5 shrink-0 rounded-full lg:block',
                          active ? 'bg-[#C69A61]' : 'bg-[#D9CFC0]',
                        ].join(' ')}
                      />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
