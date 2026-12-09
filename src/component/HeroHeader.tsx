export default function HeroHeader() {
  return (
    <section className="relative overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
      {/* Top-right geometric Thai Red & Blue decorative accents */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-2/3 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 600 220"
          className="h-full w-full"
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Subtle light slate geometric backdrop */}
          <polygon points="180,0 600,0 600,220 90,220" fill="#F8FAFC" />
          {/* Thai Red diagonal ribbon */}
          <polygon points="240,0 320,0 160,220 110,220" fill="#C8102E" opacity="0.12" />
          <polygon points="500,0 600,0 600,115 470,220 430,220" fill="#C8102E" />
          {/* Thai White stripe */}
          <polygon points="535,0 565,0 445,220 420,220" fill="#FFFFFF" />
          {/* Thai Blue diagonal accent */}
          <polygon points="565,0 600,0 600,220 460,220" fill="#0033A0" opacity="0.14" />

          {/* Thai National Flag */}
          <g transform="translate(462, 18) skewY(-8)">
            <rect x="0" y="0" width="2" height="58" fill="#6B7280" />
            <rect x="2" y="2" width="44" height="5" fill="#C8102E" />
            <rect x="2" y="7" width="44" height="5" fill="#FFFFFF" />
            <rect x="2" y="12" width="44" height="10" fill="#0033A0" />
            <rect x="2" y="22" width="44" height="5" fill="#FFFFFF" />
            <rect x="2" y="27" width="44" height="5" fill="#C8102E" />
            <rect x="2" y="2" width="44" height="30" fill="none" stroke="#D1D5DB" strokeWidth="0.6" />
          </g>

          {/* Thai Parliament Building Illustration */}
          <g transform="translate(220, 42)" fill="#17243A">
            {/* Central Spire */}
            <rect x="139" y="0" width="3" height="22" opacity="0.65" />
            <polygon points="134,24 147,24 140.5,14" opacity="0.7" />
            {/* Main Dome */}
            <path d="M114,56 C114,34 167,34 167,56 Z" opacity="0.5" />
            <rect x="108" y="56" width="65" height="6" opacity="0.65" />

            {/* Upper tier */}
            <rect x="86" y="64" width="109" height="16" opacity="0.35" />
            <rect x="92" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="104" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="116" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="128" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="140" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="152" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="164" y="67" width="6" height="10" fill="#FFFFFF" />
            <rect x="176" y="67" width="6" height="10" fill="#FFFFFF" />

            {/* Main facade */}
            <rect x="34" y="82" width="214" height="56" opacity="0.22" />
            <rect x="26" y="80" width="230" height="5" opacity="0.55" />

            {/* Columns */}
            {Array.from({ length: 14 }).map((_, idx) => (
              <rect
                key={idx}
                x={42 + idx * 14.5}
                y="88"
                width="6"
                height="44"
                opacity="0.45"
              />
            ))}

            {/* Side wings */}
            <rect x="0" y="96" width="32" height="42" opacity="0.18" />
            <rect x="250" y="96" width="54" height="42" opacity="0.18" />

            {/* Ground plinth */}
            <rect x="-10" y="136" width="325" height="6" opacity="0.5" />
          </g>
        </svg>
      </div>

      {/* Editorial Title & Subtitle */}
      <div className="relative z-10 max-w-xl px-6 py-7 sm:px-8 sm:py-9">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#17243A] sm:text-4xl lg:text-[42px] leading-[1.18]">
          ทำเนียบสมาชิก
          <span className="block text-[#8B1224]">สภาผู้แทนราษฎร</span>
        </h1>
        <p className="mt-2.5 text-sm font-medium text-[#6B7280] sm:text-base">
          ฐานข้อมูลสมาชิกสภาผู้แทนราษฎรอย่างเป็นระบบ
        </p>
      </div>
    </section>
  );
}
