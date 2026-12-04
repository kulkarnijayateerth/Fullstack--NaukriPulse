import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const PULSE_MODES = [
  { label: 'India Career Hub', badge: 'LIVE PULSE', accent: 'from-blue-600 via-indigo-600 to-cyan-500' },
  { label: 'India Career Hub', badge: 'HIRING NOW', accent: 'from-emerald-600 via-teal-600 to-cyan-500' },
  { label: 'India Career Hub', badge: 'TECH RADAR', accent: 'from-orange-500 via-rose-500 to-indigo-600' },
];

export default function InteractiveLogo({ variant = 'navbar', navigateOnClick = true }) {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef(null);

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });
  const [clicks, setClicks] = useState(0);
  const [hovered, setHovered] = useState(false);

  const mode = PULSE_MODES[clicks % PULSE_MODES.length];
  const isHero = variant === 'hero';
  const isCard = variant === 'card';

  function handleMouseMove(event) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 20;
    const rotateX = (0.5 - y) * 18;
    setTilt({ rotateX, rotateY, scale: 1.03 });
  }

  function handleMouseLeave() {
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  }

  function handleClick() {
    setClicks((prev) => prev + 1);
    if (navigateOnClick) {
      if (location.pathname !== '/') {
        navigate('/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={containerRef}
        type="button"
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        aria-label="NaukriPulse — India Career Hub (click to toggle pulse and return home)"
        style={{
          transform: `perspective(750px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
          transition: hovered
            ? 'transform 90ms ease-out'
            : 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`group relative flex items-center gap-3 rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isHero
            ? 'bg-white/95 px-5 py-3 shadow-xl shadow-blue-950/15 ring-1 ring-white/80 backdrop-blur'
            : isCard
              ? 'bg-slate-50 px-4 py-2.5 ring-1 ring-slate-200 hover:ring-blue-300'
              : 'px-2 py-1.5 hover:bg-slate-100/80'
        }`}
      >
        {/* Custom SVG Pulse Emblem */}
        <div className="relative flex shrink-0 items-center justify-center">
          <span
            className={`absolute inset-0 rounded-xl bg-gradient-to-tr ${mode.accent} opacity-40 blur-sm transition-all duration-300 group-hover:opacity-75`}
          />
          {clicks > 0 && (
            <span
              className={`animate-pulse-ring absolute -inset-1 rounded-xl border-2 border-blue-400/70`}
            />
          )}
          <div
            className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br ${mode.accent} shadow-md ${
              isHero ? 'h-12 w-12' : 'h-10 w-10'
            }`}
          >
            <svg
              viewBox="0 0 40 40"
              className={isHero ? 'h-8 w-8' : 'h-6 w-6'}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="20"
                cy="20"
                r="16"
                stroke="white"
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
              <path
                d="M7 21H13L16.5 12L21.5 28L25 18L27.5 21H33"
                stroke="white"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="33" cy="21" r="2.2" fill="#FDE047" />
            </svg>
          </div>
        </div>

        {/* Typography & Animated Badge */}
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-2">
            <span
              className={`font-display font-extrabold tracking-tight text-slate-900 ${
                isHero ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
              }`}
            >
              Naukri<span className="text-blue-600">Pulse</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${mode.accent} px-2 py-0.5 text-[10px] font-bold tracking-wider text-white shadow-sm transition-transform duration-200 group-active:scale-95`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-yellow-300" />
              {mode.badge}
            </span>
          </div>
          <span
            className={`font-medium text-slate-500 ${
              isHero ? 'text-xs sm:text-sm' : 'text-[11px]'
            }`}
          >
            {mode.label}
          </span>
        </div>
      </button>

      {/* Hover / Interaction Counter Tooltip */}
      {(hovered || clicks > 0) && (
        <div
          className={`pointer-events-none absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {clicks === 0
            ? 'Tilt & click to toggle pulse · Home'
            : `Pulse #${clicks} · Mode: ${mode.badge}`}
        </div>
      )}
    </div>
  );
}
