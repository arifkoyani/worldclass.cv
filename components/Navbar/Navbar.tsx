"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

const NAV_LINKS = [
    { label: "Templates", href: "/templates" },
    { label: "Features", href: "/#features" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "FAQ", href: "/#faq" },
] as const;

export function Navbar() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (!mobileMenuOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [mobileMenuOpen]);

    return (
        <header className="sticky top-0 z-50 border-b border-[#E5E7E9] bg-[#FFFFFF] font-sans">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                {/* Left: Brand */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#34C79A]"
                >
                    <BrandMark />
                    <span className="text-lg font-bold tracking-tight text-[#0A2239]">
                        worldclass.cv
                    </span>
                </Link>

                {/* Center: Desktop Navigation Links */}
                <nav
                    aria-label="Main navigation"
                    className="hidden items-center gap-8 md:flex"
                >
                    {NAV_LINKS.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            className="text-sm font-medium text-[#0A2239] transition-colors hover:text-[#34C79A] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#34C79A]"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Right: Primary CTA & Mobile Menu Toggle */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/create"
                        className="inline-flex items-center justify-center rounded-2xl bg-[#34C79A] px-4 py-2 text-xs font-bold text-[#0A2239] transition-colors hover:bg-[#2ab388] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A] sm:px-6 sm:py-2.5 sm:text-sm"
                    >
                        Create CV Free
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-nav-drawer"
                        aria-label={
                            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7E9] text-[#0A2239] transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A] md:hidden"
                    >
                        {mobileMenuOpen ? (
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M5 5L15 15M15 5L5 15"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        ) : (
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
                <nav
                    id="mobile-nav-drawer"
                    aria-label="Mobile navigation"
                    className="border-t border-[#E5E7E9] bg-[#FFFFFF] px-6 py-4 md:hidden"
                >
                    <ul className="flex flex-col space-y-1">
                        {NAV_LINKS.map((link) => (
                            <li key={link.label}>
                                <Link
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#0A2239] transition-colors hover:bg-neutral-50 hover:text-[#34C79A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </header>
    );
}

export default Navbar;
