"use client";

import { useState } from "react";

/** Plain <img> for remote Wikimedia photos that removes itself if the image fails to load. */
export function RemoteImage({ src, alt = "", className }: { src?: string; alt?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  // eslint-disable-next-line @next/next/no-img-element -- remote thumbnails, already sized by Wikimedia
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setFailed(true)} />;
}
