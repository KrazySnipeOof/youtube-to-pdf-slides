export type ThemeDTO = {
  id: string;
  userId: string | null;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  bgColor: string;
  isCustom: boolean;
};
