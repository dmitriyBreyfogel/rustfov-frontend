const trees = Array.from({ length: 115 }, (_, i) => ({
  x: i * 9,
  y: 243 + Math.sin(i / 15) * 13,
  size: 0.35 + (Math.sin(i * 37) + 1) * 0.45,
}));

export function Landscape() {
  return (
    <svg
      className="landscape"
      viewBox="0 0 1024 300"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#284253" />
          <stop offset="1" stopColor="#fab584" />
        </linearGradient>
        <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse">
          <path d="M54 0H0V54" stroke="#fff" opacity=".19" fill="none" />
        </pattern>
        <path
          id="pine"
          d="M0 0l-9-1 5-10-4 1 5-13-3 1 6-25 6 25-3-1 5 13-4-1 5 10Z"
        />
        <filter id="grain">
          <feTurbulence
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#sky)" d="M0 0H1024V300H0Z" />
      <circle cx="783" cy="142" r="95" fill="#ff905d" />
      <circle
        cx="783"
        cy="142"
        r="121"
        fill="none"
        stroke="#ffdabe"
        opacity=".56"
        strokeDasharray="1 4"
      />
      <path
        fill="#876e65"
        d="M0 175L450 92 555 134 601 106 670 163 744 149 793 177 930 100 976 112 1024 77V300H0"
      />
      <path
        fill="#3c5056"
        d="M0 200L500 126 643 193 737 162 845 190 940 145 1024 167V300H0"
      />
      <g stroke="#192932" strokeWidth="4" fill="none">
        <path d="M715 250L746 120H808L835 242M732 178H821M743 128L821 179 726 222M810 128L733 179 829 222M739 104L814 104 820 121H732ZM756 102V77M798 100V66M773 103V46" />
        <path
          fill="#192932"
          d="M745 105V86H754V98H800V86H809V106ZM735 83H818L803 74H748ZM726 124H827V131H726Z"
        />
        <path
          strokeWidth="1"
          d="M734 123V111H820V123M775 47L480 177M775 47L1024 158M766 60H782"
        />
      </g>
      {trees.map(({ x, y, size }) => (
        <use
          key={x}
          href="#pine"
          fill="#20333b"
          transform={`translate(${x} ${y}) scale(${size})`}
        />
      ))}
      <path
        fill="#15242c"
        d="M0 220L550 200 650 231 716 216 831 220 918 236 1024 209V300H0"
      />
      {trees.slice(-7).map(({ x, y, size }) => (
        <use
          key={x}
          href="#pine"
          fill="#101c24"
          transform={`translate(${x} ${y + 26}) scale(${size * 3})`}
        />
      ))}
      <path d="M0 0H1024V300H0Z" fill="url(#grid)" />
      <path filter="url(#grain)" d="M0 0H1024V300H0Z" opacity=".1" />
    </svg>
  );
}
