import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getBranding } from "../services/api";
import { useTheme } from "./ThemeContext";

const DEFAULT_BRAND = {
  appName: "VidLearn",
  tagline: "Learn. Build. Grow.",
  logo: "",
  accentColor: "",
};

const BrandingContext = createContext();

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

// Mix a colour with white (amount > 0) or black (amount < 0).
function shade(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const target = amount > 0 ? 255 : 0;
  const ratio = Math.abs(amount);
  const mix = (channel) =>
    Math.round(channel + (target - channel) * ratio)
      .toString(16)
      .padStart(2, "0");
  return `#${mix(r)}${mix(g)}${mix(b)}`;
}

function applyAccent(accentColor, theme) {
  const root = document.documentElement;
  const props = [
    "--nm-accent",
    "--nm-accent-hover",
    "--nm-accent-soft",
    "--nm-violet-text",
  ];

  if (!accentColor) {
    props.forEach((prop) => root.style.removeProperty(prop));
    return;
  }

  const { r, g, b } = hexToRgb(accentColor);
  root.style.setProperty("--nm-accent", accentColor);
  root.style.setProperty("--nm-accent-hover", shade(accentColor, -0.15));
  root.style.setProperty("--nm-accent-soft", `rgba(${r}, ${g}, ${b}, 0.15)`);
  root.style.setProperty(
    "--nm-violet-text",
    theme === "dark" ? shade(accentColor, 0.45) : shade(accentColor, -0.1)
  );
}

export function BrandingProvider({ children }) {
  const { theme } = useTheme();
  const [brand, setBrand] = useState(DEFAULT_BRAND);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await getBranding();
      if (res.data) {
        setBrand({ ...DEFAULT_BRAND, ...res.data });
      }
    } catch (error) {
      console.warn("Could not load branding:", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    document.title = brand.appName;
    applyAccent(brand.accentColor, theme);
  }, [brand, theme]);

  return (
    <BrandingContext.Provider value={{ brand, loading, refresh }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);
  if (!context) {
    throw new Error("useBranding must be used within a BrandingProvider");
  }
  return context;
}
