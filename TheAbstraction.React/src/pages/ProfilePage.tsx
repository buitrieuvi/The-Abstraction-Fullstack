import { useState } from 'react'
import { useParams } from 'react-router'
import { FiUser } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/context'
import { OwnSocialPosts } from '@/features/feed/components/OwnSocialPosts'
import { MyProducts } from '@/features/marketplace/components/MyProducts'
import { ProfileAbout } from '@/features/profile/components/ProfileAbout'
import { ProfileEditForm } from '@/features/profile/components/ProfileEditForm'
import { ProfileSidebar } from '@/features/profile/components/ProfileSidebar'
import { ProfileTabs, type ProfileTab } from '@/features/profile/components/ProfileTabs'
import { useProfile } from '@/features/profile/hooks/useProfile'
import { API } from '@/lib/api'

export function ProfilePage() {
  const session = useAuth()
  const { handle = session.userName } = useParams()
  const isSelf = handle.toLowerCase() === session.userName.toLowerCase()
  const [editing, setEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<ProfileTab>('about')
  const { query, save } = useProfile(handle)
  if (query.isPending)
    return (
      <div className="flex flex-col items-center gap-3 p-16">
        <span className="size-8 animate-spin rounded-full border-2 border-border border-t-[#c9785c]" />
        <p>Đang tải hồ sơ...</p>
      </div>
    );
  if (query.isError || !query.data)
    return (
      <div className="flex flex-col items-center gap-3 p-16 text-center">
        <FiUser />
        <h2>Không tìm thấy hồ sơ</h2>
        <p>
          {query.error instanceof Error
            ? query.error.message
            : "Tài khoản này không tồn tại."}
        </p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  const { user, profile } = query.data
  const changeTab = (next: ProfileTab) => {
    if (next !== 'about') setEditing(false)
    setActiveTab(next)
  }
  const toggleEdit = () => {
    save.reset()
    setActiveTab('about')
    setEditing((value) => !value)
  }
  return (
    <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-6 p-4 md:grid-cols-[320px_minmax(0,1fr)] md:p-6">
      <ProfileSidebar user={user} profile={profile} isSelf={isSelf} editing={editing} onToggleEdit={toggleEdit} />
      <div className="flex min-w-0 flex-col gap-5">
        <ProfileTabs activeTab={activeTab} isSelf={isSelf} onChange={changeTab} />
        {activeTab === 'posts' && <OwnSocialPosts session={session} userId={user.id} editable={isSelf} />}
        {activeTab === 'products' && isSelf && <MyProducts session={session} apiBaseUrl={API} />}
        {activeTab === 'about' && !editing && <ProfileAbout profile={profile} isSelf={isSelf} />}
        {activeTab === 'about' && editing && isSelf && (
          <ProfileEditForm
            userId={user.id}
            profile={profile}
            pending={save.isPending}
            error={save.error?.message}
            onClose={() => setEditing(false)}
            onSave={(payload) => save.mutate(payload, { onSuccess: () => setEditing(false) })}
          />
        )}
      </div>
    </section>
  )
}
