import * as React from "react";

const WAVE_BARS = [
  10, 21, 34, 16, 30, 50, 78, 49, 27, 58, 90, 63, 39, 73, 102, 76, 44, 64, 89,
  58, 36, 64, 45, 20, 33, 13, 8,
];

export function WaveArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 330 128"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 64h326" stroke="#a6b394" strokeDasharray="2 6" />
      {WAVE_BARS.map((h, i) => (
        <rect
          key={i}
          x={10 + i * 12}
          y={64 - h / 2}
          width="4"
          height={h}
          rx="2"
          fill={i % 5 === 0 ? "#9aa98b" : "#5c7653"}
        />
      ))}
    </svg>
  );
}

export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className ?? "mx-auto w-full max-w-[460px]"}
      viewBox="0 0 520 355"
      fill="none"
    >
      <defs>
        <pattern
          id="art-dots"
          width="13"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.4" cy="1.4" r="1.05" fill="#b9c0a8" />
        </pattern>
        <clipPath id="art-circle">
          <circle cx="280" cy="177" r="152" />
        </clipPath>
      </defs>
      <circle cx="280" cy="177" r="151" fill="#e8ebdc" />
      <path
        d="M130 24h302v305H130z"
        fill="url(#art-dots)"
        clipPath="url(#art-circle)"
      />
      <circle cx="280" cy="177" r="150" stroke="#c8ceba" />
      <circle cx="280" cy="177" r="112" stroke="#c8ceba" />
      <circle
        cx="280"
        cy="177"
        r="127"
        stroke="#c8ceba"
        strokeDasharray="3 5"
      />
      <path
        d="M472 104v21m-10-10h20M100 242v21m-10-10h20M405 43v16m-8-8h16"
        stroke="#849376"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="139" cy="103" r="4" fill="#8da181" />
      <circle cx="430" cy="236" r="4" fill="#8da181" />
      <circle cx="316" cy="325" r="3" fill="#8da181" />
      <g transform="rotate(-11 211 173)">
        <rect
          x="124"
          y="73"
          width="172"
          height="210"
          rx="18"
          fill="#a8b398"
          opacity=".33"
          transform="translate(1 8)"
        />
        <rect
          x="124"
          y="73"
          width="172"
          height="210"
          rx="18"
          fill="#fffdf8"
          stroke="#d5d7c8"
        />
        <rect x="144" y="92" width="36" height="36" rx="10" fill="#e5ecdd" />
        <path
          d="M155 101h10l5 5v14h-15zM165 101v6h5M158 111h9m-9 4h7"
          stroke="#405b3e"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M145 149h105m-105 12h128m-128 12h88m-88 68h119m-119 12h76"
          stroke="#d6d7cb"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="144" y="190" width="132" height="32" rx="7" fill="#e9eee0" />
        <path
          d="M154 201h112m-112 10h77"
          stroke="#8a9c7d"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(8 312 182)">
        <rect
          x="233"
          y="109"
          width="182"
          height="153"
          rx="20"
          fill="#a8b398"
          opacity=".36"
          transform="translate(2 8)"
        />
        <rect
          x="233"
          y="109"
          width="182"
          height="153"
          rx="20"
          fill="#fdfdf8"
          stroke="#d5d7c8"
        />
        <path
          d="M251 183h146"
          stroke="#b8c5ad"
          strokeDasharray="3 4"
        />
        {[12, 24, 14, 38, 53, 31, 49, 67, 42, 55, 31, 17, 23, 11].map(
          (h, i) => (
            <rect
              key={i}
              x={252 + i * 10.7}
              y={183 - h / 2}
              width="3.5"
              height={h}
              rx="1.75"
              fill={i % 3 === 0 ? "#94a787" : "#58724e"}
            />
          )
        )}
        <circle cx="324" cy="228" r="15" fill="#26342a" />
        <rect
          x="321"
          y="220"
          width="6"
          height="11"
          rx="3"
          stroke="#f5f5ea"
          strokeWidth="1.2"
        />
        <path
          d="M318 227v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6"
          stroke="#f5f5ea"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="254" cy="130" r="3" fill="#6d8863" />
        <path
          d="M263 130h32"
          stroke="#c6d0be"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(9 420 251)">
        <rect
          x="389"
          y="223"
          width="59"
          height="59"
          rx="18"
          fill="#dce7d6"
          stroke="#c0cfb7"
        />
        <path
          d="M419 236l11 4v8c0 8-5 12-11 15-6-3-11-7-11-15v-8z"
          stroke="#486344"
          strokeWidth="1.5"
        />
        <path
          d="m413 248 4 4 7-8"
          stroke="#486344"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M83 174h32m-10-7 10 7-10 7"
        stroke="#75896c"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
