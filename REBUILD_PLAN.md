> [!NOTE]
> **Superseded**: This legacy Expo client-first rebuild plan has been superseded by the **Next.js 15 + NestJS 11 + PostgreSQL + Prisma** monorepo migration. See [README.md](./README.md) and [DEPLOYMENT.md](./DEPLOYMENT.md) for current architecture, setup, and deployment instructions.

# Rubik's Learn — Kế Hoạch Rebuild Tối Ưu (UI & Tính Năng Lên Trước)

> **Triết lý phát triển (Frontend-First & Feature-Driven)**: 
> - **Ưu tiên hàng đầu**: Tập trung toàn bộ vào thiết kế giao diện (UI), trải nghiệm thị giác (Visuals), hoạt ảnh 3D và các tính năng tương tác người dùng có thể "nhìn thấy - chạm vào - trải nghiệm ngay".
> - **Đưa về sau**: Các phần liên quan tới kết nối database SQLite, đồng bộ lưu trữ dữ liệu, xác thực Auth server và phần cứng Bluetooth được chuyển sang giai đoạn sau khi UI đã hoàn hảo.

---

## 📊 Ma Trận Phân Bổ Các Phase Mới

```mermaid
timeline
    title Lộ Trình Phát Triển: UI & Tính Năng Trước ➔ Database & Lưu Trữ Sau
    section NHÓM 1: UI & TÍNH NĂNG TƯƠNG TÁC (CLIENT-FIRST)
        Phase 1 (Đã Xong) : Setup Duolingo 3 Cột : Pass/Fail Quiz (70%) : Swagger API
        Phase 2A (Làm Ngay) : Speedcubing WCA Timer : Algorithm Gym (Flashcards OLL/PLL)
        Phase 2B : Interactive 3D Lesson (Xoay theo bước) : Learning Path Map (Units & Rương)
        Phase 2C : Onboarding Wizard : Rewards Gem Shop : Tủ Cúp 3D Profile
        Phase 2D : Âm Thanh Duolingo (SFX) : Hệ Thống 5 Tim (Hearts)
    section NHÓM 2: DATABASE, LƯU TRỮ DỮ LIỆU & PHẦN CỨNG (DATA-SYNC)
        Phase 3A : SQLite Persistence : Sync Tiến Độ Bài Học : Lưu Lịch Sử Lần Giải Timer
        Phase 3B : Thống Kê Nâng Cao : AI Coach phân tích lịch sử giải
        Phase 3C : Bluetooth Smart Cube (GAN/MoYu Mirroring)
        Phase 3D : Đóng gói Mobile APK / iOS qua EAS
```

---

## 🎨 NHÓM 1: GIAO DIỆN & TÍNH NĂNG TƯƠNG TÁC (LÀM TRƯỚC)

### ✅ Phase 1: Bố Cục Duolingo & Logic Khảo Thí Cơ Bản (ĐÃ HOÀN THÀNH)
- Thiết lập layout 3 cột chuẩn Duolingo desktop & mobile responsive.
- Logic kiểm tra bài học: Điểm `< 70%` hoặc `0%` sẽ hiện màn hình thất bại 💔 kèm nút làm lại, chỉ cho qua màn khi đạt `≥ 70%`.

---

### ⏱️ Phase 2A: Speedcubing WCA Timer & Algorithm Gym (ƯU TIÊN LÀM NGAY)
*Tập trung trải nghiệm bấm giờ thi đấu và luyện ngón tay mượt mà trên giao diện.*
1. **Speedcubing Timer (`timer.tsx`)**:
   - **Giao diện đồng hồ số khổng lồ (Giant Digital Timer)** theo phong cách CsTimer kết hợp nét bo tròn Duolingo.
   - **Bộ đếm thời gian 15s quan sát (Inspection Time)**.
   - **Cơ chế kích hoạt chuẩn WCA**: Giữ phím Space (hoặc chạm giữ 2 ngón tay trên màn hình) chuyển màu xanh ➔ nhấc tay để bấm giờ đếm mili-giây.
   - **Bộ sinh Scramble ngẫu nhiên 20–25 bước WCA**.
   - Tự động tính các chỉ số trực tiếp trên client: Single, Best, Ao5 (Average of 5), Ao12, +2 / DNF.
2. **Algorithm Gym (`practice.tsx`)**:
   - Thư viện công thức (F2L, OLL, PLL) hiển thị dưới dạng **Flashcard (Drill Cards)**.
   - Thao tác lật thẻ xem công thức, bấm giờ ngón tay (Finger-trick practice), tính tỷ lệ nhớ chính xác (%).

---

### 🧩 Phase 2B: Bài Học Tương Tác 3D & Bản Đồ Quest (Core Learning)
*Nâng cấp trải nghiệm học Rubik trực quan nhất.*
1. **Interactive 3D Lesson (`lesson/[id].tsx`)**:
   - **Khối 3D Rubik phản hồi theo bước**: Học viên được yêu cầu thực hiện công thức (`R U R' U'`), bấm nút xoay hoặc vuốt trên khối 3D để các mặt tự động xoay và chuyển bước.
   - Các dạng câu hỏi trắc nghiệm trực quan: Nhận diện màu đối diện, tìm viên đặt sai góc.
