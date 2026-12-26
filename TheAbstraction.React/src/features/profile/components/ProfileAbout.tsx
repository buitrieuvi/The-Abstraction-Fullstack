import { card, chip, label } from '../styles'
import type { UserProfile } from '../types'

export function ProfileAbout({ profile, isSelf }: { profile: UserProfile; isSelf: boolean }) {
  const hasAbout = profile.bio || profile.interests?.length || profile.skills?.length
  return hasAbout ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {profile.bio && (
                <article
                  className={`${card} whitespace-pre-line lg:col-span-2`}
                >
                  <span className={label}>GIỚI THIỆU</span>
                  <p>{profile.bio}</p>
                </article>
              )}
              {!!profile.interests?.length && (
                <article className={card}>
                  <span className={label}>ĐIỀU QUAN TÂM</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.interests.map((x) => (
                      <span key={x} className={chip}>
                        {x}
                      </span>
                    ))}
                  </div>
                </article>
              )}
              {!!profile.skills?.length && (
                <article className={card}>
                  <span className={label}>KỸ NĂNG</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.skills.map((x) => (
                      <span key={x} className={chip}>
                        {x}
                      </span>
                    ))}
                  </div>
                </article>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {isSelf
                ? "Bấm “Chỉnh sửa hồ sơ” để thêm phần giới thiệu."
                : "Chưa có thông tin giới thiệu."}
            </p>
          )
}
