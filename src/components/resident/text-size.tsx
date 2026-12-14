"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type TextSize = 0 | 1 | 2;

type TextSizeValue = {
  size: TextSize;
  setSize: (size: TextSize) => void;
  cycle: () => void;
  label: string;
};

const TextSizeContext = createContext<TextSizeValue | null>(null);

const baseFontPx = 20;
const scale = [1, 1.15, 1.3];

export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [size, setSize] = useState<TextSize>(1);
  const previous = useRef<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("dc.textSize");
    // Hydration-safe preference restore: the server cannot read localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "1" || saved === "2") setSize(Number(saved) as TextSize);
  }, []);

  useEffect(() => {
    if (previous.current === null) {
      previous.current = document.documentElement.style.fontSize;
    }
    document.documentElement.style.fontSize = `${baseFontPx * scale[size]}px`;
    window.localStorage.setItem("dc.textSize", String(size));
  }, [size]);

  useEffect(
    () => () => {
      if (previous.current !== null) {
        document.documentElement.style.fontSize = previous.current;
      }
    },
    [],
  );

  const value: TextSizeValue = {
    size,
    setSize,
    cycle: () => setSize((current) => ((current + 1) % 3) as TextSize),
    label: size === 0 ? "A" : size === 1 ? "A+" : "A++",
  };

  return (
    <TextSizeContext.Provider value={value}>
      {children}
    </TextSizeContext.Provider>
  );
}

export function useTextSize(): TextSizeValue {
  const value = useContext(TextSizeContext);
  if (!value) throw new Error("useTextSize must be used inside TextSizeProvider");
  return value;
}
