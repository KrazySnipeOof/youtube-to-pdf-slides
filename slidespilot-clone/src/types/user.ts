export type UserProfile = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  avatarUrl: string | null;
  creditsRemaining: number;
};
