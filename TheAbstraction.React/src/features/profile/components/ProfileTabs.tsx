import { tab } from '../styles'

export type ProfileTab = 'posts' | 'products' | 'about'

export function ProfileTabs({ activeTab, isSelf, onChange }: { activeTab: ProfileTab; isSelf: boolean; onChange: (tab: ProfileTab) => void }) {
  return (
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
            onClick={() => onChange("about")}
          >
            Giới thiệu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "posts"}
            className={tab(activeTab === "posts")}
            onClick={() => onChange("posts")}
          >
            Bài viết
          </button>
          {isSelf && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "products"}
              className={tab(activeTab === "products")}
              onClick={() => onChange("products")}
            >
              Sản phẩm
            </button>
          )}
        </div>
  )
}
