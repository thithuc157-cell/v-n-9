export interface AssessmentQuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  points: number;
  hintOnMiss: string;
}

export interface AssessmentPack {
  id: string;
  title: string;
  genreLabel: string;
  sourceCitation: string;
  excerptLines: string[];
  quizMaxScore: number;
  quizQuestions: AssessmentQuizItem[];
  readingQ1Label: string;
  readingQ1Prompt: string;
  readingQ1Hint: string;
  readingQ2Label: string;
  readingQ2Prompt: string;
  readingQ2Hint: string;
  essayLabel: string;
  essayPrompt: string;
  essayRevisionTips: string[];
}

export const ASSESSMENT_PACKS: AssessmentPack[] = [
  {
    id: 'de_anh_trang',
    title: 'Đề 01: Ánh trăng (Nguyễn Duy) — Thơ & Nghị luận',
    genreLabel: 'Thơ năm chữ · Ngoài SGK KNTT 9',
    sourceCitation: 'Nguyễn Duy, tập Ánh trăng, NXB Tác phẩm mới, 1984',
    excerptLines: [
      'Ngửa mặt lên nhìn mặt',
      'có cái gì rưng rưng',
      'như là đồng là bể',
      'như là sông là rừng',
      '',
      'Trăng cứ tròn vành vạnh',
      'kể chi người vô tình',
      'ánh trăng im phăng phắc',
      'đủ cho ta giật mình.',
    ],
    quizMaxScore: 5,
    quizQuestions: [
      {
        id: 'at-q1',
        prompt: 'Đoạn thơ trên được viết theo thể thơ nào?',
        options: ['Thơ năm chữ', 'Thơ bảy chữ', 'Thơ lục bát', 'Thơ tám chữ'],
        correctIndex: 0,
        points: 1,
        hintOnMiss: 'Em hãy đếm số tiếng trong từng dòng thơ: "Ngửa/mặt/lên/nhìn/mặt" có đúng 5 tiếng.',
      },
      {
        id: 'at-q2',
        prompt: 'Phương thức biểu đạt chính của đoạn thơ là gì?',
        options: ['Tự sự', 'Miêu tả', 'Biểu cảm', 'Nghị luận'],
        correctIndex: 2,
        points: 1,
        hintOnMiss: 'Đoạn thơ bộc lộ trực tiếp cảm xúc rưng rưng, thức tỉnh của nhân vật trữ tình nên phương thức chính là Biểu cảm.',
      },
      {
        id: 'at-q3',
        prompt: 'Hai câu "ánh trăng im phăng phắc / đủ cho ta giật mình" sử dụng biện pháp tu từ nào nổi bật?',
        options: ['So sánh', 'Nhân hóa', 'Nói quá', 'Đảo ngữ'],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Chú ý cụm "ánh trăng im phăng phắc": trăng mang thái độ im lặng như một con người biết nhìn lại quá khứ — đó là Nhân hóa.',
      },
      {
        id: 'at-q4',
        prompt: 'Cái "giật mình" của nhân vật trữ tình ở câu cuối mang ý nghĩa gì?',
        options: [
          'Sợ hãi khi đột ngột bị mất điện giữa thành phố',
          'Sự thức tỉnh lương tâm, tự trách mình đã vô tình lãng quên quá khứ nghĩa tình',
          'Ngạc nhiên vì vầng trăng sáng hơn thường ngày',
          'Tiếc nuối vì không kịp chụp ảnh kỉ niệm',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Cái "giật mình" ở đây không phải giật mình vật lý, mà là khoảnh khắc tự vấn lương tâm sâu sắc của con người.',
      },
      {
        id: 'at-q5',
        prompt: 'Từ láy "vành vạnh" gợi tả vẻ đẹp nào của hình ảnh vầng trăng?',
        options: [
          'Trăng mờ ảo sắp tắt sau mây',
          'Trăng tròn đầy, vẹn nguyên, tượng trưng cho quá khứ nghĩa tình không phai nhòa',
          'Trăng khuyết mang cảm giác cô đơn',
          'Trăng di chuyển rất nhanh trên bầu trời',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Từ láy "vành vạnh" gợi hình khối tròn đầy tuyệt đối, ẩn dụ cho ân tình quá khứ luôn vẹn nguyên thủy chung.',
      },
    ],
    readingQ1Label: 'Tự luận Đọc hiểu 1 (Thông hiểu)',
    readingQ1Prompt: 'Phân tích ngắn gọn (2–3 câu) tác dụng của biện pháp tu từ trong hai dòng thơ: "ánh trăng im phăng phắc / đủ cho ta giật mình".',
    readingQ1Hint: 'Gọi đúng tên biện pháp (nhân hóa), chỉ ra từ ngữ ("im phăng phắc") và nêu 2 tác dụng: làm hình ảnh giàu sức gợi cảm & khiến nhân vật tự vấn lương tâm sâu sắc.',
    readingQ2Label: 'Tự luận Đọc hiểu 2 (Vận dụng)',
    readingQ2Prompt: 'Từ đoạn thơ trên, em rút ra bài học cuộc sống nào ý nghĩa nhất cho bản thân (viết gọn 2–3 câu)?',
    readingQ2Hint: 'Nêu rõ thông điệp (sống biết ơn, trân trọng quá khứ và người thân) kèm 1 hành động cụ thể của em hôm nay.',
    essayLabel: 'Tự luận Viết ngắn (NLXH / Cảm thụ)',
    essayPrompt: 'Viết đoạn văn khoảng 120–180 chữ trình bày suy nghĩ của em về ý nghĩa của lòng biết ơn trong cuộc sống hiện nay (có ít nhất 01 dẫn chứng thực tế).',
    essayRevisionTips: [
      'Đảm bảo đúng hình thức 1 đoạn văn hoàn chỉnh, dùng ít nhất 2 từ nối chuyển ý (bởi vậy, tuy nhiên, không chỉ… mà còn…).',
      'Kiểm tra xem bài đã có ít nhất 01 dẫn chứng thực tế cụ thể chưa (gia đình, nhà trường hoặc cộng đồng).',
      'Tránh kể lể hoặc diễn xuôi lại câu thơ — hãy tập trung phân tích ý nghĩa và liên hệ hành động bản thân.',
    ],
  },
  {
    id: 'de_chiec_luoc_nga',
    title: 'Đề 02: Chiếc lược ngà (Nguyễn Quang Sáng) — Truyện ngắn',
    genreLabel: 'Truyện ngắn · Ngoài SGK KNTT 9',
    sourceCitation: 'Nguyễn Quang Sáng, tập Chiếc lược ngà, NXB Văn nghệ giải phóng, 1966',
    excerptLines: [
      'Con bé thấy lạ quá, nó chớp mắt nhìn tôi như muốn hỏi đó là ai, mặt nó bỗng tái đi, rồi vụt chạy và kêu thét lên: "Má! Má!". Còn anh, anh đứng sững lại đó, nhìn theo con, nỗi đau đớn khiến mặt anh sầm lại trông thật đáng thương và hai tay buông xuống như bị gãy.',
      '',
      'Thế rồi, trong ba ngày phép ngắn ngủi, anh càng vỗ về, bé Thu càng đẩy ra. Chỉ đến giây phút cuối cùng trước khi anh lên đường, tiếng "Ba!" vỡ òa trong nước mắt của con bé mới sưởi ấm cả khoảng sân nghèo.',
    ],
    quizMaxScore: 5,
    quizQuestions: [
      {
        id: 'cln-q1',
        prompt: 'Đoạn trích sử dụng ngôi kể thứ mấy?',
        options: ['Ngôi thứ nhất (người kể xưng "tôi")', 'Ngôi thứ hai', 'Ngôi thứ ba toàn tri', 'Không xác định được'],
        correctIndex: 0,
        points: 1,
        hintOnMiss: 'Trong đoạn văn xuất hiện đại từ xưng "tôi" (bác Ba — người chứng kiến câu chuyện), nên đây là ngôi kể thứ nhất.',
      },
      {
        id: 'cln-q2',
        prompt: 'Chi tiết "hai tay buông xuống như bị gãy" diễn tả điều gì ở người cha (ông Sáu)?',
        options: [
          'Ông vừa bị thương trên chiến trường trở về',
          'Nỗi hụt hẫng, đau đớn và bất lực tột cùng khi con không nhận mình',
          'Sự tức giận muốn mắng con bé',
          'Mệt mỏi vì đi đường xa',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Biện pháp so sánh "như bị gãy" thể hiện sự sụp đổ tinh thần đột ngột của người cha sau nhiều năm xa cách mong gặp con.',
      },
      {
        id: 'cln-q3',
        prompt: 'Vì sao bé Thu ban đầu nhất quyết không nhận ông Sáu là ba?',
        options: [
          'Vì em không thích người lớn trong nhà',
          'Vì vết thẹo dài trên mặt ông làm em không nhận ra người ba trong tấm ảnh cũ',
          'Vì má dặn không được nói chuyện với khách',
          'Vì em nhút nhát sợ người lạ',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Hãy nhớ lại sự kiện chính trong truyện: vết thẹo chiến tranh làm gương mặt ông Sáu khác với bức ảnh gia đình bé Thu vẫn giữ.',
      },
      {
        id: 'cln-q4',
        prompt: 'Chủ đề trung tâm nổi bật nhất qua đoạn trích là gì?',
        options: [
          'Ca ngợi vẻ đẹp thiên nhiên miền Nam',
          'Tình phụ tử sâu nặng, thiêng liêng vượt lên hoàn cảnh chiến tranh khốc liệt',
          'Cuộc sống sinh hoạt nơi thành thị',
          'Tình bạn nơi trường học',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Tất cả hành động, nước mắt của ông Sáu và tiếng "Ba!" vỡ òa đều hướng tới tình cảm cha con thiêng liêng.',
      },
      {
        id: 'cln-q5',
        prompt: 'Nghệ thuật miêu tả tâm lí nhân vật của Nguyễn Quang Sáng có đặc điểm nổi bật nào?',
        options: [
          'Dùng nhiều thuật ngữ khoa học khô khan',
          'Miêu tả tinh tế qua cử chỉ, ánh mắt, nét mặt và lời nói ngắn gọn giàu cảm xúc',
          'Chỉ kể lại sự việc mà không tả cảm xúc',
          'Sử dụng nhiều số liệu thống kê',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Chú ý các chi tiết "chớp mắt", "mặt tái đi", "đứng sững", "mặt sầm lại" — đó là nghệ thuật khắc họa tâm lí qua ngoại hình và cử chỉ.',
      },
    ],
    readingQ1Label: 'Tự luận Đọc hiểu 1 (Thông hiểu)',
    readingQ1Prompt: 'Nêu ý nghĩa của chi tiết tiếng gọi "Ba!" vỡ òa trong giây phút chia tay của bé Thu (2–3 câu).',
    readingQ1Hint: 'Gợi ý: Tiếng gọi đó thể hiện sự bùng nổ tình yêu thương cha mãnh liệt, hóa giải mọi hiểu lầm và khẳng định vết thẹo chiến tranh không thể chia cắt tình phụ tử.',
    readingQ2Label: 'Tự luận Đọc hiểu 2 (Vận dụng)',
    readingQ2Prompt: 'Qua đoạn trích, em hiểu thêm điều gì về trách nhiệm trân trọng tình cảm gia đình khi còn bên nhau (2–3 câu)?',
    readingQ2Hint: 'Liên hệ cách em bày tỏ tình yêu thương, sự lắng nghe và sẻ chia với cha mẹ hằng ngày.',
    essayLabel: 'Tự luận Viết ngắn (Phân tích nhân vật / NLXH)',
    essayPrompt: 'Viết đoạn văn khoảng 120–180 chữ phân tích tình cảm cha con sâu nặng qua đoạn trích Chiếc lược ngà (tránh kể lại lan man, tập trung vào chi tiết nghệ thuật đắt giá).',
    essayRevisionTips: [
      'Không tóm tắt lại cả câu chuyện: hãy chọn 1–2 chi tiết đắt giá ("hai tay buông xuống như bị gãy", tiếng gọi "Ba!") để phân tích sâu.',
      'Chèn từ nối tự nhiên giúp mạch đoạn trôi chảy (đặc biệt, qua đó, không chỉ dừng lại ở…).',
      'Đọc lại để sửa lỗi lặp từ "nhân vật", "ông Sáu" và kiểm tra dấu câu.',
    ],
  },
  {
    id: 'de_thien_nhien',
    title: 'Đề 03: Con người & Thiên nhiên — Văn bản nghị luận',
    genreLabel: 'Nghị luận xã hội · Ngoài SGK KNTT 9',
    sourceCitation: 'Bức thư của thủ lĩnh da đỏ Xi-át-tơn (1854), bản dịch trích tư liệu môi trường',
    excerptLines: [
      'Mỗi tấc đất là thiêng liêng đối với chúng tôi. Dòng nước óng ánh chảy trong các con sông và suối không chỉ là nước mà còn là máu của tổ tiên chúng tôi.',
      '',
      'Hãy nhớ rằng: Đất không thuộc về con người, mà con người thuộc về đất. Nếu con người nhổ nước bọt xuống đất, họ đang nhổ vào chính bản thân mình. Điều gì xảy ra với đất đai sẽ xảy ra với những đứa con của đất.',
    ],
    quizMaxScore: 5,
    quizQuestions: [
      {
        id: 'tn-q1',
        prompt: 'Luận đề (vấn đề trung tâm) của đoạn trích là gì?',
        options: [
          'Cách xây dựng nhà máy hiện đại',
          'Mối quan hệ gắn bó sống còn giữa con người và thiên nhiên đất đai',
          'Lịch sử phát triển giao thông đường thủy',
          'Kĩ thuật canh tác nông nghiệp',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Câu "Đất không thuộc về con người, mà con người thuộc về đất" khẳng định trực tiếp luận đề về mối quan hệ gắn bó giữa con người và thiên nhiên.',
      },
      {
        id: 'tn-q2',
        prompt: 'Câu "Đất không thuộc về con người, mà con người thuộc về đất" sử dụng biện pháp tu từ nào?',
        options: ['Điệp ngữ và tương phản (đảo cấu trúc)', 'Nói giảm nói tránh', 'Chơi chữ', 'Liệt kê'],
        correctIndex: 0,
        points: 1,
        hintOnMiss: 'Cấu trúc lặp từ "Đất – con người" rồi đảo ngược vị trí tạo sự đối sánh mạnh mẽ, nhấn mạnh con người lệ thuộc vào thiên nhiên.',
      },
      {
        id: 'tn-q3',
        prompt: 'Biện pháp so sánh dòng nước là "máu của tổ tiên chúng tôi" gợi điều gì?',
        options: [
          'Nguồn nước bị ô nhiễm nặng',
          'Thiên nhiên mang giá trị thiêng liêng, gắn liền cội nguồn và sự sống của cộng đồng',
          'Sông suối có màu đỏ tự nhiên',
          'Con người sợ hãi khi đến gần sông',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'So sánh nước với "máu" cho thấy thiên nhiên là phần không thể tách rời của sự sống và ký ức thiêng liêng.',
      },
      {
        id: 'tn-q4',
        prompt: 'Thông điệp chính người viết muốn gửi gắm qua đoạn trích là gì?',
        options: [
          'Con người có quyền khai thác tài nguyên không giới hạn',
          'Bảo vệ thiên nhiên chính là bảo vệ sự sống của chính con người hôm nay và mai sau',
          'Chỉ người dân sống ở rừng mới cần giữ môi trường',
          'Phát triển kinh tế quan trọng hơn giữ gìn sông suối',
        ],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Đọc câu cuối: "Điều gì xảy ra với đất đai sẽ xảy ra với những đứa con của đất."',
      },
      {
        id: 'tn-q5',
        prompt: 'Giọng điệu nổi bật của đoạn trích là gì?',
        options: ['Hài hước, châm biếm', 'Trang nghiêm, tha thiết và giàu sức cảnh tỉnh', 'Thờ ơ, lạnh nhạt', 'Vội vã, giận dữ'],
        correctIndex: 1,
        points: 1,
        hintOnMiss: 'Cụm "Hãy nhớ rằng", "thiêng liêng", "tổ tiên" tạo giọng điệu tha thiết, trang nghiêm và giàu sức lay động.',
      },
    ],
    readingQ1Label: 'Tự luận Đọc hiểu 1 (Thông hiểu)',
    readingQ1Prompt: 'Vì sao tác giả khẳng định: "Điều gì xảy ra với đất đai sẽ xảy ra với những đứa con của đất" (2–3 câu)?',
    readingQ1Hint: 'Giải thích mối quan hệ nhân quả: đất, nước, không khí nuôi sống con người; hủy hoại môi trường cũng đồng nghĩa tự gây hại cho sức khỏe và tương lai loài người.',
    readingQ2Label: 'Tự luận Đọc hiểu 2 (Vận dụng)',
    readingQ2Prompt: 'Kể 02 việc làm thiết thực học sinh lớp 9 có thể thực hiện ngay để bảo vệ môi trường xanh tại trường học.',
    readingQ2Hint: 'Nêu hành động cụ thể, khả thi như mang bình nước cá nhân, phân loại rác, tắt điện quạt khi ra khỏi lớp, trồng và chăm sóc cây xanh.',
    essayLabel: 'Tự luận Viết ngắn (NLXH — Con người với thiên nhiên)',
    essayPrompt: 'Viết đoạn văn khoảng 120–180 chữ nêu suy nghĩ về trách nhiệm của thế hệ trẻ trước vấn nạn rác thải nhựa và ô nhiễm thiên nhiên (nêu ít nhất 01 dẫn chứng thực tế).',
    essayRevisionTips: [
      'Bổ sung ít nhất 01 dẫn chứng thực tế cụ thể (ví dụ: chiến dịch dọn rác bãi biển, phong trào "Trường học không rác thải nhựa").',
      'Sử dụng cặp từ nối lập luận sắc bén (trước hết, mặt khác, bởi vậy, vì thế).',
      'Kiểm tra bố cục 3 phần của đoạn văn (mở đoạn nêu vấn đề – thân đoạn bàn luận & dẫn chứng – kết đoạn rút ra hành động).',
    ],
  },
];

export function getAssessmentById(id: string): AssessmentPack {
  return ASSESSMENT_PACKS.find((a) => a.id === id) ?? ASSESSMENT_PACKS[0];
}
