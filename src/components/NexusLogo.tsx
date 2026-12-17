interface NexusLogoProps {
  accentHex: string;
}

export function NexusLogo({ accentHex }: NexusLogoProps) {
  return (
    <div className="hidden sm:flex items-center gap-2.5 pl-1 select-none group">
      {/* Emblema SVG Smart TV com brilho dinâmico sincronizado com as luzes da aba */}
      <div
        className="relative w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500 overflow-hidden shrink-0"
        style={{
          borderColor: `${accentHex}85`,
          background: `radial-gradient(circle at 25% 20%, ${accentHex}42 0%, rgba(10, 12, 24, 0.94) 72%)`,
          boxShadow: `0 0 22px ${accentHex}55, inset 0 1px 0 rgba(255, 255, 255, 0.25)`,
        }}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-7 h-7 transition-transform duration-500 group-hover:scale-105"
          aria-hidden="true"
        >
          {/* Moldura estilizada de Smart TV */}
          <rect
            x="4.5"
            y="8.5"
            width="31"
            height="21"
            rx="5.5"
            stroke={accentHex}
            strokeWidth="2.1"
            strokeOpacity="0.95"
          />
          {/* Base / suporte minimalista da TV */}
          <path
            d="M14 33H26"
            stroke={accentHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          {/* Prisma / Play central iluminado */}
          <path
            d="M16.2 14.3C16.2 13.6 17 13.18 17.6 13.55L25.4 18.25C25.98 18.6 25.98 19.45 25.4 19.8L17.6 24.5C17 24.87 16.2 24.45 16.2 23.75V14.3Z"
            fill="#ffffff"
          />
          {/* Arco de sinal Smart / Broadcast no canto */}
          <path
            d="M28.5 12.2C29.8 12.8 30.8 13.8 31.4 15.1"
            stroke={accentHex}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Tipografia estilosa com cor dinâmica */}
      <div className="flex flex-col leading-none">
        <div className="font-logo text-lg xl:text-xl font-black tracking-[0.12em] text-white whitespace-nowrap flex items-center gap-1.5">
          <span className="bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent drop-shadow-[0_1px_8px_rgba(255,255,255,0.18)]">
            NEXUS
          </span>
          <span
            className="transition-all duration-500 font-extrabold"
            style={{
              color: accentHex,
              textShadow: `0 0 16px ${accentHex}aa`,
            }}
          >
            TV
          </span>
        </div>
        <span
          className="text-[9px] font-bold uppercase tracking-[0.26em] mt-0.5 transition-colors duration-500 opacity-85"
          style={{ color: accentHex }}
        >
          Smart Entertainment
        </span>
      </div>
    </div>
  );
}
