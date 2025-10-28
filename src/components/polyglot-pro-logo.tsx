import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function PolyglotProLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-6 w-6", props.className)}
      {...props}
    >
      <path d="M20.16 7.82a2 2 0 0 0-.9-2.59l-6-3.47a2 2 0 0 0-2.12 0l-6 3.47a2 2 0 0 0-.9 2.59L7.64 20.3a2 2 0 0 0 1.9 1.4h5.2a2 2 0 0 0 1.9-1.4l3.32-9.98Z" />
      <path d="M12 8h.01" />
      <path d="M12 12v4" />
    </svg>
  );
}
