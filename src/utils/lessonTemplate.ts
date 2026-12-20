import { GeneratedLessonBundle } from '../types/lesson';
import { sanitizePlainText } from './security';

export interface SubjectPreset {
  id: string;
  label: string;
  sampleTopic: string;
  specialCompetency: string;
  defaultTeacherEquipment: string[];
  defaultStudentEquipment: string[];
  focusHint: string;
}

export const SUBJECT_PRESETS: SubjectPreset[] = [
  {
    id: 'toan',
    label: 'Toán học',
    sampleTopic: 'Hàm số bậc hai và đồ thị',
    specialCompetency: 'Tư duy và lập luận toán học; giải quyết vấn đề toán học; mô hình hóa thực tiễn.',
    defaultTeacherEquipment: [
      'SGK Toán, kế hoạch bài dạy (bản in/trình chiếu)',
      'Phiếu bài tập nhóm, thước kẻ, bảng phụ vẽ đồ thị hoặc phần mềm GeoGebra',
    ],
    defaultStudentEquipment: ['SGK Toán, vở ghi, máy tính cầm tay, thước kẻ và compa'],
    focusHint: 'Nhấn mạnh ví dụ minh họa trực quan, phân tích sai lầm thường gặp khi giải toán và bài tập phân hóa.',
  },
  {
    id: 'ngu_van',
    label: 'Ngữ văn',
    sampleTopic: 'Phân tích nhân vật trong tác phẩm tự sự',
    specialCompetency: 'Năng lực ngôn ngữ và năng lực văn học (đọc hiểu, cảm thụ, viết và trình bày quan điểm).',
    defaultTeacherEquipment: [
      'SGK Ngữ văn, ngữ liệu đọc hiểu, sơ đồ tư duy phân tích văn bản',
      'Phiếu học tập thảo luận nhóm và bảng tiêu chí đánh giá đoạn văn/bài viết',
    ],
    defaultStudentEquipment: ['SGK Ngữ văn, vở soạn bài, bút đánh dấu từ khóa ngữ liệu'],
    focusHint: 'Chú trọng hệ thống câu hỏi đọc hiểu theo mức độ (nhận biết – thông hiểu – vận dụng) và dẫn chứng tiêu biểu.',
  },
  {
    id: 'tieng_anh',
    label: 'Tiếng Anh',
    sampleTopic: 'Reading & Speaking: Protecting the Environment',
    specialCompetency: 'Năng lực giao tiếp tiếng Anh (nghe, nói, đọc, viết), từ vựng và cấu trúc ngữ pháp theo chủ điểm.',
    defaultTeacherEquipment: [
      'SGK Tiếng Anh, file nghe/trình chiếu hình ảnh chủ đề và thẻ từ vựng (flashcards)',
      'Phiếu hoạt động cặp/nhóm (Pair work / Group work)',
    ],
    defaultStudentEquipment: ['SGK Tiếng Anh, vở ghi từ vựng và bút màu đánh dấu cấu trúc'],
    focusHint: 'Bám sát tiến trình Pre – While – Post, có hoạt động luyện nói theo cặp và gợi ý mẫu câu.',
  },
  {
    id: 'vat_ly',
    label: 'Vật lý',
    sampleTopic: 'Định luật II Newton và bài toán chuyển động',
    specialCompetency: 'Nhận thức vật lý; tìm hiểu thế giới tự nhiên dưới góc độ vật lý; vận dụng kiến thức vào đời sống.',
    defaultTeacherEquipment: [
      'SGK Vật lý, bộ dụng cụ thí nghiệm biểu diễn (hoặc mô phỏng tương tác)',
      'Phiếu ghi kết quả đo đạc và bài tập tính toán phân hóa',
    ],
    defaultStudentEquipment: ['SGK Vật lý, vở ghi, máy tính cầm tay, thước kẻ'],
    focusHint: 'Kết hợp quan sát hiện tượng/thí nghiệm, rút ra biểu thức định luật và luyện tập đổi đơn vị SI.',
  },
  {
    id: 'hoa_hoc',
    label: 'Hóa học',
    sampleTopic: 'Phản ứng oxi hóa – khử và ứng dụng',
    specialCompetency: 'Nhận thức hóa học; tìm hiểu thế giới tự nhiên; vận dụng kiến thức hóa học an toàn trong thực tiễn.',
    defaultTeacherEquipment: [
      'SGK Hóa học, bảng tuần hoàn, dụng cụ/hóa chất thí nghiệm minh họa (hoặc video thí nghiệm)',
      'Phiếu học tập cân bằng phương trình và bài tập vận dụng',
    ],
    defaultStudentEquipment: ['SGK Hóa học, bảng tuần hoàn cá nhân, vở ghi và máy tính cầm tay'],
    focusHint: 'Làm rõ quy tắc an toàn thí nghiệm, các bước cân bằng phương trình và liên hệ đời sống.',
  },
  {
    id: 'sinh_hoc',
    label: 'Sinh học',
    sampleTopic: 'Cấu trúc và chức năng của tế bào nhân thực',
    specialCompetency: 'Nhận thức sinh học; quan sát, phân tích sơ đồ/mẫu vật; vận dụng chăm sóc sức khỏe và môi trường.',
    defaultTeacherEquipment: [
      'SGK Sinh học, tranh/mô hình cấu trúc sinh học, kính hiển vi (nếu thực hành)',
      'Phiếu học tập so sánh đặc điểm cấu tạo – chức năng',
    ],
    defaultStudentEquipment: ['SGK Sinh học, vở ghi, bút chì vẽ sơ đồ tư duy'],
    focusHint: 'Tăng cường bảng so sánh, sơ đồ trực quan và câu hỏi giải thích hiện tượng sinh học thực tế.',
  },
  {
    id: 'lich_su',
    label: 'Lịch sử',
    sampleTopic: 'Cách mạng tháng Tám năm 1945 và ý nghĩa lịch sử',
    specialCompetency: 'Tìm hiểu lịch sử; nhận thức và tư duy lịch sử; vận dụng kiến thức đánh giá sự kiện khách quan.',
    defaultTeacherEquipment: [
      'SGK Lịch sử, lược đồ/trục thời gian sự kiện, tư liệu ảnh/văn kiện gốc',
      'Phiếu thảo luận phân tích nguyên nhân – diễn biến – ý nghĩa',
    ],
    defaultStudentEquipment: ['SGK Lịch sử, vở ghi, bút màu đánh dấu mốc thời gian'],
    focusHint: 'Sử dụng trục thời gian rõ ràng, trích dẫn tư liệu gốc và câu hỏi phản biện lịch sử.',
  },
  {
    id: 'dia_ly',
    label: 'Địa lý',
    sampleTopic: 'Phân hóa khí hậu và ảnh hưởng đến sản xuất nông nghiệp',
    specialCompetency: 'Nhận thức khoa học địa lý; khai thác bản đồ/Atlat/biểu đồ số liệu; giải quyết vấn đề địa phương.',
    defaultTeacherEquipment: [
      'SGK Địa lý, bản đồ/Atlat, bảng số liệu thống kê và biểu đồ minh họa',
      'Phiếu nhiệm vụ đọc bản đồ và phân tích mối quan hệ tự nhiên – kinh tế',
    ],
    defaultStudentEquipment: ['SGK Địa lý, Atlat địa lý, thước kẻ, máy tính cầm tay'],
    focusHint: 'Rèn kỹ năng đọc lược đồ, nhận xét bảng số liệu và liên hệ thích ứng biến đổi khí hậu.',
  },
  {
    id: 'tin_hoc',
    label: 'Tin học',
    sampleTopic: 'An toàn thông tin và văn hóa ứng xử trên môi trường số',
    specialCompetency: 'Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin và giao tiếp trong môi trường số.',
    defaultTeacherEquipment: [
      'SGK Tin học, máy tính kết nối máy chiếu/TV tương tác',
      'Phiếu tình huống thảo luận nhóm và ví dụ minh họa trực quan',
    ],
    defaultStudentEquipment: ['SGK Tin học, vở ghi (hoặc thiết bị học tập theo hướng dẫn của giáo viên)'],
    focusHint: 'Tập trung tình huống thực tiễn, sơ đồ hóa quy trình tư duy và kiểm tra hiểu bài qua ví dụ cụ thể.',
  },
  {
    id: 'gdkt_pl',
    label: 'GDKT & PL',
    sampleTopic: 'Quyền và nghĩa vụ cơ bản của công dân',
    specialCompetency: 'Điều chỉnh hành vi theo chuẩn mực pháp luật; phát triển bản thân; tham gia hoạt động kinh tế – xã hội.',
    defaultTeacherEquipment: [
      'SGK GDKT & PL, tình huống pháp lý/kinh tế thực tế, văn bản trích dẫn liên quan',
      'Phiếu đóng vai hoặc thảo luận giải quyết tình huống',
    ],
    defaultStudentEquipment: ['SGK GDKT & PL, vở ghi và bút đánh dấu điều khoản chính'],
    focusHint: 'Gắn chặt với tình huống đời sống học sinh THPT, tranh biện lịch sự và rút ra bài học hành xử.',
  },
  {
    id: 'cong_nghe',
    label: 'Công nghệ',
    sampleTopic: 'Thiết kế kỹ thuật và bản vẽ sản phẩm đơn giản',
    specialCompetency: 'Nhận thức, giao tiếp, sử dụng và thiết kế công nghệ gắn với an toàn lao động.',
    defaultTeacherEquipment: [
      'SGK Công nghệ, bản vẽ/mẫu sản phẩm minh họa, vật liệu thực hành an toàn',
      'Phiếu kiểm tra quy trình thực hiện và tiêu chí đánh giá sản phẩm',
    ],
    defaultStudentEquipment: ['SGK Công nghệ, thước kẻ, bút chì, giấy vẽ kỹ thuật'],
    focusHint: 'Mô tả rõ quy trình các bước thiết kế, yêu cầu an toàn và tiêu chí chấm sản phẩm.',
  },
  {
    id: 'khac',
    label: 'Môn học khác',
    sampleTopic: 'Chủ đề bài học theo kế hoạch dạy học',
    specialCompetency: 'Vận dụng kiến thức, kỹ năng đặc thù môn học để giải quyết vấn đề học tập và thực tiễn.',
    defaultTeacherEquipment: [
      'SGK, tài liệu dạy học chính khóa, bảng phụ hoặc thiết bị trình chiếu',
      'Phiếu học tập cá nhân/nhóm và bảng tiêu chí đánh giá',
    ],
    defaultStudentEquipment: ['SGK, vở ghi và dụng cụ học tập theo yêu cầu môn học'],
    focusHint: 'Thiết kế tiến trình 4 hoạt động rõ ràng, dễ tùy chỉnh và phù hợp đối tượng học sinh.',
  },
];