2. **Learning Path Map (`index.tsx` / `learn.tsx`)**:
   - Phân chia các Unit rõ ràng (Unit 1: Dấu thập đáy ➔ Unit 2: Tầng giữa ➔ Unit 3: Tầng đỉnh).
   - Rương báu mở quà, animation nảy linh vật theo tiến độ bài học.

---

### 🛍️ Phase 2C: Khởi Tạo Học Viên, Cửa Hàng & Gamification UI
*Tạo cảm giác gây nghiện và xây dựng hệ sinh thái phần thưởng.*
1. **Onboarding Wizard (`onboarding.tsx`)**:
   - Wizard 4 bước: Khảo sát trình độ ➔ Chọn mục tiêu hàng ngày (5p / 10p / 15p) ➔ Chọn màu khối Rubik ➔ Nhận 100 Gem khởi nghiệp.
2. **Leaderboard & Gem Shop (`leaderboard.tsx`)**:
   - Giao diện 5 Hạng đấu giải (Leagues: Bronze ➔ Diamond).
   - **Rewards Shop**: Dùng Gem mua thẻ đóng băng chuỗi (Streak Freeze), đổi skin Rubik 3D (Carbon Fiber, Neon Cyberpunk, Pastel).
3. **Profile & Tủ Cúp 3D (`profile.tsx`, `achievements.tsx`)**:
   - Tủ trưng bày huy hiệu 3D mạ vàng, bạc, đồng.
   - Biểu đồ nhiệt chuỗi ngày học (Streak Calendar Heatmap).

---

### 🔊 Phase 2D: Hiệu Ứng Âm Thanh (Audio FX) & Hệ Thống Tim
- **Âm thanh Duolingo**: Tiếng "Ding" khi đúng, tiếng "Buzzer" khi sai, tiếng pháo hoa ăn mừng và tiếng lách cách khi xoay Rubik.
- **Hệ thống 5 Tim (Hearts)**: Trả lời sai trừ 1 Tim; hết tim phải vào Algorithm Gym làm bài luyện tập để hồi tim.

---

## 💾 NHÓM 2: DATABASE, LƯU TRỮ DỮ LIỆU & PHẦN CỨNG (LÀM SAU)

### 🗄️ Phase 3A: Đồng Bộ Dữ Liệu SQLite & Hệ Thống Tài Khoản
*Khi toàn bộ UI đã hoàn hảo, tiến hành lưu trữ dữ liệu thật.*
- Form Đăng ký / Đăng nhập thật (gọi API `/api/auth` và lưu JWT Token).
- Ghi nhận tiến độ bài học vào SQLite (`POST /api/progress/lessons`).
- Lưu lịch sử các lần bấm giờ giải Rubik vào database (`POST /api/practice/sessions`).
- Đồng bộ bảng xếp hạng thời gian thực giữa các tài khoản thật.

---

### 🤖 Phase 3B: Thống Kê Lịch Sử Giải & Trợ Lý Ảo AI
- **Biểu đồ thời gian giải (`statistics.tsx`)**: Vẽ Line Chart từ dữ liệu lịch sử các lần giải đã lưu trong database.
- **AI Coach**: Phân tích thời gian trung bình của từng bước (Cross, F2L, OLL, PLL) và chỉ ra điểm nghẽn ngón tay của người chơi.

---

### 🔌 Phase 3C: Tích Hợp Khối Rubik Bluetooth (Smart Cube)
- **Settings & Hardware (`settings.tsx`)**: Sử dụng Web Bluetooth API kết nối các loại Smart Cube ngoài đời (GAN, MoYu, Giiker).
- **Real-time 3D Mirroring**: Xoay khối Rubik thật trên tay thì khối 3D trên màn hình xoay tương ứng 1:1.

---

### 📱 Phase 3D: Đóng Gói Ứng Dụng Di Động & Triển Khai
- Tối ưu cảm ứng xoay 3D trên màn hình điện thoại di động.
- Đóng gói file APK/AAB cho Android và IPA cho iOS thông qua Expo EAS Build.
- Triển khai Backend lên máy chủ Cloud (Render / Railway).

---

## 🎯 Bảng So Sánh Trước & Sau Khi Tái Sắp Xếp

| Hạng mục | Vị trí cũ | Vị trí mới (Tối ưu) | Lý do điều chỉnh |
| :--- | :---: | :---: | :--- |
| **Speedcubing Timer & Scramble** | Phase 2C | 🔥 **Phase 2A (Làm Ngay)** | Tính năng cốt lõi, chơi được ngay, không cần database |
| **Algorithm Gym (Flashcards)** | Phase 2C | 🔥 **Phase 2A (Làm Ngay)** | Luyện phản xạ ngón tay tức thì trên UI |
| **Interactive 3D Lesson** | Phase 2B | ⚡ **Phase 2B** | Tương tác 3D xoay khối theo bước |
| **Onboarding & Gem Shop** | Phase 3A/3B | ⚡ **Phase 2C** | Hoàn thiện toàn bộ hệ thống màn hình UI trước |
| **SQLite Sync & Auth** | Phase 1/2 | ⏳ **Phase 3A (Đưa về sau)** | Tránh phụ thuộc database khi đang hoàn thiện UI |
| **Statistics & AI Coach** | Phase 3C | ⏳ **Phase 3B (Đưa về sau)** | Cần có database lịch sử giải thật mới vẽ biểu đồ chuẩn |
