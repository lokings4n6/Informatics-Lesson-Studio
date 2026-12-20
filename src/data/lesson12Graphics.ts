import { GeneratedLessonBundle } from '../types/lesson';

export const LESSON_12_GRAPHICS_ID = 'pdf-tin-hoc-10-bai-12-phan-mem-thiet-ke-do-hoa';

export const LESSON_12_GRAPHICS: GeneratedLessonBundle = {
  id: LESSON_12_GRAPHICS_ID,
  createdAt: '2026-12-20T08:38:28.000Z',
  sourceTitle: 'SGK Tin học 10 KNTT – Bài 12: Phần mềm thiết kế đồ hoạ (tr. 63–68).pdf',
  sourceType: 'pdf',
  lessonPlan: {
    tenBaiHoc: 'Bài 12: Phần mềm thiết kế đồ hoạ',
    monHoc: 'Tin học',
    lop: '10',
    boSach: 'Kết nối tri thức với cuộc sống',
    thoiLuongPhut: 45,
    mucTieu: {
      kienThuc: [
        'Biết được khái niệm thiết kế đồ hoạ (graphic design) và vai trò của thiết kế đồ hoạ trong truyền thông bằng hình ảnh.',
        'Phân biệt được hai loại đồ hoạ cơ bản: đồ hoạ điểm ảnh (bitmap) và đồ hoạ vectơ (vector) theo 5 tiêu chí (cấu tạo, ứng dụng, khi phóng to, kích thước tệp, khả năng chuyển đổi).',
        'Nhận biết được hai nhóm phần mềm đồ hoạ (phần mềm vectơ như Inkscape, CorelDRAW, Adobe Illustrator và phần mềm bitmap như GIMP, Adobe Photoshop) cùng các thành phần chính trên giao diện Inkscape.',
        'Sử dụng được các chức năng cơ bản của Inkscape để tạo đối tượng hình khối, sắp xếp thứ tự lớp, tô màu (Fill Color / Stroke Color), sao chép, xoay và lưu tệp đồ hoạ vectơ (.svg).',
      ],
      nangLuc: {
        nangLucChung: [
          'Năng lực tự chủ và tự học: Chủ động quan sát giao diện Inkscape, đọc hướng dẫn SGK để tự hoàn thành sản phẩm vẽ hình đơn giản.',
          'Năng lực giao tiếp và hợp tác: Thảo luận nhóm đôi khi so sánh ảnh chụp (bitmap) và hình vẽ vectơ, chia sẻ cách sắp xếp lớp đối tượng trong bài vẽ.',
          'Năng lực giải quyết vấn đề và sáng tạo: Lựa chọn đúng loại đồ hoạ, phần mềm phù hợp và phối hợp các hình khối cơ bản để thiết kế bông hoa, Quốc kì Việt Nam.',
        ],
        nangLucDacThu: [
          'NLa (Sử dụng và quản lí các phương tiện công nghệ thông tin): Cài đặt, mở và thao tác thành thạo các thanh công cụ cơ bản trên phần mềm miễn phí Inkscape.',
          'NLc (Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin): Thiết kế được hình ảnh vectơ đơn giản đáp ứng đúng tỉ lệ, màu sắc và thứ tự lớp.',
        ],
      },
      phamChat: [
        'Chăm chỉ: Kiên trì thực hành căn chỉnh, sao chép, xoay đối tượng và hoàn thiện sản phẩm đồ hoạ đúng yêu cầu.',
        'Trách nhiệm: Sử dụng phần mềm mã nguồn mở hợp pháp (Inkscape, GIMP), tuân thủ quy định an toàn phòng máy.',
        'Trung thực: Tự giác thực hiện sản phẩm thực hành cá nhân, đánh giá khách quan bài làm của mình và của bạn.',
      ],
    },
    thietBiDayHoc: {
      giaoVien: [
        'Máy tính kết nối máy chiếu hoặc màn hình tương tác, cài đặt sẵn phần mềm Inkscape (khuyến nghị bản 1.0 trở lên, miễn phí).',
        'Bộ hình ảnh minh hoạ SGK: Hình 12.1a–b (ảnh chụp và hình vẽ hoa sao nhái), Hình 12.2 (phóng to kiểm chứng bitmap và vectơ), Hình 12.3 (giao diện Inkscape 1.0.1).',
        'Phiếu học tập số 1 (bảng so sánh đồ hoạ điểm ảnh và đồ hoạ vectơ) và bài tập tương tác/rubric đánh giá thực hành.',
      ],
      hocSinh: [
        'Sách giáo khoa Tin học 10 – Kết nối tri thức với cuộc sống (Chủ đề 4 – Bài 12, trang 63–68).',
        'Máy tính thực hành có cài đặt phần mềm Inkscape và vở ghi chép.',
      ],
    },
    tienTrinhDayHoc: [
      {
        id: 'khoi_dong',
        title: 'Khởi động: So sánh giữa ảnh chụp và hình vẽ phần mềm',
        durationMinutes: 5,
        mucTieu: [
          'Tạo hứng thú và giúp học sinh bước đầu nhận ra sự khác biệt về màu sắc, độ nét và chi tiết giữa ảnh chụp và hình vẽ bằng phần mềm.',
        ],
        noiDung:
          'Giáo viên trình chiếu Hình 12.1a (ảnh chụp hoa sao nhái tím) và Hình 12.1b (hình vẽ hoa sao nhái bằng phần mềm). Học sinh quan sát và trả lời yêu cầu Hoạt động 1: nhận xét về màu sắc, độ nét và sự đa dạng chi tiết của hai hình.',
        sanPham:
          'Ý kiến nhận xét ban đầu của học sinh: ảnh chụp chân thực, nhiều chi tiết chuyển sắc nhưng có thể nhòe khi phóng to; hình vẽ gồm các mảng khối đơn giản, ít màu nhưng sắc nét.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên chiếu Hình 12.1a và 12.1b lên màn hình, nêu câu hỏi Hoạt động 1 (tr. 63 SGK): "Em hãy quan sát hai hình và đưa ra nhận xét về màu sắc, độ nét và sự đa dạng các chi tiết của mỗi hình?"',
          thucHienNhiemVu:
            'Học sinh quan sát trực quan trong 1 phút, suy nghĩ cá nhân và trao đổi nhanh với bạn cùng bàn.',
          baoCaoThaoLuan:
            'Giáo viên mời 2 học sinh nêu nhận xét; các học sinh khác lắng nghe và bổ sung điểm khác biệt về nền, cánh hoa và độ sắc nét của đường viền.',
          ketLuanNhanDinh:
            'Giáo viên nhận xét, sau đó phóng to một phần của hai hình (Hình 12.2) để làm rõ hiện tượng vỡ hạt ở ảnh chụp và giữ nguyên độ nét ở hình vẽ vectơ, dẫn dắt vào Bài 12: Phần mềm thiết kế đồ hoạ.',
        },
      },
      {
        id: 'hinh_thanh_kien_thuc',
        title: 'Hình thành kiến thức mới: Đồ hoạ điểm ảnh, vectơ & Giao diện Inkscape',
        durationMinutes: 17,
        mucTieu: [
          'Trình bày được khái niệm thiết kế đồ hoạ và phân biệt chính xác đồ hoạ điểm ảnh (bitmap) với đồ hoạ vectơ (vector).',
          'Kể tên được các phần mềm đồ hoạ tiêu biểu (Inkscape, GIMP, Photoshop, Illustrator, CorelDRAW) và nhận diện đúng các vùng trên giao diện Inkscape.',
          'Hiểu nguyên tắc thứ tự lớp đối tượng, thao tác tạo mới (Ctrl + N), lưu tệp (.svg / Ctrl + S) và phân biệt màu tô (Fill) với màu vẽ (Stroke).',
        ],
        noiDung:
          'Nhiệm vụ 1 (Mục 1): Đọc bảng so sánh bitmap – vectơ (tr. 64 SGK) và hoàn thành Phiếu học tập số 1. Nhiệm vụ 2 (Mục 2 – Hoạt động 2): Chọn phần mềm giúp Minh thiết kế logo CLB bóng đá và khám phá 6 thành phần chính trên giao diện Inkscape (Hình 12.3). Nhiệm vụ 3 (Mục 3 – Hoạt động 3): Phân tích bài toán sắp xếp quả dưa hấu và quả cam để hiểu thứ tự lớp đối tượng và cách dùng Fill/Stroke Color.',
        sanPham:
          'Phiếu học tập số 1 đã điền đầy đủ 5 tiêu chí; câu trả lời chính xác cho Hoạt động 2, Hoạt động 3 và ghi chép vở về 6 vùng giao diện Inkscape cùng phím tắt Ctrl + N, Ctrl + S, Shift + nháy màu.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên chia lớp thành các nhóm đôi, giao lần lượt 3 nhiệm vụ: (1) Đọc mục 1 (tr. 63–64) hoàn thành bảng so sánh và trả lời câu hỏi vì sao logo nên dùng đồ hoạ vectơ; (2) Quan sát Hình 12.3 (tr. 65) chỉ tên các thành phần giao diện Inkscape; (3) Thảo luận Hoạt động 3 (tr. 66) xếp quả dưa hấu và quả cam theo 4 tình huống che khuất.',
          thucHienNhiemVu:
            'Học sinh đọc SGK, thảo luận nhóm đôi để điền phiếu học tập, quan sát thao tác mẫu của giáo viên trên phần mềm Inkscape (vẽ hình chữ nhật, hình tròn, đổi lớp, nhấn giữ Shift khi chọn màu viền).',
          baoCaoThaoLuan:
            'Đại diện 2 nhóm trình bày tiêu chí phân biệt bitmap/vectơ và chọn phần mềm thiết kế bộ nhận diện (bút, sổ, danh thiếp, túi giấy → Inkscape); 1 học sinh lên chỉ trực tiếp trên máy chiếu vị trí Hộp công cụ, Thanh điều khiển thuộc tính, Vùng làm việc, Trang in và Bảng màu.',
          ketLuanNhanDinh:
            'Giáo viên chuẩn hoá kiến thức trọng tâm: (1) Bitmap tạo bởi pixel, dễ vỡ khi phóng to; vectơ định nghĩa bằng phương trình toán học, không vỡ hình khi co giãn. (2) Inkscape miễn phí, chuyên thiết kế vectơ và lưu tệp .svg. (3) Đối tượng vẽ trước nằm lớp dưới, vẽ sau nằm lớp trên; nháy màu để tô Fill Color, giữ Shift + nháy màu để chọn Stroke Color.',
        },
      },
      {
        id: 'luyen_tap',
        title: 'Luyện tập: Thực hành vẽ bông hoa & Quốc kì Việt Nam trên Inkscape',
        durationMinutes: 15,
        mucTieu: [
          'Sử dụng thành thạo công cụ vẽ hình tròn/elip, hình ngôi sao/đa giác, hình chữ nhật và công cụ chọn Select (co giãn, xoay, đổi thứ tự lớp).',
          'Vận dụng được thao tác Duplicate, căn chỉnh Corners = 5, Spoke ratio = 0.4 và trả lời đúng các câu hỏi Luyện tập SGK.',
        ],
        noiDung:
          'Học sinh thực hành 2 nhiệm vụ trong SGK (tr. 67–68): (1) Nhiệm vụ 1 – Vẽ bông hoa từ hình tròn và các hình elip (sử dụng Duplicate và nháy lần 2 công cụ Select để xoay cánh hoa); (2) Nhiệm vụ 2 – Vẽ Quốc kì Việt Nam đúng tỉ lệ 2:3 với ngôi sao 5 cánh màu vàng (Corners = 5, Spoke ratio = 0.4) nằm trên hình chữ nhật đỏ. Kết hợp giải nhanh 2 câu hỏi Luyện tập (tr. 68) và 5 câu trắc nghiệm.',
        sanPham:
          'Tệp .svg gồm hình bông hoa nhiều cánh cân đối và hình Quốc kì Việt Nam đúng tỉ lệ, màu sắc, thứ tự lớp; kết quả trả lời câu hỏi Luyện tập chính xác.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên hướng dẫn mẫu nhanh thao tác Duplicate và đưa hình chữ nhật xuống lớp dưới (Lower selection to bottom), sau đó giao học sinh thực hành Nhiệm vụ 1 và Nhiệm vụ 2 trên máy trong 11 phút; 4 phút cuối chữa câu hỏi Luyện tập tr. 68.',
          thucHienNhiemVu:
            'Học sinh thực hiện trên Inkscape: vẽ đài hoa/cánh hoa, nhân bản và xoay đều quanh tâm; vẽ ngôi sao 5 cánh vàng và nền đỏ tỉ lệ 2:3, đưa nền đỏ xuống lớp dưới để lộ ngôi sao; lưu tệp dưới định dạng .svg.',
          baoCaoThaoLuan:
            'Giáo viên mời 2 học sinh trình chiếu màn hình sản phẩm, chia sẻ thao tác nháy chuột lần 1 (phóng to/thu nhỏ) và lần 2 (xoay) trên công cụ Select; cả lớp đối chiếu đáp án câu Luyện tập 1 (hình tròn có màu tô cam, màu viền đỏ) và câu 2 (C. Hộp công cụ).',
          ketLuanNhanDinh:
            'Giáo viên nhận xét ưu điểm và lỗi thường gặp (quên chỉnh tỉ lệ 2:3, quên đưa nền đỏ xuống lớp dưới, nhầm màu tô và màu viền), nhấn mạnh lưu đúng đuôi .svg để có thể phóng to in ấn tuỳ ý.',
        },
      },
      {
        id: 'van_dung',
        title: 'Vận dụng: Thiết kế quốc kì các nước & Hình con vật bằng hình khối cơ bản',
        durationMinutes: 8,
        mucTieu: [
          'Vận dụng tổng hợp kiến thức vẽ hình khối, tô màu, sao chép và sắp xếp lớp để tạo sản phẩm đồ hoạ sáng tạo từ thực tiễn.',
        ],
        noiDung:
          'Học sinh chọn thực hiện 1 trong 2 yêu cầu phần Vận dụng (tr. 68 SGK): (1) Thiết kế quốc kì một trong các nước Thái Lan, Lào, Myanmar hoặc Anh; hoặc (2) Vẽ hình con chó / con hươu từ các hình khối cơ bản (hình chữ nhật, hình tròn, elip, tam giác).',
        sanPham:
          'Tệp thiết kế vectơ (.svg) hoàn chỉnh lưu đúng tên lớp – họ tên, đảm bảo bố cục hài hoà, sắc nét và đúng thứ tự lớp.',
        toChucThucHien: {
          chuyenGiaoNhiemVu:
            'Giáo viên chiếu hình mẫu quốc kì Thái Lan, Lào, Myanmar, Anh và hình chú chó/hươu (tr. 68), hướng dẫn học sinh phân tích hình phức tạp thành các hình học cơ bản trước khi bắt tay vẽ.',
          thucHienNhiemVu:
            'Học sinh lập phác thảo nhanh lớp nền – lớp giữa – lớp trên trên vở, bắt đầu dựng khung hình chính trên Inkscape và hoàn thiện phần chi tiết ở nhà nếu chưa kịp hết giờ.',
          baoCaoThaoLuan:
            'Đại diện 1–2 học sinh giới thiệu ý tưởng phân tách hình khối và thứ tự lớp của quốc kì/con vật đã chọn.',
          ketLuanNhanDinh:
            'Giáo viên tổng kết bài học, nhắc học sinh ôn lại bảng so sánh bitmap – vectơ, nộp tệp .svg hoàn thiện ở buổi sau và xem trước Bài 13 (Bổ sung các đối tượng đồ hoạ).',
        },
      },
    ],
  },
  student: {
    summary:
      'Phân biệt rõ đồ hoạ điểm ảnh (bitmap) và đồ hoạ vectơ (vector), làm chủ 6 khu vực trên giao diện Inkscape miễn phí, và nắm vững nguyên tắc thứ tự lớp, tô màu nền/viền để tự tay vẽ bông hoa và Quốc kì Việt Nam.',
    videoScenes: [
      {
        id: 'scene-1',
        title: '01. Đồ hoạ điểm ảnh (Bitmap) và Vectơ (Vector)',
        durationSeconds: 15,
        narrationText:
          'Thiết kế đồ hoạ kết hợp hình ảnh, chữ viết và ý tưởng để truyền tải thông điệp. Ảnh bitmap được tạo từ các điểm ảnh nhỏ nên phóng to dễ bị vỡ hạt, còn ảnh vectơ được mô tả bằng phương trình toán học nên co giãn bao nhiêu vẫn sắc nét.',
        visualHeadline: 'Bitmap (Pixel) vs Vectơ (Phương trình toán)',
        visualPoints: [
          'Bitmap: chân thực, nhiều sắc màu, phóng to bị nhòe/vỡ (Photoshop, GIMP)',
          'Vectơ: co giãn không vỡ hình, tệp gọn, hợp vẽ logo & in ấn (Inkscape)',
          'Dễ chuyển vectơ sang bitmap, nhưng khó ngược lại giữ nguyên chất lượng',
        ],
        codeSnippet: 'Ví dụ thực tế:\n• Ảnh chụp hoa sao nhái → Bitmap (dễ vỡ khi phóng to)\n• Logo CLB, biển quảng cáo → Vectơ (luôn sắc nét)',
      },
      {
        id: 'scene-2',
        title: '02. Làm quen giao diện Inkscape',
        durationSeconds: 15,
        narrationText:
          'Inkscape là phần mềm thiết kế đồ hoạ vectơ miễn phí. Giao diện gồm thanh bảng chọn, hộp công cụ bên trái, thanh điều khiển thuộc tính phía trên, vùng làm việc có trang in ở giữa, bảng màu phía dưới và thanh trạng thái.',
        visualHeadline: '6 khu vực chính trên Inkscape 1.0',
        visualPoints: [
          'Hộp công cụ (Tool box): vẽ hình, chọn Select, bút vẽ, văn bản',
          'Vùng làm việc (Canvas): vẽ được ở toàn bộ nền trắng; in trong Trang in',
          'Bảng màu (Color Palette): nháy tô Fill; giữ Shift + nháy tô viền Stroke',
        ],
        codeSnippet: 'Phím tắt cần nhớ:\n• Ctrl + N: Tạo tệp vẽ mới\n• Ctrl + S: Lưu tệp đồ hoạ (.svg)',
      },
      {
        id: 'scene-3',
        title: '03. Thứ tự lớp & Mẹo vẽ Quốc kì Việt Nam',
        durationSeconds: 16,
        narrationText:
          'Trong Inkscape, đối tượng vẽ trước nằm ở lớp dưới, đối tượng vẽ sau nằm ở lớp trên. Khi vẽ Quốc kì Việt Nam, nếu vẽ ngôi sao vàng trước rồi vẽ hình chữ nhật đỏ sau, bạn cần đưa hình chữ nhật xuống lớp dưới để ngôi sao nổi lên trên.',
        visualHeadline: 'Sắp xếp thứ tự lớp & Xoay hình',
        visualPoints: [
          'Ngôi sao 5 cánh: Corners = 5, Spoke ratio = 0.4, màu vàng',
          'Hình chữ nhật đỏ tỉ lệ 2:3 → đưa xuống lớp dưới ngôi sao',
          'Công cụ Select: nháy 1 lần để co giãn, nháy 2 lần để xoay đối tượng',
        ],
        codeSnippet: 'Mẹo tránh nhầm khi vẽ:\n• Nháy thường trên bảng màu = Tô nền (Fill)\n• Giữ Shift + nháy = Tô viền (Stroke)',
      },
    ],
    diagramTitle: 'Quy trình 4 bước thiết kế hình vectơ trong Inkscape',
    diagramSubtitle: 'Nhấp vào từng bước trong sơ đồ để xem thao tác và phím tắt tương ứng.',
    diagramNodes: [
      {
        id: 'node-tool',
        label: '1. Chọn công cụ',
        role: 'Hộp công cụ (Tool box)',
        description:
          'Chọn hình cơ bản (vuông/chữ nhật, tròn/elip, đa giác/ngôi sao), bút vẽ hoặc công cụ văn bản ở cột bên trái.',
        exampleCode: 'Mở rộng thông số trên Thanh điều khiển thuộc tính:\n• Ngôi sao 5 cánh: Corners = 5, Spoke ratio = 0.4',
      },
      {
        id: 'node-draw',
        label: '2. Vẽ & Điều chỉnh',
        role: 'Vùng làm việc (Canvas)',
        description:
          'Kéo thả để vẽ đối tượng ở bất kỳ đâu trên vùng làm việc. Dùng Select nháy lần 1 để co giãn, lần 2 để xoay.',
        exampleCode: 'Nhân bản nhanh: chuột phải → Duplicate\nĐưa xuống lớp dưới: Lower selection to bottom',
      },
      {
        id: 'node-color',
        label: '3. Tô màu & Viền',
        role: 'Bảng màu (Color Palette)',
        description:
          'Nháy chọn màu để đặt màu tô (Fill Color); giữ phím Shift rồi nháy chọn màu để đặt màu đường viền (Stroke Color).',
        exampleCode: 'Fill Color: nháy chuột trái vào màu\nStroke Color: giữ Shift + nháy chuột trái',
      },
      {
        id: 'node-save',
        label: '4. Lưu tệp SVG',
        role: 'File / Save (Ctrl + S)',
        description:
          'Lưu sản phẩm vectơ dưới phần mở rộng .svg để giữ nguyên độ sắc nét và dễ dàng mở lại chỉnh sửa sau này.',
        exampleCode: 'Lưu ý: Tệp .svg phóng to in ấn kích thước nào cũng không bị vỡ hình như ảnh chụp.',
      },
    ],
    pythonLabs: [
      {
        id: 'study-bitmap-vector',
        title: 'Phân biệt nhanh Bitmap và Vectơ qua tình huống thực tế',
        prompt:
          'Bạn Minh muốn thiết kế logo cho câu lạc bộ bóng đá của trường để in lên cả áo đấu, huy hiệu nhỏ lẫn băng rôn lớn. Theo em, Minh nên chọn loại đồ hoạ nào và phần mềm miễn phí nào? Giải thích ngắn gọn vì sao.',
        starterCode:
          'Tiêu chí đối chiếu (tr. 64 SGK):\n• Đồ hoạ điểm ảnh (bitmap): cấu tạo từ điểm ảnh (pixel), phóng to dễ bị nhòe/vỡ.\n• Đồ hoạ vectơ (vector): xác định bằng phương trình toán học, co giãn không vỡ hình.',
        sampleInput: '',
        expectedHint: 'Hãy nghĩ đến yêu cầu quan trọng nhất của logo: phải in rõ nét ở nhiều kích thước khác nhau từ nhỏ đến lớn.',
        sampleSolution:
          'Minh nên chọn đồ hoạ vectơ và sử dụng phần mềm miễn phí Inkscape.\nLý do:\n1. Logo giữ nguyên độ sắc nét khi phóng to in băng rôn hoặc thu nhỏ in huy hiệu.\n2. Kích thước tệp gọn nhẹ, không tăng theo kích thước bản in.\n3. Dễ dàng chuyển đổi sang ảnh bitmap (.png) khi cần đăng lên mạng xã hội.',
      },
      {
        id: 'study-layers-colors',
        title: 'Xác định thứ tự lớp & màu sắc khi vẽ Quốc kì Việt Nam',
        prompt:
          'Khi thực hành trên Inkscape, một bạn vẽ ngôi sao 5 cánh màu vàng trước, sau đó vẽ hình chữ nhật đỏ tỉ lệ 2:3 phủ lên giữa màn hình. Chuyện gì sẽ xảy ra với ngôi sao và bạn cần thực hiện thao tác nào để khắc phục?',
        starterCode:
          'Quy tắc lớp (tr. 66 SGK): Đối tượng vẽ trước nằm ở lớp dưới, đối tượng vẽ sau nằm ở lớp trên.\nThông số sao chuẩn (tr. 68 SGK): Corners = 5, Spoke ratio = 0.4.',
        sampleInput: '',
        expectedHint: 'Đối tượng vẽ sau sẽ che khuất đối tượng vẽ trước. Hãy tìm nút hạ lớp đối tượng trên Thanh điều khiển thuộc tính.',
        sampleSolution:
          '• Hiện tượng: Hình chữ nhật đỏ vẽ sau nên nằm ở lớp trên và che khuất ngôi sao vàng.\n• Cách khắc phục: Chọn công cụ Select → nháy vào hình chữ nhật đỏ → bấm nút "Lower selection to bottom" trên Thanh điều khiển thuộc tính để đưa nền đỏ xuống lớp dưới, ngôi sao vàng sẽ nổi lên trên.',
      },
      {
        id: 'study-apply-design',
        title: 'Luyện tập phân tích hình khối (Bài Vận dụng tr. 68 SGK)',
        prompt:
          'Quan sát Quốc kì Thái Lan, Lào, Myanmar, Anh hoặc hình chú chó / chú hươu ở trang 68 SGK. Hãy chọn 1 hình và liệt kê các hình khối cơ bản, màu nền/viền cùng thứ tự lớp từ dưới lên trên trước khi vẽ.',
        starterCode:
          'Ví dụ mẫu với Quốc kì Lào:\n• Lớp 1 (dưới cùng): Hình chữ nhật nền xanh dương.\n• Lớp 2 (giữa): Dải chữ nhật ngang màu đỏ phía trên và dưới (hoặc 1 hình chữ nhật đỏ lớn ở giữa).\n• Lớp 3 (trên cùng): Hình tròn trắng ở chính giữa.',
        sampleInput: '',
        expectedHint: 'Hãy luôn tách một hình phức tạp thành: (1) Khung nền lớn nhất → (2) Các dải/mảng phụ → (3) Chi tiết nhỏ nổi lên trên cùng.',
        sampleSolution:
          'Gợi ý phân tích Quốc kì Myanmar:\n• Lớp 1 (nền): 3 dải hình chữ nhật ngang bằng nhau theo thứ tự màu vàng – xanh lá – đỏ.\n• Lớp 2 (trên cùng): 1 ngôi sao 5 cánh màu trắng (Corners = 5, Spoke ratio = 0.4) căn chính giữa.\n\nGợi ý phân tích chú chó: ghép từ hình vuông/chữ nhật (đầu, thân, chân), hình tròn/elip (mắt, mũi) và tam giác (tai) rồi chỉnh màu tô Fill / bỏ viền thừa.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Tại sao khi thiết kế logo, người ta thường chọn đồ hoạ vectơ thay vì đồ hoạ điểm ảnh?',
        options: [
          'Vì đồ hoạ vectơ chụp lại cảnh vật chân thực hơn máy ảnh',
          'Vì đồ hoạ vectơ có thể co giãn, phóng to tuỳ ý mà không bị vỡ hình và giữ tệp gọn nhẹ',
          'Vì đồ hoạ vectơ chỉ dùng được trên điện thoại',
          'Vì đồ hoạ điểm ảnh không thể lưu trên máy tính',
        ],
        correctIndex: 1,
        hint: 'Gợi ý: Logo cần in được cả trên danh thiếp nhỏ lẫn biển quảng cáo cỡ lớn.',
        explanation:
          'Đồ hoạ vectơ được định nghĩa bằng phương trình toán học nên khi phóng to hay thu nhỏ đều giữ nguyên độ sắc nét và không làm tăng dung lượng tệp.',
      },
      {
        id: 'q2',
        question: 'Cần thiết kế một bộ sản phẩm bút, sổ, danh thiếp, bì thư, túi giấy. Em nên chọn phần mềm nào?',
        options: ['Photoshop', 'Inkscape', 'Paint', 'Notepad'],
        correctIndex: 1,
        hint: 'Gợi ý: Xem lại câu hỏi 1 trang 66 SGK — bộ nhận diện in ấn đa kích thước phù hợp phần mềm vectơ.',
        explanation:
          'Inkscape là phần mềm thiết kế đồ hoạ vectơ miễn phí, rất phù hợp để tạo logo và các sản phẩm cần in ở nhiều kích thước khác nhau.',
      },
      {
        id: 'q3',
        question: 'Trên màn hình làm việc của Inkscape, em có thể vẽ hình vào đâu?',
        options: [
          'Chỉ trong khu vực trang in',
          'Toàn bộ vùng làm việc (Canvas)',
          'Chỉ trên thanh bảng chọn',
          'Chỉ trên bảng màu',
        ],
        correctIndex: 1,
        hint: 'Gợi ý: Trang in chỉ quy định phần nội dung sẽ được xuất ra khi in sản phẩm.',
        explanation:
          'Em có thể vẽ và sắp xếp các đối tượng ở toàn bộ vùng làm việc nền trắng; phần trang in chỉ giới hạn khu vực tương ứng kích thước giấy khi in.',
      },
      {
        id: 'q4',
        question:
          'Sau khi vẽ hình tròn và chọn lần lượt màu đỏ, đỏ đậm, cam trên bảng màu rồi giữ phím Shift nháy vào màu đỏ, hình tròn sẽ có màu gì?',
        options: [
          'Tô màu đỏ, viền màu cam',
          'Tô màu cam, viền màu đỏ',
          'Tô màu đỏ đậm, viền màu trắng',
          'Cả màu tô và màu viền đều màu đỏ đậm',
        ],
        correctIndex: 1,
        hint: 'Gợi ý: Nháy chuột bình thường đổi màu tô (Fill), lần chọn cuối cùng là màu cam. Giữ Shift khi nháy màu sẽ đổi màu viền (Stroke).',
        explanation:
          'Màu tô (Fill Color) nhận lần chọn cuối cùng là cam; thao tác giữ Shift rồi nháy màu đỏ thiết lập màu đường viền (Stroke Color) là đỏ.',
      },
      {
        id: 'q5',
        question: 'Thanh công cụ nào được sử dụng nhiều nhất trong Inkscape để khởi tạo và chỉnh sửa đối tượng?',
        options: [
          'Bảng màu',
          'Thanh thiết lập chế độ kết dính',
          'Thanh điều khiển thuộc tính',
          'Hộp công cụ (Tool box)',
        ],
        correctIndex: 3,
        hint: 'Gợi ý: Đây là thanh dọc bên trái chứa các công cụ Select, vẽ hình vuông, hình tròn, ngôi sao, bút vẽ và văn bản.',
        explanation:
          'Hộp công cụ (Tool box) chứa các công cụ làm việc chính, cơ bản nhất của Inkscape để tạo và biến đổi đối tượng đồ hoạ.',
      },
    ],
  },
  teacher: {
    sgvSolutions: [
      {
        activityTitle: 'Hoạt động 1 & Câu hỏi trang 64 SGK',
        prompt: '1) Ảnh chụp là loại đồ hoạ nào? 2) Tại sao dùng đồ hoạ vectơ phù hợp hơn khi thiết kế logo?',
        detailedSolution:
          '1) Ảnh chụp (như Hình 12.1a) là đồ hoạ điểm ảnh (bitmap), được cấu tạo từ hàng nghìn/triệu pixel với màu sắc liền mạch, chân thực.\n2) Logo thường cần in ấn ở rất nhiều kích thước (danh thiếp, đồng phục, băng rôn, biển quảng cáo). Đồ hoạ vectơ được định nghĩa bằng phương trình toán học nên có thể co giãn tuỳ ý mà không bị vỡ hình, kích thước tệp gọn và dễ chuyển sang bitmap khi cần.',
        gradingTip: 'Học sinh nêu đúng 2 ý: không vỡ nét khi phóng to và phù hợp nhiều kích thước in ấn là đạt trọn điểm.',
      },
      {
        activityTitle: 'Hoạt động 2 & Câu hỏi trang 66 SGK',
        prompt: '1) Bộ sản phẩm bút, sổ, danh thiếp, bì thư, túi giấy dùng phần mềm nào? 2) Vẽ hình vào đâu trong Inkscape?',
        detailedSolution:
          '1) Chọn B. Inkscape (phần mềm vectơ miễn phí chuyên thiết kế logo và ấn phẩm đa kích thước).\n2) Chọn A. Toàn bộ vùng làm việc (Canvas). Trang in chỉ là khung tham chiếu cho phần xuất ra máy in.',
        gradingTip: 'Lưu ý sửa ngay thói quen một số học sinh nghĩ vẽ ra ngoài khung trang in là bị lỗi hoặc mất hình.',
      },
      {
        activityTitle: 'Hoạt động 3 (Trang 66 SGK – Thứ tự lớp)',
        prompt: 'Xếp quả dưa hấu và quả cam để: a) Thấy đủ cả hai; b) Chỉ thấy dưa hấu; c) Đủ cam, khuất một phần dưa; d) Đủ dưa, khuất một phần cam.',
        detailedSolution:
          'a) Đặt hai quả cạnh nhau không chồng lấn.\nb) Đặt quả cam ở phía sau (lớp dưới) quả dưa hấu vì dưa hấu lớn hơn.\nc) Đặt quả cam ở phía trước (lớp trên) và chồng một phần lên quả dưa hấu.\nd) Đặt quả dưa hấu ở phía trước (lớp trên) và chồng một phần lên quả cam.',
        gradingTip: 'Liên hệ trực tiếp với nguyên tắc Z-order trong Inkscape: đối tượng vẽ trước nằm lớp dưới, vẽ sau nằm lớp trên.',
      },
      {
        activityTitle: 'Câu hỏi trang 67 & Luyện tập trang 68 SGK',
        prompt: 'Câu hỏi tr. 67 (thanh công cụ dùng nhiều nhất); Luyện tập 1 (màu hình tròn); Luyện tập 2 (đổi ngôi sao thành khối lập phương).',
        detailedSolution:
          '• Trang 67: D. Hộp công cụ (Tool box).\n• Luyện tập 1 (tr. 68): Khi nháy liên tiếp đỏ → đỏ đậm → cam, màu tô (Fill Color) được cập nhật theo lần chọn cuối cùng là MÀU CAM. Sau đó giữ Shift + nháy đỏ sẽ đặt màu viền (Stroke Color) là MÀU ĐỎ. Kết quả: Hình tròn nền cam, đường viền đỏ.\n• Luyện tập 2 (tr. 68): C. Hộp công cụ (dùng công cụ Create 3D boxes hoặc các công cụ hình cơ bản trong Tool box).',
        gradingTip: 'Cho học sinh thực hành kiểm chứng ngay trên Inkscape để ghi nhớ phím Shift dùng cho màu viền.',
      },
      {
        activityTitle: 'Thực hành & Vận dụng (Trang 67–68 SGK)',
        prompt: 'Hướng dẫn chấm Nhiệm vụ 1 (Bông hoa), Nhiệm vụ 2 (Quốc kì Việt Nam) và Vận dụng (Quốc kì các nước / Con vật).',
        detailedSolution:
          '• Nhiệm vụ 1: Vẽ hình tròn làm đài hoa, vẽ 1 hình elip làm cánh hoa, nháy chuột phải → Duplicate để nhân bản; dùng Select nháy 2 lần hiện mũi tên xoay để xếp đều cánh quanh tâm.\n• Nhiệm vụ 2: Vẽ ngôi sao 5 cánh (Corners = 5, Spoke ratio = 0.4, Fill vàng). Vẽ hình chữ nhật tỉ lệ 2:3 (Fill đỏ). Dùng nút Lower selection to bottom trên Thanh điều khiển thuộc tính để đưa hình chữ nhật xuống dưới ngôi sao.\n• Vận dụng: Khuyến khích tách hình phức tạp (quốc kì Anh, Thái Lan, Lào, Myanmar hoặc hình chú chó/hươu) thành từng lớp chữ nhật/tam giác/tròn đơn giản.',
        gradingTip: 'Ưu tiên đánh giá đúng tỉ lệ 2:3, đúng màu sắc không có viền thừa và biết lưu tệp đúng định dạng .svg.',
      },
    ],
    timeAllocation: [
      {
        phase: 'Hoạt động 1: Khởi động',
        minutes: 5,
        teacherAction: 'Chiếu Hình 12.1a–b và Hình 12.2 phóng to, đặt câu hỏi so sánh nhanh.',
        studentAction: 'Quan sát, nêu nhận xét về màu sắc, độ nét và hiện tượng vỡ hạt.',
      },
      {
        phase: 'Hoạt động 2: Hình thành kiến thức',
        minutes: 17,
        teacherAction: 'Tổ chức bảng so sánh bitmap–vectơ, giới thiệu 6 vùng giao diện Inkscape, minh hoạ lớp và Fill/Stroke.',
        studentAction: 'Hoàn thành Phiếu học tập 1, thảo luận Hoạt động 2–3 và ghi nhớ phím tắt.',
      },
      {
        phase: 'Hoạt động 3: Luyện tập & Thực hành',
        minutes: 15,
        teacherAction: 'Làm mẫu Duplicate, xoay Select, hạ lớp nền đỏ; hỗ trợ học sinh tại máy và chữa Luyện tập tr. 68.',
        studentAction: 'Vẽ bông hoa, Quốc kì Việt Nam tỉ lệ 2:3, lưu tệp .svg và trả lời câu hỏi.',
      },
      {
        phase: 'Hoạt động 4: Vận dụng & Dặn dò',
        minutes: 8,
        teacherAction: 'Gợi ý tách lớp vẽ quốc kì các nước/con vật, nhận xét và dặn chuẩn bị Bài 13.',
        studentAction: 'Phác thảo & bắt đầu dựng sản phẩm sáng tạo bằng các hình khối cơ bản.',
      },
    ],
    pedagogicalNotes: [
      {
        topic: 'Nhầm thao tác tô màu nền (Fill) và màu viền (Stroke)',
        commonMistake:
          'Học sinh chỉ nháy chuột trái vào bảng màu khi muốn đổi màu viền, dẫn đến hình bị mất màu tô ban đầu.',
        teacherGuidance:
          'Viết ngắn gọn lên góc bảng: "Nháy thường = Tô nền (Fill) · Shift + Nháy = Tô viền (Stroke)" và hướng dẫn xem ô Fill/Stroke ở góc dưới bên trái Thanh trạng thái.',
      },
      {
        topic: 'Ngôi sao bị che khuất khi vẽ Quốc kì Việt Nam',
        commonMistake:
          'Học sinh vẽ ngôi sao trước, sau đó vẽ hình chữ nhật đỏ phủ lên trên và tưởng mình đã làm mất ngôi sao.',
        teacherGuidance:
          'Biến đây thành tình huống học tập trực quan: dùng ngay nút "Lower selection to bottom" trên Thanh điều khiển thuộc tính để cứu ngôi sao hiện lại.',
      },
      {
        topic: 'Không tìm thấy chế độ xoay hình (Rotate)',
        commonMistake:
          'Học sinh giữ nguyên chế độ chọn lần 1 nên chỉ kéo giãn hình thay vì xoay cánh hoa.',
        teacherGuidance:
          'Nhấn mạnh sự khác nhau giữa hình dạng mũi tên khi nháy lần 1 (mũi tên thẳng/chéo – co giãn) và nháy lần 2 (mũi tên cong ở 4 góc – xoay).',
      },
    ],
    rubric: [
      {
        criterion: 'Phân biệt đồ hoạ bitmap – vectơ & giao diện Inkscape',
        weightPercent: 25,
        excellent: 'Trình bày chính xác 5 tiêu chí so sánh, chọn đúng phần mềm cho từng tình huống và gọi đúng 6 vùng giao diện.',
        good: 'Phân biệt rõ bitmap và vectơ, nhớ đúng các thanh công cụ chính của Inkscape.',
        pass: 'Nêu được sự khác nhau cơ bản khi phóng to ảnh bitmap và ảnh vectơ.',
        needsWork: 'Chưa phân biệt được khi nào nên dùng đồ hoạ vectơ hoặc bitmap.',
      },
      {
        criterion: 'Kỹ năng thao tác vẽ & sắp xếp lớp (Nhiệm vụ 1 & 2)',
        weightPercent: 30,
        excellent: 'Vẽ bông hoa cân đối và Quốc kì đúng tỉ lệ 2:3, màu chuẩn, không thừa viền, đưa nền xuống dưới nhanh.',
        good: 'Hoàn thành cả 2 hình đúng cấu trúc, biết dùng Duplicate và xoay đối tượng.',
        pass: 'Vẽ được các hình cơ bản và tô màu tô (Fill) theo hướng dẫn.',
        needsWork: 'Còn lúng túng khi chọn đối tượng, chưa xếp đúng thứ tự lớp.',
      },
      {
        criterion: 'Sản phẩm Vận dụng sáng tạo & Lưu tệp .svg',
        weightPercent: 25,
        excellent: 'Hoàn thiện quốc kì/con vật hài hoà từ nhiều hình cơ bản, lưu đúng tệp .svg và giải thích được thứ tự lớp.',
        good: 'Dựng được khung hình chính rõ ràng, lưu đúng định dạng .svg.',
        pass: 'Tạo được ý tưởng cơ bản nhưng chưa hoàn chỉnh chi tiết.',
        needsWork: 'Chưa hoàn thành bản vẽ hoặc lưu sai định dạng.',
      },
      {
        criterion: 'Giải câu hỏi Luyện tập & Hợp tác nhóm',
        weightPercent: 20,
        excellent: 'Trả lời đúng 100% câu hỏi SGK & trắc nghiệm (5/5), tích cực hỗ trợ bạn cùng nhóm.',
        good: 'Đạt 4/5 câu trắc nghiệm và hoàn thành phiếu học tập đúng giờ.',
        pass: 'Đạt 3/5 câu trắc nghiệm, có tham gia thảo luận nhóm.',
        needsWork: 'Đạt dưới 3/5 câu trắc nghiệm hoặc chưa tập trung thực hành.',
      },
    ],
  },
};
