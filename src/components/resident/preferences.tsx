"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type PreferencesValue = {
  ready: boolean;
  onboarded: boolean;
  areaId: string;
  setAreaId: (areaId: string) => void;
  completeOnboarding: (areaId: string) => void;
};

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({
  tenantSlug,
  areaIds,
  children,
}: {
  tenantSlug: string;
  areaIds: string[];
  children: ReactNode;
}) {
  const onboardedKey = `dc.onboarded.${tenantSlug}`;
  const areaKey = `dc.area.${tenantSlug}`;
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [areaId, setAreaIdState] = useState(areaIds[0] ?? "");

  useEffect(() => {
    const savedArea = window.localStorage.getItem(areaKey);
    const savedOnboarded = window.localStorage.getItem(onboardedKey);
    // Hydration-safe preference restore: the server cannot read localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedArea && areaIds.includes(savedArea)) setAreaIdState(savedArea);
    setOnboarded(savedOnboarded === "1");
    setReady(true);
  }, [areaIds, areaKey, onboardedKey]);

  const setAreaId = (next: string) => {
    setAreaIdState(next);
    window.localStorage.setItem(areaKey, next);
  };

  const completeOnboarding = (nextAreaId: string) => {
    setAreaIdState(nextAreaId);
    window.localStorage.setItem(areaKey, nextAreaId);
    window.localStorage.setItem(onboardedKey, "1");
    setOnboarded(true);
  };

  return (
    <PreferencesContext.Provider
      value={{ ready, onboarded, areaId, setAreaId, completeOnboarding }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return value;
}
