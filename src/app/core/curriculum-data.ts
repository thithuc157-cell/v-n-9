import type {
  CurriculumUnit,
  EssayTemplate,
  FlashcardItem,
  PodcastEpisode,
  QuizQuestion,
  ReadingPassage,
} from './models';

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'bai-1',
    order: 1,
    semester: 1,
    title: 'Thế giới kì ảo',
    genre: 'Truyện truyền kì',
    coreTexts: [
      'Chuyện người con gái Nam Xương (Nguyễn Dữ)',
      'Dế chọi (Bồ Tùng Linh)',
      'Sơn Tinh – Thủy Tinh (Nguyễn Nhược Pháp)',
    ],
    readingFocus: [
      'Nhận diện không gian, thời gian và yếu tố kì ảo',
      'Phân tích nhân vật, lời thoại và thái độ tác giả',
      'Liên hệ giá trị nhân đạo với đời sống hôm nay',
    ],
    writingFocus: 'Viết bài văn nghị luận về một vấn đề cần giải quyết (con người trong mối quan hệ với tự nhiên)',
    speakingFocus: 'Trình bày ý kiến về một sự việc có tính thời sự',
    externalPairTitle: 'Chuyện chức phán sự đền Tản Viên',
    externalPairAuthor: 'Nguyễn Dữ (ngoài SGK KNTT 9)',
    practiceReadingId: 'tan-vien',
    practiceWritingId: 'nlxh_thien_nhien',
  },
  {
    id: 'bai-2',
    order: 2,
    semester: 1,
    title: 'Những cung bậc tâm trạng',
    genre: 'Thơ song thất lục bát',
    coreTexts: [
      'Nỗi niềm chinh phụ (Đặng Trần Côn – Đoàn Thị Điểm)',
      'Tiếng đàn mưa (Bích Khê)',
      'Một thể thơ độc đáo của người Việt (Dương Lâm An)',
    ],
    readingFocus: [
      'Xác định vần, nhịp, đối trong thể thơ song thất lục bát',
      'Phân tích tác dụng của hình ảnh ẩn dụ, tượng trưng',
      'Cảm nhận diễn biến tâm trạng nhân vật trữ tình',
    ],
    writingFocus: 'Viết bài văn nghị luận phân tích một tác phẩm văn học (thơ song thất lục bát)',
    speakingFocus: 'Thảo luận về một vấn đề đáng quan tâm trong đời sống',
    externalPairTitle: 'Ánh trăng',
    externalPairAuthor: 'Nguyễn Duy (ngoài SGK KNTT 9)',
    practiceReadingId: 'anh-trang',
    practiceWritingId: 'nlvh_tho',
  },
  {
    id: 'bai-3',
    order: 3,
    semester: 1,
    title: 'Hồn nước nằm trong tiếng mẹ cha',
    genre: 'Truyện thơ Nôm',
    coreTexts: [
      'Kim – Kiều gặp gỡ (Nguyễn Du)',
      'Lục Vân Tiên đánh cướp, cứu Kiều Nguyệt Nga (Nguyễn Đình Chiểu)',
      'Tự tình (bài 2 – Hồ Xuân Hương)',
    ],
    readingFocus: [
      'Phân biệt cốt truyện, lời người kể chuyện và lời nhân vật',
      'Phân tích vẻ đẹp ngôn ngữ dân tộc và nghệ thuật khắc họa tính cách',
      'Đánh giá tinh thần nghĩa hiệp, trân trọng phẩm giá con người',
    ],
    writingFocus: 'Viết bài văn nghị luận về một vấn đề cần giải quyết (trong đời sống học sinh)',
    speakingFocus: 'Thảo luận về cách giải quyết vấn đề trong quan hệ ứng xử',
    externalPairTitle: 'Chiếc lược ngà',
    externalPairAuthor: 'Nguyễn Quang Sáng (ngoài SGK KNTT 9)',
    practiceReadingId: 'chiec-luoc-nga',
    practiceWritingId: 'nlxh_con_nguoi',
  },
  {
    id: 'bai-4',
    order: 4,
    semester: 1,
    title: 'Khám phá vẻ đẹp văn chương',
    genre: 'Văn bản nghị luận',
    coreTexts: [
      'Người con gái Nam Xương – một bi kịch của con người (Nguyễn Đăng Na)',
      'Từ "Thằng quỷ nhỏ" của Nguyễn Nhật Ánh nghĩ về những phẩm chất của một tác phẩm viết cho thiếu nhi',
      'Ngày xưa (Vũ Cao)',
    ],
    readingFocus: [
      'Xác định luận đề, luận điểm, lí lẽ và bằng chứng',
      'Nhận xét cách liên kết mạch lạc giữa các luận điểm',
      'Vận dụng góc nhìn phê bình để cảm thụ tác phẩm mới',
    ],
    writingFocus: 'Viết bài văn phân tích một tác phẩm văn học (chủ đề và nghệ thuật truyện)',
    speakingFocus: 'Nghe và nhận biết tính thuyết phục của một ý kiến',
    externalPairTitle: 'Tinh thần yêu nước của nhân dân ta',
    externalPairAuthor: 'Hồ Chí Minh (ngoài SGK KNTT 9)',
    practiceReadingId: 'yeu-nuoc',
    practiceWritingId: 'nlvh_truyen',
  },
  {
    id: 'bai-5',
    order: 5,
    semester: 1,
    title: 'Đối diện với nỗi đau',
    genre: 'Bi kịch',
    coreTexts: [
      'Rô-mê-ô và Giu-li-ét (Uy-li-am Sếch-xpia)',
      'Lơ Xít (Pi-e Coóc-nây)',
      'Bí ẩn của làn nước (Bảo Ninh)',
    ],
    readingFocus: [
      'Nhận diện xung đột kịch, đối thoại và độc thoại nội tâm',
      'Hiểu ý nghĩa thanh lọc tâm hồn của bi kịch',
      'Thấu cảm trước mất mát và lựa chọn nhân văn',
    ],
    writingFocus: 'Viết bài văn nghị luận phân tích một tác phẩm kịch hoặc truyện ngắn',
    speakingFocus: 'Thảo luận về giải pháp giúp bạn bè vượt qua khó khăn',
    externalPairTitle: 'Chiếc lược ngà',
    externalPairAuthor: 'Nguyễn Quang Sáng (ngoài SGK KNTT 9)',
    practiceReadingId: 'chiec-luoc-nga',
    practiceWritingId: 'nlvh_truyen',
  },
  {
    id: 'bai-6',
    order: 6,
    semester: 2,
    title: 'Giải mã những bí mật',
    genre: 'Truyện trinh thám',
    coreTexts: [
      'Ba chàng sinh viên (A-thơ Cô-nan Đoi-lơ)',
      'Bài hát đồng sáu xu (A-ga-tha Crít-xti)',
      'Phạm Xuân Ẩn – tên người như cuộc đời (Nguyễn Thị Ngọc Hải)',
    ],
    readingFocus: [
      'Theo dõi chuỗi sự kiện, chi tiết manh mối và suy luận logic',
      'Nhận diện không gian, thời gian tạo kịch tính',
      'Vận dụng tư duy phản biện khi đọc văn bản tự sự',
    ],
    writingFocus: 'Viết truyện kể sáng tạo hoặc phân tích chi tiết đắt giá trong truyện',
    speakingFocus: 'Kể một câu chuyện tưởng tượng hấp dẫn',
    externalPairTitle: 'Chuyện chức phán sự đền Tản Viên',
    externalPairAuthor: 'Nguyễn Dữ (ngoài SGK KNTT 9)',
    practiceReadingId: 'tan-vien',
    practiceWritingId: 'nlvh_truyen',
  },
  {
    id: 'bai-7',
    order: 7,
    semester: 2,
    title: 'Hồn thơ muôn điệu',
    genre: 'Thơ tám chữ & tự do',
    coreTexts: [
      'Tiếng Việt (Lưu Quang Vũ)',
      'Mưa xuân (Nguyễn Bính)',
      'Miền quê (Nguyễn Khoa Điềm)',
    ],
    readingFocus: [
      'Nhận diện thể thơ, nhịp điệu, hình ảnh giàu sức gợi',
      'Phân tích hiệu quả thẩm mĩ của các biện pháp tu từ',
      'Bồi đắp tình yêu tiếng Việt, quê hương và gia đình',
    ],
    writingFocus: 'Viết đoạn văn/bài văn phân tích một đoạn thơ tám chữ hoặc tự do',
    speakingFocus: 'Thảo luận về cách gìn giữ sự trong sáng của tiếng Việt',
    externalPairTitle: 'Ánh trăng',
    externalPairAuthor: 'Nguyễn Duy (ngoài SGK KNTT 9)',
    practiceReadingId: 'anh-trang',
    practiceWritingId: 'nlvh_tho',
  },
  {
    id: 'bai-8',
    order: 8,
    semester: 2,
    title: 'Tiếng nói của lương tri',
    genre: 'Văn bản nghị luận',
    coreTexts: [
      'Đấu tranh cho một thế giới hòa bình (G. Mác-két)',
      'Biến đổi khí hậu – mối đe dọa sự tồn vong của hành tinh chúng ta',
      'Bài ca chúc Tết thanh niên (Phan Bội Châu)',
    ],
    readingFocus: [
      'Đánh giá sức thuyết phục của bằng chứng số liệu và lí lẽ',
      'Phát hiện giọng điệu tranh luận giàu trách nhiệm',
      'Rút ra bài học hành động cho công dân trẻ trước biến đổi khí hậu',
    ],
    writingFocus: 'Viết bài văn NLXH về mối quan hệ giữa con người với thiên nhiên',
    speakingFocus: 'Trình bày ý kiến về trách nhiệm bảo vệ môi trường sống',
    externalPairTitle: 'Bức thư của thủ lĩnh da đỏ',
    externalPairAuthor: 'Xi-át-tơn (ngoài SGK KNTT 9)',
    practiceReadingId: 'buc-thu-da-do',
    practiceWritingId: 'nlxh_thien_nhien',
  },
  {
    id: 'bai-9',
    order: 9,
    semester: 2,
    title: 'Đi và suy ngẫm',
    genre: 'Văn bản thông tin',
    coreTexts: [
      'Yên Tử, núi thiêng (Thi Sảnh)',
      'Văn hóa hoa – cây cảnh (Trần Quốc Vượng)',
      'Tình sông núi (Trần Mai Ninh)',
    ],
    readingFocus: [
      'Đọc hiểu thông tin cơ bản và phương tiện phi ngôn ngữ',
      'Hiểu ý nghĩa văn hóa, lịch sử ẩn sau danh thắng quê hương',
      'Đề xuất cách gìn giữ di sản địa phương',
    ],
    writingFocus: 'Viết bài văn thuyết minh hoặc NLXH về lối sống tôn trọng tự nhiên',
    speakingFocus: 'Thuyết minh một danh lam thắng cảnh hoặc di tích lịch sử',
    externalPairTitle: 'Bức thư của thủ lĩnh da đỏ',
    externalPairAuthor: 'Xi-át-tơn (ngoài SGK KNTT 9)',
    practiceReadingId: 'buc-thu-da-do',
    practiceWritingId: 'nlxh_thien_nhien',
  },
  {
    id: 'bai-10',
    order: 10,
    semester: 2,
    title: 'Văn học – lịch sử tâm hồn',
    genre: 'Thơ tám chữ & tự do',
    coreTexts: [
      'Đọc mở rộng thơ, truyện và nghị luận tổng hợp ôn thi vào 10',
      'Thực hành viết tổng hợp NLVH (truyện, thơ) & NLXH',
    ],
    readingFocus: [
      'Tổng hợp kĩ năng Nhận biết (20%) · Hiểu (30%) · Vận dụng (10%)',
      'Xử lí ngữ liệu hoàn toàn mới ngoài SGK trong 35–40 phút',
      'Trình bày câu trả lời gãy gọn, đúng trọng tâm, đủ ý',
    ],
    writingFocus: 'Viết bài văn tổng hợp đạt chuẩn 4.0đ cho kì thi tuyển sinh lớp 10',
    speakingFocus: 'Tự đánh giá và chia sẻ kinh nghiệm ôn thi hiệu quả',
    externalPairTitle: 'Tinh thần yêu nước của nhân dân ta',
    externalPairAuthor: 'Hồ Chí Minh (ngoài SGK KNTT 9)',
    practiceReadingId: 'yeu-nuoc',
    practiceWritingId: 'nlxh_con_nguoi',
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'anh-trang',
    title: 'Ánh trăng (Trích)',
    author: 'Nguyễn Duy',
    genreLabel: 'Thơ năm chữ hiện đại',
    textType: 'tho',
    themeTitle: 'Nghĩa tình quá khứ và sự thức tỉnh lương tri',
    sourceCitation:
      'Trích hai khổ cuối bài thơ "Ánh trăng" (sáng tác năm 1978 tại TP. Hồ Chí Minh), in trong tập "Ánh trăng", NXB Tác phẩm mới, 1984.',
    noteOutsideBook: 'Ngữ liệu ngoài SGK Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    coverImage: '/images/genre-poetry.jpg',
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
    genreTraits: [
      'Thể thơ năm chữ nhịp nhàng, giàu chất tự sự kết hợp trữ tình.',
      'Giọng thơ trầm lắng, sâu sắc như lời tự nhắc nhở chính mình.',
      'Hình ảnh thơ mang tính biểu tượng: vầng trăng tượng trưng cho quá khứ nghĩa tình, thiên nhiên vẹn nguyên.',
      'Biện pháp tu từ nổi bật: so sánh, nhân hóa, từ láy gợi cảm.',
    ],
    questions: [
      {
        id: 'at-q1',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Xác định thể thơ và nhân vật trữ tình trong đoạn trích trên.',
        hint: 'Đếm số tiếng trong mỗi dòng thơ và xem ai đang trực tiếp bộc lộ cảm xúc.',
        sampleAnswer:
          'Đoạn trích được viết theo thể thơ năm chữ. Nhân vật trữ tình là tác giả (người lính đã đi qua chiến tranh, nay sống ở thành phố, xưng "ta").',
        rubricKeywords: ['năm chữ', 'ngũ ngôn', 'tác giả', 'nhân vật trữ tình', 'ta'],
      },
      {
        id: 'at-q2',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt:
          'Chỉ ra hai từ láy và một biện pháp tu từ so sánh được sử dụng trong khổ thơ đầu của đoạn trích.',
        hint: 'Chú ý các từ có vần/âm lặp lại và cấu trúc "như là...".',
        sampleAnswer:
          'Hai từ láy trong đoạn trích: "rưng rưng", "vành vạnh" (hoặc "phăng phắc"). Biện pháp so sánh ở khổ đầu: "có cái gì rưng rưng / như là đồng là bể / như là sông là rừng".',
        rubricKeywords: ['rưng rưng', 'vành vạnh', 'phăng phắc', 'so sánh', 'như là'],
      },
      {
        id: 'at-q3',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Phân tích tác dụng của hình ảnh nhân hóa "ánh trăng im phăng phắc" đối với việc thể hiện cảm xúc của nhân vật trữ tình.',
        hint: 'Nêu 2 vế: tác dụng nghệ thuật (gợi hình, gợi cảm) và tác dụng nội dung (sự bao dung, thức tỉnh lương tâm).',
        sampleAnswer:
          'Biện pháp nhân hóa khiến ánh trăng hiện lên như một người bạn thủy chung, không trách móc ồn ào mà lặng lẽ, nghiêm khắc. Sự im lặng ấy lại có sức lay động mạnh mẽ, đánh thức cảm giác ân hận và giúp nhân vật trữ tình "giật mình" tỉnh ngộ trước sự vô tình của bản thân.',
        rubricKeywords: ['nhân hóa', 'lương tâm', 'giật mình', 'vô tình', 'ân hận', 'thức tỉnh'],
      },
      {
        id: 'at-q4',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Em hiểu như thế nào về hai dòng thơ "Trăng cứ tròn vành vạnh / kể chi người vô tình"?',
        hint: 'Giải nghĩa hình ảnh "tròn vành vạnh" (nghĩa thực và nghĩa biểu tượng) kết hợp đối lập với "người vô tình".',
        sampleAnswer:
          '"Tròn vành vạnh" không chỉ tả vẻ đẹp vẹn nguyên của vầng trăng tự nhiên mà còn tượng trưng cho quá khứ nghĩa tình đầy đặn, thủy chung. Đối lập với sự đổi thay, lãng quên của con người ("người vô tình"), hai câu thơ nhấn mạnh sự bao dung, độ lượng nhưng cũng là lời nhắc nhở kín đáo về đạo lí "uống nước nhớ nguồn".',
        rubricKeywords: ['vẹn nguyên', 'thủy chung', 'quá khứ', 'bao dung', 'uống nước nhớ nguồn'],
      },
      {
        id: 'at-q5',
        level: 'van_dung',
        label: 'Vận dụng · 10%',
        points: 1.0,
        prompt:
          'Từ cái "giật mình" ở cuối đoạn trích, em rút ra bài học gì cho bản thân trong cách sống và đối xử với quá khứ?',
        hint: 'Nêu thông điệp chính và ít nhất 1 hành động cụ thể của học sinh lớp 9 hôm nay.',
        sampleAnswer:
          'Cái "giật mình" nhắc em luôn biết trân trọng những người đã yêu thương, giúp đỡ mình và không quên cội nguồn khi cuộc sống đầy đủ hơn. Trong đời sống hằng ngày, em cần quan tâm, lễ phép với ông bà, cha mẹ và sống chân thành, biết ơn những giá trị bình dị quanh mình.',
        rubricKeywords: ['biết ơn', 'trân trọng', 'quá khứ', 'gia đình', 'hành động'],
      },
    ],
  },
  {
    id: 'chiec-luoc-nga',
    title: 'Chiếc lược ngà (Trích)',
    author: 'Nguyễn Quang Sáng',
    genreLabel: 'Truyện ngắn hiện đại',
    textType: 'truyen',
    themeTitle: 'Tình cha con sâu nặng trong hoàn cảnh chiến tranh',
    sourceCitation:
      'Trích truyện ngắn "Chiếc lược ngà" (sáng tác năm 1966 tại chiến trường Nam Bộ), in trong tập "Chiếc lược ngà", NXB Giải phóng, 1966.',
    noteOutsideBook: 'Ngữ liệu ngoài SGK Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    coverImage: '/images/hero-study.jpg',
    excerptLines: [
      'Anh Sáu rất ít khi đánh con. Trong lúc nóng giận anh không kịp suy nghĩ, anh vung tay đánh vào mông nó và hét lên: "Sao mày cứng đầu quá vậy, hả?"',
      'Tôi tưởng con bé sẽ lăn ra khóc, sẽ giãy, sẽ đạp đổ cả mâm cơm, hoặc sẽ chạy vụt đi. Nhưng không, nó ngồi im, đầu cúi gằm xuống. Nghĩ lại cũng thấy tội. Đột nhiên nó gắp một cái trứng cá to vàng để vào chén nó, rồi lặng lẽ đứng dậy, bước ra khỏi mâm. Xuống bến, nó nhảy xuống xuồng, mở lòi tói cố làm cho dây lòi tói khua rổn rảng, khua thật to, rồi lấy dầm bơi qua sông.',
      'Sang nhà ngoại, nó kể lại với bà ngoại và khóc. Chiều hôm ấy, nghe bà giải thích vết thẹo dài trên má ba là do giặc bắn, cả đêm nó nằm lăn lộn, thở dài như người lớn.',
    ],
    genreTraits: [
      'Ngôi kể thứ nhất (bác Ba – người bạn thân của anh Sáu) tăng tính chân thực và giàu cảm xúc.',
      'Tình huống truyện éo le: cha con xa cách tám năm, vết thẹo khiến con không nhận ra cha.',
      'Nghệ thuật miêu tả tâm lí nhân vật trẻ em tinh tế qua hành động, cử chỉ.',
      'Ngôn ngữ đậm chất Nam Bộ gần gũi, tự nhiên.',
    ],
    questions: [
      {
        id: 'cln-q1',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Xác định ngôi kể và nhân vật chính được nhắc tới trong đoạn trích.',
        hint: 'Tìm đại từ xưng hô của người kể chuyện ("Tôi...").',
        sampleAnswer:
          'Đoạn trích sử dụng ngôi kể thứ nhất (người kể xưng "tôi" – bác Ba). Hai nhân vật chính xuất hiện trong đoạn trích là anh Sáu và bé Thu.',
        rubricKeywords: ['ngôi thứ nhất', 'tôi', 'anh Sáu', 'bé Thu'],
      },
      {
        id: 'cln-q2',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Tìm hai chi tiết từ ngữ mang đậm màu sắc địa phương Nam Bộ trong đoạn trích.',
        hint: 'Chú ý các từ chỉ đồ dùng, phương tiện đi lại hoặc người thân.',
        sampleAnswer:
          'Các từ ngữ địa phương Nam Bộ trong đoạn trích: "chén" (bát), "xuồng", "lòi tói" (dây xích), "dầm" (mái chèo), "ba" (bố), "vết thẹo" (vết sẹo).',
        rubricKeywords: ['chén', 'xuồng', 'lòi tói', 'dầm', 'ba', 'thẹo'],
      },
      {
        id: 'cln-q3',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Vì sao bé Thu lại có phản ứng "lặng lẽ đứng dậy", "cố làm cho dây lòi tói khua rổn rảng" sau khi bị đánh?',
        hint: 'Phân tích nét tính cách bướng bỉnh, tự trọng và nỗi tủi thân của cô bé.',
        sampleAnswer:
          'Bé Thu có cá tính mạnh mẽ, gan góc và rất tự trọng nên em không khóc lóc ăn vạ trước mặt người lạ mà lặng lẽ giữ kín nỗi tủi thân. Tiếng dây lòi tói khua thật to là cách cô bé ngầm bày tỏ sự phản kháng, giận dỗi của trẻ thơ khi bị hiểu lầm.',
        rubricKeywords: ['cá tính', 'tự trọng', 'bướng bỉnh', 'tủi thân', 'phản kháng'],
      },
      {
        id: 'cln-q4',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Chi tiết "cả đêm nó nằm lăn lộn, thở dài như người lớn" cho thấy sự thay đổi nào trong tâm lí bé Thu?',
        hint: 'Gắn với nguyên nhân bà ngoại vừa giải thích về vết thẹo trên má anh Sáu.',
        sampleAnswer:
          'Chi tiết đó cho thấy bé Thu đã hiểu ra sự thật về vết thẹo do chiến tranh gây ra, cảm thấy ân hận, day dứt và thương ba sâu sắc. Tiếng thở dài "như người lớn" diễn tả nỗi buồn vượt quá tuổi thơ khi nhận ra mình đã vô tình làm ba đau lòng.',
        rubricKeywords: ['ân hận', 'day dứt', 'thương ba', 'hiểu ra', 'vượt quá tuổi'],
      },
      {
        id: 'cln-q5',
        level: 'van_dung',
        label: 'Vận dụng · 10%',
        points: 1.0,
        prompt:
          'Qua câu chuyện hiểu lầm nhỏ giữa anh Sáu và bé Thu, em rút ra bài học gì về cách ứng xử trong gia đình?',
        hint: 'Nêu bài học về sự lắng nghe, kiên nhẫn giải thích và thấu hiểu lẫn nhau.',
        sampleAnswer:
          'Trong gia đình, sự nóng vội hay thiếu chia sẻ dễ tạo nên hiểu lầm giữa cha mẹ và con cái. Khi xảy ra bất đồng, mỗi người cần bình tĩnh lắng nghe, kiên nhẫn giải thích và đặt mình vào vị trí của người kia để yêu thương được trọn vẹn hơn.',
        rubricKeywords: ['lắng nghe', 'kiên nhẫn', 'thấu hiểu', 'chia sẻ', 'gia đình'],
      },
    ],
  },
  {
    id: 'buc-thu-da-do',
    title: 'Bức thư của thủ lĩnh da đỏ (Trích)',
    author: 'Xi-át-tơn (Seattle)',
    genreLabel: 'Văn bản nghị luận / Thư từ',
    textType: 'nghi_luan',
    themeTitle: 'Mối quan hệ thiêng liêng giữa con người và thiên nhiên',
    sourceCitation:
      'Trích bức thư của thủ lĩnh Xi-át-tơn gửi Tổng thống Mỹ Phran-klin Pi-ơ-xơ (năm 1854), bản dịch tiếng Việt lưu hành phổ biến trong tuyển tập văn bản nghị luận về môi trường.',
    noteOutsideBook: 'Ngữ liệu ngoài SGK Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    coverImage: '/images/genre-earth.jpg',
    excerptLines: [
      'Đối với đồng bào tôi, mỗi tấc đất là thiêng liêng, mỗi lá thông óng ánh, mỗi bờ cát, mỗi hạt sương long lanh trong những cánh rừng rậm rạp, mỗi bãi đất hoang và tiếng thì thầm của côn trùng là những điều thiêng liêng trong kí ức và kinh nghiệm của đồng bào tôi.',
      'Dòng nước óng ánh, êm ả trôi dưới những dòng sông và con suối không chỉ là nước mà còn là máu của tổ tiên chúng tôi. Nếu chúng tôi bán mảnh đất này cho ngài, ngài phải nhớ rằng nó là thiêng liêng và ngài phải dạy con cháu của ngài rằng mảnh đất này là thiêng liêng...',
      'Đất không thuộc về con người; con người thuộc về đất. Tất cả mọi vật đều có mối liên hệ với nhau như máu mủ ruột rà cùng chung một dòng.',
    ],
    genreTraits: [
      'Lập luận giàu cảm xúc, kết hợp lí lẽ thuyết phục với hình ảnh so sánh, nhân hóa giàu chất thơ.',
      'Điệp ngữ ("mỗi...", "thiêng liêng") nhấn mạnh giá trị bất khả xâm phạm của thiên nhiên.',
      'Quan điểm nhân sinh sâu sắc: con người không đứng trên tự nhiên mà là một phần của tự nhiên.',
    ],
    questions: [
      {
        id: 'btd-q1',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Xác định phương thức biểu đạt chính và luận đề của đoạn trích trên.',
        hint: 'Văn bản nhằm thuyết phục người đọc về thái độ nào đối với đất đai, thiên nhiên?',
        sampleAnswer:
          'Phương thức biểu đạt chính là nghị luận (kết hợp biểu cảm). Luận đề: khẳng định mối quan hệ gắn bó thiêng liêng giữa con người với đất đai, thiên nhiên và lời nhắc nhở phải trân trọng, gìn giữ tự nhiên.',
        rubricKeywords: ['nghị luận', 'thiên nhiên', 'đất đai', 'thiêng liêng', 'bảo vệ'],
      },
      {
        id: 'btd-q2',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Chỉ ra một phép điệp ngữ và một hình ảnh so sánh có trong đoạn trích.',
        hint: 'Quan sát các từ lặp lại ở đoạn 1 và câu cuối đoạn 3.',
        sampleAnswer:
          'Điệp ngữ: từ "mỗi" lặp lại 5 lần ở đoạn 1 (hoặc cụm "thiêng liêng" lặp lại nhiều lần). Hình ảnh so sánh: "Tất cả mọi vật đều có mối liên hệ với nhau như máu mủ ruột rà cùng chung một dòng".',
        rubricKeywords: ['mỗi', 'thiêng liêng', 'so sánh', 'máu mủ ruột rà'],
      },
      {
        id: 'btd-q3',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Phân tích hiệu quả của cách lặp lại từ "mỗi" kết hợp phép liệt kê ở câu văn đầu tiên.',
        hint: 'Chú ý quy mô từ lớn đến nhỏ, từ hình ảnh đến âm thanh mà tác giả gọi tên.',
        sampleAnswer:
          'Điệp từ "mỗi" kết hợp liệt kê hàng loạt sự vật quen thuộc, nhỏ bé (lá thông, bờ cát, hạt sương, tiếng côn trùng) giúp nhấn mạnh rằng không có chi tiết nào của tự nhiên là tầm thường hay có thể bỏ đi. Nhờ vậy, giọng văn trở nên tha thiết, khơi dậy tình yêu và ý thức nâng niu từng phần tử của sự sống.',
        rubricKeywords: ['điệp từ', 'liệt kê', 'nhỏ bé', 'tha thiết', 'nâng niu'],
      },
      {
        id: 'btd-q4',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Em hiểu câu văn "Đất không thuộc về con người; con người thuộc về đất" mang thông điệp gì?',
        hint: 'So sánh cách nhìn con người là "chủ sở hữu" với cách nhìn con người là "một phần của Mẹ Thiên Nhiên".',
        sampleAnswer:
          'Câu văn bác bỏ tư duy coi thiên nhiên chỉ là tài sản để khai thác vô hạn. Thực chất, con người được nuôi dưỡng, che chở và tồn tại nhờ vào đất đai, nước, không khí; vì vậy nếu tàn phá tự nhiên thì chính con người đang tự hủy hoại tương lai của mình.',
        rubricKeywords: ['tài sản', 'nuôi dưỡng', 'phụ thuộc', 'hủy hoại', 'một phần'],
      },
      {
        id: 'btd-q5',
        level: 'van_dung',
        label: 'Vận dụng · 10%',
        points: 1.0,
        prompt:
          'Liên hệ với thực trạng môi trường hiện nay, em hãy đề xuất 2 hành động cụ thể học sinh lớp 9 có thể thực hiện ngay để sống hài hòa với thiên nhiên.',
        hint: 'Chọn hành động gần gũi ở trường học, gia đình và có thể đo lường được.',
        sampleAnswer:
          'Thứ nhất, hạn chế tối đa đồ nhựa dùng một lần bằng cách mang bình nước cá nhân và túi vải khi đi học, đi chợ. Thứ hai, phân loại rác tại lớp, tiết kiệm điện nước và tích cực tham gia trồng, chăm sóc cây xanh ở khu dân cư hoặc trường học.',
        rubricKeywords: ['nhựa', 'rác', 'tiết kiệm', 'cây xanh', 'bình nước'],
      },
    ],
  },
  {
    id: 'yeu-nuoc',
    title: 'Tinh thần yêu nước của nhân dân ta (Trích)',
    author: 'Hồ Chí Minh',
    genreLabel: 'Văn bản nghị luận chính luận',
    textType: 'nghi_luan',
    themeTitle: 'Sức mạnh của truyền thống yêu nước Việt Nam',
    sourceCitation:
      'Trích Báo cáo chính trị tại Đại hội lần thứ II của Đảng Lao động Việt Nam (tháng 2 năm 1951), Hồ Chí Minh Toàn tập, NXB Chính trị quốc gia.',
    noteOutsideBook: 'Ngữ liệu ngoài SGK Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    excerptLines: [
      'Dân ta có một lòng nồng nàn yêu nước. Đó là một truyền thống quý báu của ta. Từ xưa đến nay, mỗi khi Tổ quốc bị xâm lăng, thì tinh thần ấy lại sôi nổi, nó kết thành một làn sóng vô cùng mạnh mẽ, to lớn, nó lướt qua mọi sự nguy hiểm, khó khăn, nó nhấn chìm tất cả lũ bán nước và lũ cướp nước.',
      'Lịch sử ta đã có nhiều cuộc kháng chiến vĩ đại chứng tỏ tinh thần yêu nước của dân ta. Chúng ta có quyền tự hào vì những trang lịch sử vẻ vang thời đại Bà Trưng, Bà Triệu, Trần Hưng Đạo, Lê Lợi, Quang Trung,... Chúng ta phải ghi nhớ công lao của các vị anh hùng dân tộc, vì các vị ấy là tiêu biểu của một dân tộc anh hùng.',
    ],
    genreTraits: [
      'Bố cục chặt chẽ, lí lẽ sắc sảo, dẫn chứng lịch sử chuẩn xác theo trình tự thời gian.',
      'Sử dụng hình ảnh so sánh giàu sức gợi ("kết thành một làn sóng vô cùng mạnh mẽ") biến cái trừu tượng thành cụ thể.',
      'Giọng văn hào hùng, dứt khoát, giàu sức cổ vũ.',
    ],
    questions: [
      {
        id: 'yn-q1',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Xác định câu chủ đề nêu luận điểm chính của đoạn văn thứ nhất.',
        hint: 'Tìm câu mở đầu ngắn gọn, khái quát toàn bộ nội dung đoạn văn.',
        sampleAnswer:
          'Câu chủ đề nêu luận điểm chính của đoạn thứ nhất là: "Dân ta có một lòng nồng nàn yêu nước."',
        rubricKeywords: ['dân ta có một lòng nồng nàn yêu nước'],
      },
      {
        id: 'yn-q2',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Liệt kê các bằng chứng lịch sử được tác giả dẫn ra ở đoạn thứ hai.',
        hint: 'Đọc tên các vị anh hùng dân tộc theo trình tự thời gian.',
        sampleAnswer:
          'Các bằng chứng lịch sử được nêu là tên tuổi các vị anh hùng dân tộc: Bà Trưng, Bà Triệu, Trần Hưng Đạo, Lê Lợi, Quang Trung.',
        rubricKeywords: ['Bà Trưng', 'Bà Triệu', 'Trần Hưng Đạo', 'Lê Lợi', 'Quang Trung'],
      },
      {
        id: 'yn-q3',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Phân tích tác dụng của hình ảnh ẩn dụ "kết thành một làn sóng vô cùng mạnh mẽ, to lớn".',
        hint: 'Giải thích vì sao dùng "làn sóng" cùng chuỗi động từ mạnh ("lướt qua", "nhấn chìm").',
        sampleAnswer:
          'Hình ảnh "làn sóng" đã cụ thể hóa tinh thần yêu nước vốn trừu tượng thành một nguồn sức mạnh vật chất cuộn trào, không gì ngăn nổi. Kết hợp các động từ mạnh "lướt qua", "nhấn chìm", tác giả khắc họa hào khí quyết tâm và sức mạnh đoàn kết vô địch của dân tộc ta.',
        rubricKeywords: ['cụ thể hóa', 'làn sóng', 'sức mạnh', 'đoàn kết', 'trừu tượng'],
      },
      {
        id: 'yn-q4',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Việc sắp xếp tên các vị anh hùng theo đúng trình tự thời gian lịch sử có tác dụng gì trong lập luận?',
        hint: 'Liên hệ đến tính liên tục, bền vững của truyền thống yêu nước.',
        sampleAnswer:
          'Sắp xếp theo trình tự lịch sử từ thời đại Bà Trưng, Bà Triệu đến Quang Trung làm nổi bật tính liên tục, trường tồn của lòng yêu nước qua hàng nghìn năm dựng nước và giữ nước, khiến lập luận trở nên khoa học, chặt chẽ và giàu sức thuyết phục.',
        rubricKeywords: ['trình tự', 'liên tục', 'trường tồn', 'chặt chẽ', 'thuyết phục'],
      },
      {
        id: 'yn-q5',
        level: 'van_dung',
        label: 'Vận dụng · 10%',
        points: 1.0,
        prompt:
          'Trong thời bình hiện nay, một học sinh lớp 9 có thể thể hiện lòng yêu nước bằng những việc làm thiết thực nào?',
        hint: 'Gắn với nhiệm vụ học tập, giữ gìn bản sắc tiếng Việt và ứng xử văn minh.',
        sampleAnswer:
          'Trong thời bình, lòng yêu nước bắt đầu từ việc học tập chăm chỉ, rèn luyện đạo đức, giữ gìn sự trong sáng của tiếng Việt và tôn trọng lịch sử dân tộc. Ngoài ra, em cần sống có trách nhiệm với cộng đồng, bảo vệ môi trường và lan tỏa điều tích cực trên mạng xã hội.',
        rubricKeywords: ['học tập', 'tiếng Việt', 'trách nhiệm', 'cộng đồng', 'lịch sử'],
      },
    ],
  },
  {
    id: 'tan-vien',
    title: 'Chuyện chức phán sự đền Tản Viên (Trích)',
    author: 'Nguyễn Dữ',
    genreLabel: 'Truyện truyền kì trung đại',
    textType: 'truyen',
    themeTitle: 'Khí phách cương trực và niềm tin công lí',
    sourceCitation:
      'Trích "Truyền kì mạn lục" (thế kỉ XVI), bản dịch của Trúc Khê – Ngô Văn Triện, NXB Văn học.',
    noteOutsideBook: 'Ngữ liệu ngoài SGK Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    excerptLines: [
      'Ngô Tử Văn tên là Soạn, người huyện Yên Dũng, đất Lạng Giang. Chàng vốn khảng khái, nóng nảy, thấy sự tà gian thì không thể chịu được, vùng Bắc người ta vẫn khen là một người cương trực.',
      'Trong làng trước có một ngôi đền linh ứng lắm. Cuối đời nhà Hồ, quân Ngô sang lấn cướp, vùng ấy thành một nơi chiến trường. Bộ tướng của Mộc Thạnh có viên Bách hộ họ Thôi, tử trận ở gần đền, từ đấy làm yêu làm quái trong dân gian. Tử Văn rất tức giận, một hôm tắm gội sạch sẽ, khấn trời, rồi châm lửa đốt đền. Mọi người đều lắc đầu lè lưỡi, lo sợ thay cho Tử Văn, nhưng chàng vẫn vung tay không cần gì cả.',
    ],
    genreTraits: [
      'Cách mở đầu trực tiếp giới thiệu tên, quê quán, tính cách đặc trưng của truyện truyền kì.',
      'Cốt truyện kết hợp yếu tố hiện thực (đất Lạng Giang, cuối đời Hồ) với yếu tố kì ảo (ngôi đền linh ứng, hồn ma làm yêu làm quái).',
      'Khắc họa hình tượng kẻ sĩ chính trực, dám đấu tranh chống lại cái ác.',
    ],
    questions: [
      {
        id: 'tv-q1',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Chỉ ra những từ ngữ giới thiệu tính cách nhân vật Ngô Tử Văn ở đoạn 1.',
        hint: 'Tìm các tính từ miêu tả trực tiếp bản chất của chàng.',
        sampleAnswer:
          'Những từ ngữ giới thiệu tính cách Ngô Tử Văn là: "khảng khái, nóng nảy, thấy sự tà gian thì không thể chịu được" và "cương trực".',
        rubricKeywords: ['khảng khái', 'nóng nảy', 'tà gian', 'cương trực'],
      },
      {
        id: 'tv-q2',
        level: 'nhan_biet',
        label: 'Nhận biết · 20%',
        points: 1.0,
        prompt: 'Nêu một yếu tố hiện thực và một yếu tố kì ảo có trong đoạn trích.',
        hint: 'Địa danh, sự kiện lịch sử là hiện thực; hồn ma quấy nhiễu là kì ảo.',
        sampleAnswer:
          'Yếu tố hiện thực: địa danh huyện Yên Dũng, đất Lạng Giang, bối cảnh cuối đời nhà Hồ và quân Ngô sang xâm lược. Yếu tố kì ảo: ngôi đền linh ứng và hồn viên Bách hộ họ Thôi "làm yêu làm quái" trong dân gian.',
        rubricKeywords: ['Yên Dũng', 'Lạng Giang', 'nhà Hồ', 'linh ứng', 'làm yêu làm quái'],
      },
      {
        id: 'tv-q3',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Hành động "tắm gội sạch sẽ, khấn trời, rồi châm lửa đốt đền" cho thấy thái độ gì của Ngô Tử Văn?',
        hint: 'Phân biệt giữa hành động bốc đồng và hành động có suy nghĩ, đàng hoàng, chính nghĩa.',
        sampleAnswer:
          'Hành động ấy chứng tỏ Tử Văn không hề bồng bột hay làm lén lút. Chàng hành động rất đàng hoàng, công khai và thành tâm hướng về lẽ phải ("khấn trời") với mục đích trừ hại cho dân, bảo vệ công lí.',
        rubricKeywords: ['đàng hoàng', 'công khai', 'chính nghĩa', 'không bồng bột', 'trừ hại'],
      },
      {
        id: 'tv-q4',
        level: 'hieu',
        label: 'Hiểu · 30%',
        points: 1.5,
        prompt:
          'Chi tiết mọi người "lắc đầu lè lưỡi, lo sợ thay cho Tử Văn" tương phản với thái độ "vung tay không cần gì cả" có ý nghĩa gì?',
        hint: 'Nêu nghệ thuật tương phản làm nổi bật khí phách của nhân vật chính.',
        sampleAnswer:
          'Phép tương phản giữa nỗi sợ hãi của đám đông với sự hiên ngang, tự tin của Tử Văn đã tôn lên bản lĩnh khác thường, tinh thần dũng cảm và niềm tin sắt đá vào chính nghĩa của người trí thức.',
        rubricKeywords: ['tương phản', 'dũng cảm', 'bản lĩnh', 'chính nghĩa', 'nổi bật'],
      },
      {
        id: 'tv-q5',
        level: 'van_dung',
        label: 'Vận dụng · 10%',
        points: 1.0,
        prompt:
          'Trong môi trường học đường hiện nay, sự "cương trực" của Ngô Tử Văn gợi cho em suy nghĩ gì về thái độ trước cái xấu, cái sai?',
        hint: 'Liên hệ đến sự trung thực trong thi cử hoặc lên tiếng trước hành vi bắt nạt.',
        sampleAnswer:
          'Người trẻ không nên thờ ơ hay im lặng trước cái sai. Khi thấy hành vi gian lận trong thi cử hoặc bắt nạt bạn bè, em cần giữ thái độ trung thực, dũng cảm góp ý văn minh hoặc báo với thầy cô để bảo vệ sự công bằng trong lớp học.',
        rubricKeywords: ['không thờ ơ', 'trung thực', 'dũng cảm', 'bắt nạt', 'công bằng'],
      },
    ],
  },
];

