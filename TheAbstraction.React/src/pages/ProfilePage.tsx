import { useState } from "react";
import { useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FiCheck,
  FiEdit2,
  FiExternalLink,
  FiMapPin,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { MyProducts } from "@/features/marketplace/components/MyProducts";
import { API, socialRequest } from "@/lib/api";
import { SELF_AVATAR } from "@/lib/constants";
import { useAuth } from "@/features/auth/context";
import { OwnSocialPosts } from "@/features/feed/components/OwnSocialPosts";

const card = "rounded-xl border border-border bg-card p-5";
const label = "text-sm font-semibold text-muted-foreground";
const field = "flex flex-col gap-1.5 text-sm font-medium";
const input =
  "w-full rounded-md border border-border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#c9785c]";
const row = "flex items-center gap-2 break-all";
const chip = "rounded-full border border-border px-3 py-1 text-sm";
const tab = (on: boolean) =>
  `-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${on ? "border-[#c9785c]" : "border-transparent text-muted-foreground hover:text-foreground"}`;

export function ProfilePage() {
  const session = useAuth();
  const { handle = session.userName } = useParams();
  const isSelf = handle.toLowerCase() === session.userName.toLowerCase();
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"posts" | "products" | "about">(
    "about",
  );
  const [error, setError] = useState("");
  const query = useQuery({
    queryKey: ["user-profile", handle],
    queryFn: async () => {
      const user = await socialRequest<{
        id: string;
        fullName: string;
        userName: string;
      }>(`/users?userName=${encodeURIComponent(handle)}`, session.token);
      const profile = await socialRequest<UserProfile>(
        `/users/${encodeURIComponent(user.id)}/profile`,
        session.token,
      );
      return { user, profile };
    },
  });
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const data = query.data;
      if (!data) throw new Error("Không tìm thấy tài khoản.");
      const user = data.user;
      const val = (key: string) => String(form.get(key) || "").trim();
      const profile: UserProfile = {
        bio: val("bio"),
        headline: val("headline"),
        location: val("location"),
        avatarUrl: val("avatarUrl"),
        coverImageUrl: val("coverImageUrl"),
        websiteUrl: val("websiteUrl"),
        pronouns: val("pronouns"),
        dateOfBirth: val("dateOfBirth") || null,
        theme: data.profile.theme || "dark",
        accentColor: data.profile.accentColor || "#c9785c",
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
      return socialRequest<UserProfile>(
        `/users/${encodeURIComponent(user.id)}/profile`,
        session.token,
        { method: "PUT", body: JSON.stringify(profile) },
      );
    },
    onSuccess: (profile) => {
      if (query.data)
        client.setQueryData(["user-profile", handle], {
          user: query.data.user,
          profile,
        });
      setEditing(false);
      setError("");
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Không thể lưu hồ sơ."),
  });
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
  const { user, profile } = query.data;
  const socials = Object.entries(profile.socialLinks || {}).filter(
    ([, url]) => url,
  );
  const hasAbout =
    profile.bio || profile.interests?.length || profile.skills?.length;
  return (
    <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-6 p-4 md:grid-cols-[320px_minmax(0,1fr)] md:p-6">
      <aside className="overflow-hidden rounded-2xl border border-border bg-card md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] md:overflow-y-auto">
        <div
          className="h-32 bg-gradient-to-br from-[#c9785c] to-[#5b3a52] bg-cover bg-center"
          style={
            profile.coverImageUrl
              ? { backgroundImage: `url("${profile.coverImageUrl}")` }
              : undefined
          }
        />
        <div className="flex flex-col gap-3 px-5 pb-5">
          <img
            className="relative -mt-12 size-24 rounded-full border-4 border-card bg-muted object-cover"
            src={profile.avatarUrl || SELF_AVATAR}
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
              onClick={() => {
                setError("");
                setActiveTab("about");
                setEditing((x) => !x);
              }}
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
      <div className="flex min-w-0 flex-col gap-5">
        <div
          className="flex border-b border-border"
          role="tablist"
          aria-label="Nội dung hồ sơ"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "about"}
            className={tab(activeTab === "about")}
            onClick={() => setActiveTab("about")}
          >
            Giới thiệu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "posts"}
            className={tab(activeTab === "posts")}
            onClick={() => {
              setEditing(false);
              setActiveTab("posts");
            }}
          >
            Bài viết
          </button>
          {isSelf && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "products"}
              className={tab(activeTab === "products")}
              onClick={() => {
                setEditing(false);
                setActiveTab("products");
              }}
            >
              Sản phẩm
            </button>
          )}
        </div>
        {activeTab === "posts" && (
          <OwnSocialPosts
            session={session}
            userId={user.id}
            editable={isSelf}
          />
        )}
        {activeTab === "products" && isSelf && (
          <MyProducts session={session} apiBaseUrl={API} />
        )}
        {editing && isSelf && activeTab === "about" && (
          <form
            className={`${card} flex flex-col gap-5`}
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              save.mutate(new FormData(e.currentTarget));
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Chỉnh sửa hồ sơ</h2>
              </div>
              <button
                type="button"
                className="rounded-md p-2 hover:bg-muted"
                onClick={() => setEditing(false)}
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
              <Button type="submit" disabled={save.isPending}>
                <FiCheck />
                {save.isPending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        )}
        {activeTab === "about" &&
          !editing &&
          (hasAbout ? (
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
          ))}
      </div>
    </section>
  );
}

export type UserProfile = {
  bio?: string | null;
  headline?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  websiteUrl?: string | null;
  pronouns?: string | null;
  dateOfBirth?: string | null;
  theme?: string | null;
  accentColor?: string | null;
  interests: string[];
  skills: string[];
  socialLinks: Record<string, string>;
};
