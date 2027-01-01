import { useEffect, useState } from 'react'
import { FiCheck, FiImage, FiTrash2, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { ALLOWED_IMAGE_TYPES, resolveAvatarUrl, resolveCoverUrl, validateImageFile } from '@/lib/media'
import type { ProfileSavePayload } from '../hooks/useProfile'
import { card, field, input } from '../styles'
import type { UserProfile } from '../types'

type Props = {
  userId: string
  profile: UserProfile
  pending: boolean
  error?: string
  onSave: (payload: ProfileSavePayload) => void
  onClose: () => void
}

export function ProfileEditForm({ userId, profile, pending, error, onSave, onClose }: Props) {
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [coverPreview, setCoverPreview] = useState('')
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [removeCover, setRemoveCover] = useState(false)
  const [imageError, setImageError] = useState('')

  useEffect(() => {
    if (!avatarFile) { setAvatarPreview(''); return }
    const url = URL.createObjectURL(avatarFile)
    setAvatarPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [avatarFile])

  useEffect(() => {
    if (!coverFile) { setCoverPreview(''); return }
    const url = URL.createObjectURL(coverFile)
    setCoverPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  const pickImage = (kind: 'avatar' | 'cover', file: File | undefined) => {
    if (!file) return
    const validationError = validateImageFile(file)
    if (validationError) { setImageError(validationError); return }
    setImageError('')
    if (kind === 'avatar') { setAvatarFile(file); setRemoveAvatar(false) }
    else { setCoverFile(file); setRemoveCover(false) }
  }

  const currentAvatar = removeAvatar ? '' : (avatarPreview || (profile.avatarImageId || profile.avatarUrl ? resolveAvatarUrl(profile, userId) : ''))
  const currentCover = removeCover ? '' : (coverPreview || resolveCoverUrl(profile, userId))

  return (
          <form
            className={`${card} flex flex-col gap-5`}
            onSubmit={(e) => {
              e.preventDefault()
              setImageError('')
              onSave({
                form: new FormData(e.currentTarget),
                avatarFile,
                coverFile,
                removeAvatar,
                removeCover,
              })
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
              <div className={field}>
                <span>Ảnh đại diện</span>
                <div className="flex items-center gap-3">
                  {currentAvatar ? (
                    <img src={currentAvatar} alt="Xem trước ảnh đại diện" className="size-14 rounded-full border border-border object-cover" />
                  ) : (
                    <div className="grid size-14 place-items-center rounded-full border border-dashed border-border bg-muted text-muted-foreground"><FiImage /></div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-normal hover:bg-muted">
                      <FiImage /> Chọn ảnh
                      <input
                        type="file"
                        accept={ALLOWED_IMAGE_TYPES.join(',')}
                        hidden
                        onChange={(e) => { pickImage('avatar', e.target.files?.[0]); e.currentTarget.value = '' }}
                      />
                    </label>
                    {currentAvatar && (
                      <Button type="button" variant="outline" size="sm" onClick={() => { setAvatarFile(null); setRemoveAvatar(true) }}>
                        <FiTrash2 /> Gỡ
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className={field}>
                <span>Ảnh bìa</span>
                <div className="flex items-center gap-3">
                  {currentCover ? (
                    <img src={currentCover} alt="Xem trước ảnh bìa" className="h-14 w-24 rounded-md border border-border object-cover" />
                  ) : (
                    <div className="grid h-14 w-24 place-items-center rounded-md border border-dashed border-border bg-muted text-muted-foreground"><FiImage /></div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-normal hover:bg-muted">
                      <FiImage /> Chọn ảnh
                      <input
                        type="file"
                        accept={ALLOWED_IMAGE_TYPES.join(',')}
                        hidden
                        onChange={(e) => { pickImage('cover', e.target.files?.[0]); e.currentTarget.value = '' }}
                      />
                    </label>
                    {currentCover && (
                      <Button type="button" variant="outline" size="sm" onClick={() => { setCoverFile(null); setRemoveCover(true) }}>
                        <FiTrash2 /> Gỡ
                      </Button>
                    )}
                  </div>
                </div>
              </div>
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
            {(imageError || error) && (
              <p className="text-sm text-destructive" role="alert">
                {imageError || error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">
                Ảnh hỗ trợ JPG, PNG, WEBP, GIF (tối đa 5 MB).
              </span>
              <Button type="submit" disabled={pending}>
                <FiCheck />
                {pending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
  )
}