export const ESSAY_TEMPLATES: EssayTemplate[] = [
  {
    id: 'nlvh_truyen',
    shortTitle: 'NLVH · Truyện',
    title: 'Nghị luận văn học: Phân tích một tác phẩm truyện',
    category: 'Nghị luận văn học',
    weightNote: 'Viết · 40% (4.0đ)',
    targetWords: '450–600 chữ',
    coverImage: '/images/hero-study.jpg',
    genreCharacteristics: [
      'Phân tích chủ đề và thông điệp tư tưởng cốt lõi của truyện.',
      'Chú trọng nghệ thuật xây dựng tình huống truyện độc đáo, ngôi kể và điểm nhìn.',
      'Khai thác nhân vật qua ngoại hình, hành động, lời thoại, diễn biến tâm lí.',
      'Trích dẫn chính xác chi tiết nghệ thuật đắt giá để làm sáng tỏ luận điểm.',
    ],
    samplePrompt:
      'Viết bài văn nghị luận (khoảng 500 chữ) phân tích vẻ đẹp tâm lí nhân vật bé Thu trong đoạn trích "Chiếc lược ngà" của Nguyễn Quang Sáng.',
    sampleSource: 'Đề minh họa dựa trên ngữ liệu ngoài SGK KNTT 9',
    branches: [
      {
        id: 'mo_bai',
        title: 'Mở bài',
        subtitle: 'Dẫn dắt · Nêu tác phẩm · Định hướng phân tích',
        guideQuestions: [
          'Giới thiệu ngắn gọn tác giả và vị trí đoạn trích.',
          'Nêu vấn đề cần nghị luận (chủ đề hoặc vẻ đẹp nhân vật).',
        ],
        subNodes: [
          {
            id: 'mb1',
            label: 'Dẫn dắt tự nhiên',
            tip: 'Bắt đầu từ đề tài tình cảm gia đình hoặc chiến tranh.',
            exampleLine:
              'Chiến tranh có thể chia cắt không gian nhưng không thể ngăn nổi tình phụ tử thiêng liêng.',
          },
          {
            id: 'mb2',
            label: 'Nêu tên tác giả, tác phẩm',
            tip: 'Trích đúng tên nhà văn và năm sáng tác nếu nhớ chắc.',
            exampleLine:
              'Trong truyện ngắn "Chiếc lược ngà" (1966), nhà văn Nguyễn Quang Sáng đã khắc họa sâu sắc tâm lí nhân vật bé Thu.',
          },
        ],
      },
      {
        id: 'than_bai',
        title: 'Thân bài',
        subtitle: 'Khái quát · Luận điểm nội dung · Nghệ thuật',
        guideQuestions: [
          'Khái quát tình huống truyện và hoàn cảnh nhân vật.',
          'Triển khai 2–3 luận điểm rõ ràng, mỗi luận điểm kèm dẫn chứng cụ thể.',
          'Đánh giá đặc sắc nghệ thuật (ngôi kể, tâm lí, ngôn ngữ Nam Bộ).',
        ],
        subNodes: [
          {
            id: 'tb1',
            label: 'Luận điểm 1: Khái quát tình huống',
            tip: 'Nêu nét éo le khiến nhân vật bộc lộ tính cách.',
            exampleLine:
              'Vết thẹo trên má ba khiến cô bé mới tám tuổi ngơ ngác, chưa tin anh Sáu là cha ruột.',
          },
          {
            id: 'tb2',
            label: 'Luận điểm 2: Phân tích chi tiết đắt giá',
            tip: 'Bình sâu hành động "lặng lẽ đứng dậy", "dây lòi tói khua rổn rảng" và "thở dài như người lớn".',
            exampleLine:
              'Sự gan góc ấy thực chất xuất phát từ tình yêu sâu sắc dành cho người cha trong tấm ảnh cũ.',
          },
          {
            id: 'tb3',
            label: 'Luận điểm 3: Đánh giá nghệ thuật',
            tip: 'Nhấn mạnh ngôi kể thứ nhất của bác Ba và ngôn ngữ Nam Bộ chân chất.',
            exampleLine:
              'Ngôi kể thứ nhất cùng vốn từ địa phương như "chén", "xuồng", "lòi tói" tạo vẻ chân thực, xúc động.',
          },
        ],
      },
      {
        id: 'ket_bai',
        title: 'Kết bài',
        subtitle: 'Khẳng định giá trị · Dư âm cảm xúc',
        guideQuestions: [
          'Khẳng định lại vẻ đẹp nhân vật và tài năng nhà văn.',
          'Gợi liên hệ nhẹ nhàng với tình cảm gia đình hôm nay.',
        ],
        subNodes: [
          {
            id: 'kb1',
            label: 'Khẳng định giá trị',
            tip: 'Tránh lặp nguyên văn câu mở bài.',
            exampleLine:
              'Bé Thu mãi là một hình tượng trẻ thơ hồn nhiên, giàu tự trọng và chan chứa tình yêu thương.',
          },
          {
            id: 'kb2',
            label: 'Dư âm và bài học',
            tip: 'Kết bằng một câu giàu chất gợi cảm.',
            exampleLine:
              'Đoạn trích nhắc ta biết lắng nghe và trân trọng những phút giây đoàn tụ bên gia đình.',
          },
        ],
      },
    ],
    modelParagraphs: {
      moBai:
        'Giữa khói lửa chiến tranh đầy mất mát, tình cảm gia đình vẫn luôn là điểm tựa ấm áp nhất nuôi dưỡng tâm hồn con người. Viết từ chính những năm tháng kháng chiến tại Nam Bộ năm 1966, nhà văn Nguyễn Quang Sáng đã để lại một dấu ấn khó phai trong truyện ngắn "Chiếc lược ngà", đặc biệt qua những chuyển biến tâm lí rất tinh tế của nhân vật bé Thu khi hiểu lầm cha mình.',
      thanBai:
        'Trước hết, tình huống truyện éo le đã làm bộc lộ trọn vẹn nét cá tính mạnh mẽ của cô bé tám tuổi. Bị anh Sáu nóng giận đánh vào mông, bé Thu không hề khóc lóc ăn vạ như phản ứng thường thấy của trẻ nhỏ mà "ngồi im, đầu cúi gằm xuống", rồi lặng lẽ bỏ mâm cơm. Hành động "cố làm cho dây lòi tói khua rổn rảng" không đơn thuần là sự bướng bỉnh mà là cách cô bé tự trọng âm thầm bày tỏ nỗi tủi thân khi chưa thể nhận người đàn ông có vết thẹo lạ mặt là ba mình. Song điểm sáng xúc động nhất lại nằm ở sự thức tỉnh sau đêm nghe bà ngoại giải thích. Chi tiết "cả đêm nó nằm lăn lộn, thở dài như người lớn" cho thấy tấm lòng nhạy cảm và tình thương cha sâu nặng đang dâng trào nơi tâm hồn non nớt. Với ngôi kể thứ nhất của bác Ba cùng ngôn ngữ Nam Bộ mộc mạc ("chén", "xuồng", "dầm"), từng cử chỉ nhỏ đều hiện lên chân thực, giúp người đọc đồng cảm sâu xa với cả hai cha con.',
      ketBai:
        'Khép lại đoạn trích, hình ảnh bé Thu bỗng trở nên đẹp đẽ hơn bao giờ hết bởi sự hồn nhiên, cứng cỏi mà rất mực yêu thương. Thành công ấy khẳng định tài năng quan sát tâm lí trẻ thơ sắc sảo của Nguyễn Quang Sáng, đồng thời nhắc mỗi chúng ta biết kiên nhẫn lắng nghe để gìn giữ những mối gắn bó thiêng liêng trong gia đình.',
    },
    commonMistakes: [
      'Sa vào kể lại toàn bộ cốt truyện mà quên phân tích ý nghĩa chi tiết và nghệ thuật.',
      'Trích sai tên nhân vật hoặc dùng từ ngữ cảm thán thiếu khách quan ("cực kì hay", "quá đỉnh").',
      'Quên nhận xét về ngôi kể, điểm nhìn và ngôn ngữ nghệ thuật đặc trưng của thể loại truyện.',
    ],
  },
  {
    id: 'nlvh_tho',
    shortTitle: 'NLVH · Thơ',
    title: 'Nghị luận văn học: Phân tích một tác phẩm / đoạn thơ',
    category: 'Nghị luận văn học',
    weightNote: 'Viết · 40% (4.0đ)',
    targetWords: '450–600 chữ',
    coverImage: '/images/genre-poetry.jpg',
    genreCharacteristics: [
      'Bám sát mạch cảm xúc của nhân vật trữ tình từ đầu đến cuối đoạn trích.',
      'Phân tích hình ảnh thơ, nhịp điệu, vần, thể thơ và cách ngắt nhịp.',
      'Chỉ rõ tác dụng kép (nghệ thuật + nội dung) của biện pháp tu từ.',
      'Trích thơ trong dấu ngoặc kép hoặc xuống dòng chuẩn xác, không sai chính tả.',
    ],
    samplePrompt:
      'Viết bài văn nghị luận phân tích hai khổ thơ cuối bài "Ánh trăng" của Nguyễn Duy.',
    sampleSource: 'Đề minh họa dựa trên ngữ liệu ngoài SGK KNTT 9',
    branches: [
      {
        id: 'mo_bai',
        title: 'Mở bài',
        subtitle: 'Hoàn cảnh · Tác giả · Vị trí & cảm xúc chủ đạo',
        guideQuestions: [
          'Dẫn dắt từ hình ảnh vầng trăng hoặc bài học về lòng biết ơn.',
          'Giới thiệu Nguyễn Duy, bài thơ "Ánh trăng" (1978) và hai khổ cuối.',
        ],
        subNodes: [
          {
            id: 'thm1',
            label: 'Khơi gợi cảm xúc',
            tip: 'Mở bài ngắn gọn 2–3 câu, có chất thơ nhẹ nhàng.',
            exampleLine:
              'Trong thi ca Việt Nam, vầng trăng luôn là người bạn tri kỉ của con người trước mọi biến thiên cuộc đời.',
          },
          {
            id: 'thm2',
            label: 'Định vị đoạn thơ',
            tip: 'Ghi rõ nguồn và nội dung trung tâm.',
            exampleLine:
              'Hai khổ thơ cuối "Ánh trăng" (1978) của Nguyễn Duy lắng đọng nhất ở khoảnh khắc đối diện và giật mình thức tỉnh.',
          },
        ],
      },
      {
        id: 'than_bai',
        title: 'Thân bài',
        subtitle: 'Tách khổ phân tích · Liên kết hình ảnh · Nghệ thuật',
        guideQuestions: [
          'Phân tích khổ 1 (nỗi xúc động trào dâng khi "ngửa mặt lên nhìn mặt").',
          'Phân tích khổ 2 (vẻ đẹp bao dung của trăng và cái "giật mình" tỉnh ngộ).',
          'Tổng hợp đặc sắc thể thơ năm chữ, nhịp thơ, giọng điệu tự sự trữ tình.',
        ],
        subNodes: [
          {
            id: 'tht1',
            label: 'Luận điểm 1: Cái "rưng rưng" của kí ức',
            tip: 'Khai thác điệp cấu trúc "như là..." cùng "đồng, bể, sông, rừng".',
            exampleLine:
              'Ánh trăng gọi về cả không gian thiên nhiên và kỉ niệm gian lao một thuở.',
          },
          {
            id: 'tht2',
            label: 'Luận điểm 2: Trăng nhân hóa & cái "giật mình"',
            tip: 'So sánh "tròn vành vạnh" với "vô tình", giải mã sức nặng của sự im lặng.',
            exampleLine:
              'Chính sự im lặng bao dung lại trở thành tấm gương soi chiếu lương tâm nghiêm khắc nhất.',
          },
          {
            id: 'tht3',
            label: 'Luận điểm 3: Đánh giá hình thức nghệ thuật',
            tip: 'Chú ý thể thơ năm chữ giản dị, từ láy "rưng rưng", "vành vạnh", "phăng phắc".',
            exampleLine:
              'Chữ đầu dòng viết thường từ khổ thứ hai trở đi khiến mạch cảm xúc chảy tràn liền mạch.',
          },
        ],
      },
      {
        id: 'ket_bai',
        title: 'Kết bài',
        subtitle: 'Khẳng định chiều sâu · Thông điệp sống',
        guideQuestions: [
          'Tổng kết vẻ đẹp nghệ thuật và triết lí nhân sinh.',
          'Gợi bài học ứng xử chân thành với quá khứ và thiên nhiên.',
        ],
        subNodes: [
          {
            id: 'thk1',
            label: 'Khẳng định triết lí',
            tip: 'Nhấn mạnh lời nhắc nhở tự nhiên, không lên gân.',
            exampleLine:
              'Chỉ tám câu thơ ngắn ngủi mà Nguyễn Duy gửi gắm trọn vẹn đạo lí "uống nước nhớ nguồn".',
          },
          {
            id: 'thk2',
            label: 'Dư âm cá nhân',
            tip: 'Viết lời kết chạm vào hiện tại của học sinh.',
            exampleLine:
              'Ánh trăng ấy vẫn dịu dàng nhắc thế hệ trẻ biết trân trọng những ân tình bình dị quanh mình.',
          },
        ],
      },
    ],
    modelParagraphs: {
      moBai:
        'Trong kho tàng thi ca Việt Nam, vầng trăng thường hiện lên như người bạn thủy chung, lặng lẽ soi sáng cả những góc sâu kín nhất của tâm hồn. Sáng tác năm 1978, bài thơ "Ánh trăng" của Nguyễn Duy không dừng lại ở lời kể chuyện quá khứ mà kết đọng sâu sắc nơi hai khổ thơ cuối – khoảnh khắc con người đối diện với chính lương tâm mình.',
      thanBai:
        'Ở khổ đầu đoạn trích, hành động "Ngửa mặt lên nhìn mặt" mở ra cuộc gặp gỡ trực diện giữa con người hiện tại và ánh trăng tri kỉ. Từ láy "rưng rưng" diễn tả nỗi xúc động nghẹn ngào, không nói thành lời; kéo theo đó là phép so sánh kết hợp điệp cấu trúc "như là đồng là bể / như là sông là rừng" gợi cả mênh mông thiên nhiên và kỉ niệm gian lao. Sang khổ cuối, vẻ đẹp "tròn vành vạnh" của vầng trăng đặt cạnh sự "vô tình" của con người tạo nên độ đối lập sâu sắc. Đặc biệt, hình ảnh nhân hóa "ánh trăng im phăng phắc" khiến người đọc thấm thía sức nặng của sự bao dung: trăng không trách móc gay gắt, nhưng chính sự im lặng ấy lại "đủ cho ta giật mình" tỉnh ngộ. Thể thơ năm chữ mộc mạc, nhịp thơ đều đặn cùng các từ láy giàu sức gợi đã giúp tâm sự riêng của người lính hóa thành lời tự nhắc chung cho muôn người.',
      ketBai:
        'Tám dòng thơ khép lại bằng một cái "giật mình" đầy nhân văn, để rồi dư âm vẫn còn ngân mãi trong lòng bạn đọc. Đọc thơ Nguyễn Duy hôm nay, mỗi học sinh càng thêm nhắc nhở bản thân sống biết ơn, không lãng quên cội nguồn và luôn gìn giữ những giá trị nghĩa tình trong sáng.',
    },
    commonMistakes: [
      'Diễn xuôi ý thơ mà không bám vào từ ngữ nghệ thuật, vần nhịp và biện pháp tu từ.',
      'Trích sai từ ngữ trong câu thơ (nhất là từ láy và dấu câu).',
      'Thiếu sự gắn kết giữa hai khổ thơ khi chuyển luận điểm.',
    ],
  },
  {
    id: 'nlxh_con_nguoi',
    shortTitle: 'NLXH · Con người',
    title: 'Nghị luận xã hội: Quan hệ giữa con người với con người',
    category: 'Nghị luận xã hội',
    weightNote: 'Viết · 40% (4.0đ)',
    targetWords: '500–600 chữ',
    genreCharacteristics: [
      'Nêu rõ vấn đề xã hội cần giải quyết (bạo lực học đường, sự vô cảm, văn hóa mạng, lắng nghe trong gia đình...).',
      'Phân tích thực trạng, nguyên nhân và hậu quả/ý nghĩa bằng lí lẽ xác đáng.',
      'Đề xuất hệ thống giải pháp cụ thể, khả thi gắn với cá nhân, gia đình, nhà trường và xã hội.',
      'Có phần phản đề (phê phán thái độ thờ ơ) để bài viết chặt chẽ, khách quan.',
    ],
    samplePrompt:
      'Viết bài văn nghị luận đề xuất giải pháp khắc phục tình trạng thiếu lắng nghe và thấu hiểu giữa các bạn học sinh trên mạng xã hội hiện nay.',
    sampleSource: 'Chủ đề trọng tâm Ngữ văn 9 – Kết nối tri thức với cuộc sống',
    branches: [
      {
        id: 'mo_bai',
        title: 'Mở bài',
        subtitle: 'Thực trạng ngắn · Nêu vấn đề cần giải quyết',
        guideQuestions: [
          'Bắt đầu từ thói quen giao tiếp số quen thuộc của học sinh THCS.',
          'Khẳng định cần có giải pháp thiết thực cho vấn đề này.',
        ],
        subNodes: [
          {
            id: 'nc1',
            label: 'Khởi mở vấn đề',
            tip: 'Tránh mở bài quá xa xôi từ "Từ xưa đến nay...".',
            exampleLine:
              'Chỉ một bình luận vội vàng trên mạng cũng có thể khiến một tình bạn tan vỡ hoặc một tâm hồn tổn thương.',
          },
          {
            id: 'nc2',
            label: 'Chốt vấn đề nghị luận',
            tip: 'Nêu thẳng mục tiêu: tìm giải pháp lắng nghe, ứng xử văn minh.',
            exampleLine:
              'Khắc phục thói quen thiếu lắng nghe, vội phán xét trên mạng xã hội là điều vô cùng cấp thiết với học sinh hiện nay.',
          },
        ],
      },
      {
        id: 'than_bai',
        title: 'Thân bài',
        subtitle: 'Giải thích · Thực trạng & nguyên nhân · Giải pháp · Phản đề',
        guideQuestions: [
          'Giải thích ngắn "lắng nghe và thấu hiểu" là gì.',
          'Chỉ ra nguyên nhân (ẩn danh sau màn hình, chạy theo cảm xúc tức thời) và hậu quả.',
          'Nêu ít nhất 3 giải pháp: từ bản thân, gia đình/nhà trường, cộng đồng.',
        ],
        subNodes: [
          {
            id: 'nct1',
            label: 'Thực trạng & Nguyên nhân',
            tip: 'Đưa ví dụ gần gũi trong lớp học, nhóm chat.',
            exampleLine:
              'Nhiều bạn dễ buông lời chê bai vì nghĩ rằng màn hình điện thoại giúp mình không phải chịu trách nhiệm.',
          },
          {
            id: 'nct2',
            label: 'Giải pháp trọng tâm (3 bước)',
            tip: 'Áp dụng quy tắc "Dừng 10 giây trước khi gửi", giao tiếp trực tiếp, xây dựng nhóm lớp tích cực.',
            exampleLine:
              'Trước khi bình luận, hãy tự hỏi lời nói ấy có đúng sự thật và có gây tổn thương cho bạn không.',
          },
          {
            id: 'nct3',
            label: 'Bàn luận mở rộng & Phản đề',
            tip: 'Phê phán thói vô cảm hoặc hùa theo đám đông trên mạng.',
            exampleLine:
              'Lắng nghe không có nghĩa là thỏa hiệp với cái sai mà là góp ý chân thành, tôn trọng.',
          },
        ],
      },
      {
        id: 'ket_bai',
        title: 'Kết bài',
        subtitle: 'Khẳng định lại · Lời nhắn gửi hành động',
        guideQuestions: [
          'Nhắc lại giá trị của sự tử tế trong kết nối con người.',
          'Nêu cam kết hành động ngắn gọn của bản thân.',
        ],
        subNodes: [
          {
            id: 'nck1',
            label: 'Thông điệp đọng lại',
            tip: 'Dùng câu văn cân xứng, dễ nhớ.',
            exampleLine:
              'Công nghệ giúp ta kết nối nhanh hơn, nhưng chỉ sự lắng nghe chân thành mới giúp ta ở lại gần nhau.',
          },
        ],
      },
    ],
    modelParagraphs: {
      moBai:
        'Trong kỉ nguyên số, một dòng bình luận có thể lan truyền chỉ trong vài giây nhưng vết thương lòng mà nó để lại đôi khi theo bạn học rất lâu. Thực tế ấy đặt ra một yêu cầu cấp thiết đối với học sinh lớp 9: làm thế nào để khắc phục tình trạng thiếu lắng nghe và vội phán xét trong giao tiếp trên mạng xã hội?',
      thanBai:
        'Trước hết, thiếu lắng nghe trên mạng xuất hiện khi người dùng vội vàng công kích hoặc chia sẻ thông tin chưa kiểm chứng, biến không gian chung thành nơi gây áp lực cho người khác. Nguyên nhân chủ yếu bắt nguồn từ cảm giác an toàn giả tạo sau màn hình, tâm lí đám đông và sự thiếu kiên nhẫn khi đối thoại trực tiếp. Nếu không sớm thay đổi, thói quen ấy sẽ làm rạn nứt tình bạn, gây tổn thương tâm lí và đánh mất môi trường học đường lành mạnh. Để giải quyết vấn đề, mỗi học sinh cần tập thói quen "dừng 10 giây trước khi nhấn gửi" để kiểm tra sự trung thực và lòng tôn trọng trong lời nói của mình. Bên cạnh đó, nhà trường nên duy trì các buổi sinh hoạt kĩ năng giao tiếp số, còn gia đình hãy đồng hành, lắng nghe con nhiều hơn để con biết cách xử lí cảm xúc khi gặp bất đồng. Cũng cần thẳng thắn phê phán thái độ thờ ơ hoặc a dua theo các bình luận tiêu cực, bởi im lặng vô cảm đôi khi lại tiếp tay cho tổn thương lan rộng.',
      ketBai:
        'Mạng xã hội vốn là công cụ để kết nối tri thức và sẻ chia niềm vui, không phải nơi để phán xét lẫn nhau. Khi mỗi học sinh biết chọn lời tử tế và lắng nghe bằng sự thấu cảm, tình bạn giữa con người với con người sẽ luôn ấm áp cả ngoài đời thực lẫn trong thế giới số.',
    },
    commonMistakes: [
      'Nêu giải pháp chung chung kiểu "Mọi người phải nâng cao ý thức" mà không chỉ rõ làm gì.',
      'Sa vào kể lể quá dài về tác hại mà dành quá ít dung lượng cho phần giải pháp.',
      'Thiếu bằng chứng thực tế thuyết phục hoặc thiếu phản đề ngắn gọn.',
    ],
  },
  {
    id: 'nlxh_thien_nhien',
    shortTitle: 'NLXH · Thiên nhiên',
    title: 'Nghị luận xã hội: Quan hệ giữa con người với thiên nhiên',
    category: 'Nghị luận xã hội',
    weightNote: 'Viết · 40% (4.0đ)',
    targetWords: '500–600 chữ',
    coverImage: '/images/genre-earth.jpg',
    genreCharacteristics: [
      'Xác định đúng vấn đề cần giải quyết (rác thải nhựa, biến đổi khí hậu, suy giảm rừng, ô nhiễm nguồn nước...).',
      'Thể hiện tư duy sinh thái hiện đại: con người là một phần của tự nhiên, không đứng trên tự nhiên.',
      'Kết hợp giải pháp thực tế từ cấp cá nhân (học sinh), cộng đồng đến chính sách.',
      'Dẫn chứng gắn với đời sống Việt Nam hoặc toàn cầu rõ ràng, đáng tin cậy.',
    ],
    samplePrompt:
      'Viết bài văn nghị luận về giải pháp giảm thiểu rác thải nhựa trong trường học nhằm xây dựng lối sống xanh của học sinh.',
    sampleSource: 'Định hướng Bài 1 & Bài 8 – Ngữ văn 9 (KNTT)',
    branches: [
      {
        id: 'mo_bai',
        title: 'Mở bài',
        subtitle: 'Thực trạng gần gũi · Nêu vấn đề cần giải quyết',
        guideQuestions: [
          'Bắt đầu từ hình ảnh quen thuộc ở cổng trường, căn tin mỗi giờ ra chơi.',
          'Nêu rõ cần tìm giải pháp giảm rác thải nhựa ngay từ học đường.',
        ],
        subNodes: [
          {
            id: 'tnm1',
            label: 'Khơi gợi từ hình ảnh thực tế',
            tip: 'Càng cụ thể, người đọc càng dễ đồng cảm.',
            exampleLine:
              'Mỗi buổi tan trường, những ly trà sữa nhựa và túi ni-lông vẫn còn vương vãi trên nhiều thùng rác đầy ắp.',
          },
          {
            id: 'tnm2',
            label: 'Xác định luận đề',
            tip: 'Gắn hành động nhỏ với trách nhiệm giữ gìn thiên nhiên.',
            exampleLine:
              'Giảm thiểu rác thải nhựa học đường là giải pháp thiết thực để học sinh sống hài hòa hơn với thiên nhiên.',
          },
        ],
      },
      {
        id: 'than_bai',
        title: 'Thân bài',
        subtitle: 'Thực trạng · Tác hại · Giải pháp khả thi · Mở rộng',
        guideQuestions: [
          'Vì sao rác thải nhựa phổ biến (rẻ, tiện) và gây hại lâu dài thế nào?',
          'Đưa 3 giải pháp hành động rõ ràng (cá nhân, lớp học, nhà trường).',
          'Nhắc lại thông điệp: "Đất không thuộc về con người; con người thuộc về đất".',
        ],
        subNodes: [
          {
            id: 'tnt1',
            label: 'Thực trạng & Tác hại',
            tip: 'Nhấn mạnh thời gian phân hủy hàng trăm năm và ảnh hưởng đến nguồn nước, sinh vật.',
            exampleLine:
              'Sự tiện lợi trong vài phút phải đánh đổi bằng ô nhiễm đất và nguồn nước kéo dài nhiều thế hệ.',
          },
          {
            id: 'tnt2',
            label: 'Giải pháp: Cá nhân – Lớp – Trường',
            tip: 'Dùng bình nước cá nhân, hộp cơm tái sử dụng, thi đua "Chi đội xanh", đặt trạm lọc nước.',
            exampleLine:
              'Khi mỗi bạn thay 1 chai nhựa mỗi ngày bằng bình cá nhân, một lớp 40 học sinh đã giảm 1.200 chai mỗi tháng.',
          },
          {
            id: 'tnt3',
            label: 'Phản đề & Liên hệ nhận thức',
            tip: 'Phê phán thói quen "một mình mình thay đổi chẳng ăn thua".',
            exampleLine:
              'Bảo vệ thiên nhiên không phải khẩu hiệu lớn lao mà bắt đầu từ chính lựa chọn nhỏ trong cặp sách.',
          },
        ],
      },
      {
        id: 'ket_bai',
        title: 'Kết bài',
        subtitle: 'Khẳng định trách nhiệm · Thông điệp tương lai',
        guideQuestions: [
          'Khẳng định giữ thiên nhiên chính là giữ tương lai cho chính thế hệ trẻ.',
          'Kết thúc bằng lời kêu gọi tự nhiên, tích cực.',
        ],
        subNodes: [
          {
            id: 'tnk1',
            label: 'Lời kết truyền cảm hứng',
            tip: 'Ngắn gọn, dứt khoát, tươi sáng.',
            exampleLine:
              'Hôm nay ta bớt đi một túi nhựa, ngày mai Trái Đất thêm một khoảng thở xanh lành.',
          },
        ],
      },
    ],
    modelParagraphs: {
      moBai:
        'Mỗi giờ ra chơi, thật dễ bắt gặp hàng chục chai nước, ống hút và túi nhựa dùng một lần xuất hiện trong sân trường. Sự tiện lợi thoáng chốc ấy đang âm thầm tạo nên gánh nặng lớn cho môi trường sống. Vì vậy, giảm thiểu rác thải nhựa trong học đường chính là giải pháp thiết thực để thế hệ trẻ xây dựng mối quan hệ hài hòa, bền vững với thiên nhiên.',
      thanBai:
        'Rác thải nhựa sở dĩ phổ biến bởi giá thành rẻ và tính tiện dụng, song phải mất hàng trăm năm mới có thể phân hủy, để lại hậu quả nặng nề cho đất đai, sông ngòi và các loài sinh vật. Như lời nhắn nhủ sâu sắc của thủ lĩnh Xi-át-tơn, "đất không thuộc về con người; con người thuộc về đất", tàn phá tự nhiên cũng chính là đe dọa tương lai của chính mình. Để thay đổi, trước hết mỗi học sinh có thể mang theo bình nước cá nhân, hộp đựng đồ ăn và hạn chế gọi đồ uống kèm túi nhựa. Thử tính giản dị: nếu mỗi bạn giảm một chai nhựa mỗi ngày, chỉ riêng một lớp 40 học sinh đã cắt bỏ được khoảng 1.200 chai nhựa mỗi tháng. Song song đó, nhà trường nên lắp thêm máy lọc nước sạch, tổ chức ngày hội "Đổi giấy/nhựa lấy cây xanh" và khuyến khích căn tin dùng bao bì thân thiện môi trường. Đáng tiếc là vẫn còn một số bạn cho rằng hành động nhỏ của cá nhân không đủ sức tạo khác biệt; chính sự thờ ơ ấy khiến thói quen xấu kéo dài.',
      ketBai:
        'Bảo vệ thiên nhiên chưa bao giờ là câu chuyện quá xa xôi với lứa tuổi mười bốn, mười lăm. Bắt đầu từ chiếc bình nước nhỏ trong cặp sách hôm nay, mỗi học sinh đang góp phần giữ lại bầu trời xanh, dòng nước trong cho chính tương lai của chúng ta.',
    },
    commonMistakes: [
      'Nhầm lẫn giữa phân tích tác phẩm văn học với NLXH (nêu quá nhiều câu chuyện riêng tư thiếu lập luận).',
      'Trích dẫn số liệu không chắc chắn hoặc thổi phồng.',
      'Giải pháp thiếu tính khả thi với học sinh THCS.',
    ],
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    category: 'Đặc trưng truyện',
    front: 'Tình huống truyện là gì?',
    back: 'Là hoàn cảnh, sự kiện đặc biệt, éo le hoặc bất ngờ được tác giả tạo ra, qua đó nhân vật bộc lộ rõ nét tính cách và tư tưởng chủ đề tác phẩm.',
    example:
      'Trong "Chiếc lược ngà", việc anh Sáu về thăm nhà mang vết thẹo dài khiến bé Thu không nhận cha chính là tình huống éo le.',
    tip: 'Khi phân tích truyện, hãy gọi tên tình huống ngay ở luận điểm đầu của Thân bài.',
  },
  {
    id: 'fc-2',
    category: 'Đặc trưng truyện',
    front: 'Yếu tố kì ảo trong truyện truyền kì có vai trò gì?',
    back: 'Tạo sức hấp dẫn, màu sắc li kì cho câu chuyện, đồng thời giúp tác giả gián tiếp bộc lộ quan niệm nhân sinh, ngợi ca công lí hoặc phê phán hiện thực.',
    example:
      'Trong "Chuyện chức phán sự đền Tản Viên", hồn ma họ Thôi và cảnh xử án dưới âm phủ tôn vinh khí phách Ngô Tử Văn.',
    tip: 'Đừng chỉ liệt kê yếu tố kì ảo; hãy chỉ ra ý nghĩa hiện thực ẩn sau nó.',
  },
  {
    id: 'fc-3',
    category: 'Đặc trưng thơ',
    front: 'Nhận diện thể thơ song thất lục bát',
    back: 'Mỗi khổ gồm 4 câu theo nhịp số tiếng 7 – 7 – 6 – 8. Có cả vần lưng và vần chân, phối hợp thanh bằng – trắc tạo âm điệu da diết, trầm buồn.',
    example:
      '"Nỗi niềm chinh phụ" (Đặng Trần Côn – Đoàn Thị Điểm) là tác phẩm tiêu biểu trong Bài 2 Ngữ văn 9 KNTT.',
    tip: 'Mẹo nhớ nhanh: hai câu bảy ("song thất"), một câu sáu ("lục"), một câu tám ("bát").',
  },
  {
    id: 'fc-4',
    category: 'Đặc trưng thơ',
    front: 'Nhân vật trữ tình khác gì với nhân vật trong truyện?',
    back: 'Nhân vật trữ tình là người trực tiếp bộc lộ cảm xúc, suy ngẫm trong bài thơ (có thể xưng "tôi", "ta", "anh", "em" hoặc ẩn đi).',
    example:
      'Trong "Ánh trăng" (Nguyễn Duy), nhân vật trữ tình là người lính nay sống ở thành phố, xưng "ta" ở khổ cuối.',
    tip: 'Trong câu Nhận biết, tránh đồng nhất máy móc mọi nhân vật trữ tình với cuộc đời thật của nhà thơ.',
  },
  {
    id: 'fc-5',
    category: 'Biện pháp tu từ',
    front: 'Công thức trả lời câu hỏi tác dụng biện pháp tu từ',
    back: 'Đủ 3 bước: (1) Gọi tên + trích dẫn từ ngữ -> (2) Tác dụng nghệ thuật (sinh động, gợi hình, gợi cảm, tạo nhịp điệu) -> (3) Tác dụng nội dung (nhấn mạnh điều gì, cảm xúc gì).',
    example:
      'Nhân hóa "ánh trăng im phăng phắc" giúp hình ảnh thêm gần gũi, đồng thời khắc sâu sức lay động lương tâm.',
    tip: 'Thiếu bước (3) là lỗi phổ biến nhất khiến học sinh mất 0.5–0.75đ ở mức Hiểu.',
  },
  {
    id: 'fc-6',
    category: 'Biện pháp tu từ',
    front: 'Phân biệt nhanh ẩn dụ và so sánh',
    back: 'So sánh đặt hai đối tượng cạnh nhau với từ so sánh (như, là, tựa...). Ẩn dụ gọi tên sự vật này bằng tên sự vật khác có nét tương đồng (không có từ "như").',
    example:
      'So sánh: "như là đồng là bể". Ẩn dụ: "mặt trời trong lăng rất đỏ" (chỉ Bác Hồ).',
    tip: 'Thử chèn chữ "như": nếu có sẵn trong câu thì thường là so sánh.',
  },
  {
    id: 'fc-7',
    category: 'Nghị luận văn học',
    front: 'Bố cục chuẩn bài viết NLVH (4.0đ)',
    back: 'Mở bài (giới thiệu tác giả, tác phẩm, vấn đề) · Thân bài (khái quát, phân tích 2–3 luận điểm nội dung + nghệ thuật) · Kết bài (khẳng định giá trị + dư âm).',
    example:
      'Phân tích thơ chú ý vần, nhịp, hình ảnh, tu từ; phân tích truyện chú ý tình huống, ngôi kể, nhân vật, chi tiết.',
    tip: 'Dành ít nhất 1 đoạn ngắn đánh giá riêng đặc sắc nghệ thuật để bài đạt điểm cao.',
  },
  {
    id: 'fc-8',
    category: 'Nghị luận xã hội',
    front: 'Công thức 4 phần cho bài NLXH về vấn đề cần giải quyết',
    back: '1. Giải thích ngắn gọn vấn đề -> 2. Thực trạng, nguyên nhân & hậu quả -> 3. Giải pháp cụ thể (cá nhân, gia đình/nhà trường, xã hội) -> 4. Phản đề & liên hệ bản thân.',
    example:
      'Đề rác thải nhựa: kết hợp số liệu dễ hiểu (lớp 40 bạn x 1 chai/ngày = 1.200 chai/tháng) với hành động thực tế.',
    tip: 'Trọng tâm của dạng đề "vấn đề cần giải quyết" là phần giải pháp phải chiếm dung lượng lớn nhất.',
  },
  {
    id: 'fc-9',
    category: 'Nghị luận xã hội',
    front: 'Ma trận điểm chuẩn môn Ngữ văn 9',
    back: 'Đọc hiểu chiếm 6.0đ (60%): Nhận biết 2.0đ (20%), Hiểu 3.0đ (30%), Vận dụng 1.0đ (10%). Viết chiếm 4.0đ (40%).',
    example:
      'Khi ôn tập, em nên kiểm soát thời gian hợp lí: ~40 phút Đọc hiểu và ~50 phút cho bài Viết.',
    tip: 'Trả lời câu Nhận biết ngắn gọn, chính xác tuyệt đối để tiết kiệm sức cho câu Hiểu và phần Viết.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'qz-1',
    level: 'nhan_biet',
    topic: 'Ma trận & cấu trúc đề',
    prompt:
      'Theo định hướng ôn tập trong ứng dụng, tỉ trọng điểm phần Đọc hiểu và Viết môn Ngữ văn 9 lần lượt là bao nhiêu?',
    options: [
      'Đọc hiểu 4.0đ (40%) – Viết 6.0đ (60%)',
      'Đọc hiểu 6.0đ (60%) – Viết 4.0đ (40%)',
      'Đọc hiểu 5.0đ (50%) – Viết 5.0đ (50%)',
      'Đọc hiểu 7.0đ (70%) – Viết 3.0đ (30%)',
    ],
    correctIndex: 1,
    explanation:
      'Cấu trúc chuẩn ở đây là Đọc hiểu 6.0đ (Nhận biết 20% + Hiểu 30% + Vận dụng 10%) và Viết 4.0đ (40%).',
  },
  {
    id: 'qz-2',
    level: 'nhan_biet',
    topic: 'Thể thơ',
    prompt: 'Thể thơ song thất lục bát có quy luật số tiếng trong mỗi khổ thơ là:',
    options: ['5 – 5 – 5 – 5', '6 – 8 – 6 – 8', '7 – 7 – 6 – 8', '8 – 8 – 8 – 8'],
    correctIndex: 2,
    explanation:
      'Song thất lục bát gồm 2 câu bảy tiếng (song thất) nối tiếp 1 cặp lục bát (6 – 8 tiếng).',
  },
  {
    id: 'qz-3',
    level: 'hieu',
    topic: 'Biện pháp tu từ',
    prompt:
      'Trong hai dòng thơ "ánh trăng im phăng phắc / đủ cho ta giật mình" (Nguyễn Duy), biện pháp tu từ nào nổi bật nhất?',
    options: ['Nhân hóa', 'Chơi chữ', 'Liệt kê', 'Nói quá'],
    correctIndex: 0,
    explanation:
      'Ánh trăng được gán trạng thái "im phăng phắc" như một con người lặng lẽ, bao dung mà nghiêm khắc.',
  },
  {
    id: 'qz-4',
    level: 'hieu',
    topic: 'Đọc hiểu văn bản nghị luận',
    prompt:
      'Câu "Đất không thuộc về con người; con người thuộc về đất" (thủ lĩnh Xi-át-tơn) nhằm bác bỏ quan điểm nào?',
    options: [
      'Con người cần giữ gìn sông suối cho thế hệ sau',
      'Con người là chủ sở hữu tuyệt đối, có quyền khai thác vô hạn thiên nhiên',
      'Các sinh vật đều có sự gắn kết mật thiết với nhau',
      'Thiên nhiên gắn liền với kí ức và văn hóa con người',
    ],
    correctIndex: 1,
    explanation:
      'Câu văn nhấn mạnh con người phụ thuộc vào tự nhiên, do đó bác bỏ tư duy chiếm hữu và khai thác tàn phá.',
  },
  {
    id: 'qz-5',
    level: 'nhan_biet',
    topic: 'Đặc trưng truyện truyền kì',
    prompt:
      'Chi tiết "cuối đời nhà Hồ, quân Ngô sang lấn cướp" trong "Chuyện chức phán sự đền Tản Viên" là yếu tố nào?',
    options: [
      'Yếu tố kì ảo',
      'Yếu tố hiện thực lịch sử',
      'Lời đối thoại nhân vật',
      'Phép so sánh tương đồng',
    ],
    correctIndex: 1,
    explanation:
      'Địa danh và mốc lịch sử xác thực tạo nên nền hiện thực đặc trưng của truyện truyền kì.',
  },
  {
    id: 'qz-6',
    level: 'van_dung',
    topic: 'Kĩ năng làm bài viết NLXH',
    prompt:
      'Khi viết bài NLXH đề xuất giải pháp giảm thiểu rác thải nhựa trong trường học, cách viết nào thuyết phục nhất?',
    options: [
      'Chỉ lặp lại câu khẩu hiệu "Hãy bảo vệ môi trường"',
      'Kể thật dài một chuyến du lịch biển của gia đình',
      'Kết hợp giải pháp cụ thể theo cấp độ cá nhân – lớp – trường kèm ví dụ rõ ràng',
      'Chép lại toàn bộ bài văn về biến đổi khí hậu',
    ],
    correctIndex: 2,
    explanation:
      'Bài NLXH về vấn đề cần giải quyết đạt điểm cao khi đề xuất giải pháp rõ ràng, khả thi, có phạm vi thực hiện cụ thể.',
  },
  {
    id: 'qz-7',
    level: 'hieu',
    topic: 'Đặc trưng truyện hiện đại',
    prompt:
      'Vì sao việc chọn ngôi kể thứ nhất (bác Ba) trong "Chiếc lược ngà" lại mang lại hiệu quả nghệ thuật cao?',
    options: [
      'Giúp câu chuyện ngắn gọn chỉ còn vài dòng',
      'Khiến câu chuyện khách quan, chân thực và người kể dễ xen lời bộc lộ cảm xúc, xót thương',
      'Loại bỏ hoàn toàn lời thoại của nhân vật bé Thu',
      'Biến truyện ngắn thành văn bản thông tin khoa học',
    ],
    correctIndex: 1,
    explanation:
      'Bác Ba là nhân chứng trực tiếp vừa khách quan quan sát vừa giàu sự đồng cảm với tình cha con anh Sáu.',
  },
  {
    id: 'qz-8',
    level: 'van_dung',
    topic: 'Kĩ năng Đọc hiểu câu Vận dụng',
    prompt:
      'Để ăn trọn 1.0đ câu Vận dụng trong phần Đọc hiểu, học sinh nên viết như thế nào?',
    options: [
      'Chỉ ghi một từ khóa như "Biết ơn" hoặc "Đoàn kết"',
      'Nêu thông điệp chính rõ ràng + giải thích ngắn + 1–2 việc làm cụ thể của bản thân',
      'Chép lại nguyên khổ thơ cuối của văn bản',
      'Trả lời lạc sang một tác phẩm khác hoàn toàn',
    ],
    correctIndex: 1,
    explanation:
      'Câu vận dụng đánh giá năng lực liên hệ thực tế nên cần đủ thông điệp và hành động thiết thực, cụ thể.',
  },
];

