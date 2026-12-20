import { defineTheme } from "@astryxdesign/core/theme";
import { butterTheme } from "@astryxdesign/theme-butter";
const ink = "#211a15",
  paper = "#f6f1ea",
  surface = "#fffdf9",
  muted = "#48423d",
  accent = "#b94e22",
  dark = "#241c16",
  light = "#f6efe7",
  orange = "#d96a3b";
export const studioTheme = defineTheme({
  name: "studio",
  extends: butterTheme,
  tokens: {
    "--color-background-body": [paper, dark],
    "--color-background-surface": [surface, dark],
    "--color-background-muted": ["#ede4d9", ink],
    "--color-text-primary": [ink, light],
    "--color-text-secondary": [muted, light],
    "--color-accent": [accent, orange],
    "--color-on-accent": [surface, ink],
    "--color-border": ["#d9cec3", muted],
    "--font-family-body": '"Manrope Variable",sans-serif',
    "--font-family-heading": '"Oswald Variable",sans-serif',
  },
});
