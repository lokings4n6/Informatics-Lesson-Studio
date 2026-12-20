import { LessonPlan5512 } from '../types/lesson';
import { escapeHtml } from './security';

/**
 * Generates clean UTF-8 Markdown (.md) conforming to Phu luc IV - Cong van 5512/BGDDT-GDTrH.
 */
export function generateLessonMarkdown(plan: LessonPlan5512): string {
  const lines: string[] = [];
  lines.push(`# KẾ HOẠCH BÀI DẠY (CHUẨN CÔNG VĂN 5512/BGDĐT-GDTrH)`);
  lines.push('');
  lines.push(`- **Tên bài học:** ${plan.tenBaiHoc}`);
  lines.push(`- **Môn học:** ${plan.monHoc} | **Lớp:** ${plan.lop}`);
  lines.push(`- **Bộ sách:** ${plan.boSach} | **Thời lượng:** ${plan.thoiLuongPhut} phút`);
  lines.push('');
  lines.push('## I. MỤC TIÊU');
  lines.push('');
  lines.push('### 1. Về kiến thức');
  plan.mucTieu.kienThuc.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('### 2. Về năng lực');
  lines.push('**Năng lực chung:**');
  plan.mucTieu.nangLuc.nangLucChung.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('**Năng lực đặc thù:**');
  plan.mucTieu.nangLuc.nangLucDacThu.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('### 3. Về phẩm chất');
  plan.mucTieu.phamChat.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('## II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU');
  lines.push('');
  lines.push('### 1. Đối với giáo viên');
  plan.thietBiDayHoc.giaoVien.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('### 2. Đối với học sinh');
  plan.thietBiDayHoc.hocSinh.forEach((item) => lines.push(`- ${item}`));
  lines.push('');
  lines.push('## III. TIẾN TRÌNH DẠY HỌC');
  lines.push('');

  plan.tienTrinhDayHoc.forEach((act, index) => {
    lines.push(`### Hoạt động ${index + 1}: ${act.title} (${act.durationMinutes} phút)`);
    lines.push('');
    lines.push('**a) Mục tiêu:**');
    act.mucTieu.forEach((m) => lines.push(`- ${m}`));
    lines.push('');
    lines.push(`**b) Nội dung:** ${act.noiDung}`);
    lines.push('');
    lines.push(`**c) Sản phẩm:** ${act.sanPham}`);
    lines.push('');
    lines.push('**d) Tổ chức thực hiện:**');
    lines.push(`- *Bước 1: Chuyển giao nhiệm vụ:* ${act.toChucThucHien.chuyenGiaoNhiemVu}`);
    lines.push(`- *Bước 2: Thực hiện nhiệm vụ:* ${act.toChucThucHien.thucHienNhiemVu}`);
    lines.push(`- *Bước 3: Báo cáo, thảo luận:* ${act.toChucThucHien.baoCaoThaoLuan}`);
    lines.push(`- *Bước 4: Kết luận, nhận định:* ${act.toChucThucHien.ketLuanNhanDinh}`);
    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Generates Microsoft Word-compatible HTML (.doc) with UTF-8 BOM and explicit
 * meta charset + Times New Roman styling so Vietnamese characters never break.
 */
export function generateWordDocHtml(plan: LessonPlan5512): string {
  const renderList = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

  const activitiesHtml = plan.tienTrinhDayHoc
    .map(
      (act, idx) => `
      <h3>Hoạt động ${idx + 1}: ${escapeHtml(act.title)} (${act.durationMinutes} phút)</h3>
      <p><strong>a) Mục tiêu:</strong></p>
      ${renderList(act.mucTieu)}
      <p><strong>b) Nội dung:</strong> ${escapeHtml(act.noiDung)}</p>
      <p><strong>c) Sản phẩm:</strong> ${escapeHtml(act.sanPham)}</p>
      <p><strong>d) Tổ chức thực hiện:</strong></p>
      <table border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; margin-bottom:12pt;">
        <tr style="background-color:#f1f5f9;">
          <th style="width:28%; text-align:left;">Bước thực hiện</th>
          <th style="text-align:left;">Hoạt động của Giáo viên và Học sinh</th>
        </tr>
        <tr>
          <td><strong>Chuyển giao nhiệm vụ</strong></td>
          <td>${escapeHtml(act.toChucThucHien.chuyenGiaoNhiemVu)}</td>
        </tr>
        <tr>
          <td><strong>Thực hiện nhiệm vụ</strong></td>
          <td>${escapeHtml(act.toChucThucHien.thucHienNhiemVu)}</td>
        </tr>
        <tr>
          <td><strong>Báo cáo, thảo luận</strong></td>
          <td>${escapeHtml(act.toChucThucHien.baoCaoThaoLuan)}</td>
        </tr>
        <tr>
          <td><strong>Kết luận, nhận định</strong></td>
          <td>${escapeHtml(act.toChucThucHien.ketLuanNhanDinh)}</td>
        </tr>
      </table>
    `
    )
    .join('');

  return `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta charset="utf-8">
<title>${escapeHtml(plan.tenBaiHoc)}</title>
<!--[if gte mso 9]><xml>
<w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
</w:WordDocument>
</xml><![endif]-->
<style>
  @page { size: A4; margin: 20mm 20mm 20mm 25mm; }
  body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.45; color: #000000; }
  h1 { font-size: 15pt; text-align: center; text-transform: uppercase; margin-bottom: 6pt; }
  h2 { font-size: 13.5pt; text-transform: uppercase; margin-top: 14pt; margin-bottom: 6pt; }
  h3 { font-size: 13pt; margin-top: 10pt; margin-bottom: 4pt; }
  p, li { font-size: 13pt; margin: 3pt 0; }
  ul { margin-top: 2pt; margin-bottom: 6pt; padding-left: 20pt; }
  table, td, th { border: 1px solid #334155; font-size: 12.5pt; vertical-align: top; }
</style>
</head>
<body>
  <p style="text-align:center; font-size:11pt; margin-bottom:2pt;"><strong>KẾ HOẠCH BÀI DẠY</strong> (Theo Phụ lục IV - Công văn 5512/BGDĐT-GDTrH)</p>
  <h1>${escapeHtml(plan.tenBaiHoc)}</h1>
  <p style="text-align:center;">
    Môn học: <strong>${escapeHtml(plan.monHoc)}</strong> |
    Lớp: <strong>${escapeHtml(plan.lop)}</strong> |
    Bộ sách: <strong>${escapeHtml(plan.boSach)}</strong> |
    Thời lượng: <strong>${plan.thoiLuongPhut} phút</strong>
  </p>
  <hr />

  <h2>I. MỤC TIÊU</h2>
  <h3>1. Về kiến thức</h3>
  ${renderList(plan.mucTieu.kienThuc)}

  <h3>2. Về năng lực</h3>
  <p><em>- Năng lực chung:</em></p>
  ${renderList(plan.mucTieu.nangLuc.nangLucChung)}
  <p><em>- Năng lực đặc thù:</em></p>
  ${renderList(plan.mucTieu.nangLuc.nangLucDacThu)}

  <h3>3. Về phẩm chất</h3>
  ${renderList(plan.mucTieu.phamChat)}

  <h2>II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h2>
  <p><strong>1. Đối với giáo viên:</strong></p>
  ${renderList(plan.thietBiDayHoc.giaoVien)}
  <p><strong>2. Đối với học sinh:</strong></p>
  ${renderList(plan.thietBiDayHoc.hocSinh)}

  <h2>III. TIẾN TRÌNH DẠY HỌC</h2>
  ${activitiesHtml}
</body>
</html>`;
}
