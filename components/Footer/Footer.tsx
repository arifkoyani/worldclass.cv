import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

const PRODUCT_LINKS = [
  { label: "Create CV", href: "/create" },
  { label: "Templates", href: "/templates" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
] as const;

const RESOURCE_LINKS = [
  { label: "ATS Resume Guide", href: "/ats-resume-guide" },
  { label: "Resume Examples", href: "/resume-examples" },
  { label: "Bring Your Own AI Key (BYOK)", href: "/byok" },
  { label: "FAQ", href: "/#faq" },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
] as const;

export function Footer() {
  return (
    <footer className="bg-[#0A2239] font-sans text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#34C79A]"
            >
              <BrandMark />
              <span className="text-lg font-bold tracking-tight text-white">
                worldclass.cv
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              100% free, privacy-first CV builder and live career profile
              platform.
            </p>
          </div>

          {/* Product Column */}
          <nav aria-labelledby="footer-product-heading" className="space-y-3">
            <h2
              id="footer-product-heading"
              className="text-xs font-semibold tracking-wider text-white/60 uppercase"
            >
              Product
            </h2>
            <ul className="space-y-2.5">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-white/85 transition-colors hover:text-[#34C79A] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Resources Column */}
          <nav aria-labelledby="footer-resources-heading" className="space-y-3">
            <h2
              id="footer-resources-heading"
              className="text-xs font-semibold tracking-wider text-white/60 uppercase"
            >
              Resources
            </h2>
            <ul className="space-y-2.5">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-white/85 transition-colors hover:text-[#34C79A] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* CTA / Quick Start Column */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold tracking-tight text-white">
              Ready to get hired?
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              Build an ATS-friendly resume in minutes—no account required.
            </p>
            <div>
              <Link
                href="/create"
                className="inline-flex items-center justify-center rounded-xl bg-[#34C79A] px-5 py-2.5 text-sm font-bold text-[#0A2239] transition-colors hover:bg-[#2db68c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
              >
                Create CV Free
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/65 sm:flex-row sm:items-center">
          <p>© 2026 worldclass.cv — Built free for job seekers worldwide.</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-[#34C79A] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
