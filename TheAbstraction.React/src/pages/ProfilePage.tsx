import { useState } from 'react'
import { useParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiCheck, FiEdit2, FiExternalLink, FiMapPin, FiUser, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { MyProducts } from '@/features/marketplace/components/MyProducts'
import { API, socialRequest } from '@/lib/api'
import { SELF_AVATAR } from '@/lib/constants'
import { useAuth } from '@/features/auth/context'
import { OwnSocialPosts } from '@/features/feed/components/OwnSocialPosts'

export function ProfilePage() {
  const session = useAuth()
  const { handle = session.userName } = useParams()
  const isSelf = handle.toLowerCase() === session.userName.toLowerCase()
  const client = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<'posts' | 'products' | 'about'>('about')
  const [error, setError] = useState('')
  const query = useQuery({
    queryKey: ['user-profile', handle],
    queryFn: async () => {
      const user = await socialRequest<{ id: string; fullName: string; userName: string }>(`/users?userName=${encodeURIComponent(handle)}`, session.token)
      const profile = await socialRequest<UserProfile>(`/users/${encodeURIComponent(user.id)}/profile`, session.token)
      return { user, profile }
    },
  })
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const data = query.data
      if (!data) throw new Error('Không tìm thấy tài khoản.')
      const user = data.user
      const val = (key: string) => String(form.get(key) || '').trim()
      const profile: UserProfile = {
        bio: val('bio'), headline: val('headline'), location: val('location'), avatarUrl: val('avatarUrl'),
        coverImageUrl: val('coverImageUrl'), websiteUrl: val('websiteUrl'), pronouns: val('pronouns'),
        dateOfBirth: val('dateOfBirth') || null, theme: data.profile.theme || 'dark',
        accentColor: data.profile.accentColor || '#c9785c',
        interests: val('interests').split(',').map(x => x.trim()).filter(Boolean),
        skills: val('skills').split(',').map(x => x.trim()).filter(Boolean),
        socialLinks: Object.fromEntries(['Instagram', 'Behance', 'LinkedIn'].map(n => [n, val('social-' + n)]).filter(([, url]) => url)),
      }
      return socialRequest<UserProfile>(`/users/${encodeURIComponent(user.id)}/profile`, session.token, { method: 'PUT', body: JSON.stringify(profile) })
    },
    onSuccess: profile => { if (query.data) client.setQueryData(['user-profile', handle], { user: query.data.user, profile }); setEditing(false); setError('') },
    onError: e => setError(e instanceof Error ? e.message : 'Không thể lưu hồ sơ.'),
  })
  if (query.isPending) return <div className="profile-state"><span className="loading-ring"/><p>Đang tải hồ sơ...</p></div>
  if (query.isError || !query.data) return <div className="profile-state profile-state-error"><FiUser/><h2>Không tìm thấy hồ sơ</h2><p>{query.error instanceof Error ? query.error.message : 'Tài khoản này không tồn tại.'}</p><Button variant="outline" onClick={() => void query.refetch()}>Thử lại</Button></div>
  const { user, profile } = query.data!
  const socials = Object.entries(profile.socialLinks || {}).filter(([, url]) => url)
  return <section className="profile-page">
    <div className="profile-cover" style={profile.coverImageUrl ? { backgroundImage: `linear-gradient(90deg,#15151288,#15151220),url("${profile.coverImageUrl}")` } : undefined}>{!profile.coverImageUrl && <div className="profile-cover-grid"/>}<span className="profile-cover-badge">CREATIVE PROFILE</span></div>
    <div className="profile-header"><img className="profile-avatar" src={profile.avatarUrl || SELF_AVATAR} alt="" onError={e => { e.currentTarget.src = SELF_AVATAR }}/>
      <div className="profile-intro"><span className="section-label">HỒ SƠ SÁNG TẠO</span><h1>{user.fullName || user.userName}</h1><p>@{user.userName}{profile.pronouns ? ' · ' + profile.pronouns : ''}{profile.location && <> · <FiMapPin/> {profile.location}</>}</p><span>{profile.headline || profile.bio || 'Chia sẻ điều bạn đang sáng tạo.'}</span></div>
      {isSelf && <Button variant="outline" className="profile-follow" onClick={() => { setError(''); setActiveTab('about'); setEditing(x => !x) }}><FiEdit2/>{editing ? 'Đóng' : 'Chỉnh sửa hồ sơ'}</Button>}
    </div>
    <div className="profile-stats"><span><b>{profile.interests?.length || 0}</b> sở thích</span><span><b>{profile.skills?.length || 0}</b> kỹ năng</span></div>
    <div className="profile-tabs" role="tablist" aria-label="Nội dung hồ sơ">
      <button type="button" role="tab" aria-selected={activeTab === 'about'} className={activeTab === 'about' ? 'active' : ''} onClick={() => setActiveTab('about')}>Giới thiệu</button>
      <button type="button" role="tab" aria-selected={activeTab === 'posts'} className={activeTab === 'posts' ? 'active' : ''} onClick={() => { setEditing(false); setActiveTab('posts') }}>Bài viết</button>
      {isSelf && <button type="button" role="tab" aria-selected={activeTab === 'products'} className={activeTab === 'products' ? 'active' : ''} onClick={() => { setEditing(false); setActiveTab('products') }}>Sản phẩm</button>}
    </div>
    {activeTab === 'posts' && <OwnSocialPosts session={session} userId={user.id} editable={isSelf}/>}
    {activeTab === 'products' && isSelf && <MyProducts session={session} apiBaseUrl={API}/>}
    {editing && isSelf && activeTab === 'about' && <form className="profile-edit-card" onSubmit={e => { e.preventDefault(); setError(''); save.mutate(new FormData(e.currentTarget)) }}>
      <div className="profile-edit-heading"><div><span className="section-label">CÁ NHÂN HÓA</span><h2>Chỉnh sửa hồ sơ</h2></div><button type="button" className="profile-close" onClick={() => setEditing(false)} aria-label="Đóng"><FiX/></button></div>
      <div className="profile-edit-grid">
        <label>Tiêu đề<input name="headline" maxLength={100} defaultValue={profile.headline || ''}/></label><label>Thành phố<input name="location" maxLength={100} defaultValue={profile.location || ''}/></label>
        <label className="profile-edit-wide">Giới thiệu<textarea name="bio" maxLength={500} rows={3} defaultValue={profile.bio || ''}/></label>
        <label>Ảnh đại diện (URL)<input name="avatarUrl" type="url" defaultValue={profile.avatarUrl || ''}/></label><label>Ảnh bìa (URL)<input name="coverImageUrl" type="url" defaultValue={profile.coverImageUrl || ''}/></label>
        <label>Website<input name="websiteUrl" type="url" defaultValue={profile.websiteUrl || ''}/></label><label>Danh xưng<input name="pronouns" defaultValue={profile.pronouns || ''}/></label>
        <label>Ngày sinh<input name="dateOfBirth" type="date" defaultValue={profile.dateOfBirth?.slice(0,10) || ''}/></label>
        <label>Sở thích (phân tích bằng dấu phẩy)<input name="interests" defaultValue={(profile.interests || []).join(', ')}/></label>
        <label>Kỹ năng (phân tích bằng dấu phẩy)<input name="skills" defaultValue={(profile.skills || []).join(', ')}/></label>
        {['Instagram','Behance','LinkedIn'].map(n => <label key={n}>{n}<input name={'social-' + n} type="url" defaultValue={profile.socialLinks?.[n] || ''}/></label>)}
      </div>
      {error && <p className="profile-save-error" role="alert">{error}</p>}<div className="profile-edit-actions"><span>Ảnh cần dùng liên kết công khai.</span><Button type="submit" disabled={save.isPending}><FiCheck/>{save.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}</Button></div>
    </form>}
    {activeTab === 'about' && (profile.bio || profile.websiteUrl || profile.interests?.length || profile.skills?.length || socials.length > 0) && <div className="profile-details-grid">
      {profile.bio && <article className="profile-detail-card profile-bio-card"><span className="section-label">GIỚI THIỆU</span><p>{profile.bio}</p></article>}
      {profile.websiteUrl && <a className="profile-detail-card profile-website" href={profile.websiteUrl} target="_blank" rel="noreferrer"><span>WEBSITE</span><b>{profile.websiteUrl}</b><FiExternalLink/></a>}
      {!!profile.interests?.length && <article className="profile-detail-card"><span className="section-label">ĐIỀU QUAN TÂM</span><div className="profile-chips">{profile.interests.map(x => <span key={x}>{x}</span>)}</div></article>}
      {!!profile.skills?.length && <article className="profile-detail-card"><span className="section-label">KỸ NĂNG</span><div className="profile-chips profile-skill-chips">{profile.skills.map(x => <span key={x}>{x}</span>)}</div></article>}
      {socials.length > 0 && <article className="profile-detail-card"><span className="section-label">KẾT NỐI</span><div className="profile-social-links">{socials.map(([n,url]) => <a key={n} href={url} target="_blank" rel="noreferrer">{n}<FiExternalLink/></a>)}</div></article>}
    </div>}
  </section>
}

export type UserProfile = { bio?: string | null; headline?: string | null; location?: string | null; avatarUrl?: string | null; coverImageUrl?: string | null; websiteUrl?: string | null; pronouns?: string | null; dateOfBirth?: string | null; theme?: string | null; accentColor?: string | null; interests: string[]; skills: string[]; socialLinks: Record<string, string> }