export const GRADE_OPTIONS = ['Lớp 10', 'Lớp 11', 'Lớp 12', 'Lớp 9', 'Lớp 8', 'Lớp 7', 'Lớp 6'];

export const TEXTBOOK_OPTIONS = [
  'Kết nối tri thức với cuộc sống',
  'Chân trời sáng tạo',
  'Cánh diều',
  'Tài liệu nội bộ / Tự biên soạn',
];

export const DURATION_OPTIONS = [
  { minutes: 45, label: '45 phút (1 tiết)' },
  { minutes: 90, label: '90 phút (2 tiết)' },
  { minutes: 135, label: '135 phút (3 tiết)' },
];

export interface LessonTemplateInput {
  subjectId: string;
  customSubject?: string;
  grade: string;
  title: string;
  textbook: string;
  durationMinutes: number;
  learningGoal?: string;
}

export interface ActivityTimingSplit {
  khoiDong: number;
  hinhThanh: number;
  luyenTap: number;
  vanDung: number;
}

/**
 * Splits total lesson minutes across the 4 CV 5512 activities so their sum
 * strictly equals totalMinutes (rounded nicely to whole minutes).
 */
export function computeActivityTiming(totalMinutes: number): ActivityTimingSplit {
  const safeTotal = Number.isFinite(totalMinutes) && totalMinutes >= 15 ? Math.round(totalMinutes) : 45;
  const khoiDong = Math.max(5, Math.round(safeTotal * 0.11));
  const hinhThanh = Math.max(5, Math.round(safeTotal * 0.44));
  const luyenTap = Math.max(5, Math.round(safeTotal * 0.29));
  const vanDung = safeTotal - khoiDong - hinhThanh - luyenTap;
  return {
    khoiDong,
    hinhThanh,
    luyenTap,
    vanDung: Math.max(3, vanDung),
  };
}

