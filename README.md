# eTechbank — Trang tĩnh xuất từ SPA

## Cách chạy

```bash
npx serve dist -l 3000
```
Rồi mở: **http://localhost:3000/index.html**

---

## Cấu trúc thư mục

```
/dist
  /assets
    logo-light.png     (logo chế độ sáng)
    logo-dark.png      (logo chế độ tối)
  /css
    styles.css         (toàn bộ CSS + export overrides)
  index.html, ...      (41 trang tĩnh)
/src
  build.mjs            (script sinh trang, chạy: node src/build.mjs)
```

---

## Danh sách trang

### Khách (chưa đăng nhập)

| File | Màn hình |
|------|----------|
| `index.html` | Trang chủ |
| `tech-catalog.html` | Danh mục công nghệ (8 thẻ) |
| `tech-results.html` | Kết quả nghiên cứu (TRL ≤ 6) |
| `tech-detail-ct-0001.html` | Chi tiết CT-0001 · Màng bao gói sinh học (Công khai) |
| `tech-detail-ct-0002.html` | Chi tiết CT-0002 · Cảm biến nước ao (Có điều kiện, bị khóa) |
| `tech-detail-ct-0003.html` | Chi tiết CT-0003 · Sấy lạnh trái cây |
| `tech-detail-ct-0004.html` | Chi tiết CT-0004 · Phần mềm QR |
| `tech-detail-ct-0005.html` | Chi tiết CT-0005 · Vi sinh bùn đáy ao (Bảo mật) |
| `tech-detail-ct-0006.html` | Chi tiết CT-0006 · Máy tách hạt sen |
| `tech-detail-ct-0007.html` | Chi tiết CT-0007 · Giống lúa thơm |
| `tech-detail-ct-0008.html` | Chi tiết CT-0008 · Thiết bị phơi sấy |
| `tech-detail-public.html` | Chi tiết CT-0001 (alias — Công khai) |
| `tech-detail-conditional-guest.html` | Chi tiết CT-0002 (khách, lớp CĐK bị khóa) |
| `tech-detail-secret.html` | Chi tiết CT-0005 (Bảo mật) |
| `need-list.html` | Danh sách nhu cầu |
| `conn-guest.html` | Kết nối (khách — 4 thẻ khóa) |
| `res-devices.html` | Nguồn lực · Thiết bị KH&CN |
| `res-orgs.html` | Nguồn lực · Tổ chức cung ứng |
| `res-experts.html` | Nguồn lực · Chuyên gia |
| `info-news.html` | Thông tin · Tin tức |
| `info-events.html` | Thông tin · Sự kiện |
| `info-about.html` | Thông tin · Về eTechbank |
| `gate-login-required.html` | Chặn đăng nhập |
| `modal-login.html` | Hộp thoại Đăng nhập mở trên index |

### Đã đăng nhập

| File | Màn hình |
|------|----------|
| `logged-home.html` | Trang chủ (đăng nhập) |
| `logged-tech-mine.html` | Công nghệ của tôi |
| `logged-tech-detail-conditional.html` | CT-0002 đã mở khóa lớp CĐK |
| `logged-need-post-1.html` | Wizard đăng nhu cầu · Bước 1 |
| `logged-need-post-2.html` | Wizard đăng nhu cầu · Bước 2 |
| `logged-need-post-3.html` | Wizard đăng nhu cầu · Bước 3 (xác nhận) |
| `logged-conn-suggest.html` | Kết nối · Gợi ý ghép nối |
| `logged-conn-requests.html` | Kết nối · Yêu cầu kết nối |
| `logged-conn-rooms.html` | Kết nối · Phòng trao đổi |
| `logged-conn-opportunities.html` | Kết nối · Cơ hội |
| `logged-conn-workspace.html` | Phòng làm việc CH-0031 |
| `modal-request.html` | Hộp thoại Gửi yêu cầu trao đổi |

### Trạng thái UI đặc biệt

| File | Màn hình |
|------|----------|
| `state-menu-open.html` | Dropdown menu "Kết nối" đang mở |
| `state-avatar-menu-open.html` | Menu avatar đang mở |

### Dark mode

| File | Màn hình |
|------|----------|
| `index-dark.html` | Trang chủ (chế độ tối) |
| `tech-catalog-dark.html` | Danh mục công nghệ (chế độ tối) |
| `logged-conn-workspace-dark.html` | Workspace CH-0031 (chế độ tối) |

---

## Sơ đồ điều hướng

```
index.html
├── tech-catalog.html
│   ├── tech-results.html
│   ├── tech-detail-ct-000X.html  (x8)
│   └── logged-tech-mine.html *
├── need-list.html
│   └── logged-need-post-1..3.html *
├── conn-guest.html / logged-conn-*.html *
│   └── logged-conn-workspace.html *
├── res-devices / res-orgs / res-experts.html
├── info-news / info-events / info-about.html
├── gate-login-required.html
├── modal-login.html (dialog overlay)
└── modal-request.html (dialog overlay) *

* = cần đăng nhập
```

---

## Tái tạo (rebuild)

```bash
node src/build.mjs
```

Không cần cài thêm package nào. Script dùng Node.js ESM thuần.

---

## Import vào Figma (html.to.design)

1. Mở plugin **html.to.design** trong Figma
2. Chọn từng file `.html` trong `dist/`
3. Khuyến nghị viewport: **1440×900** (desktop) và **390×844** (mobile)
4. Các trang đã tắt `position:sticky`, `transition`, `backdrop-filter` để đảm bảo render đúng
