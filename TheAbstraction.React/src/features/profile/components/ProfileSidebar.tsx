import { FiEdit2, FiExternalLink, FiMapPin } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { SELF_AVATAR } from '@/lib/constants'
import { resolveAvatarUrl, resolveCoverUrl } from '@/lib/media'
import { row } from '../styles'
import type { ProfileUser, UserProfile } from '../types'

type Props = { user: ProfileUser; profile: UserProfile; isSelf: boolean; editing: boolean; onToggleEdit: () => void }

export function ProfileSidebar({ user, profile, isSelf, editing, onToggleEdit }: Props) {
  const socials = Object.entries(profile.socialLinks || {}).filter(([, url]) => url)
  const coverUrl = resolveCoverUrl(profile, user.id)
  const avatarUrl = resolveAvatarUrl(profile, user.id)
  return (
      <aside className="overflow-hidden rounded-2xl border border-border bg-card md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] md:overflow-y-auto">
        <div
          className="h-32 bg-gradient-to-br from-[#c9785c] to-[#5b3a52] bg-cover bg-center"
          style={
            coverUrl
              ? { backgroundImage: `url("${coverUrl}")` }
              : undefined
          }
        />
        <div className="flex flex-col gap-3 px-5 pb-5">
          <img
            className="relative -mt-12 size-24 rounded-full border-4 border-card bg-muted object-cover"
            src={avatarUrl}
            alt=""
            onError={(e) => {
              e.currentTarget.src = SELF_AVATAR;
            }}
          />
          <div>
            <h1 className="break-words text-2xl font-bold">
              {user.fullName || user.userName}
            </h1>
            <p className="text-sm text-muted-foreground">
              @{user.userName}
              {profile.pronouns ? " · " + profile.pronouns : ""}
            </p>
          </div>
          {profile.location && (
            <p className={`${row} text-sm text-muted-foreground`}>
              <FiMapPin />
              {profile.location}
            </p>
          )}
          <p>{profile.headline || "Chia sẻ điều bạn đang sáng tạo."}</p>
          <div className="flex gap-5 text-sm">
            <span>
              <b>{profile.interests?.length || 0}</b> sở thích
            </span>
            <span>
              <b>{profile.skills?.length || 0}</b> kỹ năng
            </span>
          </div>
          {isSelf && (
            <Button
              variant="outline"
              onClick={onToggleEdit}
            >
              <FiEdit2 />
              {editing ? "Đóng" : "Chỉnh sửa hồ sơ"}
            </Button>
          )}
          {profile.websiteUrl && (
            <a
              className={`${row} text-sm hover:underline`}
              href={profile.websiteUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FiExternalLink />
              {profile.websiteUrl}
            </a>
          )}
          {socials.map(([n, url]) => (
            <a
              className={`${row} text-sm hover:underline`}
              key={n}
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              <FiExternalLink />
              {n}
            </a>
          ))}
        </div>
      </aside>
  )
}
