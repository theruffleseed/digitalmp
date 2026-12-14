import type { SVGProps } from "react";

export type IconName =
  | "camera"
  | "hand"
  | "road"
  | "drain"
  | "light"
  | "waste"
  | "safety"
  | "other"
  | "arrowLeft"
  | "arrowRight"
  | "chevronRight"
  | "phone"
  | "pin"
  | "mic"
  | "check"
  | "clock"
  | "building"
  | "help"
  | "home"
  | "file"
  | "share"
  | "users"
  | "x"
  | "map"
  | "calendar"
  | "info";

type Props = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 28, ...props }: Props) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      {...props}
    >
      <g {...common}>
        {name === "camera" && (
          <>
            <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
            <circle cx="12" cy="13" r="3.2" />
          </>
        )}
        {name === "hand" && (
          <>
            <path d="M8.5 12V6.5a1.5 1.5 0 0 1 3 0V11" />
            <path d="M11.5 11V5.5a1.5 1.5 0 0 1 3 0V11" />
            <path d="M14.5 11V7a1.5 1.5 0 0 1 3 0v7.5a6.5 6.5 0 0 1-13 0V12a1.5 1.5 0 0 1 3 0" />
          </>
        )}
        {name === "road" && (
          <>
            <path d="M7 21 9 3M17 21 15 3M12 6v2M12 11v2M12 16v2" />
          </>
        )}
        {name === "drain" && (
          <>
            <path d="M3 9h18M5 9v10h14V9M8 13v3M12 13v3M16 13v3" />
          </>
        )}
        {name === "light" && (
          <>
            <path d="M9 3h6M12 3v3M7 21h10M8 21l1-5h6l1 5" />
            <path d="M7.5 10a4.5 4.5 0 0 1 9 0c0 2.5-2 3.5-2.5 5h-4C9.5 13.5 7.5 12.5 7.5 10Z" />
          </>
        )}
        {name === "waste" && (
          <>
            <path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" />
          </>
        )}
        {name === "safety" && (
          <>
            <path d="M12 3 4.5 6v6c0 4.5 3 7.5 7.5 9 4.5-1.5 7.5-4.5 7.5-9V6z" />
            <path d="m9 12 2 2 4-4" />
          </>
        )}
        {name === "other" && (
          <>
            <circle cx="5" cy="12" r="1.4" />
            <circle cx="12" cy="12" r="1.4" />
            <circle cx="19" cy="12" r="1.4" />
          </>
        )}
        {name === "arrowLeft" && <path d="M19 12H5m6-6-6 6 6 6" />}
        {name === "arrowRight" && <path d="M5 12h14m-6-6 6 6-6 6" />}
        {name === "chevronRight" && <path d="m9 5 7 7-7 7" />}
        {name === "phone" && (
          <path d="M7 3.5H4.5A1.5 1.5 0 0 0 3 5c0 8.8 7.2 16 16 16a1.5 1.5 0 0 0 1.5-1.5V17l-5-1-1.5 2a13 13 0 0 1-6.5-6.5L9.5 10z" />
        )}
        {name === "pin" && (
          <>
            <path d="M12 21s7-6 7-11.5a7 7 0 1 0-14 0C5 15 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </>
        )}
        {name === "mic" && (
          <>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
          </>
        )}
        {name === "check" && <path d="m5 12.5 4.5 4.5L19 7" />}
        {name === "clock" && (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7v5l3 2" />
          </>
        )}
        {name === "building" && (
          <>
            <path d="M4 21V6l8-3 8 3v15M2 21h20" />
            <path d="M8 9h1M8 13h1M8 17h1M15 9h1M15 13h1M15 17h1" />
          </>
        )}
        {name === "help" && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9a2.5 2.5 0 1 1 3.8 2.2c-.9.5-1.3 1-1.3 2.1" />
            <path d="M12 17h.01" />
          </>
        )}
        {name === "home" && (
          <>
            <path d="M3 11 12 3l9 8" />
            <path d="M5.5 9.5V21h13V9.5" />
          </>
        )}
        {name === "file" && (
          <>
            <path d="M6 2.5h8l4 4V21H6z" />
            <path d="M14 2.5V7h4M9 11h6M9 15h6" />
          </>
        )}
        {name === "share" && (
          <>
            <circle cx="18" cy="5" r="2.5" />
            <circle cx="6" cy="12" r="2.5" />
            <circle cx="18" cy="19" r="2.5" />
            <path d="m8 10.7 8-4.4M8 13.3l8 4.4" />
          </>
        )}
        {name === "users" && (
          <>
            <circle cx="9" cy="8" r="3" />
            <path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.5V20" />
          </>
        )}
        {name === "x" && <path d="M6 6l12 12M18 6 6 18" />}
        {name === "map" && (
          <>
            <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
            <path d="M9 3v15M15 6v15" />
          </>
        )}
        {name === "calendar" && (
          <>
            <rect x="3.5" y="5" width="17" height="16" rx="2" />
            <path d="M7 2.5V7M17 2.5V7M3.5 10h17" />
          </>
        )}
        {name === "info" && (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
          </>
        )}
      </g>
    </svg>
  );
}
