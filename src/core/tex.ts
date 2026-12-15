import katex from 'katex';
import type { Ratio } from '../math/probability';

export const tex = (source: string, display = false): string =>
  katex.renderToString(source, { displayMode: display, throwOnError: true });

export const frac = (r: Ratio): string => `\\frac{${r.n}}{${r.d}}`;
