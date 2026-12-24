import { useLayoutEffect, useState, type ReactNode } from "react";

interface SimulatorActionBarProps {
  children: ReactNode;
}

const DESKTOP_QUERY = "(min-width: 700px)";

const SimulatorActionBar = ({ children }: SimulatorActionBarProps) => {
  const [bottomOffset, setBottomOffset] = useState(0);

  useLayoutEffect(() => {
    const updateOffset = () => {
      const nav = document.querySelector("nav");
      const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
      setBottomOffset(isDesktop || !nav ? 0 : nav.getBoundingClientRect().height);
    };

    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, []);

  return (
    <div
      className="fixed inset-x-0 z-50 border-t border-primary/10 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(35,47,92,0.08)] md:left-20 md:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      style={{ bottom: bottomOffset }}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3">{children}</div>
    </div>
  );
};

export default SimulatorActionBar;
