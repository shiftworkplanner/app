import { COLORS } from './colors';
import * as Images from './Images';

// Re-export fonts (already named export from ./Fonts)
export * from './Fonts';

// Correct named exports for consistency across the app
export { COLORS, Images };

// Backwards-compatible alias (some screens import { Colors } from "../theme")
export const Colors = COLORS;

