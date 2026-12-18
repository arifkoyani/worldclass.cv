const EXPERIENCE_ITEMS = [
  {
    role: "Staff Product Engineer",
    company: "Northstar Labs",
    period: "2023 — Present",
    bullets: [
      "Architected real-time PDF export pipeline serving 140k+ monthly resumes.",
      "Reduced core checkout & editor latency by 42% across global edge nodes.",
    ],
  },
  {
    role: "Senior Frontend Engineer",
    company: "Veridian Cloud",
    period: "2020 — 2023",
    bullets: [
      "Led design system migration to TypeScript & Tailwind CSS for 18 teams.",
      "Improved recruiter profile completion rate by 31% via live link previews.",
    ],
  },
] as const;

const CORE_SKILLS = [
  "TypeScript",
  "Next.js",
  "React",
  "System Design",
  "GraphQL",
  "PostgreSQL",
] as const;

export function Cv() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[390px] select-none">
      {/* Top status bar inside the dark showcase stage */}
      <div className="mb-3 flex items-center justify-between px-1 text-[11px] font-semibold tracking-wide">
        <span className="inline-flex items-center gap-1.5 text-[#B2C8E6]">
          <span
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34C79A] motion-reduce:animate-none"
            aria-hidden="true"
          />
          ATS Scanner Active
        </span>
        <span className="rounded-full border border-[#34C79A]/40 bg-[#34C79A]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#34C79A]">
          98% Match
        </span>
      </div>

      {/* Portrait CV Sheet */}
      <article
        aria-label="Sample interactive CV preview for Alex Morgan"
        className="relative overflow-hidden rounded-[12px] border border-[#D0D7DE] bg-[#FFFFFF] text-[#1E293B] shadow-2xl"
      >
        {/* Top Navy Header Band */}
        <header className="border-b border-[#E5E7E9] bg-[#0A2239] px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] leading-tight font-extrabold tracking-tight text-white">
                Alex Morgan
              </h2>
              <p className="mt-0.5 text-[11px] font-semibold text-[#34C79A]">
                Staff Product Engineer
              </p>
            </div>
            <span className="shrink-0 rounded-md border border-white/15 bg-white/10 px-2 py-1 font-mono text-[9px] text-[#B2C8E6]">
              worldclass.cv/alex
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-[#B2C8E6]">
            <span>San Francisco, CA</span>
            <span aria-hidden="true">•</span>
            <span>alex@morgan.dev</span>
            <span aria-hidden="true">•</span>
            <span>github.com/alexmorgan</span>
          </div>
        </header>

        {/* Portrait Body Content */}
        <div className="space-y-3.5 px-5 py-4">
          {/* Summary */}
          <section className="space-y-1">
            <h3 className="text-[9.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
              Executive Summary
            </h3>
            <p className="text-[10.5px] leading-[1.45] text-[#545F73]">
              Product-minded engineer with 7+ years building high-throughput web
              platforms, accessible design systems, and zero-latency developer
              tools.
            </p>
          </section>

          <div className="h-px bg-[#E5E7E9]" aria-hidden="true" />

          {/* Experience */}
          <section className="space-y-2.5">
            <h3 className="text-[9.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
              Experience
            </h3>

            {EXPERIENCE_ITEMS.map((item) => (
              <div key={item.role} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[11px] font-bold text-[#0A2239]">
                    {item.role}{" "}
                    <span className="font-semibold text-[#006C50]">
                      · {item.company}
                    </span>
                  </p>
                  <span className="shrink-0 font-mono text-[9px] text-[#545F73]">
                    {item.period}
                  </span>
                </div>
                <ul className="space-y-1 pl-3 text-[10px] leading-[1.4] text-[#1E293B]">
                  {item.bullets.map((bullet) => (
                    <li key={bullet} className="relative">
                      <span
                        className="absolute top-[5px] -left-3 h-1 w-1 rounded-full bg-[#34C79A]"
                        aria-hidden="true"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <div className="h-px bg-[#E5E7E9]" aria-hidden="true" />

          {/* Skills */}
          <section className="space-y-1.5">
            <h3 className="text-[9.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
              Core Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {CORE_SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-[#34C79A]/40 bg-[#E5F4EB] px-2 py-0.5 text-[9.5px] font-semibold text-[#0A2239]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <div className="h-px bg-[#E5E7E9]" aria-hidden="true" />

          {/* Education */}
          <section className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-[9.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                Education
              </h3>
              <p className="mt-0.5 text-[10.5px] font-semibold text-[#0A2239]">
                B.S. Computer Science — UC Berkeley
              </p>
            </div>
            <span className="font-mono text-[9px] text-[#545F73]">2019</span>
          </section>
        </div>

        {/* Animated Vertical Scan Line Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          <div className="animate-cv-scan absolute inset-x-0 -translate-y-1/2">
            {/* Soft vertical scan glow */}
            <div className="h-12 w-full bg-gradient-to-b from-transparent via-[#34C79A]/20 to-transparent" />
            {/* Crisp laser scan line */}
            <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#34C79A] to-transparent shadow-[0_0_14px_2px_rgba(52,199,154,0.85)]" />
          </div>
        </div>
      </article>
    </div>
  );
}

export default Cv;
