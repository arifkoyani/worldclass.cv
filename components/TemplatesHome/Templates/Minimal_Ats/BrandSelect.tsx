"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface BrandSelectOption<T extends string> {
  value: T;
  label: string;
}

interface BrandSelectProps<T extends string> {
  id?: string;
  label: string;
  value: T;
  options: readonly BrandSelectOption<T>[];
  onChange: (value: T) => void;
}

export function BrandSelect<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: BrandSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        id={triggerId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-[10px] border bg-[#FFFFFF] px-3 py-2 text-left text-[13.5px] font-medium text-[#0A2239] transition-colors focus:outline-none focus:ring-2 focus:ring-[#34C79A]/30 ${
          open
            ? "border-[#34C79A]"
            : "border-[#D0D7DE] hover:border-[#34C79A]"
        }`}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 text-[#545F73] transition-transform duration-150 ${
            open ? "rotate-180 text-[#006C50]" : ""
          }`}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          className="absolute z-40 mt-1.5 max-h-60 w-full overflow-y-auto rounded-[12px] border border-[#D0D7DE] bg-[#FFFFFF] p-1 shadow-lg"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors ${
                    isSelected
                      ? "bg-[#34C79A] font-bold text-[#0A2239]"
                      : "font-medium text-[#0A2239] hover:bg-[#E5F4EB] hover:text-[#0A2239]"
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path
                        d="M5 10.5L8.5 14L15 6.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
