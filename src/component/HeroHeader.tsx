export default function HeroHeader() {
  return (
    <section className="relative flex min-h-[156px] items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-sm sm:min-h-[235px]">
      {/* Photorealistic Ultra-Wide Thai Parliament & Flowing Tricolor Ribbon Banner (WebP) */}
      <img
        src="/hero-banner.webp"
        alt="อาคารรัฐสภาไทยและริบบิ้นธงไตรรงค์"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_64%] select-none"
      />

      {/* Extra mobile readability veil + clean desktop left-side scrim */}
      <div className="pointer-events-none absolute inset-0 bg-white/70 sm:hidden" aria-hidden="true" />

      {/* Clean left-side readability scrim so Thai typography stays crisp over the open sky */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.88) 32%, rgba(255,255,255,0.35) 58%, rgba(255,255,255,0) 78%)',
        }}
        aria-hidden="true"
      />

      {/* Top Tricolor Accent Bar (Red · White · Blue[2x] · White · Red) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1"
        style={{
          background:
            'linear-gradient(90deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
        }}
        aria-hidden="true"
      />

      {/* Editorial Title & Subtitle */}
      <div className="relative z-10 max-w-xl px-6 py-6 sm:px-8 sm:py-8">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/95 px-3 py-0.5 shadow-2xs">
          <span
            className="inline-block h-2.5 w-4 rounded-[2px] border border-slate-200"
            style={{
              background:
                'linear-gradient(180deg, #A51931 0%, #A51931 16.66%, #FFFFFF 16.66%, #FFFFFF 33.33%, #1D2B53 33.33%, #1D2B53 66.66%, #FFFFFF 66.66%, #FFFFFF 83.33%, #A51931 83.33%, #A51931 100%)',
            }}
            aria-hidden="true"
          />
          <span className="text-[11px] font-semibold text-[#17243A]">
            ระบบจัดการข้อมูลสมาชิกสภาผู้แทนราษฎร
          </span>
        </div>

        <h1 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#17243A] sm:text-4xl lg:text-[42px]">
          ทำเนียบสมาชิก
          <span className="block text-[#A51931]">สภาผู้แทนราษฎร</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-[#4B5563] sm:text-base">
          ฐานข้อมูลสมาชิกสภาผู้แทนราษฎรอย่างเป็นระบบ
        </p>
      </div>
    </section>
  );
}
