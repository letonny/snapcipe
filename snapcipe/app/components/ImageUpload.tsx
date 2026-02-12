"use client";

import { useRef, useState, useCallback } from "react";

interface ImageUploadProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

const VALID_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

function extractImageUrl(dataTransfer: DataTransfer): string | null {
  const uriList = dataTransfer.getData("text/uri-list");
  if (uriList) {
    const url = uriList.split("\n").find((l) => l.startsWith("http"));
    if (url) return url.trim();
  }

  const html = dataTransfer.getData("text/html");
  if (html) {
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1]) return match[1];
  }

  const text = dataTransfer.getData("text/plain");
  if (text && /^https?:\/\/.+/i.test(text.trim())) {
    return text.trim();
  }

  return null;
}

export default function ImageUpload({
  onFileSelected,
  isLoading,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);

      if (!VALID_TYPES.includes(file.type)) {
        setError("Please upload a JPEG, PNG, or WebP image.");
        return;
      }
      if (file.size > MAX_SIZE) {
        setError("File too large. Max 10 MB.");
        return;
      }

      setPreview(URL.createObjectURL(file));
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleExternalUrl = useCallback(
    async (url: string) => {
      setError(null);
      setFetchingUrl(true);

      try {
        const res = await fetch("http://localhost:8000/proxy-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        if (!res.ok) {
          const err = await res
            .json()
            .catch(() => ({ detail: "Failed to fetch image" }));
          throw new Error(err.detail || "Failed to fetch image from URL");
        }

        const blob = await res.blob();
        const contentType = blob.type || "image/jpeg";
        const extension = contentType.split("/")[1] || "jpg";
        const file = new File([blob], `external-image.${extension}`, {
          type: contentType,
        });

        setPreview(URL.createObjectURL(file));
        onFileSelected(file);
      } catch (e) {
        console.error("External image fetch failed:", e);
        setError(
          "Could not fetch that image. Try right-click \u2192 \u2018Save image as...\u2019 and upload the saved file instead."
        );
      } finally {
        setFetchingUrl(false);
      }
    },
    [onFileSelected]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleFile(file);
      return;
    }

    const url = extractImageUrl(e.dataTransfer);
    if (url) {
      handleExternalUrl(url);
      return;
    }

    setError("Could not read the dropped item. Try uploading a file instead.");
  };

  const busy = isLoading || fetchingUrl;

  return (
    <div className="w-full animate-fade-in-up">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
          dragOver
            ? "border-herb-500 bg-herb-50 scale-[1.01] shadow-lg"
            : "border-warm-200 bg-cream-50 hover:border-carrot-400 hover:bg-carrot-50 hover:shadow-md"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
        />

        {fetchingUrl ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <Spinner size="lg" />
            <p className="text-sm font-medium text-warm-600">
              Fetching image from URL...
            </p>
          </div>
        ) : preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Uploaded ingredients"
              className="mx-auto max-h-72 rounded-xl object-contain shadow-md"
            />
            <div className="mt-3 text-xs text-warm-400">
              Click or drop to replace
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-6">
            {/* Camera/food icon */}
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-carrot-100">
              <svg
                className="h-10 w-10 text-carrot-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
                />
              </svg>
            </div>
            <div>
              <p className="font-heading text-xl font-semibold text-warm-700">
                Snap your ingredients
              </p>
              <p className="mt-1 text-sm text-warm-400">
                Drop a photo here or click to browse
              </p>
              <p className="mt-0.5 text-xs text-warm-300">
                Works with images from Google too &middot; JPEG, PNG, WebP up to
                10 MB
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-xl border border-tomato-200 bg-tomato-50 px-4 py-3 text-sm text-tomato-700">
          {error}
        </div>
      )}
    </div>
  );
}

function Spinner({ size = "sm" }: { size?: "sm" | "lg" }) {
  const sizeClass = size === "lg" ? "h-8 w-8" : "h-4 w-4";
  return (
    <svg
      className={`${sizeClass} animate-spin text-carrot-500`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}
