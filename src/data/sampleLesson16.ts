import { GeneratedLessonBundle } from '../types/lesson';

export const SAMPLE_LESSON_16_RAW_TEXT = `TIN HỌC 10 (KẾT NỐI TRI THỨC VỚI CUỘC SỐNG)
CHỦ ĐỀ 5: GIẢI QUYẾT VẤN ĐỀ VỚI SỰ TRỢ GIÚP CỦA MÁY TÍNH
BÀI 16: NGÔN NGỮ LẬP TRÌNH BẬC CAO VÀ PYTHON

1. Ngôn ngữ lập trình bậc cao:
- Máy tính chỉ hiểu trực tiếp ngôn ngữ máy (dãy bit 0 và 1).
- Ngôn ngữ lập trình bậc cao (như Python, C++, Java) sử dụng từ ngữ gần với ngôn ngữ tự nhiên (tiếng Anh) và kí hiệu toán học, giúp người lập trình dễ đọc, dễ viết, dễ bảo trì và không phụ thuộc vào phần cứng cụ thể.
- Chương trình viết bằng ngôn ngữ bậc cao cần được chương trình dịch (biên dịch hoặc thông dịch) chuyển sang ngôn ngữ máy để thực thi.

2. Ngôn ngữ lập trình Python:
- Python do Guido van Rossum phát triển năm 1991, có cú pháp ngắn gọn, dễ học, mã nguồn mở, thư viện phong phú.
- Python sử dụng chế độ thông dịch (interpreter): đọc và thực hiện từng dòng lệnh.
- Hai chế độ làm việc của môi trường Python (IDLE / Thonny / IDE):
  + Chế độ gõ lệnh trực tiếp (Interactive mode / Shell): có dấu nhắc >>>, thực hiện ngay từng câu lệnh.
  + Chế độ soạn thảo (Script mode): viết toàn bộ chương trình vào tệp .py, lưu lại và nhấn F5 (hoặc Run) để chạy.

3. Các lệnh cơ bản ban đầu:
- Lệnh print(...): đưa dữ liệu ra màn hình. Ví dụ: print("Xin chao Python") hoặc print(3 + 5).
- Phép toán cơ bản: + (cộng), - (trừ), * (nhân), / (chia thực), // (chia lấy nguyên), % (chia lấy dư), ** (lũy thừa).
- Chú thích (comment) bắt đầu bằng dấu #.

4. Câu hỏi & Bài tập:
- Vận dụng tính tổng, hiệu, diện tích hình chữ nhật, kiểm tra số chẵn lẻ hoặc dự đoán kết quả lệnh print().`;