export function resolveSubjectPreset(subjectId: string): SubjectPreset {
  return SUBJECT_PRESETS.find((item) => item.id === subjectId) ?? SUBJECT_PRESETS[SUBJECT_PRESETS.length - 1];
}

export function buildTemplateOutlineText(input: LessonTemplateInput): string {
  const preset = resolveSubjectPreset(input.subjectId);
  const subjectName = sanitizePlainText(
    input.subjectId === 'khac' && input.customSubject?.trim()
      ? input.customSubject.trim()
      : preset.label
  );
  const cleanTitle = sanitizePlainText(input.title.trim()) || preset.sampleTopic;
  const cleanGrade = sanitizePlainText(input.grade.trim()) || 'Lớp 10';
  const cleanTextbook = sanitizePlainText(input.textbook.trim()) || TEXTBOOK_OPTIONS[0];
  const cleanGoal = sanitizePlainText(input.learningGoal?.trim() || '');
  const timing = computeActivityTiming(input.durationMinutes);

  const lines = [
    `Môn học: ${subjectName} (${cleanGrade})`,
    `Bộ sách: ${cleanTextbook}`,
    `Tên bài học: ${cleanTitle}`,
    `Thời lượng dự kiến: ${timing.khoiDong + timing.hinhThanh + timing.luyenTap + timing.vanDung} phút`,
    '',
    'I. MỤC TIÊU TRỌNG TÂM:',
    cleanGoal
      ? `- Yêu cầu cần đạt: ${cleanGoal}`
      : `- Học sinh trình bày được kiến thức cốt lõi của bài "${cleanTitle}" và vận dụng giải quyết tình huống thực tiễn.`,
    `- Năng lực đặc thù: ${preset.specialCompetency}`,
    '',
    'II. THIẾT BỊ VÀ HỌC LIỆU:',
    `- Giáo viên: ${preset.defaultTeacherEquipment.join('; ')}.`,
    `- Học sinh: ${preset.defaultStudentEquipment.join('; ')}.`,
    '',
    'III. ĐỊNH HƯỚNG 4 HOẠT ĐỘNG DẠY HỌC (CÔNG VĂN 5512):',
    `1. Khởi động (${timing.khoiDong} phút): Câu hỏi tình huống / hình ảnh gợi mở liên hệ kiến thức đã học.`,
    `2. Hình thành kiến thức mới (${timing.hinhThanh} phút): Chia thành các đơn vị kiến thức trọng tâm, có hoạt động cá nhân/nhóm rõ ràng.`,
    `3. Luyện tập (${timing.luyenTap} phút): Hệ thống câu hỏi trắc nghiệm và bài tập củng cố có phân hóa mức độ.`,
    `4. Vận dụng (${timing.vanDung} phút): Nhiệm vụ liên hệ thực tiễn hoặc sản phẩm học tập ngắn gọn tại nhà.`,
    '',
    `Lưu ý sư phạm mong muốn: ${preset.focusHint}`,
  ];

  return lines.join('\n');
}

