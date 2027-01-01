export type UserProfile = {
  bio?: string | null;
  headline?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
  avatarImageId?: string | null;
  coverImageUrl?: string | null;
  coverImageId?: string | null;
  websiteUrl?: string | null;
  pronouns?: string | null;
  dateOfBirth?: string | null;
  theme?: string | null;
  accentColor?: string | null;
  interests: string[];
  skills: string[];
  socialLinks: Record<string, string>;
};

export type ProfileUser = { id: string; fullName: string; userName: string }
