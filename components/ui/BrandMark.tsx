import Image from "next/image";

interface BrandMarkProps {
  variant?: "light" | "dark";
  priority?: boolean;
}

export function BrandMark({
  variant = "light",
  priority = false,
}: BrandMarkProps) {
  const logo = (
    <Image
      src="/images/logo.png"
      alt="worldclass.cv"
      width={857}
      height={167}
      priority={priority}
      className="h-7 w-auto sm:h-8"
    />
  );

  if (variant === "dark") {
    return (
      <span className="inline-flex items-center rounded-xl bg-[#FFFFFF] px-3.5 py-2 shadow-sm">
        {logo}
      </span>
    );
  }

  return logo;
}
