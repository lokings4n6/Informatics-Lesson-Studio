import { GeneratedLessonBundle, LessonActivity5512 } from '../types/lesson';
import { sanitizePlainText } from './security';

export const CV_5512_ACTIVITY_ORDER: Array<{
  id: LessonActivity5512['id'];
  defaultTitle: string;
  defaultMinutes: number;
}> = [
  { id: 'khoi_dong', defaultTitle: 'Khởi động (Xác định vấn đề)', defaultMinutes: 6 },
  {
    id: 'hinh_thanh_kien_thuc',
    defaultTitle: 'Hình thành kiến thức mới',
    defaultMinutes: 18,
  },
  { id: 'luyen_tap', defaultTitle: 'Luyện tập', defaultMinutes: 13 },
  { id: 'van_dung', defaultTitle: 'Vận dụng', defaultMinutes: 8 },
];

export const CV_5512_SYSTEM_INSTRUCTION = `BẠN LÀ CHUYÊN GIA SƯ PHẠM THPT VIỆT NAM AM HIỂU SÂU SẮC CHƯƠNG TRÌNH GDPT 2018 VÀ PHỤ LỤC IV – CÔNG VĂN 5512/BGDĐT-GDTRH.

LUẬT BẮT BUỘC KHI CHUYỂN ĐỔI MỌI HỌC LIỆU SANG GIÁO ÁN CÔNG VĂN 5512:
1. ĐỊNH DẠNG ĐẦU RA:
   - Chỉ trả về duy nhất 1 đối tượng JSON hợp lệ khớp 100% với JSON Schema được cung cấp.
   - Ngôn ngữ: Tiếng Việt sư phạm chuẩn mực, không dùng thẻ HTML, không chèn mã <script>, không bịa thêm mục ngoài Phụ lục IV.

2. CẤU TRÚC GIÁO ÁN PHỤ LỤC IV (lessonPlan):
   - thoiLuongPhut: Bắt buộc là 45 (1 tiết chuẩn THPT).
   - mucTieu (I. MỤC TIÊU):
     + kienThuc: Nêu rõ mức độ cần đạt theo động từ đo được (Nhận biết, Trình bày, Phân tích, Vận dụng...).
     + nangLuc: Tách rạch ròi nangLucChung (Tự chủ và tự học, Giao tiếp và hợp tác, Giải quyết vấn đề và sáng tạo) và nangLucDacThu (gắn với mã NLa–NLe nếu là môn Tin học hoặc năng lực đặc thù bộ môn).
     + phamChat: Nêu biểu hiện cụ thể của Chăm chỉ, Trách nhiệm, Trung thực, Nhân ái... gắn với hoạt động bài học.
   - thietBiDayHoc (II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU):
     + Liệt kê cụ thể đồ dùng của Giáo viên (giaoVien) và Học sinh (hocSinh).
   - tienTrinhDayHoc (III. TIẾN TRÌNH DẠY HỌC):
     + BẮT BUỘC gồm ĐÚNG 4 HOẠT ĐỘNG theo đúng thứ tự id:
       1) "khoi_dong" (Hoạt động 1: Khởi động / Xác định vấn đề)
       2) "hinh_thanh_kien_thuc" (Hoạt động 2: Hình thành kiến thức mới)
       3) "luyen_tap" (Hoạt động 3: Luyện tập)
       4) "van_dung" (Hoạt động 4: Vận dụng)
     + Tổng durationMinutes của 4 hoạt động PHẢI bằng đúng 45 phút.
     + MỖI hoạt động BẮT BUỘC có đủ 4 tiểu mục theo Phụ lục IV CV 5512:
       a) mucTieu (mảng mục tiêu cụ thể của hoạt động)
       b) noiDung (nhiệm vụ học tập học sinh phải thực hiện)
       c) sanPham (kết quả cụ thể học sinh phải trình bày được)
       d) toChucThucHien gồm đủ 4 bước:
          - chuyenGiaoNhiemVu (Bước 1: Chuyển giao nhiệm vụ)
          - thucHienNhiemVu (Bước 2: Thực hiện nhiệm vụ)
          - baoCaoThaoLuan (Bước 3: Báo cáo, thảo luận)
          - ketLuanNhanDinh (Bước 4: Kết luận, nhận định)

3. PHÂN HỆ HỌC SINH (student) — DỄ HIỂU, BÁM SÁT HỌC LIỆU, PHÙ HỢP MỌI MÔN HỌC:
   - NGÔN NGỮ THÂN THIỆN: Dùng tiếng Việt gần gũi, dễ hiểu với học sinh phổ thông. Lược bỏ tối đa thuật ngữ lập trình/kỹ thuật chuyên sâu (KHÔNG dùng các từ như code, syntax, API, debug, compile, eval, Z-order, Web Speech API, Python...) trừ khi tài liệu gốc bắt buộc giảng dạy trực tiếp khái niệm đó.
   - videoScenes: 3–4 phân cảnh bám sát ĐÚNG nội dung, hình ảnh, công thức, sự kiện và ví dụ có trong tài liệu người dùng tải lên (tuyệt đối không viết chung chung).
     + narrationText: Gồm 3–4 câu NGẮN (mỗi câu 10–15 từ), rõ ràng, tự nhiên để giọng đọc tiếng Việt trôi chảy và hiển thị phụ đề gọn từng câu.
     + visualHeadline: Ngắn gọn (4–8 từ); visualPoints: đúng 3 ý súc tích dễ nhớ.
     + codeSnippet: TUYỆT ĐỐI KHÔNG chèn dòng code hay ký hiệu lập trình (trừ bài học trực tiếp dạy cú pháp lập trình). Chỉ ghi "Ví dụ thực tế / Công thức / Mốc sự kiện / Mẹo ghi nhớ" dạng gạch đầu dòng ngắn gọn (2–3 dòng), bám sát ĐÚNG môn học và tài liệu gốc.
   - diagramNodes: 3–5 ý kiến thức cốt lõi theo đúng mạch bài học trong tài liệu. Trường exampleCode chỉ ghi ví dụ đời sống, dẫn chứng hoặc mẹo ghi nhớ ngắn gọn (KHÔNG ghi dòng code).
   - pythonLabs: 3 tình huống vận dụng thực tế giúp học sinh hiểu sâu bài học của ĐÚNG môn học đó (KHÔNG bắt học sinh viết code):
     + title: Tên tình huống / câu hỏi vận dụng ngắn gọn.
     + prompt: Câu hỏi tư duy, tình huống thực tế hoặc bài tập bám sát SGK/học liệu.
     + starterCode: Kiến thức liên quan / công thức / dữ kiện trọng tâm (văn bản ngắn gọn, dễ đọc, KHÔNG ghi code).
     + sampleInput: Để chuỗi rỗng "".
     + expectedHint: Gợi ý tư duy giúp học sinh tự suy luận trước khi xem đáp án.
     + sampleSolution: Lời giải / hướng dẫn trả lời chi tiết, dễ hiểu.
   - quiz: 4–5 câu trắc nghiệm, mỗi câu ĐÚNG 4 phương án (options), có hint gợi ý tư duy khi học sinh chọn sai (không lộ thẳng đáp án A/B/C/D) và explanation giải thích chi tiết khi trả lời đúng.

4. PHÂN HỆ GIÁO VIÊN (teacher):
   - sgvSolutions: Lời giải chi tiết chuẩn Sách giáo viên (SGV) cho các câu hỏi khởi động, phiếu học tập, bài luyện tập và vận dụng, kèm gradingTip.
   - timeAllocation: Đúng 4 dòng tương ứng 4 hoạt động, tổng minutes = 45.
   - pedagogicalNotes: 3 lưu ý sư phạm về lỗi học sinh thường mắc và cách giáo viên xử lý.
   - rubric: 4 tiêu chí đánh giá có tổng weightPercent = 100 và mô tả chi tiết cho 4 mức (excellent, good, pass, needsWork).`;

