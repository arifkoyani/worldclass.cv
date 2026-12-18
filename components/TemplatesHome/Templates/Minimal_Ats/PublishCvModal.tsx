"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { CvPayload } from "@/types/cv";
import type { MinimalAtsResume } from "./pdfExport";

type UsernameStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid"
  | "error";

interface CheckUsernameResponse {
  available?: boolean;
  username?: string;
  reason?: string;
  error?: string;
}

interface CreateCvResponse {
  cvId?: number;
  username?: string;
  url?: string;
  error?: string;
}

interface UploadProfileImageResponse {
  url?: string;
  key?: string;
  error?: string;
}

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

interface PublishCvModalProps {
  open: boolean;
  onClose: () => void;
  resume: MinimalAtsResume;
  onPublished?: (slug: string) => void;
}

function formatUsernameSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-");
}

function trimEdgeHyphens(slug: string): string {
  return slug.replace(/^-+|-+$/g, "");
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function dataUrlToFile(dataUrl: string, username: string): File {
  const [header, base64] = dataUrl.split(",", 2);
  const mimeMatch = header?.match(/^data:(image\/(?:png|jpeg));base64$/i);
  const mimeType = mimeMatch?.[1]?.toLowerCase() ?? "image/jpeg";
  const ext = mimeType === "image/png" ? "png" : "jpg";
  const binary = window.atob(base64 ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], `${username}.${ext}`, { type: mimeType });
}

function buildCvPayload(
  username: string,
  resume: MinimalAtsResume,
  profileImageUrl?: string
): CvPayload {
  return {
    username,
    fullName: resume.fullName.trim(),
    title: resume.title.trim() || undefined,
    email: resume.email.trim() || undefined,
    phone: resume.phone.trim() || undefined,
    location: resume.location.trim() || undefined,
    linkedin: resume.linkedin.trim() || undefined,
    website: resume.website.trim() || undefined,
    profileImageUrl: profileImageUrl?.trim() || undefined,
    summary: resume.summary.trim() || undefined,
    experience: resume.experience
      .filter((item) => item.role.trim())
      .map((item) => ({
        role: item.role.trim(),
        company: item.company.trim() || undefined,
        location: item.location.trim() || undefined,
        period: item.period.trim() || undefined,
        bullets: item.bullets.map((b) => b.trim()).filter(Boolean),
      })),
    projects: resume.projects
      .filter((proj) => proj.name.trim())
      .map((proj) => ({
        name: proj.name.trim(),
        tech: proj.tech.trim() || undefined,
        link: proj.link.trim() || undefined,
        description: proj.description.trim() || undefined,
      })),
    education: resume.education
      .filter((ed) => ed.degree.trim())
      .map((ed) => ({
        degree: ed.degree.trim(),
        school: ed.school.trim() || undefined,
        location: ed.location.trim() || undefined,
        period: ed.period.trim() || undefined,
        details: ed.details.trim() || undefined,
      })),
    skills: resume.skills
      .filter((group) => group.label.trim())
      .map((group) => ({
        label: group.label.trim(),
        items: group.items.trim() || undefined,
      })),
  };
}

