import { themeViews } from './data';
import { ThemeHorizon } from './ThemeHorizon';

/** 5 · Travel by theme. Loads the nine themes and their top packages on the server; the section itself is a client component. */
export function TravelByTheme() {
  return <ThemeHorizon themes={themeViews()} />;
}
