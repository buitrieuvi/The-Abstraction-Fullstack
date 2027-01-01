import type { UserProfile } from './types'

export function toProfile(form: FormData, current: UserProfile): UserProfile {
      const val = (key: string) => String(form.get(key) || "").trim();
      const profile: UserProfile = {
        bio: val("bio"),
        headline: val("headline"),
        location: val("location"),
        avatarUrl: current.avatarUrl,
        coverImageUrl: current.coverImageUrl,
        websiteUrl: val("websiteUrl"),
        pronouns: val("pronouns"),
        dateOfBirth: val("dateOfBirth") || null,
        theme: current.theme || "dark",
        accentColor: current.accentColor || "#c9785c",
        interests: val("interests")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        skills: val("skills")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        socialLinks: Object.fromEntries(
          ["Instagram", "Behance", "LinkedIn"]
            .map((n) => [n, val("social-" + n)])
            .filter(([, url]) => url),
        ),
      };
  return profile
}