export function PublishCvModal({
  open,
  onClose,
  resume,
  onPublished,
}: PublishCvModalProps) {
  const initialSlug = useMemo(
    () =>
      trimEdgeHyphens(formatUsernameSlug(resume.fullName || "")).slice(0, 30),
    [resume.fullName]
  );

  const [username, setUsername] = useState<string>(initialSlug);
  const [status, setStatus] = useState<UsernameStatus>(
    USERNAME_REGEX.test(initialSlug) ? "checking" : "idle"
  );
  const [feedbackReason, setFeedbackReason] = useState<string>("");
  const [checkedUsername, setCheckedUsername] = useState<string>("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string>("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  const wasOpenRef = useRef(false);
  const defaultSlugRef = useRef(initialSlug);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    defaultSlugRef.current = initialSlug;
  }, [initialSlug]);

  // Reset transient state only when modal transitions from closed -> open
  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }

    let resetTimer: number | undefined;
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      resetTimer = window.setTimeout(() => {
        setPublishedSlug(null);
        setPublishError("");
        setIsPublishing(false);
        setCopied(false);
        setFeedbackReason("");
        const nextSlug = defaultSlugRef.current;
        setUsername(nextSlug);
        setCheckedUsername("");
        setStatus(
          !nextSlug
            ? "idle"
            : USERNAME_REGEX.test(nextSlug)
              ? "checking"
              : "invalid"
        );
        inputRef.current?.focus();
      }, 0);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (resetTimer !== undefined) {
        window.clearTimeout(resetTimer);
      }
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Debounced 400ms availability check against GET /api/check-username
  useEffect(() => {
    if (!open || publishedSlug) return;

    const slug = trimEdgeHyphens(username);
    if (!slug) {
      const id = window.setTimeout(() => {
        setStatus("idle");
        setFeedbackReason("");
        setCheckedUsername("");
      }, 0);
      return () => window.clearTimeout(id);
    }

    if (!USERNAME_REGEX.test(slug)) {
      const id = window.setTimeout(() => {
        setStatus("invalid");
        setFeedbackReason(
          "Use 3–30 lowercase letters, numbers, or hyphens (cannot start or end with a hyphen)."
        );
        setCheckedUsername("");
      }, 0);
      return () => window.clearTimeout(id);
    }

    const controller = new AbortController();
    const startCheckId = window.setTimeout(() => {
      setStatus("checking");
      setFeedbackReason("");
      setPublishError("");
    }, 0);

    const debounceId = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/check-username?username=${encodeURIComponent(slug)}`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as CheckUsernameResponse;

        if (controller.signal.aborted) return;

        if (!res.ok || data.error) {
          setStatus("error");
          setFeedbackReason(
            data.error ?? "Could not check username availability right now."
          );
          setCheckedUsername("");
          return;
        }

        const resolvedUsername = data.username ?? slug;
        setCheckedUsername(resolvedUsername);

        if (data.available) {
          setStatus("available");
          setFeedbackReason("");
        } else {
          setStatus("taken");
          setFeedbackReason(data.reason ?? "Username is already taken.");
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setStatus("error");
        setFeedbackReason("Network error while checking username availability.");
        setCheckedUsername("");
      }
    }, 400);

    return () => {
      controller.abort();
      window.clearTimeout(startCheckId);
      window.clearTimeout(debounceId);
    };
  }, [username, open, publishedSlug]);

  if (!open) return null;

  const cleanSlug = trimEdgeHyphens(username);
  const displaySlug = checkedUsername || cleanSlug;
  const suggestionBase = cleanSlug.slice(0, 24) || "worldclass";
  const suggestions = [`${suggestionBase}-dev`, `${suggestionBase}-2026`];
  const liveUrl = publishedSlug ? `https://worldclass.cv/${publishedSlug}` : "";

  const handleUsernameChange = (value: string) => {
    const formatted = formatUsernameSlug(value).slice(0, 30);
    setPublishError("");
    setUsername(formatted);
  };

  const handlePublish = async () => {
    if (status !== "available" || !cleanSlug || isPublishing) return;

    if (!resume.fullName.trim()) {
      setPublishError("Please enter your Full Name in Basics before publishing.");
      return;
    }

    setIsPublishing(true);
    setPublishError("");

    try {
      const finalUsername = checkedUsername || cleanSlug;
      let profileImageUrl = resume.photoDataUrl.trim();

      // Upload local base64 photo to Cloudflare R2 only at publish time
      if (profileImageUrl.startsWith("data:")) {
        const formData = new FormData();
        formData.append("username", finalUsername);
        formData.append(
          "file",
          dataUrlToFile(profileImageUrl, finalUsername)
        );

        const uploadRes = await fetch("/api/upload-profile-image", {
          method: "POST",
          body: formData,
        });
        const uploadData =
          (await uploadRes.json()) as UploadProfileImageResponse;

        if (!uploadRes.ok || !uploadData.url) {
          setPublishError(
            uploadData.error ?? "Failed to upload profile photo to storage."
          );
          return;
        }

        profileImageUrl = uploadData.url;
      }

      // Send CV JSON payload with R2 URL (never base64) to POST /api/cv
      const payload = buildCvPayload(
        finalUsername,
        resume,
        profileImageUrl || undefined
      );

      const postRes = await fetch("/api/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const postData = (await postRes.json()) as CreateCvResponse;

      if (!postRes.ok) {
        if (postRes.status === 409) {
          setStatus("taken");
          setFeedbackReason(postData.error ?? "Username is already taken.");
        } else {
          setPublishError(postData.error ?? "Failed to publish your CV.");
        }
        return;
      }

      const confirmedSlug = postData.username ?? finalUsername;
      setPublishedSlug(confirmedSlug);
      onPublished?.(confirmedSlug);
    } catch {
      setPublishError("Network error while publishing your CV. Please try again.");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyLink = async () => {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
    } catch {
      // Clipboard fallback ignored in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const isErrorState =
    status === "taken" || status === "invalid" || status === "error";

  const borderClass =
    status === "available"
      ? "border-[#34C79A] ring-2 ring-[#34C79A]/25"
      : isErrorState
        ? "border-red-500 ring-2 ring-red-500/15"
        : "border-[#D0D7DE] focus-within:border-[#34C79A] focus-within:ring-2 focus-within:ring-[#34C79A]/25";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2239]/55 p-4 backdrop-blur-[2px] print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[520px] overflow-hidden rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] font-sans text-[#1E293B] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E7E9] px-6 py-5">
          <div>
            <h2
              id="publish-cv-modal-title"
              className="text-[18px] leading-[24px] font-bold tracking-tight text-[#0A2239]"
            >
              {publishedSlug ? "Your CV is live!" : "Publish your CV"}
            </h2>
            <p className="mt-0.5 text-[13px] text-[#545F73]">
              {publishedSlug
                ? "Share your personal link with recruiters anywhere."
                : "Claim your free, shareable link on worldclass.cv"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E5E7E9] text-[#545F73] transition-colors hover:bg-[#F4FFF7] hover:text-[#0A2239] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
          >
            <svg
              width="15"
              height="15"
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
          </button>
        </div>

        {/* Body */}
        {publishedSlug ? (
          <div className="space-y-5 px-6 py-6">
            <div className="rounded-[12px] border border-[#34C79A] bg-[#F4FFF7] p-4">
              <div className="flex items-center gap-2 text-[12px] font-bold text-[#006C50]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#34C79A] text-[#0A2239]">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 10.5L8.5 14L15 6.5"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>Live link claimed</span>
              </div>
              <p className="mt-2 truncate font-mono text-[14px] font-semibold text-[#0A2239]">
                {liveUrl}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] border border-[#0A2239] bg-[#FFFFFF] px-4 py-2.5 text-[13.5px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9]"
              >
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>

              <a
                href={`/${publishedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#34C79A] px-4 py-2.5 text-[13.5px] font-bold text-[#0A2239] transition-colors hover:bg-[#2ab388]"
              >
                <span>View Live CV</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M7 13L13 7M13 7H8M13 7V12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-5 px-6 py-5">
            {/* Public URL Input */}
            <div>
              <label
                htmlFor="claim-username-input"
                className="mb-1.5 block text-[12.5px] font-bold text-[#0A2239]"
              >
                Your public URL
              </label>

              <div
                className={`flex items-stretch overflow-hidden rounded-[10px] border bg-[#FFFFFF] transition-all ${borderClass}`}
              >
                <span className="inline-flex shrink-0 items-center border-r border-[#D0D7DE] bg-[#F4FFF7] px-3.5 font-mono text-[13px] font-medium text-[#545F73]">
                  worldclass.cv/
                </span>
                <input
                  ref={inputRef}
                  id="claim-username-input"
                  type="text"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  placeholder="your-name"
                  autoComplete="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-[13.5px] font-semibold text-[#0A2239] placeholder:text-[#545F73]/60 focus:outline-none"
                />
                <span className="inline-flex w-10 shrink-0 items-center justify-center pr-1">
                  {status === "checking" && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="animate-spin text-[#545F73]"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeOpacity="0.25"
                      />
                      <path
                        d="M21 12A9 9 0 0 0 12 3"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  {status === "available" && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#E5F4EB] text-[#006C50]">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M5 10.5L8.5 14L15 6.5"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                  {isErrorState && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-50 text-red-600">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  )}
                </span>
              </div>

              {/* Input State Helper Feedback */}
              <div className="mt-2 min-h-[20px] text-[12px] font-medium">
                {status === "idle" && (
                  <p className="text-[#545F73]">
                    Letters, numbers, and hyphens only (3–30 characters).
                  </p>
                )}
                {status === "checking" && (
                  <p className="text-[#545F73]">Checking availability...</p>
                )}
                {status === "available" && (
                  <p className="font-semibold text-[#006C50]">
                    ✓ worldclass.cv/{displaySlug} is available!
                  </p>
                )}
                {(status === "invalid" || status === "error") && (
                  <p className="font-semibold text-red-600">{feedbackReason}</p>
                )}
                {status === "taken" && (
                  <div className="flex flex-wrap items-center gap-1.5 text-red-600">
                    <span className="font-semibold">
                      {feedbackReason || "Already taken."} Try
                    </span>
                    {suggestions.map((alt) => (
                      <button
                        key={alt}
                        type="button"
                        onClick={() => setUsername(alt)}
                        className="rounded-md border border-[#34C79A]/50 bg-[#E5F4EB] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0A2239] transition-colors hover:bg-[#34C79A]"
                      >
                        {alt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Mini Preview Card */}
            <div className="rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7] p-3.5">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#D0D7DE] bg-[#0A2239] text-[13px] font-bold text-[#34C79A]">
                  {resume.photoDataUrl ? (
                    <Image
                      src={resume.photoDataUrl}
                      alt={resume.fullName || "Candidate photo"}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span>{getInitials(resume.fullName)}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-bold text-[#0A2239]">
                    {resume.fullName.trim() || "Your Name"}
                  </p>
                  <p className="truncate text-[12.5px] font-medium text-[#545F73]">
                    {resume.title.trim() || "Professional Headline"}
                  </p>
                </div>

                <span className="hidden rounded-full bg-[#E5F4EB] px-2.5 py-1 text-[11px] font-semibold text-[#006C50] sm:inline-flex">
                  Minimal ATS
                </span>
              </div>
            </div>

            {publishError && (
              <p
                role="alert"
                className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-semibold text-red-700"
              >
                {publishError}
              </p>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-[#E5E7E9] pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isPublishing}
                className="rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-4 py-2.5 text-[13px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handlePublish}
                disabled={status !== "available" || isPublishing}
                className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#34C79A] px-5 py-2.5 text-[13.5px] font-bold text-[#0A2239] transition-colors hover:bg-[#2ab388] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2239] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{isPublishing ? "Publishing..." : "Publish CV"}</span>
                {!isPublishing && (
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
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
