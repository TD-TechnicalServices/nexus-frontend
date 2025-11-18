import { useEffect } from "react";

export default function useScrollToTop(options = {}) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const behavior = options.behavior ?? "smooth";
    try {
      window.scrollTo({ top: 0, behavior });
    } catch {
      window.scrollTo(0, 0);
    }
  }, []);
}