export const SAMPLE_LESSON_16: GeneratedLessonBundle = {
  id: 'sample-tin-hoc-10-bai-16',
  createdAt: '2026-12-17T08:00:00.000Z',
  sourceTitle: 'Tin học 10 – Bài 16: Ngôn ngữ lập trình bậc cao và Python (Kết nối tri thức)',
  sourceType: 'sample',
  lessonPlan: {
    tenBaiHoc: 'Bài 16: Ngôn ngữ lập trình bậc cao và Python',
    monHoc: 'Tin học',
    lop: '10',
    boSach: 'Kết nối tri thức với cuộc sống',
    thoiLuongPhut: 45,
    mucTieu: {
      kienThuc: [
        'Nhận biết được khái niệm và ưu điểm của ngôn ngữ lập trình bậc cao so với ngôn ngữ máy và hợp ngữ.',
        'Trình bày được vai trò của chương trình dịch (biên dịch và thông dịch) khi thực thi chương trình.',
        'Biết được đặc điểm nổi bật của ngôn ngữ lập trình Python và phân biệt được hai chế độ làm việc: gõ lệnh trực tiếp (Interactive) và soạn thảo chương trình (Script).',
        'Viết và chạy được các câu lệnh Python đầu tiên với hàm print() và các phép toán số học cơ bản.',
      ],
      nangLuc: {
        nangLucChung: [
          'Năng lực tự chủ và tự học: Chủ động khám phá giao diện môi trường lập trình Python và tự sửa các lỗi cú pháp đơn giản.',
          'Năng lực giao tiếp và hợp tác: Thảo luận nhóm đôi để so sánh các đoạn mã nguồn và giải thích kết quả đầu ra.',
          'Năng lực giải quyết vấn đề và sáng tạo: Diễn đạt bài toán tính toán thực tế thành câu lệnh Python ngắn gọn.',
        ],
        nangLucDacThu: [
          'NLa (Sử dụng và quản lí các phương tiện công nghệ thông tin): Thao tác thành thạo trên môi trường lập trình Python ở cả hai chế độ.',
          'NLc (Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin): Viết được chương trình đơn giản giải các bài toán tính toán cơ bản.',
        ],
      },
      phamChat: [
        'Chăm chỉ: Kiên trì thực hành gõ lệnh, thử nghiệm và rà soát lỗi chính tả trong câu lệnh.',
        'Trách nhiệm: Tuân thủ quy tắc an toàn phòng máy và hoàn thành nhiệm vụ nhóm đúng thời gian.',
        'Trung thực: Tự đánh giá đúng kết quả bài thực hành và trung thực khi kiểm tra chéo với bạn.',
      ],
    },
    thietBiDayHoc: {
      giaoVien: [
        'Máy tính kết nối máy chiếu / màn hình tương tác, cài đặt sẵn Python 3 (IDLE hoặc Thonny) và trình mô phỏng Python.',
        'Phiếu học tập số 1 (so sánh ngôn ngữ máy và ngôn ngữ bậc cao) và Phiếu học tập số 2 (dự đoán kết quả phép toán Python).',
        'Bộ câu hỏi trắc nghiệm tương tác và bảng rubric đánh giá thực hành.',
      ],
      hocSinh: [
        'Sách giáo khoa Tin học 10 – Kết nối tri thức với cuộc sống (Bài 16).',
        'Vở ghi chép, máy tính thực hành (theo cá nhân hoặc nhóm đôi) có môi trường Python hoặc sandbox trực tuyến.',
      ],
    },
    tienTrinhDayHoc: [
      {
        id: 'khoi_dong',
        title: 'Khởi động: Từ ngôn ngữ tự nhiên đến lệnh cho máy tính',
        durationMinutes: 6,
        mucTieu: [
          'Tạo hứng thú và giúp học sinh nhận ra sự khác biệt giữa dãy bit máy tính hiểu và câu lệnh dễ hiểu cho con người.',
        ],
        noiDung:
          'Giáo viên chiếu hai đoạn lệnh cùng thực hiện phép tính 12 + 8: một đoạn là mã nhị phân 8-bit và một đoạn là lệnh print(12 + 8) trong Python. Học sinh quan sát và trả lời câu hỏi gợi mở.',
        sanPham:
          'Câu trả lời ban đầu của học sinh về lý do cần một ngôn ngữ trung gian gần với ngôn ngữ con người để viết phần mềm.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên trình chiếu hai mẫu biểu diễn phép tính trên màn hình và nêu câu hỏi: "Nếu phải viết một phần mềm quản lý thư viện dài hàng nghìn dòng, em chọn cách viết nào? Vì sao?"',
          thucHienNhiemVu:
            'Học sinh quan sát trong 1 phút, suy nghĩ cá nhân và trao đổi nhanh với bạn cùng bàn.',
          baoCaoThaoLuan:
            'Giáo viên mời 2–3 học sinh phát biểu ý kiến; các học sinh khác nhận xét, bổ sung.',
          ketLuanNhanDinh:
            'Giáo viên tổng hợp: Máy tính chỉ hiểu trực tiếp ngôn ngữ máy (0 và 1), nhưng con người cần ngôn ngữ lập trình bậc cao như Python để viết nhanh, dễ hiểu và ít sai sót. Dẫn dắt vào Bài 16.',
        },
      },
      {
        id: 'hinh_thanh_kien_thuc',
        title: 'Hình thành kiến thức mới: Ngôn ngữ bậc cao & Môi trường Python',
        durationMinutes: 18,
        mucTieu: [
          'Hiểu khái niệm ngôn ngữ lập trình bậc cao và cơ chế chuyển đổi sang ngôn ngữ máy.',
          'Phân biệt được hai chế độ làm việc của Python: chế độ gõ lệnh trực tiếp và chế độ soạn thảo.',
        ],
        noiDung:
          'Nhiệm vụ 1: Tìm hiểu ngôn ngữ bậc cao và chương trình dịch (thông dịch vs biên dịch). Nhiệm vụ 2: Khám phá Python và thực hành phân biệt Interactive mode (>>>) với Script mode (.py).',
        sanPham:
          'Nội dung hoàn thành Phiếu học tập số 1 và kết quả chạy thử nghiệm 2 chế độ trên màn hình thực hành.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên chia lớp thành các nhóm đôi, yêu cầu đọc mục 1 và mục 2 SGK trong 5 phút để hoàn thành Phiếu học tập số 1 về ưu điểm của ngôn ngữ bậc cao và cách dùng 2 chế độ của Python.',
          thucHienNhiemVu:
            'Học sinh đọc SGK, thảo luận nhóm đôi, ghi câu trả lời vào phiếu và mở môi trường Python quan sát dấu nhắc >>> cùng cửa sổ soạn thảo tệp mới.',
          baoCaoThaoLuan:
            'Đại diện 2 nhóm trình bày kết quả Phiếu học tập số 1; 1 nhóm thực hành chiếu trực tiếp thao tác gõ lệnh print("Chao mung den voi Python!") ở hai chế độ.',
          ketLuanNhanDinh:
            'Giáo viên chuẩn hóa kiến thức: Python là ngôn ngữ bậc cao phổ biến, chạy theo cơ chế thông dịch từng dòng. Chế độ trực tiếp phù hợp thử nhanh phép tính/lệnh đơn; chế độ soạn thảo dùng để lưu trữ và chạy chương trình hoàn chỉnh.',
        },
      },
      {
        id: 'luyen_tap',
        title: 'Luyện tập: Viết lệnh Python với print() và phép toán số học',
        durationMinutes: 13,
        mucTieu: [
          'Vận dụng đúng cú pháp lệnh print(), các phép toán +, -, *, /, //, %, ** và quy tắc viết chuỗi trong Python.',
        ],
        noiDung:
          'Học sinh thực hành 3 bài tập trên sandbox Python: (1) In thông điệp giới thiệu bản thân; (2) Tính chu vi, diện tích hình chữ nhật; (3) Phân biệt phép chia /, // và %.',
        sanPham:
          'Các đoạn mã Python chạy không lỗi trên máy tính/sandbox và kết quả hiển thị chính xác theo yêu cầu.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên giao 3 bài tập thực hành trên hệ thống Học sinh (kèm bộ câu hỏi trắc nghiệm củng cố 5 câu). Yêu cầu học sinh tự viết mã, chạy thử và giải thích kết quả.',
          thucHienNhiemVu:
            'Học sinh làm việc cá nhân trên máy, thử nghiệm thay đổi giá trị đầu vào và sửa lỗi cú pháp nếu có (thiếu dấu ngoặc, thiếu dấu nháy kép).',
          baoCaoThaoLuan:
            'Giáo viên mời 2 học sinh đọc kết quả của phép tính 17 // 5 và 17 % 5, đồng thời chia sẻ lỗi cú pháp thường gặp khi mới viết lệnh print().',
          ketLuanNhanDinh:
            'Giáo viên nhận xét bài làm, nhấn mạnh sự khác nhau giữa chia thực (/), chia lấy nguyên (//) và chia lấy dư (%) cùng cách dùng dấu # để viết chú thích.',
        },
      },
      {
        id: 'van_dung',
        title: 'Vận dụng: Giải bài toán thực tiễn bằng chương trình Python',
        durationMinutes: 8,
        mucTieu: [
          'Vận dụng kiến thức vừa học để viết một chương trình hoàn chỉnh giải quyết tình huống tính tiền điện hoặc đổi đơn vị thời gian.',
        ],
        noiDung:
          'Bài toán thực tế: Nhập tổng số giây t (ví dụ 3665 giây), viết chương trình Python quy đổi ra giờ, phút, giây tương ứng bằng các phép toán // và %.',
        sanPham:
          'Tệp chương trình Python (hoặc bài nộp trên sandbox) tính đúng giờ, phút, giây và có dòng chú thích giải thích thuật toán.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên nêu bài toán quy đổi số giây sang giờ : phút : giây và yêu cầu học sinh viết chương trình ở chế độ soạn thảo (Script mode).',
          thucHienNhiemVu:
            'Học sinh phân tích công thức chia nguyên và chia dư, viết mã nguồn và kiểm thử với giá trị 3665 giây (kết quả kỳ vọng: 1 giờ 1 phút 5 giây).',
          baoCaoThaoLuan:
            'Một học sinh trình bày cách dùng // 3600 và % 3600 trên bảng/máy chiếu; cả lớp đối chiếu với kết quả chạy thử của mình.',
          ketLuanNhanDinh:
            'Giáo viên tổng kết bài học, khen ngợi các nhóm hoàn thành nhanh, giao nhiệm vụ về nhà ôn tập lại các phép toán và chuẩn bị trước Bài 17 (Biến và lệnh gán).',
        },
      },
    ],
  },
  student: {
    summary:
      'Khám phá lý do Python trở thành ngôn ngữ lập trình bậc cao phổ biến nhất hiện nay, hiểu cách máy tính thông dịch câu lệnh và tự tay chạy những dòng code Python đầu tiên ngay trong môi trường thực hành an toàn.',
    bannerImageUrl: '/src/assets/images/lesson_python_banner_1797561982788.jpg',
    videoScenes: [
      {
        id: 'scene-1',
        title: '01. Vì sao cần ngôn ngữ lập trình bậc cao?',
        durationSeconds: 14,
        narrationText:
          'Máy tính chỉ hiểu trực tiếp ngôn ngữ máy gồm các dãy bit không và một rất khó nhớ. Ngôn ngữ lập trình bậc cao ra đời giúp con người viết lệnh gần với tiếng Anh và ký hiệu toán học quen thuộc.',
        visualHeadline: 'Từ dãy bit 0-1 đến câu lệnh tự nhiên',
        visualPoints: [
          'Ngôn ngữ máy: 10110000 01100001 (khó đọc, phụ thuộc phần cứng)',
          'Ngôn ngữ bậc cao: print(12 + 8) (dễ hiểu, chạy đa nền tảng)',
          'Chương trình dịch chuyển đổi mã nguồn sang ngôn ngữ máy',
        ],
        codeSnippet: '# Con người dễ đọc, máy vẫn thực thi được\nprint("Xin chao Tin hoc 10")',
      },
      {
        id: 'scene-2',
        title: '02. Python và hai chế độ làm việc',
        durationSeconds: 16,
        narrationText:
          'Python do Guido van Rossum phát triển từ năm một nghìn chín trăm chín mươi mốt. Khi mở Python, em có hai chế độ làm việc: chế độ gõ lệnh trực tiếp với dấu nhắc ba dấu lớn hơn để thử nhanh, và chế độ soạn thảo để lưu toàn bộ chương trình thành tệp chấm p y.',
        visualHeadline: 'Interactive Mode (>>>) vs Script Mode (.py)',
        visualPoints: [
          'Interactive Mode: gõ 1 dòng, nhấn Enter xem kết quả ngay',
          'Script Mode: viết nhiều dòng, lưu tệp .py, nhấn F5 để chạy',
          'Cơ chế thông dịch (Interpreter): kiểm tra và chạy từng dòng lệnh',
        ],
        codeSnippet: '>>> 2 ** 10\n1024\n# Hoặc lưu vào tệp chuongtrinh.py',
      },
      {
        id: 'scene-3',
        title: '03. Hàm print() và các phép toán Python',
        durationSeconds: 16,
        narrationText:
          'Hàm print giúp hiển thị văn bản hoặc kết quả phép tính ra màn hình. Hãy chú ý sự khác nhau giữa phép chia thực một dấu gạch chéo, phép chia lấy phần nguyên hai dấu gạch chéo, và phép chia lấy số dư bằng dấu phần trăm.',
        visualHeadline: 'Phân biệt /, // và % trong Python',
        visualPoints: [
          '17 / 5  -> 3.4  (chia thực)',
          '17 // 5 -> 3    (chia lấy phần nguyên)',
          '17 % 5  -> 2    (chia lấy phần dư)',
        ],
        codeSnippet: 'print("Chia nguyen:", 17 // 5)\nprint("Chia du:", 17 % 5)',
      },
    ],
    diagramTitle: 'Luồng xử lý chương trình Python',
    diagramSubtitle: 'Nhấp vào từng khối trong sơ đồ SVG để xem vai trò và ví dụ minh họa.',
    diagramNodes: [
      {
        id: 'node-source',
        label: '1. Mã nguồn Python',
        role: 'Tệp .py hoặc lệnh trực tiếp',
        description:
          'Người lập trình viết các câu lệnh gần với ngôn ngữ tự nhiên và ký hiệu toán học.',
        exampleCode: 'chieu_dai = 12\nchieu_rong = 5\nprint(chieu_dai * chieu_rong)',
      },
      {
        id: 'node-interpreter',
        label: '2. Trình thông dịch',
        role: 'Python Interpreter',
        description:
          'Đọc tuần tự từng dòng lệnh, kiểm tra lỗi cú pháp và chuyển sang mã máy để CPU thực hiện ngay.',
        exampleCode: '# Nếu sai cú pháp -> báo SyntaxError ngay dòng lỗi',
      },
      {
        id: 'node-cpu',
        label: '3. Thực thi phần cứng',
        role: 'CPU & Bộ nhớ',
        description:
          'Bộ xử lý thực hiện các phép tính nhị phân 0 và 1 tương ứng mà lập trình viên không cần viết bit thủ công.',
        exampleCode: '01100001 00101011 -> Tính toán 12 * 5 = 60',
      },
      {
        id: 'node-output',
        label: '4. Kết quả đầu ra',
        role: 'Màn hình / Tệp',
        description:
          'Hàm print() hiển thị kết quả đã định dạng rõ ràng cho người dùng cuối.',
        exampleCode: 'Kết quả trên màn hình: 60',
      },
    ],
    pythonLabs: [
      {
        id: 'lab-1',
        title: 'Bài 1: Chào Python & Biểu thức đầu tiên',
        prompt:
          'Hãy dùng lệnh print() để in ra tên môn học và tính giá trị biểu thức (25 + 15) * 2.',
        starterCode:
          '# Bài thực hành 1: Lệnh print() cơ bản\nprint("Xin chao Python - Tin hoc 10!")\nprint("Ket qua bieu thuc:", (25 + 15) * 2)\n',
        sampleInput: '',
        expectedHint: 'Dùng print("...", biểu_thức) để in đồng thời chữ và số.',
        sampleSolution:
          'print("Xin chao Python - Tin hoc 10!")\nprint("Ket qua bieu thuc:", (25 + 15) * 2)',
      },
      {
        id: 'lab-2',
        title: 'Bài 2: Phân biệt chia thực (/), chia nguyên (//) và chia dư (%)',
        prompt:
          'Cho tổng số 47 quyển vở chia đều cho 6 bạn. Tính xem mỗi bạn được mấy quyển (chia nguyên) và còn dư mấy quyển (chia dư).',
        starterCode:
          'tong_vo = 47\nso_ban = 6\nmoi_ban = tong_vo // so_ban\ncon_du = tong_vo % so_ban\nprint("Moi ban duoc:", moi_ban, "quyen")\nprint("Con du:", con_du, "quyen")\n',
        sampleInput: '',
        expectedHint: 'Phép // lấy thương nguyên, phép % lấy phần dư.',
        sampleSolution:
          'tong_vo = 47\nso_ban = 6\nprint("Moi ban:", tong_vo // so_ban)\nprint("Con du:", tong_vo % so_ban)',
      },
      {
        id: 'lab-3',
        title: 'Bài 3 (Vận dụng): Quy đổi giây sang Giờ - Phút - Giây',
        prompt:
          'Nhập tổng số giây từ ô Dữ liệu đầu vào (mặc định 3665), đổi ra giờ, phút và giây còn lại.',
        starterCode:
          'tong_giay = int(input("Nhap tong so giay: "))\ngio = tong_giay // 3600\nphut = (tong_giay % 3600) // 60\ngiay = tong_giay % 60\nprint(f"{tong_giay} giay = {gio} gio {phut} phut {giay} giay")\n',
        sampleInput: '3665',
        expectedHint: '1 giờ = 3600 giây. Phần dư sau khi chia 3600 tiếp tục chia nguyên cho 60 để ra phút.',
        sampleSolution:
          'tong_giay = int(input())\ngio = tong_giay // 3600\nphut = (tong_giay % 3600) // 60\ngiay = tong_giay % 60\nprint(gio, phut, giay)',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Ưu điểm lớn nhất của ngôn ngữ lập trình bậc cao như Python so với ngôn ngữ máy là gì?',
        options: [
          'Máy tính chạy trực tiếp không cần chương trình dịch',
          'Cú pháp gần với ngôn ngữ tự nhiên, dễ đọc, dễ viết và ít phụ thuộc phần cứng',
          'Chỉ dùng các ký hiệu nhị phân 0 và 1 để tiết kiệm bộ nhớ',
          'Chỉ chạy được trên một dòng lệnh duy nhất',
        ],
        correctIndex: 1,
        hint: 'Gợi ý: Hãy nghĩ xem tại sao lập trình viên ngày nay không còn phải ghi nhớ hàng loạt dãy số 0 và 1 như thế hệ máy tính đầu tiên.',
        explanation:
          'Ngôn ngữ lập trình bậc cao sử dụng từ ngữ tiếng Anh và ký hiệu toán học gần gũi với con người, giúp phát triển phần mềm nhanh và chạy được trên nhiều hệ thống nhờ chương trình dịch.',
      },
      {
        id: 'q2',
        question: 'Trong chế độ gõ lệnh trực tiếp (Interactive mode) của Python, dấu nhắc chờ lệnh mặc định là ký hiệu nào?',
        options: ['$', '>>>', '//', 'py>'],
        correctIndex: 1,
        hint: 'Gợi ý: Ký hiệu này gồm 3 dấu lớn hơn liên tiếp báo hiệu Python Shell đang sẵn sàng nhận từng lệnh.',
        explanation:
          'Dấu nhắc >>> xuất hiện trong cửa sổ Python Shell (Interactive mode), cho phép gõ từng câu lệnh và xem kết quả tức thì sau khi nhấn Enter.',
      },
      {
        id: 'q3',
        question: 'Kết quả của câu lệnh print(23 // 5, 23 % 5) trong Python là gì?',
        options: ['4.6 3', '4 3', '3 4', '4 0'],
        correctIndex: 1,
        hint: 'Gợi ý: 23 chia cho 5 được thương nguyên là bao nhiêu và còn dư mấy? Lưu ý // là chia lấy phần nguyên, % là chia lấy dư.',
        explanation:
          '23 = 5 * 4 + 3 nên 23 // 5 cho kết quả là 4 (thương nguyên) và 23 % 5 cho kết quả là 3 (số dư).',
      },
      {
        id: 'q4',
        question: 'Ký tự nào được dùng để bắt đầu một dòng chú thích (comment) trong Python?',
        options: ['//', '/*', '#', '--'],
        correctIndex: 2,
        hint: 'Gợi ý: Đây là ký tự dấu thăng thường thấy trên bàn phím số 3.',
        explanation:
          'Trong Python, mọi nội dung đứng sau ký tự # trên cùng một dòng đều được trình thông dịch bỏ qua, dùng để ghi chú giải thích mã nguồn.',
      },
      {
        id: 'q5',
        question: 'Để lưu trữ một chương trình Python dài nhiều dòng và chạy lại nhiều lần, em nên chọn cách nào?',
        options: [
          'Gõ từng dòng trong chế độ Interactive mode',
          'Soạn thảo trong chế độ Script mode, lưu thành tệp .py rồi chạy',
          'Viết thành tệp ảnh PNG rồi mở bằng trình duyệt',
          'Chỉ dùng máy tính bỏ túi',
        ],
        correctIndex: 1,
        hint: 'Gợi ý: Chế độ trực tiếp không lưu thành tệp chương trình để chạy lại hàng loạt câu lệnh.',
        explanation:
          'Chế độ soạn thảo (Script mode) cho phép viết, chỉnh sửa nhiều dòng lệnh, lưu thành tệp có phần mở rộng .py và thực thi toàn bộ chương trình.',
      },
    ],
  },
  teacher: {
    sgvSolutions: [
      {
        activityTitle: 'Hoạt động 1 – Câu hỏi Khởi động',
        prompt: 'Vì sao người lập trình ưu tiên dùng ngôn ngữ bậc cao thay cho mã máy nhị phân?',
        detailedSolution:
          'Ngôn ngữ máy gồm các chuỗi 0 và 1 rất dài, dễ nhầm lẫn khi nhập liệu và gắn chặt với kiến trúc từng bộ vi xử lý. Ngôn ngữ bậc cao sử dụng từ khóa tiếng Anh (print, if, for...) và biểu thức toán học thông thường nên tốc độ viết mã nhanh hơn nhiều lần, dễ bảo trì và có tính di động cao.',
        gradingTip: 'Học sinh chỉ cần nêu được ý "dễ đọc, dễ viết hơn 0 và 1" là đạt yêu cầu mở đầu.',
      },
      {
        activityTitle: 'Hoạt động 2 – Phiếu học tập số 1 (Phân biệt 2 chế độ Python)',
        prompt: 'So sánh mục đích sử dụng giữa Interactive mode và Script mode.',
        detailedSolution:
          '1) Interactive mode (dấu nhắc >>>): thực hiện ngay từng câu lệnh đơn lẻ sau khi nhấn Enter; thích hợp kiểm tra nhanh công thức, thử nghiệm cú pháp mới, không tự động lưu thành tệp chương trình.\n2) Script mode (tệp .py): dùng để soạn thảo chương trình gồm nhiều câu lệnh theo thuật toán, lưu trữ lâu dài và nhấn Run (F5) để thực thi toàn bộ.',
        gradingTip: 'Nhấn mạnh học sinh hay gõ nhầm cả đoạn chương trình dài vào cửa sổ >>> rồi không biết lưu lại.',
      },
      {
        activityTitle: 'Hoạt động 3 – Luyện tập phép toán Python',
        prompt: 'Tính giá trị: a) 17 / 5   b) 17 // 5   c) 17 % 5   d) 2 ** 4',
        detailedSolution:
          'a) 17 / 5 = 3.4 (kiểu float — phép chia luôn trả về số thực trong Python 3).\nb) 17 // 5 = 3 (chia lấy phần nguyên).\nc) 17 % 5 = 2 (chia lấy phần dư).\nd) 2 ** 4 = 16 (2 lũy thừa 4).',
        gradingTip: 'Lưu ý học sinh lớp 10 dễ nhầm toán tử lũy thừa là ^ (trong Python ^ là phép XOR nhị phân, lũy thừa phải dùng **).',
      },
      {
        activityTitle: 'Hoạt động 4 – Vận dụng (Quy đổi 3665 giây)',
        prompt: 'Viết chương trình đổi tổng số giây t sang giờ, phút, giây.',
        detailedSolution:
          't = int(input())\ngio = t // 3600\nphut = (t % 3600) // 60\ngiay = t % 60\nprint(gio, "giờ", phut, "phút", giay, "giây")\nVới t = 3665: gio = 3665 // 3600 = 1; phần dư = 65; phut = 65 // 60 = 1; giay = 65 % 60 = 5.',
        gradingTip: 'Khuyến khích học sinh thử nghiệm thêm các mốc biên như t = 59 hoặc t = 7200.',
      },
    ],
    timeAllocation: [
      {
        phase: 'Hoạt động 1: Khởi động',
        minutes: 6,
        teacherAction: 'Chiếu ví dụ đối chiếu mã nhị phân & Python, đặt câu hỏi nêu vấn đề.',
        studentAction: 'Quan sát, thảo luận nhanh nhóm đôi và nêu nhận xét ban đầu.',
      },
      {
        phase: 'Hoạt động 2: Hình thành kiến thức',
        minutes: 18,
        teacherAction: 'Tổ chức hoàn thành Phiếu học tập 1, làm mẫu 2 chế độ Python trên máy chiếu.',
        studentAction: 'Đọc SGK, phân biệt ngôn ngữ bậc cao/chương trình dịch và thao tác 2 chế độ.',
      },
      {
        phase: 'Hoạt động 3: Luyện tập',
        minutes: 13,
        teacherAction: 'Giao 3 bài lab thực hành & theo dõi hỗ trợ lỗi cú pháp tại máy.',
        studentAction: 'Thực hành viết lệnh print(), thử nghiệm /, //, % và làm 5 câu trắc nghiệm.',
      },
      {
        phase: 'Hoạt động 4: Vận dụng & Dặn dò',
        minutes: 8,
        teacherAction: 'Đặt bài toán quy đổi thời gian, gọi 1 HS chữa bài và tổng kết tiết học.',
        studentAction: 'Viết chương trình đổi giây ở chế độ soạn thảo, đối chiếu kết quả.',
      },
    ],
    pedagogicalNotes: [
      {
        topic: 'Nhầm lẫn dấu nháy và tiếng Việt có dấu',
        commonMistake:
          'Học sinh hay gõ thiếu dấu ngoặc đóng ) hoặc mở nháy kép " nhưng đóng nháy đơn \', hoặc quên bật bảng mã UTF-8 / gõ nhầm dấu phẩy tiếng Việt vào cú pháp.',
        teacherGuidance:
          'Hướng dẫn học sinh đọc thông báo lỗi SyntaxError (chú ý số dòng và dấu mũ ^) để tự tìm vị trí thiếu dấu ngoặc hoặc sai dấu nháy.',
      },
      {
        topic: 'Nhầm toán tử lũy thừa ^ và **',
        commonMistake:
          'Do thói quen viết toán học hoặc Excel, học sinh viết 2^3 để tính 8 nhưng trong Python kết quả lại ra 1.',
        teacherGuidance:
          'Cho học sinh chạy thử ngay print(2**3) và print(2^3) trong Interactive mode để tự ghi nhớ sự khác biệt.',
      },
      {
        topic: 'Phân hóa đối tượng học sinh',
        commonMistake:
          'Học sinh khá giỏi hoàn thành nhanh bài luyện tập dễ bị nhàn rỗi trong khi nhóm chậm hơn vẫn đang xử lý lỗi gõ phím.',
        teacherGuidance:
          'Giao thêm thử thách mở rộng bài Vận dụng (quy đổi thêm ngày nếu số giây >= 86400) cho nhóm hoàn thành sớm.',
      },
    ],
    rubric: [
      {
        criterion: 'Hiểu khái niệm ngôn ngữ bậc cao & 2 chế độ Python',
        weightPercent: 25,
        excellent: 'Giải thích rõ vai trò chương trình dịch và phân biệt chính xác cả 2 chế độ kèm ví dụ.',
        good: 'Nêu đúng khái niệm ngôn ngữ bậc cao và biết sử dụng 2 chế độ làm việc.',
        pass: 'Nhận biết được tên ngôn ngữ bậc cao và mở được môi trường gõ lệnh.',
        needsWork: 'Chưa phân biệt được ngôn ngữ máy và ngôn ngữ bậc cao.',
      },
      {
        criterion: 'Kỹ năng viết lệnh print() & phép toán số học',
        weightPercent: 35,
        excellent: 'Viết mã sạch, đúng cú pháp, phân biệt và sử dụng linh hoạt /, //, %, ** không lỗi.',
        good: 'Viết đúng câu lệnh print() và các phép toán cơ bản, còn 1 lỗi nhỏ tự sửa được.',
        pass: 'Chạy được lệnh print() đơn giản theo mẫu hướng dẫn.',
        needsWork: 'Còn sai cú pháp cơ bản (thiếu ngoặc, nhầm dấu nháy) chưa tự chạy được.',
      },
      {
        criterion: 'Giải quyết bài toán Vận dụng (quy đổi giây)',
        weightPercent: 25,
        excellent: 'Lập trình chính xác ở Script mode, có chú thích # rõ ràng và kiểm thử nhiều bộ dữ liệu.',
        good: 'Tính đúng giờ, phút, giây với dữ liệu chuẩn 3665.',
        pass: 'Viết đúng công thức tính giờ hoặc phút nhưng còn nhầm phần dư.',
        needsWork: 'Chưa xác định được công thức dùng // và %.',
      },
      {
        criterion: 'Thái độ hợp tác & hoàn thành trắc nghiệm',
        weightPercent: 15,
        excellent: 'Tích cực thảo luận nhóm, hỗ trợ bạn và đạt 5/5 câu trắc nghiệm.',
        good: 'Hoàn thành nhiệm vụ đúng giờ, đạt 4/5 câu trắc nghiệm.',
        pass: 'Tham gia thực hành đầy đủ, đạt từ 3/5 câu trắc nghiệm.',
        needsWork: 'Chưa tập trung thực hành hoặc đạt dưới 3/5 câu trắc nghiệm.',
      },
    ],
  },
};
