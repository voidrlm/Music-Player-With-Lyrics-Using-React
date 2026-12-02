import { useState } from "react";
import { IoMusicalNotes } from "react-icons/io5";

/** Album art with a neutral placeholder when the image is missing or fails to load. */
export default function Artwork({ src, alt = "", className = "", ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return (
      <span className={`art-fallback ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <IoMusicalNotes />
      </span>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailedSrc(src)} {...rest} />;
}
