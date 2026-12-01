/** Huddle-style geometric cast — reimplemented (not pasted from demo). */
export function HuddleCast({
  lookingAway,
  pupilX,
  pupilY,
}: {
  lookingAway: boolean;
  pupilX: number;
  pupilY: number;
}) {
  const px = lookingAway ? 0 : pupilX;
  const py = lookingAway ? 0 : pupilY;
  const eyeMode = lookingAway ? 'away' : 'open';

  return (
    <div className="huddle-cast" aria-hidden>
      {/* Tall violet */}
      <div
        className="huddle-mate huddle-mate--tall"
        style={{ transform: `translate(${px * 0.25}px, ${py * 0.2}px)` }}
      >
        <svg viewBox="0 0 134 270" focusable="false">
          <rect fill="#8B7CF6" x="0" y="118" width="134" height="152" />
          <path fill="#8B7CF6" d="M0 150 V16 Q0 4 12 4 H122 Q134 4 134 16 V150 Z" />
          <rect fill="rgba(255,255,255,0.35)" x="0" y="4" width="134" height="9" rx="4.5" />
          <g className={`huddle-face is-${eyeMode}`}>
            <g className="huddle-face__open">
              <g style={{ transform: `translate(${px * 0.12}px, ${py * 0.1}px)` }}>
                <rect fill="#1a1a1a" x="40" y="50" width="8" height="14" rx="4" />
                <rect fill="#1a1a1a" x="86" y="50" width="8" height="14" rx="4" />
              </g>
              <ellipse fill="#1a1a1a" cx="67" cy="88" rx="5" ry="8" />
            </g>
            <g className="huddle-face__away">
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M36 60 Q44 51 52 60"
              />
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M82 60 Q90 51 98 60"
              />
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M53 94 Q67 82 81 94"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Ink black */}
      <div
        className="huddle-mate huddle-mate--ink"
        style={{ transform: `translate(${px * 0.4}px, ${py * 0.25}px)` }}
      >
        <svg viewBox="0 0 92 196" focusable="false">
          <path fill="#1a1a1a" d="M0 196 V18 Q0 2 16 2 H76 Q92 2 92 18 V196 Z" />
          <g className={`huddle-face is-${eyeMode}`}>
            <g className="huddle-face__open">
              <circle fill="#fff" cx="29" cy="58" r="12.5" />
              <circle fill="#fff" cx="63" cy="58" r="12.5" />
              <g style={{ transform: `translate(${px * 0.14}px, ${py * 0.12}px)` }}>
                <circle fill="#1a1a1a" cx="29" cy="58" r="6" />
                <circle fill="#1a1a1a" cx="63" cy="58" r="6" />
              </g>
            </g>
            <g className="huddle-face__away">
              <path
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                d="M18 56 Q29 66 40 56"
              />
              <path
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                d="M52 56 Q63 66 74 56"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Sun yellow (profile) */}
      <div
        className="huddle-mate huddle-mate--sun"
        style={{
          transform: lookingAway
            ? `translate(${px * 0.2}px, ${py * 0.15}px) scaleX(-1)`
            : `translate(${px * 0.35}px, ${py * 0.2}px)`,
        }}
      >
        <svg viewBox="0 0 112 152" focusable="false">
          <path fill="#F5C84C" d="M0 152 V56 A56 56 0 0 1 112 56 V152 Z" />
          <g className={`huddle-face is-${eyeMode}`}>
            <g className="huddle-face__open">
              <circle
                fill="#1a1a1a"
                cx="80"
                cy="50"
                r="5.5"
                style={{ transform: `translate(${px * 0.08}px, ${py * 0.08}px)` }}
              />
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M62 88 H110"
              />
            </g>
            <g className="huddle-face__away">
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M72 50 Q80 42 88 50"
              />
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="3"
                strokeLinecap="round"
                d="M62 92 q20 -14 40 -22"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Blush orange semicircle (front) */}
      <div
        className="huddle-mate huddle-mate--blush"
        style={{ transform: `translate(${px * 0.5}px, ${py * 0.3}px)` }}
      >
        <svg viewBox="0 0 264 134" focusable="false">
          <path fill="#F0784A" d="M0 134 A132 132 0 0 1 264 134 Z" />
          <g className={`huddle-face is-${eyeMode}`}>
            <g className="huddle-face__open">
              <g style={{ transform: `translate(${px * 0.16}px, ${py * 0.12}px)` }}>
                <circle fill="#1a1a1a" cx="100" cy="74" r="8" />
                <circle fill="#1a1a1a" cx="164" cy="74" r="8" />
              </g>
              <path fill="#1a1a1a" d="M110 92 Q132 116 154 92 Z" />
            </g>
            <g className="huddle-face__away">
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="4"
                strokeLinecap="round"
                d="M88 78 Q100 64 112 78"
              />
              <path
                fill="none"
                stroke="#1a1a1a"
                strokeWidth="4"
                strokeLinecap="round"
                d="M152 78 Q164 64 176 78"
              />
              <circle fill="#1a1a1a" cx="108" cy="104" r="4.5" />
              <circle fill="#1a1a1a" cx="132" cy="104" r="4.5" />
              <circle fill="#1a1a1a" cx="156" cy="104" r="4.5" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