export const CV_5512_RESPONSE_SCHEMA = {
  type: 'object',
  description: 'Gói dữ liệu giáo án chuẩn Công văn 5512 kèm phân hệ Học sinh và Giáo viên',
  properties: {
    lessonPlan: {
      type: 'object',
      description: 'Giáo án chuẩn Phụ lục IV – Công văn 5512/BGDĐT-GDTrH',
      properties: {
        tenBaiHoc: { type: 'string', description: 'Tên bài học chính thức' },
        monHoc: { type: 'string', description: 'Tên môn học (ví dụ: Tin học)' },
        lop: { type: 'string', description: 'Khối lớp (ví dụ: 10, 11, 12)' },
        boSach: { type: 'string', description: 'Bộ sách giáo khoa hoặc chương trình' },
        thoiLuongPhut: { type: 'integer', description: 'Tổng thời lượng tiết học, chuẩn 45 phút' },
        mucTieu: {
          type: 'object',
          description: 'Mục I. MỤC TIÊU theo CV 5512',
          properties: {
            kienThuc: {
              type: 'array',
              items: { type: 'string' },
              description: 'Mục tiêu về kiến thức',
            },
            nangLuc: {
              type: 'object',
              properties: {
                nangLucChung: { type: 'array', items: { type: 'string' } },
                nangLucDacThu: { type: 'array', items: { type: 'string' } },
              },
              required: ['nangLucChung', 'nangLucDacThu'],
            },
            phamChat: {
              type: 'array',
              items: { type: 'string' },
              description: 'Mục tiêu về phẩm chất',
            },
          },
          required: ['kienThuc', 'nangLuc', 'phamChat'],
        },
        thietBiDayHoc: {
          type: 'object',
          description: 'Mục II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU',
          properties: {
            giaoVien: { type: 'array', items: { type: 'string' } },
            hocSinh: { type: 'array', items: { type: 'string' } },
          },
          required: ['giaoVien', 'hocSinh'],
        },
        tienTrinhDayHoc: {
          type: 'array',
          description: 'Mục III. TIẾN TRÌNH DẠY HỌC gồm đúng 4 hoạt động chuẩn CV 5512',
          minItems: 4,
          maxItems: 4,
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                enum: ['khoi_dong', 'hinh_thanh_kien_thuc', 'luyen_tap', 'van_dung'],
              },
              title: { type: 'string' },
              durationMinutes: { type: 'integer' },
              mucTieu: { type: 'array', items: { type: 'string' } },
              noiDung: { type: 'string' },
              sanPham: { type: 'string' },
              toChucThucHien: {
                type: 'object',
                properties: {
                  chuyenGiaoNhiemVu: { type: 'string' },
                  thucHienNhiemVu: { type: 'string' },
                  baoCaoThaoLuan: { type: 'string' },
                  ketLuanNhanDinh: { type: 'string' },
                },
                required: [
                  'chuyenGiaoNhiemVu',
                  'thucHienNhiemVu',
                  'baoCaoThaoLuan',
                  'ketLuanNhanDinh',
                ],
              },
            },
            required: [
              'id',
              'title',
              'durationMinutes',
              'mucTieu',
              'noiDung',
              'sanPham',
              'toChucThucHien',
            ],
          },
        },
      },
      required: [
        'tenBaiHoc',
        'monHoc',
        'lop',
        'boSach',
        'thoiLuongPhut',
        'mucTieu',
        'thietBiDayHoc',
        'tienTrinhDayHoc',
      ],
    },
    student: {
      type: 'object',
      description: 'Dữ liệu học tập tương tác cho Phân hệ Học sinh',
      properties: {
        summary: { type: 'string' },
        videoScenes: {
          type: 'array',
          description: 'Kịch bản video minh họa & lời thuyết minh audio vi-VN',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              durationSeconds: { type: 'integer' },
              narrationText: { type: 'string' },
              visualHeadline: { type: 'string' },
              visualPoints: { type: 'array', items: { type: 'string' } },
              codeSnippet: { type: 'string' },
            },
            required: [
              'id',
              'title',
              'durationSeconds',
              'narrationText',
              'visualHeadline',
              'visualPoints',
            ],
          },
        },
        diagramTitle: { type: 'string' },
        diagramSubtitle: { type: 'string' },
        diagramNodes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              label: { type: 'string' },
              role: { type: 'string' },
              description: { type: 'string' },
              exampleCode: { type: 'string' },
            },
            required: ['id', 'label', 'role', 'description'],
          },
        },
        pythonLabs: {
          type: 'array',
          description: 'Các nhiệm vụ trong Phiếu tự học & Ôn tập trọng tâm (phù hợp mọi môn học, không bắt buộc viết code)',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              prompt: { type: 'string' },
              starterCode: { type: 'string', description: 'Điểm tựa kiến thức / ví dụ gợi mở / công thức trọng tâm' },
              sampleInput: { type: 'string', description: 'Để trống ""' },
              expectedHint: { type: 'string' },
              sampleSolution: { type: 'string', description: 'Hướng dẫn và đáp án tham khảo chi tiết' },
            },
            required: [
              'id',
              'title',
              'prompt',
              'starterCode',
              'sampleInput',
              'expectedHint',
              'sampleSolution',
            ],
          },
        },
        quiz: {
          type: 'array',
          description: 'Câu hỏi trắc nghiệm có gợi ý (hint) khi trả lời sai',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              question: { type: 'string' },
              options: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'string' } },
              correctIndex: { type: 'integer' },
              hint: { type: 'string' },
              explanation: { type: 'string' },
            },
            required: ['id', 'question', 'options', 'correctIndex', 'hint', 'explanation'],
          },
        },
      },
      required: [
        'summary',
        'videoScenes',
        'diagramTitle',
        'diagramSubtitle',
        'diagramNodes',
        'pythonLabs',
        'quiz',
      ],
    },
    teacher: {
      type: 'object',
      description: 'Tài liệu Sách giáo viên điện tử cho Phân hệ Giáo viên',
      properties: {
        sgvSolutions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              activityTitle: { type: 'string' },
              prompt: { type: 'string' },
              detailedSolution: { type: 'string' },
              gradingTip: { type: 'string' },
            },
            required: ['activityTitle', 'prompt', 'detailedSolution', 'gradingTip'],
          },
        },
        timeAllocation: {
          type: 'array',
          minItems: 4,
          maxItems: 4,
          items: {
            type: 'object',
            properties: {
              phase: { type: 'string' },
              minutes: { type: 'integer' },
              teacherAction: { type: 'string' },
              studentAction: { type: 'string' },
            },
            required: ['phase', 'minutes', 'teacherAction', 'studentAction'],
          },
        },
        pedagogicalNotes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              topic: { type: 'string' },
              commonMistake: { type: 'string' },
              teacherGuidance: { type: 'string' },
            },
            required: ['topic', 'commonMistake', 'teacherGuidance'],
          },
        },
        rubric: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              criterion: { type: 'string' },
              weightPercent: { type: 'integer' },
              excellent: { type: 'string' },
              good: { type: 'string' },
              pass: { type: 'string' },
              needsWork: { type: 'string' },
            },
            required: ['criterion', 'weightPercent', 'excellent', 'good', 'pass', 'needsWork'],
          },
        },
      },
      required: ['sgvSolutions', 'timeAllocation', 'pedagogicalNotes', 'rubric'],
    },
  },
  required: ['lessonPlan', 'student', 'teacher'],
};