export const PODCAST_EPISODES: PodcastEpisode[] = [
  {
    id: 'ep-1',
    episodeNumber: 'Tập 01',
    title: 'Bí kíp giữ chắc 6.0đ Đọc hiểu ngữ liệu ngoài sách',
    durationLabel: '03:20',
    topic: 'Chiến thuật Đọc hiểu',
    summary:
      'Cô Minh Anh và Gia Huy trò chuyện về cách đọc nhanh ngữ liệu mới, nhận diện bẫy ở câu Nhận biết 20%, công thức ăn trọn điểm câu Hiểu 30% và liên hệ sâu sắc ở câu Vận dụng 10%.',
    keyTakeaways: [
      'Đọc câu hỏi trước khi đọc kĩ văn bản để khoanh nhanh từ khóa.',
      'Câu tác dụng biện pháp tu từ luôn trả lời đủ 2 tầng: nghệ thuật và nội dung.',
      'Câu Vận dụng ghi rõ 1–2 hành động thực tế của học sinh lớp 9.',
    ],
    turns: [
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Xin chào các bạn học sinh lớp 9 đang lắng nghe Văn 9 Kết Nối! Hôm nay cô cùng Gia Huy sẽ gỡ rối câu hỏi nhiều bạn hay lo nhất: gặp ngữ liệu ngoài sách giáo khoa thì làm sao giữ trọn 6 điểm Đọc hiểu?',
      },
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Thưa cô, em hay bị lúng túng khi đọc một bài thơ lạ chưa học bao giờ, sợ xác định sai biện pháp tu từ hoặc viết câu Hiểu bị thiếu ý ạ.',
      },
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Rất nhiều bạn giống em đó! Mẹo đầu tiên là đọc lướt câu hỏi trước. Phần Nhận biết chiếm 20%, tức 2 điểm, thường hỏi thể thơ, ngôi kể, phương thức biểu đạt hoặc tìm từ láy. Chỉ cần trả lời đúng, ngắn gọn và trích chính xác từ văn bản là chắc điểm.',
      },
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Còn phần Hiểu 30%, tức 3 điểm thì sao ạ? Em hay chỉ ghi "giúp câu thơ sinh động hơn" thôi.',
      },
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Nếu dừng ở đó thì mới được nửa điểm thôi Huy ơi! Luôn bổ sung ý thứ hai: biện pháp ấy giúp nhấn mạnh nội dung gì, bộc lộ cảm xúc gì của tác giả. Còn câu Vận dụng 1 điểm cuối cùng, em nhớ nêu thông điệp và một hành động cụ thể của chính mình là bài sẽ rất thuyết phục.',
      },
    ],
  },
  {
    id: 'ep-2',
    episodeNumber: 'Tập 02',
    title: 'Đọc sâu "Ánh trăng" để thấy sức nặng của sự im lặng',
    durationLabel: '03:05',
    topic: 'Cảm thụ thơ',
    summary:
      'Vì sao câu thơ "ánh trăng im phăng phắc" lại làm người ta "giật mình" hơn cả lời trách mắng? Tập podcast giúp em nắm cách bình thơ tinh tế và không diễn xuôi.',
    keyTakeaways: [
      'Phân tích từ láy gợi hình, gợi cảm: "rưng rưng", "vành vạnh", "phăng phắc".',
      'Chú ý độ tương phản giữa quá khứ bao dung và hiện tại vô tình.',
      'Dẫn bài học biết ơn tự nhiên, không lên gân.',
    ],
    turns: [
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Cô ơi, khi đọc hai khổ cuối bài Ánh trăng của Nguyễn Duy, em rất thích câu cuối "đủ cho ta giật mình". Nhưng khi viết đoạn phân tích em cứ sợ bị diễn xuôi ý thơ.',
      },
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Câu hỏi hay lắm! Muốn không diễn xuôi, em hãy bám thật sát vào những từ khóa nghệ thuật. Ở khổ đầu là từ láy "rưng rưng" và phép so sánh "như là đồng là bể, như là sông là rừng" gợi cả một trời kỉ niệm.',
      },
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Còn ở khổ cuối có phép nhân hóa "ánh trăng im phăng phắc" đúng không cô?',
      },
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Chính xác! Trăng giống như một người bạn độ lượng không trách móc to tiếng. Chính sự im lặng nghiêm khắc mà bao dung ấy mới khiến người lính tự soi lại mình và "giật mình" thức tỉnh.',
      },
    ],
  },
  {
    id: 'ep-3',
    episodeNumber: 'Tập 03',
    title: 'Viết NLXH về thiên nhiên sao cho mới mẻ, không sáo rỗng',
    durationLabel: '03:10',
    topic: 'Nghị luận xã hội',
    summary:
      'Thay vì lặp lại những khẩu hiệu quen thuộc, cô Minh Anh hướng dẫn cách đưa hình ảnh thực tế sân trường, phép tính nhỏ dễ nhớ và lời dẫn từ bức thư thủ lĩnh da đỏ.',
    keyTakeaways: [
      'Mở bài đi thẳng từ một chi tiết quan sát thật quanh trường lớp.',
      'Biến giải pháp thành con số dễ hình dung (40 bạn x 1 chai/ngày).',
      'Tránh giọng văn trách móc; dùng giọng chân thành, giàu trách nhiệm.',
    ],
    turns: [
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Chào Gia Huy và các bạn! Đề nghị luận xã hội về mối quan hệ con người với thiên nhiên xuất hiện rất nhiều trong chương trình lớp 9 Kết nối tri thức. Theo Huy, lỗi nào hay làm bài viết bị nhàm chán?',
      },
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Dạ, em thấy nhiều bạn cứ lặp đi lặp lại câu "chúng ta phải nâng cao ý thức bảo vệ môi trường" mà không nói rõ phải làm gì ạ.',
      },
      {
        speaker: 'Minh Anh',
        role: 'Giáo viên Ngữ văn 9',
        text: 'Đúng rồi! Thay vì khẩu hiệu, em thử tính một con số giản dị: nếu mỗi bạn bớt một chai nhựa mỗi ngày, cả lớp bốn mươi học sinh sẽ giảm được một nghìn hai trăm chai mỗi tháng! Người chấm đọc đến đó sẽ thấy em suy nghĩ rất thật và rất thuyết phục.',
      },
      {
        speaker: 'Gia Huy',
        role: 'Học sinh lớp 9',
        text: 'Em hiểu rồi ạ, vừa cụ thể vừa gần gũi! Em sẽ áp dụng ngay vào sơ đồ tư duy phần Thân bài hôm nay.',
      },
    ],
  },
];
