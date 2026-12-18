import Link from "next/link";

interface TemplateCardItem {
  id: string;
  name: string;
  tag: string;
  description: string;
  layout: "classic" | "executive" | "minimal";
}

const FEATURED_TEMPLATES: readonly TemplateCardItem[] = [
  {
    id: "ats-classic",
    name: "ATS Classic",
    tag: "Highest ATS Score",
    description:
      "Clean single-column hierarchy built to breeze through automated hiring screeners.",
    layout: "classic",
  },
  {
    id: "executive-navy",
    name: "Executive Spotlight",
    tag: "Live Link Favorite",
    description:
      "Bold Navy header paired with metric highlights and proof-of-work project cards.",
    layout: "executive",
  },
  {
    id: "modern-minimal",
    name: "Modern Portfolio",
    tag: "Tech & Creative",
    description:
      "Balanced two-column layout with dedicated slots for GitHub, Figma, and video intros.",
    layout: "minimal",
  },
];

function TemplateMiniPreview({
  layout,
}: {
  layout: TemplateCardItem["layout"];
}) {
  if (layout === "executive") {
    return (
      <div className="h-48 w-full overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] shadow-sm">
        <div className="bg-[#0A2239] px-4 py-3">
          <div className="h-2.5 w-24 rounded bg-white" />
          <div className="mt-1.5 h-1.5 w-16 rounded bg-[#34C79A]" />
        </div>
        <div className="space-y-2.5 p-4">
          <div className="flex gap-2">
            <span className="h-4 w-12 rounded bg-[#E5F4EB]" />
            <span className="h-4 w-14 rounded bg-[#E5F4EB]" />
            <span className="h-4 w-10 rounded bg-[#E5F4EB]" />
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="h-2 w-20 rounded bg-[#0A2239]/80" />
            <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
            <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="h-2 w-24 rounded bg-[#0A2239]/80" />
            <div className="h-1.5 w-11/12 rounded bg-[#E5E7E9]" />
            <div className="h-1.5 w-3/4 rounded bg-[#E5E7E9]" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === "minimal") {
    return (
      <div className="grid h-48 w-full grid-cols-12 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] shadow-sm">
        <div className="col-span-4 space-y-2.5 border-r border-[#E5E7E9] bg-[#F4FFF7] p-3">
          <div className="h-7 w-7 rounded-lg bg-[#34C79A]" />
          <div className="h-2 w-14 rounded bg-[#0A2239]" />
          <div className="h-1.5 w-12 rounded bg-[#545F73]/50" />
          <div className="space-y-1 pt-2">
            <div className="h-1.5 w-full rounded bg-[#34C79A]/40" />
            <div className="h-1.5 w-4/5 rounded bg-[#34C79A]/40" />
            <div className="h-1.5 w-3/4 rounded bg-[#34C79A]/40" />
          </div>
        </div>
        <div className="col-span-8 space-y-3 p-4">
          <div className="space-y-1.5">
            <div className="h-2 w-20 rounded bg-[#0A2239]" />
            <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
            <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-24 rounded bg-[#0A2239]" />
            <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
            <div className="h-1.5 w-2/3 rounded bg-[#E5E7E9]" />
          </div>
          <div className="flex gap-1.5 pt-1">
            <span className="h-5 w-14 rounded border border-[#34C79A]/50 bg-[#E5F4EB]" />
            <span className="h-5 w-14 rounded border border-[#34C79A]/50 bg-[#E5F4EB]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-48 w-full space-y-2.5 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-4 shadow-sm">
      <div className="border-b border-[#E5E7E9] pb-2.5">
        <div className="h-3 w-28 rounded bg-[#0A2239]" />
        <div className="mt-1.5 h-1.5 w-40 rounded bg-[#545F73]/50" />
      </div>
      <div className="space-y-1.5">
        <div className="h-2 w-20 rounded bg-[#006C50]" />
        <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
        <div className="h-1.5 w-11/12 rounded bg-[#E5E7E9]" />
      </div>
      <div className="space-y-1.5 pt-1">
        <div className="h-2 w-24 rounded bg-[#006C50]" />
        <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
        <div className="h-1.5 w-4/5 rounded bg-[#E5E7E9]" />
        <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
      </div>
    </div>
  );
}

export function TemplatesPreview() {
  return (
    <section className="bg-[#FFFFFF] py-16 font-sans text-[#1E293B] lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Header Row */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full border border-[#34C79A] bg-[#E5F4EB] px-4 py-1.5 text-[13px] leading-[18px] font-semibold text-[#0A2239]">
              Recruiter-Approved Layouts
            </span>
            <h2 className="mt-4 text-balance text-[28px] leading-[34px] font-bold tracking-[-0.5px] text-[#0A2239] md:text-[36px] md:leading-[44px] md:tracking-[-0.7px]">
              Switch designs in one click—never re-type your story
            </h2>
            <p className="mt-2 text-pretty text-[16px] leading-[26px] text-[#545F73]">
              Every template exports as a crisp, watermark-free PDF and doubles
              as an interactive mobile-ready web profile.
            </p>
          </div>

          <Link
            href="/templates"
            className="inline-flex shrink-0 items-center gap-2 rounded-[12px] border border-[#0A2239] bg-[#FFFFFF] px-5 py-3 text-[14px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2239]"
          >
            <span>Browse All Templates</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.167 10H15.833M15.833 10L10.833 5M15.833 10L10.833 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Template Showcase Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURED_TEMPLATES.map((template) => (
            <article
              key={template.id}
              className="group flex flex-col justify-between rounded-[16px] border border-[#D0D7DE] bg-[#F4FFF7] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#34C79A] hover:shadow-lg"
            >
              <div>
                <TemplateMiniPreview layout={template.layout} />

                <div className="mt-5 flex items-center justify-between gap-2">
                  <h3 className="text-[18px] font-bold tracking-[-0.2px] text-[#0A2239]">
                    {template.name}
                  </h3>
                  <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#006C50]">
                    {template.tag}
                  </span>
                </div>

                <p className="mt-2 text-[14px] leading-[22px] text-[#545F73]">
                  {template.description}
                </p>
              </div>

              <div className="mt-5 border-t border-[#E5E7E9] pt-4">
                <Link
                  href={`/create?template=${template.id}`}
                  className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0A2239] transition-colors group-hover:text-[#006C50] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                >
                  <span>Use This Template</span>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4.167 10H15.833M15.833 10L10.833 5M15.833 10L10.833 15"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TemplatesPreview;
