/** Canonical SlidesPilot-style system themes (seeded into DB, userId = null). */
export type SystemThemeSeed = {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  bgColor: string;
  /** UI preview variant key for ThemeCard decorations */
  variant: string;
};

export const SYSTEM_THEMES: SystemThemeSeed[] = [
  { name: "Nova", variant: "nova", bgColor: "#FFFFFF", primaryColor: "#1E3A5F", secondaryColor: "#3B82F6", fontFamily: "system-ui, sans-serif" },
  { name: "Flow", variant: "flow", bgColor: "#FFFFFF", primaryColor: "#1F2937", secondaryColor: "#9CA3AF", fontFamily: "Georgia, serif" },
  { name: "Corporate", variant: "corporate", bgColor: "#0F4C5C", primaryColor: "#FFFFFF", secondaryColor: "#5EEAD4", fontFamily: "system-ui, sans-serif" },
  { name: "Robot", variant: "robot", bgColor: "#0B1426", primaryColor: "#FFFFFF", secondaryColor: "#60A5FA", fontFamily: "system-ui, sans-serif" },
  { name: "Blue-purple", variant: "blue-purple", bgColor: "#FFFFFF", primaryColor: "#2563EB", secondaryColor: "#7C3AED", fontFamily: "system-ui, sans-serif" },
  { name: "Hive", variant: "hive", bgColor: "#F5F0E8", primaryColor: "#1F2937", secondaryColor: "#2F4B7C", fontFamily: "Georgia, serif" },
  { name: "Contrast", variant: "contrast", bgColor: "#FFFFFF", primaryColor: "#111827", secondaryColor: "#6B7280", fontFamily: "Georgia, serif" },
  { name: "Lavender", variant: "lavender", bgColor: "#4C1D95", primaryColor: "#FFFFFF", secondaryColor: "#A78BFA", fontFamily: "system-ui, sans-serif" },
  { name: "Blackboard", variant: "blackboard", bgColor: "#374151", primaryColor: "#FFFFFF", secondaryColor: "#D1D5DB", fontFamily: "system-ui, sans-serif" },
  { name: "Classroom", variant: "classroom", bgColor: "#FFFFFF", primaryColor: "#1F2937", secondaryColor: "#92400E", fontFamily: "system-ui, sans-serif" },
  { name: "Green-grey", variant: "green-grey", bgColor: "#FFFFFF", primaryColor: "#0D9488", secondaryColor: "#4B5563", fontFamily: "Georgia, serif" },
  { name: "Coral", variant: "coral", bgColor: "#FAF5F5", primaryColor: "#134E4A", secondaryColor: "#F97316", fontFamily: "Georgia, serif" },
  { name: "Paper", variant: "paper", bgColor: "#F8F6F0", primaryColor: "#3D2914", secondaryColor: "#A68B5B", fontFamily: "Georgia, serif" },
  { name: "Splash", variant: "splash", bgColor: "#FFFFFF", primaryColor: "#2563EB", secondaryColor: "#93C5FD", fontFamily: "system-ui, sans-serif" },
  { name: "Forest", variant: "forest", bgColor: "#14532D", primaryColor: "#BBF7D0", secondaryColor: "#FFFFFF", fontFamily: "system-ui, sans-serif" },
  { name: "Pastel", variant: "pastel", bgColor: "#FDF2F8", primaryColor: "#1F2937", secondaryColor: "#0D9488", fontFamily: "system-ui, sans-serif" },
  { name: "Spiral", variant: "spiral", bgColor: "#F3F4F6", primaryColor: "#1F2937", secondaryColor: "#EA580C", fontFamily: "Georgia, serif" },
  { name: "Cream", variant: "cream", bgColor: "#FAF8F3", primaryColor: "#3D2914", secondaryColor: "#78716C", fontFamily: "Georgia, serif" },
  { name: "Stationery", variant: "stationery", bgColor: "#FEF9E7", primaryColor: "#3D2914", secondaryColor: "#B91C1C", fontFamily: "Georgia, serif" },
  { name: "Cosmic", variant: "cosmic", bgColor: "#0F172A", primaryColor: "#FFFFFF", secondaryColor: "#FBBF24", fontFamily: "system-ui, sans-serif" },
];

export const SELECTED_THEME_STORAGE_KEY = "ss_selected_theme_id";

export function themeVariantFromName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
