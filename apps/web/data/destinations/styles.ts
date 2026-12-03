import { STYLE_LABELS as THAILAND_STYLES } from '../thailand/config';
import type { TripStyle } from './types';

/** Labels for every trip style (Thailand's eight, in their wording, plus the styles other destinations use). */
export const STYLE_LABELS: Record<TripStyle, string> = {
  ...THAILAND_STYLES,
  adventure: 'Adventure',
  wellness: 'Wellness',
  pilgrimage: 'Pilgrimage',
  wildlife: 'Wildlife',
};
