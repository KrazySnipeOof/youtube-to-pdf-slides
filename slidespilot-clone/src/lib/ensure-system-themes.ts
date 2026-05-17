import { prisma } from "@/lib/db";
import { SYSTEM_THEMES } from "@/lib/system-themes";

/** Replace legacy system themes with the full SlidesPilot-style catalog. */
export async function ensureSystemThemes() {
  const existing = await prisma.theme.findMany({
    where: { userId: null },
    select: { name: true },
  });
  const names = new Set(existing.map((t) => t.name));
  const isComplete =
    existing.length === SYSTEM_THEMES.length && SYSTEM_THEMES.every((t) => names.has(t.name));

  if (isComplete) return;

  await prisma.theme.deleteMany({ where: { userId: null } });
  await prisma.theme.createMany({
    data: SYSTEM_THEMES.map((t) => ({
      name: t.name,
      primaryColor: t.primaryColor,
      secondaryColor: t.secondaryColor,
      fontFamily: t.fontFamily,
      bgColor: t.bgColor,
      isCustom: false,
    })),
  });
}

export function variantForThemeName(name: string) {
  const found = SYSTEM_THEMES.find((t) => t.name === name);
  return found?.variant ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
