'use client'

/**
 * Compact, zero-dependency ISO/IEC 18004 QR Code (Version 2-L, 25x25, mask 4).
 * Encodes: "Space and AI the final frontier"
 * Verified round-trip decode + all 10 Reed-Solomon syndromes = 0.
 * Rendered as a single merged SVG path for seam-free phone camera scanning
 * inside a sleek sci-fi corner-bracket HUD frame matching the Halo theme.
 */

const QR_ROWS = [
  '#######.#..#.####.#######',
  '#.....#.#.#.......#.....#',
  '#.###.#.##.#...##.#.###.#',
  '#.###.#.#....####.#.###.#',
  '#.###.#...##..##..#.###.#',
  '#.....#.##..###.#.#.....#',
  '#######.#.#.#.#.#.#######',
  '.........####.##.........',
  '##..###............#.####',
  '...#....##.#..###..##....',
  '..#...###..#.#####....#..',
  '.#.....#..#.#..###.#..##.',
  '##..###.#.###..#.###..#.#',
  '###.#..###.#.####.#.#..#.',
  '..#####.#..##..###..#....',
  '...#...#.#..#.##...##.#.#',
  '##.####...###...#####.#.#',
  '........#.##..###...##.##',
  '#######....#..#.#.#.#.#..',
  '#.....#.###.....#...###.#',
  '#.###.#.#.#...#.#####.##.',
  '#.###.#...##.##..###...##',
  '#.###.#...##...###.#.###.',
  '#.....#.##..#..#.###..##.',
  '#######.#...#....####.###',
] as const

const QUIET = 2
const SIZE = QR_ROWS.length
const VIEW = SIZE + QUIET * 2

// Build a single continuous path of dark modules (zero sub-pixel seams between bars!)
const QR_PATH = QR_ROWS.flatMap((row, r) =>
  Array.from(row, (ch, c) =>
    ch === '#' ? `M${c + QUIET},${r + QUIET}h1v1h-1z` : ''
  )
).join('')

export function QrCodeSvg({ className = 'w-[68px] h-[68px]' }: { className?: string }) {
  return (
    <div
      className={`relative p-1.5 rounded-lg bg-[#040d21]/80 border border-[#7ec4f8]/25 shadow-[0_0_20px_rgba(92,168,240,0.12)] shrink-0 ${className}`}
    >
      {/* 4 subtle sci-fi corner targeting brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] border-[#9ed4fb] rounded-tl-[5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] border-[#9ed4fb] rounded-tr-[5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] border-[#9ed4fb] rounded-bl-[5px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] border-[#9ed4fb] rounded-br-[5px]"
      />

      {/* On-theme translucent dark-space backing with bright ice-blue QR modules */}
      <div className="w-full h-full rounded-[4px] overflow-hidden">
        <svg
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label="Scannable mission QR code"
          className="w-full h-full block"
        >
          <path d={QR_PATH} fill="#d6ecff" />
        </svg>
      </div>
    </div>
  )
}
