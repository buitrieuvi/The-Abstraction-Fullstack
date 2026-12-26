import { FiCheck, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { card, field, input } from '../styles'
import type { UserProfile } from '../types'

type Props = { profile: UserProfile; pending: boolean; error?: string; onSave: (form: FormData) => void; onClose: () => void }

export function ProfileEditForm({ profile, pending, error, onSave, onClose }: Props) {
  return (
          <form
            className={`${card} flex flex-col gap-5`}
            onSubmit={(e) => {
              e.preventDefault()
              onSave(new FormData(e.currentTarget))
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Chỉnh sửa hồ sơ</h2>
              </div>
              <button
                type="button"
                className="rounded-md p-2 hover:bg-muted"
                onClick={onClose}
                aria-label="Đóng"
              >
                <FiX />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={field}>
                Tiêu đề
                <input
                  className={input}
                  name="headline"
                  maxLength={100}
                  defaultValue={profile.headline || ""}
                />
              </label>
              <label className={field}>
                Thành phố
                <input
                  className={input}
                  name="location"
                  maxLength={100}
                  defaultValue={profile.location || ""}
                />
              </label>
              <label className={`${field} sm:col-span-2`}>
                Giới thiệu
                <textarea
                  className={input}
                  name="bio"
                  maxLength={500}
                  rows={3}
                  defaultValue={profile.bio || ""}
                />
              </label>
              <label className={field}>
                Ảnh đại diện (URL)
                <input
                  className={input}
                  name="avatarUrl"
                  type="url"
                  defaultValue={profile.avatarUrl || ""}
                />
              </label>
              <label className={field}>
                Ảnh bìa (URL)
                <input
                  className={input}
                  name="coverImageUrl"
                  type="url"
                  defaultValue={profile.coverImageUrl || ""}
                />
              </label>
              <label className={field}>
                Website
                <input
                  className={input}
                  name="websiteUrl"
                  type="url"
                  defaultValue={profile.websiteUrl || ""}
                />
              </label>
              <label className={field}>
                Danh xưng
                <input
                  className={input}
                  name="pronouns"
                  defaultValue={profile.pronouns || ""}
                />
              </label>
              <label className={field}>
                Ngày sinh
                <input
                  className={input}
                  name="dateOfBirth"
                  type="date"
                  defaultValue={profile.dateOfBirth?.slice(0, 10) || ""}
                />
              </label>
              <label className={field}>
                Sở thích (phân tách bằng dấu phẩy)
                <input
                  className={input}
                  name="interests"
                  defaultValue={(profile.interests || []).join(", ")}
                />
              </label>
              <label className={field}>
                Kỹ năng (phân tách bằng dấu phẩy)
                <input
                  className={input}
                  name="skills"
                  defaultValue={(profile.skills || []).join(", ")}
                />
              </label>
              {["Instagram", "Behance", "LinkedIn"].map((n) => (
                <label key={n} className={field}>
                  {n}
                  <input
                    className={input}
                    name={"social-" + n}
                    type="url"
                    defaultValue={profile.socialLinks?.[n] || ""}
                  />
                </label>
              ))}
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">
                Ảnh cần dùng liên kết công khai.
              </span>
              <Button type="submit" disabled={pending}>
                <FiCheck />
                {pending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
  )
}
