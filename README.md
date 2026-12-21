# 🎓 Informatics Lesson Studio (Soạn giáo án)
<img width="1716" height="907" alt="Screenshot 2026-12-21 110329" src="https://github.com/user-attachments/assets/64e8c73b-d112-47fd-967c-ec48b7fdfd40" />


> **Trợ lý AI hỗ trợ giáo viên Tin học THPT soạn giáo án chuẩn Phụ lục IV – Công văn 5512 chỉ trong vài phút.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Powered_by-Gemini_AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

---

## ✨ Tính năng nổi bật

- 📄 **Đa dạng đầu vào:** Hỗ trợ tải lên file sách giáo khoa/giáo án cũ (`.pdf`, `.docx`, ảnh chụp) tối đa 50 MB, dán đường dẫn hoặc nhập văn bản trực tiếp.
- 📋 **Chuẩn Công văn 5512:** Tự động biên soạn mục tiêu (**NLa–NLe**) và tiến trình 4 hoạt động (**a–b–c–d**: Mở đầu, Hình thành kiến thức, Luyện tập, Vận dụng).
- 🎧 **Phân hệ Học sinh:** Tích hợp sơ đồ kiến thức, ví dụ Python minh họa, câu hỏi trắc nghiệm (Quiz) có gợi ý và kịch bản thuyết minh tiếng Việt.
- 🗂 **Lưu trữ & Xuất bản:** Lưu lại lịch sử giáo án trên trình duyệt, sao lưu JSON, xuất file **Word (`.doc` UTF-8)**, **Markdown (`.md`)** và in **PDF khổ A4**.

---

## 📸 Giao diện ứng dụng

<img width="1782" height="908" alt="Screenshot 2026-12-21 110348" src="https://github.com/user-attachments/assets/81167403-e531-4b6f-ab7c-c8c8c71ab144" />
<img width="1752" height="908" alt="Screenshot 2026-12-21 110337" src="https://github.com/user-attachments/assets/db19ae60-86ec-4fda-828f-1e6bbaf208d0" />

---

## 🛠 Công nghệ sử dụng

- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express, `tsx`
- **AI & Xử lý tài liệu:** `@google/genai`, `pdfjs-dist` (đọc PDF), `mammoth` (đọc Word)

---

## 🚀 Hướng dẫn chạy dự án trên máy cá nhân

1. **Tải mã nguồn:**
   ```bash
   git clone [https://github.com/](https://github.com/)<nguyen-thanh-sang>/<informatics-lesson-studio>.git
   cd <informatics-lesson-studio>
