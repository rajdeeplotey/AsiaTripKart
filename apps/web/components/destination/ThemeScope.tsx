'use client';

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import type { ThemeScope } from './theme';

const Ctx = createContext<ThemeScope | null>(null);

/** The destination theme for dialogs, which render in a portal outside the themed wrapper (ui/Dialog). */
export function ThemeScopeProvider({ value, children }: { value: ThemeScope; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useThemeScope = () => useContext(Ctx);

/** The themed wrapper (display: contents, so it adds no box): its class, the theme's variables, data attributes. */
export function Themed({ scope, children }: { scope: ThemeScope; children: ReactNode }) {
  return <div className={scope.className} style={scope.style as CSSProperties} data-dest-theme="" {...scope.attrs}>{children}</div>;
}
