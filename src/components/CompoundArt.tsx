"use client";

import { useId } from "react";
import type { AdminType } from "@/lib/types";

interface CompoundArtProps {
  type: AdminType;
  /** Rendered height in px. Width scales to the 80x120 viewBox. */
  size?: number;
  className?: string;
}

const VIEW_W = 80;
const VIEW_H = 120;

export function CompoundArt({ type, size = 110, className }: CompoundArtProps) {
  const uid = useId().replace(/:/g, "");
  const width = (size * VIEW_W) / VIEW_H;

  return (
    <svg
      width={width}
      height={size}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      fill="none"
      className={className}
      aria-hidden
    >
      {type === "vial" && <Vial uid={uid} />}
      {type === "dropper" && <Dropper uid={uid} />}
      {type === "nasal" && <NasalSpray uid={uid} />}
      {type === "powder" && <Powder uid={uid} />}
      {type === "capsule" && <Capsule uid={uid} />}
    </svg>
  );
}

function GlassGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.2" stopColor="#eef2ef" />
      <stop offset="0.55" stopColor="#dde4de" />
      <stop offset="1" stopColor="#c8d0c9" />
    </linearGradient>
  );
}

function MetalGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#eef0f1" />
      <stop offset="0.45" stopColor="#c6c8c9" />
      <stop offset="0.55" stopColor="#bcbebf" />
      <stop offset="1" stopColor="#a3a5a6" />
    </linearGradient>
  );
}

function SageGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#a9c2a2" />
      <stop offset="0.5" stopColor="#7a9b72" />
      <stop offset="1" stopColor="#5b7d56" />
    </linearGradient>
  );
}

function WhiteCapGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fdfdfc" />
      <stop offset="0.5" stopColor="#ededea" />
      <stop offset="1" stopColor="#d8d8d2" />
    </linearGradient>
  );
}