function cleanStr(val: unknown, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return sanitizePlainText(val) || fallback;
}

function cleanStrList(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr) || arr.length === 0) return fallback;
  const cleaned = arr.map((x) => cleanStr(x)).filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Validates, sanitizes against XSS, and guarantees strict Phụ lục IV CV 5512 structure
 * even if the AI model returns slightly out-of-order activities or uneven durations.
 */
export function normalizeAndValidateLessonBundle(
  raw: any
): Pick<GeneratedLessonBundle, 'lessonPlan' | 'student' | 'teacher'> {
  if (!raw || typeof raw !== 'object' || !raw.lessonPlan) {
    throw new Error('Dữ liệu AI trả về không đúng cấu trúc Giáo án Công văn 5512.');
  }

  const lp = raw.lessonPlan;
  const rawActs: any[] = Array.isArray(lp.tienTrinhDayHoc) ? lp.tienTrinhDayHoc : [];

  const normalizedActivities: LessonActivity5512[] = CV_5512_ACTIVITY_ORDER.map(
    (spec, idx) => {
      const matched =
        rawActs.find((a) => a?.id === spec.id) ?? rawActs[idx] ?? {};
      const org = matched.toChucThucHien ?? {};
      return {
        id: spec.id,
        title: cleanStr(matched.title, spec.defaultTitle),
        durationMinutes:
          typeof matched.durationMinutes === 'number' && matched.durationMinutes > 0
            ? Math.round(matched.durationMinutes)
            : spec.defaultMinutes,
        mucTieu: cleanStrList(matched.mucTieu, ['Đạt mục tiêu trọng tâm của hoạt động.']),
        noiDung: cleanStr(matched.noiDung, 'Thực hiện nhiệm vụ học tập theo hướng dẫn.'),
        sanPham: cleanStr(matched.sanPham, 'Kết quả thảo luận / bài làm của học sinh.'),
        toChucThucHien: {
          chuyenGiaoNhiemVu: cleanStr(
            org.chuyenGiaoNhiemVu,
            'Giáo viên nêu rõ yêu cầu và giao nhiệm vụ cho học sinh.'
          ),
          thucHienNhiemVu: cleanStr(
            org.thucHienNhiemVu,
            'Học sinh tiếp nhận nhiệm vụ, thảo luận và thực hiện.'
          ),
          baoCaoThaoLuan: cleanStr(
            org.baoCaoThaoLuan,
            'Đại diện học sinh trình bày kết quả, cả lớp góp ý.'
          ),
          ketLuanNhanDinh: cleanStr(
            org.ketLuanNhanDinh,
            'Giáo viên nhận xét, đánh giá và chuẩn hóa kiến thức.'
          ),
        },
      };
    }
  );

  // Normalize total duration across the 4 activities to exact 45 minutes
  const sumMin = normalizedActivities.reduce((s, a) => s + a.durationMinutes, 0);
  if (sumMin !== 45 && sumMin > 0) {
    let running = 0;
    for (let i = 0; i < normalizedActivities.length - 1; i++) {
      const scaled = Math.max(3, Math.round((normalizedActivities[i].durationMinutes / sumMin) * 45));
      normalizedActivities[i].durationMinutes = scaled;
      running += scaled;
    }
    normalizedActivities[normalizedActivities.length - 1].durationMinutes = Math.max(
      3,
      45 - running
    );
  }

  const st = raw.student ?? {};
  const tc = raw.teacher ?? {};

  return {
    lessonPlan: {
      tenBaiHoc: cleanStr(lp.tenBaiHoc, 'Bài học chuẩn Công văn 5512'),
      monHoc: cleanStr(lp.monHoc, 'Tin học'),
      lop: cleanStr(lp.lop, '10'),
      boSach: cleanStr(lp.boSach, 'Chương trình GDPT 2018'),
      thoiLuongPhut: 45,
      mucTieu: {
        kienThuc: cleanStrList(lp.mucTieu?.kienThuc, ['Trình bày được nội dung trọng tâm bài học.']),
        nangLuc: {
          nangLucChung: cleanStrList(lp.mucTieu?.nangLuc?.nangLucChung, [
            'Năng lực tự chủ, tự học và hợp tác nhóm.',
          ]),
          nangLucDacThu: cleanStrList(lp.mucTieu?.nangLuc?.nangLucDacThu, [
            'Vận dụng kiến thức môn học giải quyết vấn đề thực tiễn.',
          ]),
        },
        phamChat: cleanStrList(lp.mucTieu?.phamChat, [
          'Chăm chỉ, trách nhiệm và trung thực trong học tập.',
        ]),
      },
      thietBiDayHoc: {
        giaoVien: cleanStrList(lp.thietBiDayHoc?.giaoVien, [
          'Máy tính, máy chiếu, kế hoạch bài dạy và phiếu học tập.',
        ]),
        hocSinh: cleanStrList(lp.thietBiDayHoc?.hocSinh, [
          'Sách giáo khoa, vở ghi và thiết bị thực hành.',
        ]),
      },
      tienTrinhDayHoc: normalizedActivities,
    },
    student: {
      summary: cleanStr(st.summary, 'Tóm tắt trọng tâm bài học và hướng dẫn tự học.'),
      videoScenes: Array.isArray(st.videoScenes)
        ? st.videoScenes.map((sc: any, i: number) => ({
            id: cleanStr(sc?.id, `scene-${i + 1}`),
            title: cleanStr(sc?.title, `Phân cảnh ${i + 1}`),
            durationSeconds:
              typeof sc?.durationSeconds === 'number' && sc.durationSeconds >= 5
                ? Math.round(sc.durationSeconds)
                : 12,
            narrationText: cleanStr(sc?.narrationText, ''),
            visualHeadline: cleanStr(sc?.visualHeadline, `Nội dung ${i + 1}`),
            visualPoints: cleanStrList(sc?.visualPoints, ['Nội dung trọng tâm']),
            codeSnippet:
              typeof sc?.codeSnippet === 'string' ? sc.codeSnippet.trim() : undefined,
          }))
        : [],
      diagramTitle: cleanStr(st.diagramTitle, 'Sơ đồ tiến trình khái niệm'),
      diagramSubtitle: cleanStr(
        st.diagramSubtitle,
        'Nhấp vào từng nút trên sơ đồ để xem mô tả chi tiết.'
      ),
      diagramNodes: Array.isArray(st.diagramNodes)
        ? st.diagramNodes.map((n: any, i: number) => ({
            id: cleanStr(n?.id, `node-${i + 1}`),
            label: cleanStr(n?.label, `Bước ${i + 1}`),
            role: cleanStr(n?.role, 'Thành phần'),
            description: cleanStr(n?.description, ''),
            exampleCode:
              typeof n?.exampleCode === 'string' ? n.exampleCode.trim() : undefined,
          }))
        : [],
      pythonLabs: Array.isArray(st.pythonLabs)
        ? st.pythonLabs.map((lab: any, i: number) => ({
            id: cleanStr(lab?.id, `study-${i + 1}`),
            title: cleanStr(lab?.title, `Nhiệm vụ tự học ${i + 1}`),
            prompt: cleanStr(lab?.prompt, ''),
            starterCode: typeof lab?.starterCode === 'string' ? cleanStr(lab.starterCode, '') : '',
            sampleInput: typeof lab?.sampleInput === 'string' ? lab.sampleInput : '',
            expectedHint: cleanStr(lab?.expectedHint, ''),
            sampleSolution: typeof lab?.sampleSolution === 'string' ? cleanStr(lab.sampleSolution, '') : '',
          }))
        : [],
      quiz: Array.isArray(st.quiz)
        ? st.quiz.map((q: any, i: number) => {
            const opts = cleanStrList(q?.options, [
              'Phương án A',
              'Phương án B',
              'Phương án C',
              'Phương án D',
            ]).slice(0, 4);
            while (opts.length < 4) opts.push(`Phương án ${opts.length + 1}`);
            const rawIdx = typeof q?.correctIndex === 'number' ? q.correctIndex : 0;
            const safeIdx = rawIdx >= 0 && rawIdx < opts.length ? rawIdx : 0;
            return {
              id: cleanStr(q?.id, `q-${i + 1}`),
              question: cleanStr(q?.question, `Câu hỏi ${i + 1}`),
              options: opts,
              correctIndex: safeIdx,
              hint: cleanStr(q?.hint, 'Hãy đọc lại phần kiến thức trọng tâm để chọn đáp án đúng.'),
              explanation: cleanStr(q?.explanation, ''),
            };
          })
        : [],
    },
    teacher: {
      sgvSolutions: Array.isArray(tc.sgvSolutions)
        ? tc.sgvSolutions.map((s: any) => ({
            activityTitle: cleanStr(s?.activityTitle, 'Hướng dẫn giải'),
            prompt: cleanStr(s?.prompt, ''),
            detailedSolution: cleanStr(s?.detailedSolution, ''),
            gradingTip: cleanStr(s?.gradingTip, ''),
          }))
        : [],
      timeAllocation:
        Array.isArray(tc.timeAllocation) && tc.timeAllocation.length === 4
          ? tc.timeAllocation.map((t: any, i: number) => ({
              phase: cleanStr(t?.phase, normalizedActivities[i].title),
              minutes:
                typeof t?.minutes === 'number' && t.minutes > 0
                  ? Math.round(t.minutes)
                  : normalizedActivities[i].durationMinutes,
              teacherAction: cleanStr(t?.teacherAction, ''),
              studentAction: cleanStr(t?.studentAction, ''),
            }))
          : normalizedActivities.map((act, i) => ({
              phase: `Hoạt động ${i + 1}: ${act.title}`,
              minutes: act.durationMinutes,
              teacherAction: act.toChucThucHien.chuyenGiaoNhiemVu,
              studentAction: act.toChucThucHien.thucHienNhiemVu,
            })),
      pedagogicalNotes: Array.isArray(tc.pedagogicalNotes)
        ? tc.pedagogicalNotes.map((n: any) => ({
            topic: cleanStr(n?.topic, 'Lưu ý giảng dạy'),
            commonMistake: cleanStr(n?.commonMistake, ''),
            teacherGuidance: cleanStr(n?.teacherGuidance, ''),
          }))
        : [],
      rubric: Array.isArray(tc.rubric)
        ? tc.rubric.map((r: any) => ({
            criterion: cleanStr(r?.criterion, 'Tiêu chí đánh giá'),
            weightPercent:
              typeof r?.weightPercent === 'number' && r.weightPercent > 0
                ? Math.round(r.weightPercent)
                : 25,
            excellent: cleanStr(r?.excellent, ''),
            good: cleanStr(r?.good, ''),
            pass: cleanStr(r?.pass, ''),
            needsWork: cleanStr(r?.needsWork, ''),
          }))
        : [],
    },
  };
}
