import type { SVGProps } from "react";

interface KuwoMusicIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  backgroundColor?: string;
  primaryColor?: string;
  noteColor?: string;
}

export function KuwoMusicIcon({
  size = 64,
  backgroundColor = "#FFF044",
  primaryColor = "#FF5900",
  noteColor = "#00B9ED",
  width,
  height,
  ...props
}: KuwoMusicIconProps) {
  return (
    <svg
      viewBox="0 0 522 538"
      xmlns="http://www.w3.org/2000/svg"
      width={width ?? size}
      height={height ?? size}
      fill="none"
      {...props}
    >
      <rect x="42" y="39" width="452" height="451" rx="90" fill={backgroundColor} />

      <path
        d="M190 96 C252 72 331 78 386 119 C433 154 455 204 455 263 C455 376 389 444 271 444 C154 444 88 390 88 286 C88 246 93 205 103 176"
        stroke={primaryColor}
        strokeWidth="22"
        strokeLinecap="round"
      />

      <path
        d="M180 211 C180 187 197 170 220 170 C242 170 260 187 260 209 C260 220 250 232 237 247 L224 261 L238 276 C251 290 261 302 260 320 C259 342 242 359 220 359 C197 359 180 342 180 319 Z"
        fill={primaryColor}
      />

      <path
        d="M263 225 L299 185 C316 167 343 168 361 186 C379 204 378 228 360 247 L343 263 L362 282 C380 300 379 326 361 344 C343 362 316 360 298 343 L262 307 C244 289 244 244 263 225 Z"
        fill={primaryColor}
      />

      <path
        d="M157 52 C146 59 132 66 119 68 C109 70 108 84 117 93 L143 116 C145 119 146 123 143 127 C132 141 126 153 130 166 C134 182 148 190 163 186 C179 182 188 169 186 154 C184 139 173 130 162 121 L148 108 C143 104 145 97 151 93 C161 86 166 69 162 56 C161 51 159 50 157 52 Z"
        fill={noteColor}
      />
    </svg>
  );
}