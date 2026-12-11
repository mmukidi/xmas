import type { ReactNode } from "react";

/**
 * Wraps content so it flies in from depth and past the camera as it crosses
 * the screen. The wrapper stays un-transformed so scroll measurements are
 * stable; the inner element receives the 3D transform via CSS variables set
 * by useScrollEngine. Content is fully visible without JavaScript.
 */
export function Zoom({
  children,
  soft = false,
  className = "",
}: {
  children: ReactNode;
  soft?: boolean;
  className?: string;
}) {
  return (
    <div data-zs={soft ? "soft" : "full"} className={`zw ${className}`}>
      <div className={`zs ${soft ? "zs-soft" : ""}`}>{children}</div>
    </div>
  );
}
