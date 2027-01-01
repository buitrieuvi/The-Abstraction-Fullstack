# The Abstraction Fullstack

Ứng dụng fullstack gồm **ASP.NET Core Web API (.NET 10)** và **React frontend (Vite + TypeScript)** được quản lý trong một monorepo ([The-Abstraction-Fullstack.sln](The-Abstraction-Fullstack.sln)).

![Mô tả ảnh](Untitled.png)

## Công nghệ

### Backend
- **.NET 10 / ASP.NET Core Web API**
- **ASP.NET Core Identity** & **JWT Bearer Authentication**
- **Entity Framework Core 10** & **SQLite**
- **MediatR (CQRS)** thống nhất cho toàn bộ module (Auth, User, Role, Product, Category, Social, AdminDatabase)
- **SignalR** (`/hubs/chat`) cho chat thời gian thực
- **Swagger / Swashbuckle**
- **xUnit**, **Moq**, `Microsoft.AspNetCore.Mvc.Testing`

### Frontend (`TheAbstraction.React`)
- **React 19**, **Vite 8**, **TypeScript 6**
- **Tailwind CSS v4**, **shadcn/ui**, **Radix UI**
- **React Router 8** (lazy-loaded routes)
- **TanStack Query 5**
- **Tiptap** (rich-text editor) & **DOMPurify**
- **@microsoft/signalr**

## Kiến trúc

```text
TheAbstraction.Domain           Entities nghiệp vụ (BaseEntity, Product, Category, Social*, UserProfile)
TheAbstraction.Application      Commands, Queries (MediatR), DTOs, Exceptions, Service Interfaces
TheAbstraction.Infrastructure   EF Core DbContext, Migrations (Data/Migrations), Identity, Services
TheAbstraction.Api              Controllers, SignalR Hub, Middleware, Extensions, Program.cs
TheAbstraction.UnitTests        Unit tests & WebApplicationFactory
TheAbstraction.React            SPA frontend tổ chức theo feature (auth, feed, friends, marketplace, profile)
Setup/                          Script cài đặt và khởi chạy nhanh trên Windows
```

Quy tắc phụ thuộc:
- Tất cả Controller và `ChatHub` đi thống nhất theo luồng: `Controller/Hub → MediatR → Interface (Application) → Service (Infrastructure) → ApplicationDbContext`.
- `Api` chỉ gửi command/query qua `IMediator` và đăng ký DI từ `Application`/`Infrastructure`.
- `Application` không phụ thuộc `HttpContext` hay `Infrastructure`.
- `Domain` không phụ thuộc package framework ngoài.
- Các cấu hình MSBuild dùng chung (`ImplicitUsings`, `Nullable`) nằm trong `Directory.Build.props`.

## Chức năng hiện có

- **Auth & Users**: đăng nhập JWT, đăng ký tài khoản (mặc định vai trò `user`), xem/cập nhật hồ sơ, quản lý user/role cho admin.
- **Marketplace**: CRUD danh mục (`categories`), sản phẩm và biến thể (`products` + SKU/sắp xếp biến thể).
- **Social Feed**: bảng tin phân trang, đăng bài (rich-text + tối đa 20 ảnh, 5 MB/ảnh), sửa/xóa bài viết, bình luận, thích bài viết (`isLikedByMe` từ server).
- **Bạn bè & Chat**: tìm kiếm người dùng, gửi/chấp nhận lời mời kết bạn, hủy kết bạn, nhắn tin qua REST và SignalR Hub `/hubs/chat`.
- **Admin Database**: công cụ quản trị CRUD giới hạn theo whitelist bảng/cột cho vai trò admin.

## API chính (Base route: `/api/v1`)

| Nhóm | Prefix | Ghi chú |
|---|---|---|
| Auth | `/api/v1/auth/login` | Đăng nhập, trả JWT |
| Users | `/api/v1/users` | Đăng ký, tra cứu, hồ sơ (`/{id}/profile`), vai trò (`/{id}/roles`) |
| Roles | `/api/v1/roles` | Chỉ `admin` / `Administrator` |
| Categories | `/api/v1/categories` | Đọc public, ghi cần đăng nhập |
| Products | `/api/v1/products` | Xem danh sách, `mine`, tạo/sửa/xóa, quản lý biến thể |
| Social | `/api/v1/social` | Feed, posts, ảnh, comments, likes, friends, chats |
| Admin DB | `/api/v1/admin/database` | Chỉ `admin` / `Administrator`, whitelist bảng |
| SignalR | `/hubs/chat` | Xác thực JWT qua query `access_token` |

Xử lý lỗi tập trung qua `ExceptionHandlingMiddleware`: `BadRequestException`/`ValidationException` → `400`, `UnauthorizedAccessException` → `401`, `ForbiddenAccessException`/`ForbiddenOperationException` → `403`, `NotFoundException` → `404`, `ConflictException` → `409`.

## Chạy dự án cục bộ

Yêu cầu **.NET 10 SDK** và **Node.js LTS**.

### Cách 1: Dùng script trên Windows

```powershell
# Khởi chạy cả API và React dev server trong 2 cửa sổ
.\Setup\start.ps1
```

(Nếu máy mới chưa cài Git/Node/.NET/VS Code, xem [Setup/setup.ps1](Setup/setup.ps1).)

### Cách 2: Chạy thủ công

1. Cấu hình User Secrets hoặc biến môi trường cho `TheAbstraction.Api` (không commit bí mật):
   - `ConnectionStrings:DefaultConnection` (mặc định SQLite: `Data Source=MyDatabase.db`)
   - `Jwt:Key` (tối thiểu 32 byte), `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiryMinutes`
   - Tùy chọn: `AdminBootstrap:Email`, `AdminBootstrap:UserName`, `AdminBootstrap:Password` để tự seed tài khoản admin khi khởi động.

2. Chạy Backend:
```bash
dotnet restore The-Abstraction-Fullstack.sln
dotnet run --project TheAbstraction.Api
```
Swagger UI ở `/swagger` trong môi trường `Development`. EF Core migration tự chạy khi khởi động ở `Development`.

3. Chạy Frontend:
```bash
cd TheAbstraction.React
npm ci
npm run dev
```

## Kiểm thử & CI

```bash
# Backend
dotnet build The-Abstraction-Fullstack.sln
dotnet test The-Abstraction-Fullstack.sln

# Frontend
cd TheAbstraction.React
npm run lint
npm run build
```

GitHub Actions workflow tại `.github/workflows/ci.yml` tự động chạy build/test backend và lint/build frontend cho mọi PR/push vào `develop` và `master`.

## Quy trình Git

Xem quy ước nhánh, commit và pull request trong [GIT_WORKFLOW.md](GIT_WORKFLOW.md).

## Cấu hình Identity

Mật khẩu tối thiểu 6 ký tự, có chữ thường; không bắt buộc chữ số, chữ hoa hoặc ký tự đặc biệt. Email phải duy nhất. Khóa tài khoản sau 5 lần đăng nhập thất bại trong 5 phút.

## Giấy phép

Xem [LICENSE.txt](LICENSE.txt).