function Vial({ uid }: { uid: string }) {
  const g = (n: string) => `${uid}-${n}`;
  return (
    <>
      <defs>
        <GlassGradient id={g("glass")} />
        <MetalGradient id={g("metal")} />
        <linearGradient id={g("liquid")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e7c189" />
          <stop offset="0.5" stopColor="#d2a45f" />
          <stop offset="1" stopColor="#b9863f" />
        </linearGradient>
        <clipPath id={g("body")}>
          <rect x="24" y="46" width="32" height="70" rx="4" />
        </clipPath>
      </defs>

      <rect x="24" y="46" width="32" height="70" rx="4" fill={`url(#${g("glass")})`} />
      <g clipPath={`url(#${g("body")})`}>
        <rect x="24" y="78" width="32" height="38" fill={`url(#${g("liquid")})`} />
        <ellipse cx="40" cy="78" rx="16" ry="2.6" fill="#b9863f" opacity="0.55" />
      </g>

      <rect x="31" y="37" width="18" height="11" rx="1.5" fill={`url(#${g("glass")})`} />
      <rect x="28" y="20" width="24" height="19" rx="2.5" fill={`url(#${g("metal")})`} />
      <ellipse cx="40" cy="20" rx="12" ry="2.6" fill="#e3e5e6" />
      <rect x="28" y="32.5" width="24" height="2" fill="#969899" opacity="0.55" />

      <rect x="26.5" y="84" width="27" height="22" rx="2" fill="#ffffff" opacity="0.92" />
      <rect x="30" y="90" width="20" height="2.4" rx="1.2" fill="#cdd4ce" />
      <rect x="30" y="95.5" width="13" height="2.4" rx="1.2" fill="#dde2dd" />

      <rect x="28" y="52" width="3.5" height="52" rx="1.75" fill="#ffffff" opacity="0.55" />
    </>
  );
}

function Dropper({ uid }: { uid: string }) {
  const g = (n: string) => `${uid}-${n}`;
  return (
    <>
      <defs>
        <linearGradient id={g("glass")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f1ddbf" />
          <stop offset="0.22" stopColor="#e6c89a" />
          <stop offset="0.6" stopColor="#d3ac74" />
          <stop offset="1" stopColor="#bd9355" />
        </linearGradient>
        <SageGradient id={g("sage")} />
        <linearGradient id={g("bulb")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9bb793" />
          <stop offset="0.5" stopColor="#6f9167" />
          <stop offset="1" stopColor="#557a50" />
        </linearGradient>
      </defs>

      <rect x="24" y="50" width="32" height="66" rx="5" fill={`url(#${g("glass")})`} />
      <rect x="39" y="46" width="2" height="58" fill="#a67d46" opacity="0.45" />

      <rect x="31" y="42" width="18" height="9" rx="1.5" fill={`url(#${g("glass")})`} />
      <rect x="27" y="30" width="26" height="13" rx="2.5" fill={`url(#${g("sage")})`} />
      <rect x="27" y="38" width="26" height="1.8" fill="#3d5536" opacity="0.35" />

      <rect x="33" y="8" width="14" height="25" rx="7" fill={`url(#${g("bulb")})`} />
      <ellipse cx="37.5" cy="15" rx="2.2" ry="5" fill="#ffffff" opacity="0.35" />

      <rect x="26.5" y="84" width="27" height="22" rx="2" fill="#ffffff" opacity="0.9" />
      <rect x="30" y="90" width="20" height="2.4" rx="1.2" fill="#d8cdb6" />
      <rect x="30" y="95.5" width="13" height="2.4" rx="1.2" fill="#e3dac6" />

      <rect x="27.5" y="56" width="3.5" height="50" rx="1.75" fill="#ffffff" opacity="0.5" />
    </>
  );
}

function NasalSpray({ uid }: { uid: string }) {
  const g = (n: string) => `${uid}-${n}`;
  return (
    <>
      <defs>
        <GlassGradient id={g("glass")} />
        <WhiteCapGradient id={g("white")} />
        <clipPath id={g("body")}>
          <rect x="24" y="58" width="32" height="58" rx="5" />
        </clipPath>
      </defs>

      <rect x="24" y="58" width="32" height="58" rx="5" fill={`url(#${g("glass")})`} />
      <g clipPath={`url(#${g("body")})`}>
        <rect x="24" y="86" width="32" height="30" fill="#dfe7e0" opacity="0.7" />
        <ellipse cx="40" cy="86" rx="16" ry="2.4" fill="#c7d2c8" opacity="0.6" />
      </g>

      <rect x="31" y="50" width="18" height="9" rx="1.5" fill={`url(#${g("glass")})`} />

      <rect x="24" y="41" width="5" height="6" rx="1.5" fill={`url(#${g("white")})`} />
      <rect x="51" y="41" width="5" height="6" rx="1.5" fill={`url(#${g("white")})`} />
      <rect x="27" y="40" width="26" height="11" rx="2.5" fill={`url(#${g("white")})`} />

      <rect x="34" y="22" width="13" height="19" rx="3" fill={`url(#${g("white")})`} />
      <rect x="29" y="23" width="7" height="5.5" rx="1.5" fill={`url(#${g("white")})`} />
      <rect x="27.5" y="24" width="3" height="3.5" rx="1" fill="#cdcdc7" />

      <rect x="26.5" y="84" width="27" height="22" rx="2" fill="#ffffff" opacity="0.92" />
      <rect x="30" y="90" width="20" height="2.4" rx="1.2" fill="#cdd4ce" />
      <rect x="30" y="95.5" width="13" height="2.4" rx="1.2" fill="#dde2dd" />

      <rect x="27.5" y="64" width="3.5" height="42" rx="1.75" fill="#ffffff" opacity="0.55" />
    </>
  );
}

function Capsule({ uid }: { uid: string }) {
  const g = (n: string) => `${uid}-${n}`;
  return (
    <>
      <defs>
        <SageGradient id={g("sage")} />
        <WhiteCapGradient id={g("cap")} />
        <linearGradient id={g("body")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f1ddbf" />
          <stop offset="0.22" stopColor="#e6c89a" />
          <stop offset="0.6" stopColor="#d3ac74" />
          <stop offset="1" stopColor="#bd9355" />
        </linearGradient>
      </defs>

      {/* body */}
      <rect x="26" y="45" width="28" height="71" rx="5" fill={`url(#${g("body")})`} />
      {/* shoulder shadow under cap */}
      <rect x="26" y="45" width="28" height="3" rx="1.5" fill="#9a6f3b" opacity="0.18" />

      {/* child-proof cap (slightly wider than body) */}
      <rect x="24" y="31" width="32" height="17" rx="3" fill={`url(#${g("cap")})`} />
      <ellipse cx="40" cy="31" rx="16" ry="2.6" fill="#fbfbfa" />
      <g opacity="0.18">
        {[28, 31, 34, 37, 40, 43, 46, 49, 52].map((x) => (
          <rect key={x} x={x} y="34" width="1.1" height="12" rx="0.55" fill="#7a756c" />
        ))}
      </g>

      {/* label */}
      <rect x="28.5" y="62" width="23" height="46" rx="2" fill="#ffffff" opacity="0.95" />
      <rect x="28.5" y="62" width="23" height="6" rx="2" fill={`url(#${g("sage")})`} opacity="0.85" />
      <rect x="32" y="74" width="16" height="2.4" rx="1.2" fill="#cdd4ce" />
      <rect x="32" y="79.5" width="16" height="2.4" rx="1.2" fill="#dde2dd" />
      <rect x="32" y="90" width="12" height="2.2" rx="1.1" fill="#e0ddd5" />
      <rect x="32" y="95" width="9" height="2.2" rx="1.1" fill="#e6e3db" />

      {/* highlight on amber shoulder */}
      <rect x="29" y="50" width="3.5" height="10" rx="1.75" fill="#ffffff" opacity="0.5" />
    </>
  );
}

function Powder({ uid }: { uid: string }) {
  const g = (n: string) => `${uid}-${n}`;
  return (
    <>
      <defs>
        <linearGradient id={g("glass")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#f2f1ec" />
          <stop offset="0.6" stopColor="#e6e3dc" />
          <stop offset="1" stopColor="#d4d0c6" />
        </linearGradient>
        <SageGradient id={g("sage")} />
        <clipPath id={g("body")}>
          <rect x="20" y="52" width="40" height="64" rx="8" />
        </clipPath>
      </defs>

      <rect x="20" y="52" width="40" height="64" rx="8" fill={`url(#${g("glass")})`} />
      <g clipPath={`url(#${g("body")})`}>
        <rect x="20" y="74" width="40" height="42" fill="#ece5d8" />
        <ellipse cx="40" cy="74" rx="20" ry="3.2" fill="#ddd3c0" />
      </g>

      <rect x="18" y="32" width="44" height="23" rx="6" fill={`url(#${g("sage")})`} />
      <ellipse cx="40" cy="32" rx="22" ry="3.4" fill="#a9c2a2" />
      <g opacity="0.25">
        <rect x="24" y="36" width="1.6" height="15" rx="0.8" fill="#2f4429" />
        <rect x="30" y="36" width="1.6" height="15" rx="0.8" fill="#2f4429" />
        <rect x="48" y="36" width="1.6" height="15" rx="0.8" fill="#2f4429" />
        <rect x="54" y="36" width="1.6" height="15" rx="0.8" fill="#2f4429" />
      </g>

      <rect x="27" y="84" width="26" height="22" rx="2" fill="#ffffff" opacity="0.92" />
      <rect x="31" y="90" width="18" height="2.4" rx="1.2" fill="#cdd4ce" />
      <rect x="31" y="95.5" width="12" height="2.4" rx="1.2" fill="#dde2dd" />

      <rect x="24" y="58" width="3.5" height="50" rx="1.75" fill="#ffffff" opacity="0.6" />
    </>
  );
}
