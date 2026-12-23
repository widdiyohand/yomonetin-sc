import { useState } from 'react';

interface ArtworkMediaProps {
  src?: string;
  artworkKey?: string;
  accent?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
}

function DarkShowcaseArtwork({
  artworkKey = 'editorial-book',
  title,
}: {
  artworkKey?: string;
  title: string;
}) {
  const shortLabel = title.split(' ').slice(0, 3).join(' ');

  switch (artworkKey) {
    case 'editorial-book':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-book" cx="50%" cy="22%" r="72%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.46" />
              <stop offset="65%" stopColor="#0C1428" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
            <linearGradient id="spine-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F85FF" />
              <stop offset="100%" stopColor="#1D44B8" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-book)" />
          <g transform="translate(108, 36)">
            <rect x="10" y="14" width="184" height="224" rx="8" fill="#000" fillOpacity="0.5" />
            <rect x="0" y="0" width="184" height="224" rx="6" fill="#0F1525" stroke="#ffffff" strokeOpacity="0.16" />
            <rect x="0" y="0" width="18" height="224" rx="4" fill="url(#spine-blue)" />
            <rect x="34" y="34" width="56" height="4" rx="2" fill="#6EA0FF" />
            <rect x="34" y="54" width="122" height="10" rx="2" fill="#F4F6FB" fillOpacity="0.9" />
            <rect x="34" y="72" width="96" height="10" rx="2" fill="#F4F6FB" fillOpacity="0.82" />
            <rect x="34" y="96" width="122" height="1" fill="#ffffff" fillOpacity="0.14" />
            <rect x="34" y="114" width="110" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.55" />
            <rect x="34" y="128" width="122" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.4" />
            <rect x="34" y="142" width="84" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.3" />
            <circle cx="48" cy="186" r="14" fill="#2E66F5" fillOpacity="0.35" stroke="#7AA5FF" strokeOpacity="0.6" />
            <rect x="70" y="180" width="64" height="5" rx="2" fill="#F4F6FB" fillOpacity="0.65" />
            <rect x="70" y="191" width="44" height="4" rx="2" fill="#8B96AC" fillOpacity="0.5" />
          </g>
        </svg>
      );

    case 'curriculum-grid':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-grid" cx="30%" cy="15%" r="80%">
              <stop offset="0%" stopColor="#285EF0" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-grid)" />
          <g transform="translate(46, 36)">
            <rect x="0" y="0" width="308" height="228" rx="10" fill="#0B101D" stroke="#ffffff" strokeOpacity="0.14" />
            <rect x="0" y="0" width="308" height="34" rx="10" fill="#121A2D" />
            <rect x="0" y="24" width="308" height="10" fill="#121A2D" />
            <line x1="0" y1="34" x2="308" y2="34" stroke="#ffffff" strokeOpacity="0.09" />
            <circle cx="18" cy="17" r="3.5" fill="#475569" />
            <circle cx="30" cy="17" r="3.5" fill="#475569" />
            <circle cx="42" cy="17" r="3.5" fill="#475569" />
            {[0, 1, 2].map((col) =>
              [0, 1].map((row) => {
                const x = 22 + col * 92;
                const y = 52 + row * 80;
                const isHighlight = col === 0 && row === 0;
                return (
                  <g key={`${col}-${row}`}>
                    <rect
                      x={x}
                      y={y}
                      width="80"
                      height="66"
                      rx="6"
                      fill={isHighlight ? '#2457E0' : '#12192B'}
                      stroke={isHighlight ? '#7AA5FF' : '#ffffff'}
                      strokeOpacity={isHighlight ? 0.8 : 0.1}
                    />
                    <rect
                      x={x + 10}
                      y={y + 14}
                      width="24"
                      height="4"
                      rx="2"
                      fill={isHighlight ? '#ffffff' : '#5B8EFF'}
                      fillOpacity={0.9}
                    />
                    <rect
                      x={x + 10}
                      y={y + 28}
                      width="56"
                      height="5"
                      rx="2"
                      fill="#F4F6FB"
                      fillOpacity={isHighlight ? 0.95 : 0.78}
                    />
                    <rect
                      x={x + 10}
                      y={y + 40}
                      width="44"
                      height="4"
                      rx="2"
                      fill={isHighlight ? '#DCE8FF' : '#8B96AC'}
                      fillOpacity={0.55}
                    />
                    <rect
                      x={x + 10}
                      y={y + 52}
                      width="30"
                      height="3"
                      rx="1.5"
                      fill={isHighlight ? '#DCE8FF' : '#64748B'}
                      fillOpacity={0.5}
                    />
                  </g>
                );
              })
            )}
          </g>
        </svg>
      );

    case 'prompt-cards':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-prompt" cx="62%" cy="28%" r="75%">
              <stop offset="0%" stopColor="#3B73FF" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-prompt)" />
          <g transform="translate(86, 44) rotate(-5 114 108)">
            <rect width="200" height="196" rx="10" fill="#0B101E" stroke="#ffffff" strokeOpacity="0.1" />
          </g>
          <g transform="translate(116, 46) rotate(4 100 98)">
            <rect width="200" height="196" rx="10" fill="#101729" stroke="#7AA5FF" strokeOpacity="0.4" />
            <rect x="22" y="26" width="52" height="5" rx="2" fill="#5B8EFF" />
            <rect x="22" y="44" width="144" height="9" rx="2" fill="#F4F6FB" fillOpacity="0.92" />
            <rect x="22" y="60" width="118" height="9" rx="2" fill="#F4F6FB" fillOpacity="0.82" />
            <line x1="22" y1="84" x2="178" y2="84" stroke="#ffffff" strokeOpacity="0.12" />
            <rect x="22" y="102" width="150" height="6" rx="2" fill="#A6B0C3" fillOpacity="0.48" />
            <rect x="22" y="116" width="136" height="6" rx="2" fill="#A6B0C3" fillOpacity="0.36" />
            <rect x="22" y="130" width="112" height="6" rx="2" fill="#A6B0C3" fillOpacity="0.28" />
            <rect x="22" y="156" width="70" height="22" rx="4" fill="#2E66F5" />
            <rect x="35" y="165" width="44" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.95" />
          </g>
        </svg>
      );

    case 'slide-deck':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-deck" cx="24%" cy="20%" r="80%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
            <linearGradient id="deck-blue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2B61EC" />
              <stop offset="100%" stopColor="#14328A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-deck)" />
          <rect x="76" y="74" width="276" height="168" rx="8" fill="#0B0F1B" stroke="#ffffff" strokeOpacity="0.08" />
          <rect x="48" y="54" width="276" height="168" rx="8" fill="#111829" stroke="#ffffff" strokeOpacity="0.18" />
          <rect x="48" y="54" width="106" height="168" rx="8" fill="url(#deck-blue)" />
          <rect x="144" y="54" width="10" height="168" fill="#1A42B2" />
          <rect x="68" y="84" width="42" height="4" rx="2" fill="#DCE8FF" fillOpacity="0.7" />
          <rect x="68" y="100" width="66" height="8" rx="2" fill="#FFFFFF" />
          <rect x="68" y="114" width="52" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="68" y="182" width="56" height="4" rx="2" fill="#DCE8FF" fillOpacity="0.6" />
          <rect x="176" y="82" width="124" height="54" rx="5" fill="#19233B" stroke="#ffffff" strokeOpacity="0.08" />
          <rect x="176" y="150" width="58" height="46" rx="5" fill="#1D2F5C" stroke="#5B8EFF" strokeOpacity="0.35" />
          <rect x="242" y="150" width="58" height="46" rx="5" fill="#151D31" stroke="#ffffff" strokeOpacity="0.08" />
          <circle cx="238" cy="109" r="14" fill="#3B73FF" fillOpacity="0.36" />
        </svg>
      );

    case 'photo-frame':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-frame" cx="50%" cy="15%" r="80%">
              <stop offset="0%" stopColor="#3B73FF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-frame)" />
          <rect x="58" y="34" width="284" height="232" rx="8" fill="#0E1424" stroke="#ffffff" strokeOpacity="0.16" />
          <rect x="78" y="54" width="244" height="166" rx="4" fill="#121E3A" />
          <circle cx="258" cy="104" r="24" fill="#5B8EFF" fillOpacity="0.6" />
          <path d="M78 220 L146 146 L212 220 Z" fill="#2E66F5" fillOpacity="0.82" />
          <path d="M168 220 L232 158 L322 220 Z" fill="#1B3D9E" fillOpacity="0.85" />
          <line x1="78" y1="242" x2="178" y2="242" stroke="#F4F6FB" strokeWidth="2.5" strokeOpacity="0.65" />
          <circle cx="304" cy="242" r="5" fill="#5B8EFF" />
        </svg>
      );

    case 'ledger-sheet':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-ledger" cx="72%" cy="22%" r="78%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-ledger)" />
          <rect x="48" y="36" width="304" height="228" rx="10" fill="#0D1322" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="70" y="60" width="90" height="8" rx="2" fill="#F4F6FB" fillOpacity="0.88" />
          <rect x="70" y="76" width="132" height="4" rx="2" fill="#8B96AC" fillOpacity="0.6" />
          <rect x="274" y="60" width="56" height="20" rx="4" fill="#2E66F5" fillOpacity="0.28" stroke="#5B8EFF" strokeOpacity="0.55" />
          {[0, 1, 2, 3, 4].map((idx) => {
            const h = [36, 54, 44, 72, 92][idx];
            const x = 76 + idx * 52;
            const y = 212 - h;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width="34"
                height={h}
                rx="4"
                fill={idx === 4 ? '#3B73FF' : '#1E2D52'}
                stroke={idx === 4 ? '#93B6FF' : '#ffffff'}
                strokeOpacity={idx === 4 ? 0.8 : 0.08}
              />
            );
          })}
          <line x1="70" y1="214" x2="330" y2="214" stroke="#ffffff" strokeOpacity="0.16" />
          <rect x="70" y="228" width="60" height="5" rx="2" fill="#8B96AC" fillOpacity="0.45" />
          <rect x="270" y="228" width="60" height="5" rx="2" fill="#5B8EFF" />
        </svg>
      );

    case 'audit-report':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-audit" cx="50%" cy="20%" r="80%">
              <stop offset="0%" stopColor="#285EF0" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-audit)" />
          <rect x="64" y="34" width="272" height="232" rx="10" fill="#0E1424" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="90" y="62" width="112" height="9" rx="2" fill="#F4F6FB" fillOpacity="0.92" />
          <rect x="90" y="79" width="76" height="4" rx="2" fill="#5B8EFF" />
          <line x1="90" y1="98" x2="310" y2="98" stroke="#ffffff" strokeOpacity="0.12" />
          {[0, 1, 2].map((i) => {
            const y = 118 + i * 44;
            return (
              <g key={i}>
                <circle cx="102" cy={y + 10} r="10" fill="#2E66F5" fillOpacity="0.28" stroke="#5B8EFF" strokeOpacity="0.65" />
                <path
                  d={`M97 ${y + 10} l3.5 3.5 l6 -7`}
                  fill="none"
                  stroke="#9CC0FF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="122" y={y + 2} width={140 - i * 18} height="6" rx="2" fill="#F4F6FB" fillOpacity="0.82" />
                <rect x="122" y={y + 14} width="176" height="4" rx="2" fill="#8B96AC" fillOpacity="0.45" />
              </g>
            );
          })}
        </svg>
      );

    case 'clipping-timeline':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-clip" cx="50%" cy="24%" r="76%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-clip)" />
          <rect x="44" y="34" width="312" height="232" rx="10" fill="#0C1221" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="150" y="52" width="100" height="122" rx="8" fill="#121C36" stroke="#7AA5FF" strokeOpacity="0.65" />
          <polygon points="190,94 190,124 216,109" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="166" y="148" width="68" height="6" rx="3" fill="#9CC0FF" fillOpacity="0.8" />
          <rect x="176" y="159" width="48" height="4" rx="2" fill="#8B96AC" fillOpacity="0.55" />
          <rect x="66" y="196" width="268" height="18" rx="4" fill="#141C30" />
          <rect x="74" y="199" width="64" height="12" rx="3" fill="#2E66F5" fillOpacity="0.85" />
          <rect x="146" y="199" width="84" height="12" rx="3" fill="#4F85FF" fillOpacity="0.9" />
          <rect x="238" y="199" width="52" height="12" rx="3" fill="#1E3F99" />
          <rect x="66" y="222" width="268" height="12" rx="3" fill="#141C30" />
          <rect x="92" y="224" width="142" height="8" rx="2" fill="#5B8EFF" fillOpacity="0.5" />
          <line x1="188" y1="186" x2="188" y2="244" stroke="#9CC0FF" strokeWidth="2" />
          <circle cx="188" cy="186" r="4" fill="#FFFFFF" />
          <rect x="66" y="54" width="56" height="18" rx="4" fill="#2E66F5" fillOpacity="0.28" stroke="#5B8EFF" strokeOpacity="0.5" />
          <text x="94" y="66" textAnchor="middle" fontSize="9" fill="#DCE8FF" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            9:16
          </text>
        </svg>
      );

    case 'prompt-console':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-pconsole" cx="60%" cy="22%" r="78%">
              <stop offset="0%" stopColor="#3B73FF" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-pconsole)" />
          <rect x="44" y="38" width="312" height="224" rx="10" fill="#0C1221" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="44" y="38" width="312" height="32" rx="10" fill="#121A2E" />
          <rect x="44" y="58" width="312" height="12" fill="#121A2E" />
          <circle cx="64" cy="54" r="3.5" fill="#475569" />
          <circle cx="76" cy="54" r="3.5" fill="#475569" />
          <circle cx="88" cy="54" r="3.5" fill="#475569" />
          <rect x="66" y="88" width="76" height="18" rx="4" fill="#2E66F5" fillOpacity="0.28" stroke="#5B8EFF" strokeOpacity="0.55" />
          <rect x="76" y="95" width="56" height="4" rx="2" fill="#9CC0FF" />
          <rect x="66" y="118" width="268" height="58" rx="7" fill="#10182C" stroke="#5B8EFF" strokeOpacity="0.35" />
          <rect x="82" y="133" width="166" height="6" rx="2" fill="#F4F6FB" fillOpacity="0.9" />
          <rect x="82" y="147" width="210" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.55" />
          <rect x="82" y="160" width="142" height="5" rx="2" fill="#5B8EFF" fillOpacity="0.7" />
          <rect x="66" y="190" width="268" height="50" rx="7" fill="#122144" stroke="#7AA5FF" strokeOpacity="0.55" />
          <rect x="82" y="206" width="128" height="6" rx="2" fill="#DCE8FF" fillOpacity="0.9" />
          <rect x="82" y="220" width="184" height="5" rx="2" fill="#9CC0FF" fillOpacity="0.55" />
          <rect x="284" y="205" width="34" height="20" rx="4" fill="#2E66F5" />
        </svg>
      );

    case 'automation-nodes':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-auto" cx="48%" cy="48%" r="76%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-auto)" />
          <path d="M116 150 C145 150 145 92 178 92" fill="none" stroke="#5B8EFF" strokeWidth="2" strokeOpacity="0.7" />
          <path d="M116 150 C145 150 145 208 178 208" fill="none" stroke="#5B8EFF" strokeWidth="2" strokeOpacity="0.7" />
          <path d="M236 92 C264 92 264 150 292 150" fill="none" stroke="#7AA5FF" strokeWidth="2" strokeOpacity="0.85" />
          <path d="M236 208 C264 208 264 150 292 150" fill="none" stroke="#7AA5FF" strokeWidth="2" strokeOpacity="0.85" />
          <rect x="44" y="122" width="76" height="56" rx="10" fill="#101728" stroke="#ffffff" strokeOpacity="0.18" />
          <rect x="60" y="142" width="44" height="6" rx="2" fill="#F4F6FB" fillOpacity="0.9" />
          <rect x="60" y="154" width="32" height="4" rx="2" fill="#5B8EFF" />
          <rect x="174" y="64" width="72" height="56" rx="10" fill="#122144" stroke="#5B8EFF" strokeOpacity="0.75" />
          <circle cx="210" cy="86" r="10" fill="#2E66F5" />
          <rect x="190" y="102" width="40" height="4" rx="2" fill="#DCE8FF" />
          <rect x="174" y="180" width="72" height="56" rx="10" fill="#122144" stroke="#5B8EFF" strokeOpacity="0.75" />
          <circle cx="210" cy="202" r="10" fill="#3B73FF" />
          <rect x="190" y="218" width="40" height="4" rx="2" fill="#DCE8FF" />
          <rect x="286" y="122" width="72" height="56" rx="10" fill="#2E66F5" stroke="#9CC0FF" strokeOpacity="0.85" />
          <path d="M312 150 l6 6 l14 -14" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'scraping-pipeline':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-scrape" cx="72%" cy="28%" r="78%">
              <stop offset="0%" stopColor="#285EF0" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-scrape)" />
          <rect x="44" y="54" width="114" height="192" rx="9" fill="#0D1426" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="60" y="76" width="82" height="14" rx="3" fill="#172342" />
          <rect x="60" y="102" width="70" height="6" rx="2" fill="#8B96AC" fillOpacity="0.6" />
          <rect x="60" y="118" width="82" height="6" rx="2" fill="#8B96AC" fillOpacity="0.45" />
          <rect x="60" y="142" width="60" height="6" rx="2" fill="#5B8EFF" fillOpacity="0.7" />
          <rect x="60" y="158" width="78" height="6" rx="2" fill="#8B96AC" fillOpacity="0.45" />
          <rect x="60" y="182" width="72" height="6" rx="2" fill="#5B8EFF" fillOpacity="0.7" />
          <rect x="60" y="198" width="64" height="6" rx="2" fill="#8B96AC" fillOpacity="0.45" />
          <path d="M166 150 L194 150" stroke="#7AA5FF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M186 143 L194 150 L186 157" fill="none" stroke="#7AA5FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="202" y="54" width="154" height="192" rx="9" fill="#0D1426" stroke="#5B8EFF" strokeOpacity="0.55" />
          <rect x="202" y="54" width="154" height="32" rx="9" fill="#193373" />
          <rect x="202" y="76" width="154" height="10" fill="#193373" />
          <rect x="218" y="66" width="38" height="5" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="274" y="66" width="34" height="5" rx="2" fill="#DCE8FF" fillOpacity="0.75" />
          {[0, 1, 2, 3, 4].map((row) => {
            const y = 100 + row * 28;
            return (
              <g key={row}>
                <rect x="218" y={y} width="54" height="8" rx="2" fill={row % 2 === 0 ? '#F4F6FB' : '#A6B0C3'} fillOpacity="0.75" />
                <rect x="282" y={y} width="32" height="8" rx="2" fill="#5B8EFF" fillOpacity="0.75" />
                <rect x="322" y={y} width="18" height="8" rx="2" fill="#2E66F5" fillOpacity="0.4" />
                <line x1="218" y1={y + 18} x2="340" y2={y + 18} stroke="#ffffff" strokeOpacity="0.08" />
              </g>
            );
          })}
        </svg>
      );

    case 'vibe-coding':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-vibe" cx="42%" cy="18%" r="82%">
              <stop offset="0%" stopColor="#3B73FF" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-vibe)" />
          <rect x="38" y="40" width="160" height="220" rx="10" fill="#0B101D" stroke="#ffffff" strokeOpacity="0.14" />
          <circle cx="56" cy="58" r="3.5" fill="#475569" />
          <circle cx="68" cy="58" r="3.5" fill="#475569" />
          <circle cx="80" cy="58" r="3.5" fill="#475569" />
          <rect x="54" y="84" width="66" height="5" rx="2" fill="#5B8EFF" />
          <rect x="64" y="100" width="102" height="5" rx="2" fill="#DCE8FF" fillOpacity="0.7" />
          <rect x="64" y="116" width="84" height="5" rx="2" fill="#8B96AC" fillOpacity="0.6" />
          <rect x="54" y="138" width="94" height="5" rx="2" fill="#5B8EFF" fillOpacity="0.9" />
          <rect x="64" y="154" width="114" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.55" />
          <rect x="64" y="170" width="76" height="5" rx="2" fill="#9CC0FF" fillOpacity="0.7" />
          <rect x="54" y="192" width="108" height="5" rx="2" fill="#8B96AC" fillOpacity="0.5" />
          <rect x="54" y="216" width="54" height="16" rx="4" fill="#2E66F5" />
          <rect x="212" y="40" width="150" height="220" rx="10" fill="#10182C" stroke="#5B8EFF" strokeOpacity="0.6" />
          <rect x="228" y="60" width="68" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="228" y="76" width="110" height="5" rx="2" fill="#A6B0C3" fillOpacity="0.55" />
          <rect x="228" y="96" width="118" height="68" rx="7" fill="#172A57" stroke="#7AA5FF" strokeOpacity="0.45" />
          <circle cx="287" cy="130" r="18" fill="#2E66F5" fillOpacity="0.85" />
          <rect x="228" y="180" width="54" height="58" rx="6" fill="#141F38" stroke="#ffffff" strokeOpacity="0.08" />
          <rect x="292" y="180" width="54" height="58" rx="6" fill="#141F38" stroke="#ffffff" strokeOpacity="0.08" />
        </svg>
      );

    case 'design-canvas':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-design" cx="30%" cy="22%" r="82%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-design)" />
          <rect x="46" y="42" width="196" height="216" rx="10" fill="#0F172A" stroke="#5B8EFF" strokeOpacity="0.55" />
          <rect x="66" y="62" width="156" height="92" rx="6" fill="#1A3270" />
          <rect x="82" y="84" width="90" height="10" rx="2" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="82" y="102" width="66" height="10" rx="2" fill="#9CC0FF" fillOpacity="0.85" />
          <rect x="82" y="124" width="46" height="14" rx="4" fill="#3B73FF" />
          <rect x="66" y="170" width="72" height="68" rx="6" fill="#141E35" stroke="#ffffff" strokeOpacity="0.1" />
          <rect x="150" y="170" width="72" height="68" rx="6" fill="#141E35" stroke="#ffffff" strokeOpacity="0.1" />
          <rect x="258" y="42" width="96" height="104" rx="10" fill="#0C1221" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="274" y="60" width="30" height="30" rx="6" fill="#2E66F5" />
          <rect x="310" y="60" width="28" height="30" rx="6" fill="#7AA5FF" />
          <rect x="274" y="98" width="30" height="30" rx="6" fill="#162958" />
          <rect x="310" y="98" width="28" height="30" rx="6" fill="#F4F6FB" />
          <rect x="258" y="162" width="96" height="96" rx="10" fill="#0C1221" stroke="#ffffff" strokeOpacity="0.14" />
          <text x="306" y="214" textAnchor="middle" fontSize="34" fill="#F4F6FB" fontFamily="Fraunces, Georgia, serif" fontStyle="italic">
            Aa
          </text>
        </svg>
      );

    case 'ugc-creator':
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-ugc" cx="50%" cy="20%" r="80%">
              <stop offset="0%" stopColor="#3B73FF" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-ugc)" />
          <rect x="132" y="26" width="136" height="248" rx="22" fill="#0C1324" stroke="#7AA5FF" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="174" y="38" width="52" height="8" rx="4" fill="#06080F" />
          <rect x="144" y="54" width="112" height="176" rx="12" fill="#14234A" />
          <circle cx="200" cy="116" r="24" fill="#5B8EFF" fillOpacity="0.45" stroke="#9CC0FF" strokeOpacity="0.65" />
          <path d="M164 196 C164 166 236 166 236 196" fill="#2E66F5" fillOpacity="0.65" />
          <circle cx="200" cy="142" r="18" fill="#1E3F99" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.5" />
          <polygon points="195,134 195,150 209,142" fill="#FFFFFF" />
          <rect x="156" y="204" width="88" height="14" rx="4" fill="#06080F" fillOpacity="0.65" />
          <rect x="164" y="209" width="72" height="4" rx="2" fill="#F4F6FB" fillOpacity="0.9" />
          <rect x="172" y="246" width="56" height="6" rx="3" fill="#475569" />
          <rect x="44" y="88" width="72" height="58" rx="8" fill="#0E1629" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="56" y="104" width="46" height="5" rx="2" fill="#7AA5FF" />
          <rect x="56" y="116" width="38" height="4" rx="2" fill="#F4F6FB" fillOpacity="0.7" />
          <rect x="56" y="126" width="44" height="4" rx="2" fill="#8B96AC" fillOpacity="0.5" />
          <rect x="284" y="146" width="72" height="58" rx="8" fill="#0E1629" stroke="#ffffff" strokeOpacity="0.14" />
          <rect x="296" y="162" width="36" height="5" rx="2" fill="#5B8EFF" />
          <rect x="296" y="174" width="46" height="4" rx="2" fill="#F4F6FB" fillOpacity="0.7" />
          <rect x="296" y="184" width="32" height="4" rx="2" fill="#8B96AC" fillOpacity="0.5" />
        </svg>
      );

    case 'workflow-flow':
    default:
      return (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full"
          role="img"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="glow-flow" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#2E66F5" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#06080F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#glow-flow)" />
          <line x1="120" y1="100" x2="210" y2="150" stroke="#5B8EFF" strokeWidth="2" strokeOpacity="0.65" />
          <line x1="120" y1="200" x2="210" y2="150" stroke="#5B8EFF" strokeWidth="2" strokeOpacity="0.65" />
          <line x1="210" y1="150" x2="300" y2="150" stroke="#7AA5FF" strokeWidth="2" strokeOpacity="0.85" />
          <rect x="52" y="72" width="110" height="56" rx="8" fill="#101728" stroke="#ffffff" strokeOpacity="0.16" />
          <rect x="68" y="90" width="60" height="6" rx="2" fill="#F4F6FB" fillOpacity="0.88" />
          <rect x="68" y="104" width="76" height="4" rx="2" fill="#8B96AC" fillOpacity="0.55" />
          <rect x="52" y="172" width="110" height="56" rx="8" fill="#101728" stroke="#ffffff" strokeOpacity="0.16" />
          <rect x="68" y="190" width="52" height="6" rx="2" fill="#F4F6FB" fillOpacity="0.88" />
          <rect x="68" y="204" width="72" height="4" rx="2" fill="#8B96AC" fillOpacity="0.55" />
          <circle cx="212" cy="150" r="24" fill="#2E66F5" stroke="#9CC0FF" strokeWidth="1.5" />
          <rect x="202" y="146" width="20" height="8" rx="2" fill="#FFFFFF" />
          <rect x="260" y="122" width="88" height="56" rx="8" fill="#121C36" stroke="#5B8EFF" strokeWidth="1.5" />
          <rect x="276" y="140" width="48" height="6" rx="2" fill="#9CC0FF" />
          <rect x="276" y="154" width="56" height="4" rx="2" fill="#A6B0C3" fillOpacity="0.55" />
          <text
            x="200"
            y="272"
            textAnchor="middle"
            fontSize="11"
            fill="#A6B0C3"
            fontFamily="Plus Jakarta Sans, sans-serif"
            opacity="0.75"
          >
            {shortLabel}
          </text>
        </svg>
      );
  }
}

export function ArtworkMedia({
  src,
  artworkKey,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: ArtworkMediaProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0A0E18] ${aspectClass} ${className}`}
    >
      {src && !imgError ? (
        <>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover brightness-[0.94] contrast-[1.04] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
        </>
      ) : (
        <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
          <DarkShowcaseArtwork artworkKey={artworkKey} title={alt} />
        </div>
      )}
    </div>
  );
}