export function buildDraftLessonBundle(
  input: LessonTemplateInput,
  nowIso: string = new Date().toISOString()
): GeneratedLessonBundle {
  const preset = resolveSubjectPreset(input.subjectId);
  const subjectName = sanitizePlainText(
    input.subjectId === 'khac' && input.customSubject?.trim()
      ? input.customSubject.trim()
      : preset.label
  );
  const cleanTitle = sanitizePlainText(input.title.trim()) || preset.sampleTopic;
  const cleanGrade = sanitizePlainText(input.grade.trim()) || 'Lớp 10';
  const cleanTextbook = sanitizePlainText(input.textbook.trim()) || TEXTBOOK_OPTIONS[0];
  const cleanGoal = sanitizePlainText(input.learningGoal?.trim() || '');
  const timing = computeActivityTiming(input.durationMinutes);
  const totalMinutes = timing.khoiDong + timing.hinhThanh + timing.luyenTap + timing.vanDung;
  const slug = cleanTitle
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 36) || 'bai-hoc';

  const id = `draft-${preset.id}-${slug}-${Date.now().toString(36)}`;
  const goalBullet =
    cleanGoal ||
    `Trình bày, giải thích được các khái niệm và nội dung trọng tâm của bài "${cleanTitle}".`;

  return {
    id,
    createdAt: nowIso,
    sourceTitle: `Khung soạn nhanh · ${subjectName} (${cleanGrade})`,
    sourceType: 'text',
    lessonPlan: {
      tenBaiHoc: cleanTitle,
      monHoc: subjectName,
      lop: cleanGrade,
      boSach: cleanTextbook,
      thoiLuongPhut: totalMinutes,
      mucTieu: {
        kienThuc: [
          goalBullet,
          `Xác định được mối liên hệ giữa lý thuyết bài "${cleanTitle}" với ví dụ thực tiễn trong đời sống hoặc các bài học liền kề.`,
          'Hoàn thành chính xác các câu hỏi luyện tập và nhiệm vụ vận dụng theo mức độ nhận thức.',
        ],
        nangLuc: {
          nangLucChung: [
            'Tự chủ và tự học: Chủ động đọc tài liệu, ghi chép từ khóa chính và tự đánh giá mức độ hiểu bài.',
            'Giao tiếp và hợp tác: Thảo luận nhóm tích cực, lắng nghe và trình bày rõ ràng kết quả nhiệm vụ.',
            'Giải quyết vấn đề và sáng tạo: Đề xuất cách tiếp cận hợp lý khi xử lý tình huống hoặc bài tập mới.',
          ],
          nangLucDacThu: [preset.specialCompetency],
        },
        phamChat: [
          'Chăm chỉ: Chuẩn bị bài trước khi đến lớp, hoàn thành đầy đủ nhiệm vụ học tập được giao.',
          'Trung thực: Khách quan khi trao đổi, nhận xét và tự chấm kết quả học tập.',
          'Trách nhiệm: Phối hợp nghiêm túc với thành viên trong nhóm và giữ gìn thiết bị dạy học.',
        ],
      },
      thietBiDayHoc: {
        giaoVien: [...preset.defaultTeacherEquipment],
        hocSinh: [...preset.defaultStudentEquipment],
      },
      tienTrinhDayHoc: [
        {
          id: 'khoi_dong',
          title: 'Hoạt động 1: Xác định vấn đề / Khởi động',
          durationMinutes: timing.khoiDong,
          mucTieu: [
            `Tạo hứng thú học tập và kết nối kiến thức nền của học sinh với bài "${cleanTitle}".`,
            'Giúp học sinh nhận diện vấn đề trung tâm cần giải quyết trong tiết học.',
          ],
          noiDung: `Giáo viên nêu câu hỏi gợi mở, hình ảnh hoặc tình huống thực tiễn ngắn gắn với chủ đề "${cleanTitle}". Học sinh suy nghĩ nhanh cá nhân hoặc trao đổi cặp đôi trong 1–2 phút.`,
          sanPham: 'Câu trả lời ngắn, dự đoán ban đầu hoặc danh sách ý tưởng của học sinh ghi trên bảng/phiếu.',
          toChucThucHien: {
            chuyenGiaoNhiemVu: 'Giáo viên trình chiếu tình huống/câu hỏi khởi động và nêu rõ yêu cầu, thời gian suy nghĩ.',
            thucHienNhiemVu: 'Học sinh quan sát, liên hệ trải nghiệm cá nhân hoặc kiến thức bài trước để tìm câu trả lời.',
            baoCaoThaoLuan: 'Giáo viên mời 2–3 học sinh phát biểu quan điểm; các học sinh khác nhận xét, bổ sung.',
            ketLuanNhanDinh: `Giáo viên ghi nhận ý kiến đúng, gợi mở mâu thuẫn nhận thức và dẫn dắt trực tiếp vào bài "${cleanTitle}".`,
          },
        },
        {
          id: 'hinh_thanh_kien_thuc',
          title: 'Hoạt động 2: Hình thành kiến thức mới',
          durationMinutes: timing.hinhThanh,
          mucTieu: [
            goalBullet,
            'Rèn kỹ năng đọc hiểu học liệu, phân tích thông tin và hệ thống hóa kiến thức trọng tâm.',
          ],
          noiDung: `Học sinh nghiên cứu học liệu sách giáo khoa và hoàn thành phiếu học tập theo nhóm cho các đơn vị kiến thức chính của bài "${cleanTitle}".`,
          sanPham: 'Phiếu học tập hoàn chỉnh, sơ đồ tóm tắt hoặc bảng so sánh ghi trong vở của học sinh.',
          toChucThucHien: {
            chuyenGiaoNhiemVu: 'Giáo viên chia nhóm (4–6 HS/nhóm), phát phiếu học tập và phân công rõ nhiệm vụ, thời lượng.',
            thucHienNhiemVu: 'Học sinh đọc tài liệu, thảo luận nhóm để tìm ý chính; giáo viên quan sát, hỗ trợ nhóm gặp khó khăn.',
            baoCaoThaoLuan: 'Đại diện 1–2 nhóm trình bày sản phẩm; các nhóm khác đặt câu hỏi phản biện hoặc bổ sung ý còn thiếu.',
            ketLuanNhanDinh: 'Giáo viên chuẩn hóa kiến thức trên bảng/trình chiếu, nhấn mạnh điểm dễ nhầm lẫn để học sinh ghi chép.',
          },
        },
        {
          id: 'luyen_tap',
          title: 'Hoạt động 3: Luyện tập',
          durationMinutes: timing.luyenTap,
          mucTieu: [
            'Củng cố, khắc sâu kiến thức vừa học thông qua câu hỏi và bài tập áp dụng.',
            'Phát hiện sớm lỗ hổng nhận thức để điều chỉnh kịp thời trước khi kết thúc tiết học.',
          ],
          noiDung: `Học sinh thực hiện hệ thống câu hỏi nhận biết – thông hiểu và bài tập vận dụng thấp bám sát bài "${cleanTitle}".`,
          sanPham: 'Lời giải cá nhân trên vở/phiếu học tập và kết quả tự sửa lỗi sau khi giáo viên chốt đáp án.',
          toChucThucHien: {
            chuyenGiaoNhiemVu: 'Giáo viên giao bộ câu hỏi luyện tập (có thể chia theo mức độ cơ bản và nâng cao).',
            thucHienNhiemVu: 'Học sinh làm bài độc lập trước, sau đó đổi chéo kiểm tra nhanh với bạn cùng bàn.',
            baoCaoThaoLuan: 'Giáo viên gọi học sinh giải thích lý do chọn đáp án hoặc trình bày cách làm trên bảng.',
            ketLuanNhanDinh: 'Giáo viên nhận xét, sửa lỗi phổ biến và chốt lại phương pháp làm bài chuẩn xác.',
          },
        },
        {
          id: 'van_dung',
          title: 'Hoạt động 4: Vận dụng',
          durationMinutes: timing.vanDung,
          mucTieu: [
            'Vận dụng kiến thức bài học vào giải quyết vấn đề thực tiễn hoặc mở rộng hiểu biết.',
            'Khuyến khích tinh thần tự học và chuẩn bị bài kế tiếp.',
          ],
          noiDung: `Giáo viên giao 1 nhiệm vụ gắn thực tiễn ngắn gọn liên quan đến "${cleanTitle}" để học sinh hoàn thành tại nhà hoặc chia sẻ ở đầu tiết sau.`,
          sanPham: 'Đoạn tóm tắt, bài tập ngắn, sản phẩm trình bày hoặc ví dụ thực tế do học sinh tự sưu tầm.',
          toChucThucHien: {
            chuyenGiaoNhiemVu: 'Giáo viên nêu rõ yêu cầu sản phẩm, gợi ý nguồn tài liệu tham khảo và thời hạn nộp bài.',
            thucHienNhiemVu: 'Học sinh ghi nhận nhiệm vụ, phác thảo ý tưởng sơ bộ hoặc đặt câu hỏi làm rõ ngay tại lớp.',
            baoCaoThaoLuan: 'Học sinh chia sẻ nhanh hướng tiếp cận (nếu còn thời gian) hoặc nộp trên lớp học số vào buổi sau.',
            ketLuanNhanDinh: 'Giáo viên tổng kết bài học, dặn dò ôn tập và định hướng chuẩn bị nội dung bài tiếp theo.',
          },
        },
      ],
    },
    student: {
      summary: `Bản khung tự học dành cho môn ${subjectName} (${cleanGrade}) – bài "${cleanTitle}". Giáo viên hoặc học sinh có thể bổ sung ngữ liệu chi tiết bằng cách nạp tài liệu PDF/DOCX/Ảnh hoặc chỉnh sửa nội dung.`,
      videoScenes: [
        {
          id: 'scene-1',
          title: 'Mở đầu & Đặt vấn đề',
          durationSeconds: 30,
          narrationText: `Chào mừng các em đến với bài học ${cleanTitle}, môn ${subjectName} ${cleanGrade}. Hãy bắt đầu bằng việc quan sát câu hỏi tình huống khởi động để xác định mục tiêu chính của bài hôm nay.`,
          visualHeadline: cleanTitle,
          visualPoints: [
            `Môn học: ${subjectName} · ${cleanGrade}`,
            `Bộ sách: ${cleanTextbook}`,
            `Thời lượng dự kiến: ${totalMinutes} phút`,
          ],
          codeSnippet: `Mục tiêu trọng tâm:\n${goalBullet}`,
        },
        {
          id: 'scene-2',
          title: 'Kiến thức cốt lõi',
          durationSeconds: 45,
          narrationText: `Ở phần trọng tâm, các em tập trung nắm vững các khái niệm chính, mối quan hệ giữa các ý lớn và ghi chép lại ví dụ minh họa tiêu biểu để dễ vận dụng khi làm bài.`,
          visualHeadline: 'Cách ghi nhớ nhanh kiến thức chính',
          visualPoints: [
            'Đọc lướt tiêu đề mục và từ khóa in đậm',
            'Vẽ sơ đồ nhánh nối các khái niệm liên quan',
            'Tự đặt 1 ví dụ gần gũi cho mỗi ý quan trọng',
          ],
          codeSnippet: `Gợi ý ghi chép:\n- Khái niệm cốt lõi\n- Đặc điểm / Quy tắc\n- Ví dụ thực tiễn`,
        },
        {
          id: 'scene-3',
          title: 'Luyện tập & Vận dụng',
          durationSeconds: 35,
          narrationText: `Sau khi nắm chắc lý thuyết, hãy tự kiểm tra qua phiếu tự học và câu hỏi trắc nghiệm, sau đó liên hệ kiến thức bài ${cleanTitle} vào một tình huống quen thuộc quanh em.`,
          visualHeadline: 'Chốt bài & Tự đánh giá',
          visualPoints: [
            'Hoàn thành bài tập mức độ cơ bản trước',
            'Kiểm tra lại lý do đúng/sai khi làm câu hỏi',
            'Chuẩn bị trước 1 câu hỏi thắc mắc cho buổi học sau',
          ],
          codeSnippet: `Mẹo ôn tập:\nĐọc đề kỹ → Khoanh từ khóa → Đối chiếu kiến thức → Kiểm tra lại kết quả.`,
        },
      ],
      diagramTitle: `Tiến trình học bài: ${cleanTitle}`,
      diagramSubtitle: 'Nhấp vào từng chặng để xem vai trò và hướng dẫn tự học',
      diagramNodes: [
        {
          id: 'step-1',
          label: '1. Khởi động',
          role: `${timing.khoiDong} phút`,
          description: 'Kích hoạt kiến thức cũ và đặt câu hỏi định hướng cho bài học mới.',
          exampleCode: 'Tự hỏi: "Mình đã biết gì liên quan đến chủ đề này?"',
        },
        {
          id: 'step-2',
          label: '2. Khám phá',
          role: `${timing.hinhThanh} phút`,
          description: 'Đọc học liệu, đánh dấu ý chính và tóm tắt kiến thức trọng tâm.',
          exampleCode: 'Gợi ý: Viết lại định nghĩa bằng lời của chính mình.',
        },
        {
          id: 'step-3',
          label: '3. Luyện tập',
          role: `${timing.luyenTap} phút`,
          description: 'Vận dụng kiến thức vừa học để giải quyết câu hỏi và bài tập.',
          exampleCode: 'Lưu ý: Đọc kỹ yêu cầu câu hỏi trước khi chọn hoặc viết đáp án.',
        },
        {
          id: 'step-4',
          label: '4. Vận dụng',
          role: `${timing.vanDung} phút`,
          description: 'Liên hệ thực tiễn để ghi nhớ sâu và hiểu ý nghĩa bài học.',
          exampleCode: 'Thử thách: Tìm 1 ví dụ thực tế gắn với bài học hôm nay.',
        },
      ],
      pythonLabs: [
        {
          id: 'study-1',
          title: 'Tóm tắt trọng tâm bài học',
          prompt: `Hãy liệt kê 2–3 ý chính quan trọng nhất mà em cần ghi nhớ sau khi học bài "${cleanTitle}".`,
          starterCode: `Gợi ý cấu trúc:\n1. Khái niệm / Quy luật chính\n2. Đặc điểm cần lưu ý\n3. Ví dụ minh họa`,
          sampleInput: '',
          expectedHint: 'Nhìn lại phần mục tiêu bài học và các tiểu mục chính trong sách giáo khoa.',
          sampleSolution: `Mẫu trả lời: Em cần trình bày được (${goalBullet}), đồng thời nêu được ít nhất một ví dụ minh họa phù hợp.`,
        },
        {
          id: 'study-2',
          title: 'Liên hệ thực tiễn',
          prompt: `Hãy nêu một tình huống trong đời sống hoặc trong học tập có thể áp dụng kiến thức bài "${cleanTitle}".`,
          starterCode: `Gợi ý:\n- Tình huống xảy ra ở đâu?\n- Kiến thức nào của bài được áp dụng?`,
          sampleInput: '',
          expectedHint: preset.focusHint,
          sampleSolution: 'Học sinh nêu đúng bối cảnh thực tế và giải thích ngắn gọn mối liên hệ với nội dung vừa học.',
        },
      ],
      quiz: [
        {
          id: 'q-draft-1',
          question: `Mục tiêu chính khi học bài "${cleanTitle}" (${subjectName}) là gì?`,
          options: [
            goalBullet,
            'Chỉ học thuộc tên bài mà không cần hiểu nội dung',
            'Bỏ qua hoàn toàn các ví dụ và bài tập thực hành',
            'Không cần liên hệ với kiến thức thực tế',
          ],
          correctIndex: 0,
          hint: 'Hãy đối chiếu với phần Mục tiêu – Kiến thức ở đầu giáo án.',
          explanation: `Theo định hướng CV 5512, bài "${cleanTitle}" hướng tới việc giúp học sinh nắm chắc nội dung cốt lõi và vận dụng được vào tình huống thực tiễn.`,
        },
        {
          id: 'q-draft-2',
          question: 'Thứ tự đúng của 4 hoạt động dạy học theo Phụ lục IV – Công văn 5512 là:',
          options: [
            'Khởi động → Hình thành kiến thức → Luyện tập → Vận dụng',
            'Luyện tập → Khởi động → Vận dụng → Hình thành kiến thức',
            'Vận dụng → Luyện tập → Khởi động → Hình thành kiến thức',
            'Hình thành kiến thức → Vận dụng → Khởi động → Luyện tập',
          ],
          correctIndex: 0,
          hint: 'Bắt đầu từ tạo hứng thú, sau đó tìm hiểu kiến thức mới rồi củng cố và mở rộng.',
          explanation: 'Tiến trình chuẩn gồm 4 bước logic: Khởi động → Hình thành kiến thức → Luyện tập → Vận dụng.',
        },
      ],
    },
    teacher: {
      sgvSolutions: [
        {
          activityTitle: 'Hoạt động 1: Khởi động',
          prompt: `Tình huống mở đầu cho bài "${cleanTitle}"`,
          detailedSolution: 'Chấp nhận các câu trả lời mở hợp lý của học sinh dựa trên hiểu biết nền; nhấn mạnh việc kết nối câu trả lời về đúng trọng tâm bài mới.',
          gradingTip: 'Khuyến khích tinh thần phát biểu xây dựng bài thay vì chấm đúng/sai tuyệt đối ở bước khởi động.',
        },
        {
          activityTitle: 'Hoạt động 2 & 3: Hình thành kiến thức & Luyện tập',
          prompt: 'Sản phẩm phiếu học tập và bài tập củng cố',
          detailedSolution: `Đối chiếu với yêu cầu cần đạt: ${goalBullet} Giáo viên bổ sung đáp án chi tiết theo bài tập thực tế của trường/lớp.`,
          gradingTip: 'Chấm trọng tâm vào độ chính xác của lập luận và khả năng trình bày mạch lạc.',
        },
      ],
      timeAllocation: [
        {
          phase: '1. Khởi động',
          minutes: timing.khoiDong,
          teacherAction: 'Đặt câu hỏi gợi mở, điều phối trao đổi và dẫn vào bài mới.',
          studentAction: 'Quan sát, suy nghĩ nhanh và chia sẻ dự đoán ban đầu.',
        },
        {
          phase: '2. Hình thành kiến thức',
          minutes: timing.hinhThanh,
          teacherAction: 'Giao nhiệm vụ, hỗ trợ nhóm và chuẩn hóa kiến thức cốt lõi.',
          studentAction: 'Đọc học liệu, thảo luận nhóm, ghi chép sơ đồ/ý chính.',
        },
        {
          phase: '3. Luyện tập',
          minutes: timing.luyenTap,
          teacherAction: 'Giao bài tập phân hóa, tổ chức chữa bài và sửa lỗi thường gặp.',
          studentAction: 'Làm bài độc lập, kiểm tra chéo và hoàn thiện lời giải.',
        },
        {
          phase: '4. Vận dụng',
          minutes: timing.vanDung,
          teacherAction: 'Giao nhiệm vụ mở rộng gắn thực tiễn và dặn dò chuẩn bị bài sau.',
          studentAction: 'Ghi nhận nhiệm vụ, đề xuất ý tưởng thực hiện.',
        },
      ],
      pedagogicalNotes: [
        {
          topic: `Lưu ý đặc thù môn ${subjectName}`,
          commonMistake: 'Học sinh có thể ghi nhớ máy móc định nghĩa nhưng lúng túng khi chuyển sang bài tập hoặc tình huống mới.',
          teacherGuidance: preset.focusHint,
        },
        {
          topic: 'Tùy biến bản nháp nhanh',
          commonMistake: 'Bản khung trống chưa chứa ngữ liệu gốc của sách giáo khoa cụ thể.',
          teacherGuidance: 'Để tự động điền đầy đủ ví dụ, câu hỏi trắc nghiệm và lời giải chi tiết, giáo viên nên tải tệp PDF/DOCX/Ảnh hoặc dán đề cương rồi chạy chuyển đổi giáo án.',
        },
      ],
      rubric: [
        {
          criterion: 'Mức độ hiểu kiến thức trọng tâm',
          weightPercent: 40,
          excellent: 'Trình bày chính xác, đầy đủ và giải thích rõ bản chất vấn đề.',
          good: 'Trình bày đúng phần lớn ý chính, diễn đạt mạch lạc.',
          pass: 'Nắm được ý cơ bản nhưng còn thiếu ví dụ minh họa.',
          needsWork: 'Chưa xác định đúng nội dung trọng tâm, cần hướng dẫn lại.',
        },
        {
          criterion: 'Kỹ năng luyện tập và vận dụng',
          weightPercent: 35,
          excellent: 'Hoàn thành chính xác bài tập và liên hệ thực tiễn sáng tạo.',
          good: 'Giải đúng bài tập cơ bản và có ý tưởng vận dụng hợp lý.',
          pass: 'Hoàn thành được bài tập đơn giản theo mẫu hướng dẫn.',
          needsWork: 'Chưa hoàn thành bài tập tối thiểu hoặc còn nhiều sai sót.',
        },
        {
          criterion: 'Hợp tác và thái độ học tập',
          weightPercent: 25,
          excellent: 'Chủ động dẫn dắt thảo luận, trình bày tự tin, tôn trọng bạn.',
          good: 'Tham gia tích cực, hoàn thành đúng phần việc được giao.',
          pass: 'Có tham gia hoạt động lớp nhưng còn thụ động.',
          needsWork: 'Thiếu tập trung, chưa phối hợp với nhóm.',
        },
      ],
    },
  };
}
