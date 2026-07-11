import * as React from "react";

/** Tracks a CSS media query in React state. Used sparingly — only where a
 * layout genuinely needs different DOM/animation, not just different
 * classes (which should stay in Tailwind responsive variants). */
export function useMediaQuery(query: string): boolean {
  const getMatch = () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = React.useState(getMatch);

  React.useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = () => setMatches(mql.matches);
    handler();
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** Matches Tailwind's `sm` breakpoint — below this, dialogs become bottom
 * sheets instead of centered modals. */
export function useIsMobileViewport(): boolean {
  return useMediaQuery("(max-width: 639px)");
}
