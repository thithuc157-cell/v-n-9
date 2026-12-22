export type GenrePromptTemplateId =
  | 'tho'
  | 'truyen'
  | 'nghi_luan'
  | 'thong_tin'
  | 'nlvh';

export interface GenrePromptTemplate {
  id: GenrePromptTemplateId;
  order: number;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  icon: string;
  defaultWritingPreference: string;
  outputNote: string;
  levelRequirements: {
    nhanBiet: string;
    thongHieu: string;
    vanDung: string;
    vanDungCao: string;
  };
  sampleTitle: string;
  sampleSource: string;
  sampleText: string;
}

export const GENRE_PROMPT_TEMPLATES: GenrePromptTemplate[] = [
  {
    id: 'tho',
    order: 1,
    shortTitle: 'Thơ',
    fullTitle: '1. Thể loại THƠ (Thơ tự do, 8 chữ, 7 chữ, 5 chữ...)',
    subtitle: 'Thể thơ · biện pháp tu từ · mạch cảm xúc',
    icon: 'auto_awesome',
    defaultWritingPreference: 'Nghị luận văn học phân tích thơ',
    outputNote:
      'Bộ câu hỏi + Đáp án gợi ý ngắn gọn + Ghi chú lỗi sai học sinh hay mắc phải ở từng câu.',
    levelRequirements: {
      nhanBiet:
        'Xác định thể thơ, phương thức biểu đạt chính, hoặc chỉ ra các từ ngữ/hình ảnh/biện pháp tu từ xuất hiện trong đoạn thơ.',
      thongHieu:
        'Phân tích tác dụng của 01 biện pháp tu từ tiêu biểu HOẶC giải thích ý nghĩa một hình ảnh/dòng thơ đặc sắc HOẶC chỉ ra sự chuyển biến mạch cảm xúc của nhân vật trữ tình.',
      vanDung:
        'Trình bày nội dung cốt lõi/thông điệp của đoạn thơ trong tối đa 2–3 câu (yêu cầu học sinh không viết dài dòng).',
      vanDungCao:
        'Rút ra 01 bài học cuộc sống hoặc thông điệp có ý nghĩa nhất đối với thế hệ trẻ hiện nay và lý giải ngắn gọn vì sao.',
    },
    sampleTitle: 'Ánh trăng (Trích hai khổ cuối)',
    sampleSource: 'Nguyễn Duy, tập Ánh trăng, NXB Tác phẩm mới, 1984',
    sampleText:
      'Ngửa mặt lên nhìn mặt\ncó cái gì rưng rưng\nnhư là đồng là bể\nnhư là sông là rừng\n\nTrăng cứ tròn vành vạnh\nkể chi người vô tình\nánh trăng im phăng phắc\nđủ cho ta giật mình.',
  },
  {
    id: 'truyen',
    order: 2,
    shortTitle: 'Truyện',
    fullTitle: '2. Thể loại TRUYỆN (Truyện ngắn, Truyện truyền kỳ)',
    subtitle: 'Ngôi kể · tâm lý nhân vật · chi tiết đắt giá',
    icon: 'menu_book',
    defaultWritingPreference: 'Nghị luận văn học phân tích truyện',
    outputNote:
      'Đáp án chuẩn và Rubric khắc phục lỗi "diễn giải nội dung/viết lan man" cho học sinh.',
    levelRequirements: {
      nhanBiet:
        'Xác định ngôi kể, đề tài, sự việc chính hoặc nhân vật trung tâm trong đoạn trích.',
      thongHieu:
        'Phân tích diễn biến tâm trạng/hành động của nhân vật HOẶC nêu ý nghĩa của một chi tiết nghệ thuật đắt giá trong truyện.',
      vanDung:
        'Rút ra chủ đề của văn bản và tóm tắt ngắn gọn nội dung đoạn trích trong 3–4 câu.',
      vanDungCao:
        'Nêu nhận xét về phẩm chất/tính cách nhân vật hoặc thái độ/tư tưởng của nhà văn gửi gắm qua tác phẩm.',
    },
    sampleTitle: 'Lặng lẽ Sa Pa (Trích đoạn về anh thanh niên)',
    sampleSource: 'Nguyễn Thành Long, tập Giữa trong xanh, 1970',
    sampleText:
      'Mình sinh ra là gì, mình đẻ ở đâu, mình vì ai mà làm việc? Đấy, cháu tự nói với cháu thế đấy. Công việc của cháu gian khổ thế đấy, chứ cất nó đi, cháu buồn đến chết mất. Còn người thì ai mà chả "thèm" hở bác? Mình sống ở đây quen rồi, khi nào có người lên thăm, vui lắm bác ạ.',
  },
  {
    id: 'nghi_luan',
    order: 3,
    shortTitle: 'VB Nghị luận',
    fullTitle: '3. Thể loại VĂN BẢN NGHỊ LUẬN (NLXH & Nghị luận chung)',
    subtitle: 'Luận đề · luận điểm · lí lẽ & bằng chứng',
    icon: 'gavel',
    defaultWritingPreference: 'NLXH con người với con người',
    outputNote:
      'Bộ câu hỏi + Đáp án gợi ý + Hướng dẫn học sinh cách trình bày câu trả lời nghị luận sắc bén.',
    levelRequirements: {
      nhanBiet:
        'Xác định luận đề (vấn đề trung tâm) và các luận điểm chính được tác giả triển khai trong văn bản.',
      thongHieu:
        'Chỉ ra các bằng chứng/lý lẽ được tác giả dùng để chứng minh cho một luận điểm trọng tâm và phân tích tính thuyết phục của chúng.',
      vanDung:
        'Nêu ngắn gọn mục đích/tư tưởng của người viết qua văn bản.',
      vanDungCao:
        'Hỏi quan điểm cá nhân: "Em có đồng ý với quan điểm [Y] của tác giả không? Vì sao?" (Yêu cầu trả lời trong 4–5 câu, lập luận chặt chẽ).',
    },
    sampleTitle: 'Bàn về đọc sách (Trích)',
    sampleSource: 'Chu Quang Tiềm, bản dịch Trần Đình Sử',
    sampleText:
      'Học vấn không chỉ là chuyện đọc sách, nhưng đọc sách vẫn là một con đường quan trọng của học vấn. Đọc sách là muốn trả món nợ đối với thành quả nhân loại trong quá khứ, là ôn lại kinh nghiệm, tư tưởng của nhân loại tích lũy mấy nghìn năm trong mấy chục năm ngắn ngủi, là một mình hưởng thụ các kiến thức, lời dạy mà biết bao người trong quá khứ đã khổ công tìm kiếm mới thu nhận được.',
  },
  {
    id: 'thong_tin',
    order: 4,
    shortTitle: 'VB Thông tin',
    fullTitle: '4. Thể loại VĂN BẢN THÔNG TIN (Thuyết minh, Tổng hợp)',
    subtitle: 'Số liệu · cách sắp xếp thông tin · phi ngôn ngữ',
    icon: 'bar_chart',
    defaultWritingPreference: 'NLXH con người với thiên nhiên',
    outputNote:
      'Bộ câu hỏi kiểm tra năng lực đọc hiểu thông tin + Đáp án gợi ý + Lưu ý tránh trích thừa số liệu.',
    levelRequirements: {
      nhanBiet:
        'Xác định thông tin cơ bản/số liệu chính được cung cấp trong văn bản.',
      thongHieu:
        'Phân tích cách sắp xếp thông tin (theo trình tự thời gian, nguyên nhân – kết quả, hay phân loại) và tác dụng của các phương tiện phi ngôn ngữ (hình ảnh, sơ đồ, số liệu – nếu có).',
      vanDung:
        'Rút ra thông điệp chính mà văn bản muốn truyền tải đến người đọc.',
      vanDungCao:
        'Đề xuất 01 giải pháp thực tế của bản thân để giải quyết vấn đề đặt ra trong văn bản thông tin trên.',
    },
    sampleTitle: 'Rác thải nhựa và đại dương xanh (Ngữ liệu luyện tập)',
    sampleSource: 'Tổng hợp số liệu báo cáo môi trường thường niên (minh họa)',
    sampleText:
      'Mỗi năm, thế giới sản xuất hơn 400 triệu tấn nhựa, trong đó gần một nửa là sản phẩm nhựa dùng một lần chỉ sử dụng trong vài phút nhưng mất hàng trăm năm để phân hủy. Theo nhiều khảo sát môi trường, khi túi ni-lông và chai nhựa trôi ra sông, biển, chúng vỡ nhỏ thành hạt vi nhựa, gây hại trực tiếp cho sinh vật thủy sinh và xâm nhập trở lại chuỗi thức ăn của con người. Vì thế, giảm nhựa từ thói quen sinh hoạt hằng ngày đang trở thành ưu tiên cấp bách của nhiều trường học và cộng đồng trẻ.',
  },
  {
    id: 'nlvh',
    order: 5,
    shortTitle: 'NL Văn học',
    fullTitle: '5. Thể loại NGHỊ LUẬN VĂN HỌC (Phê bình, cảm thụ tác phẩm)',
    subtitle: 'Luận đề văn chương · cấu trúc lập luận · lí lẽ',
    icon: 'rate_review',
    defaultWritingPreference: 'Nghị luận văn học phân tích truyện',
    outputNote:
      'Câu hỏi + Đáp án gợi ý ngắn gọn, rõ ràng kèm hướng dẫn nhận diện hệ thống luận điểm phê bình văn học.',
    levelRequirements: {
      nhanBiet:
        'Xác định thông tin cơ bản, tác phẩm/vấn đề văn học trọng tâm và các từ khóa đánh giá của người viết trong văn bản.',
      thongHieu:
        'Phân tích cách sắp xếp luận đề, luận điểm, lí lẽ và bằng chứng trích từ tác phẩm văn học để làm sáng tỏ nhận định.',
      vanDung:
        'Rút ra thông điệp hoặc giá trị thẩm mĩ/nhân văn chính mà người viết muốn truyền tải về tác phẩm.',
      vanDungCao:
        'Đề xuất 01 cách đọc/cảm thụ hoặc bài học áp dụng của bản thân từ nhận định văn học đặt ra trong văn bản.',
    },
    sampleTitle: 'Sức sống của chi tiết nghệ thuật trong truyện ngắn',
    sampleSource: 'Ngữ liệu nghị luận văn học tổng hợp ôn thi Ngữ văn 9',
    sampleText:
      'Một truyện ngắn hay không cần dài dòng hay có quá nhiều biến cố lớn lao; sức nặng của nó đôi khi nằm gọn trong một chi tiết nhỏ mà ám ảnh. Trong "Chiếc lược ngà", khoảnh khắc bé Thu "cả đêm nằm lăn lộn, thở dài như người lớn" hay chiếc lược khắc dòng chữ yêu thương đã làm bùng sáng trọn vẹn tình phụ tử giữa chiến tranh. Chính những chi tiết giàu sức nén ấy là bằng chứng thuyết phục nhất cho tài quan sát tinh tế và tấm lòng nhân hậu của nhà văn.',
  },
];

export function getGenrePromptTemplate(
  id: string | undefined,
): GenrePromptTemplate {
  return (
    GENRE_PROMPT_TEMPLATES.find((t) => t.id === id) ?? GENRE_PROMPT_TEMPLATES[0]
  );
}

export function buildGenreExamPrompt(params: {
  templateId: GenrePromptTemplateId;
  title?: string;
  source?: string;
  passageText: string;
  writingPreference?: string;
}): string {
  const tpl = getGenrePromptTemplate(params.templateId);
  const titleLine = params.title?.trim()
    ? `Tên ngữ liệu: ${params.title.trim()}`
    : `Tên ngữ liệu: (Tự đặt ngắn gọn phù hợp nội dung)`;
  const sourceLine = params.source?.trim()
    ? `Nguồn trích dẫn: ${params.source.trim()}`
    : `Nguồn trích dẫn: (Chưa ghi rõ)`;
  const writingLine =
    params.writingPreference?.trim() || tpl.defaultWritingPreference;

  return [
    `Chuyên đề: ${tpl.fullTitle}`,
    titleLine,
    sourceLine,
    `Định hướng câu Viết (4.0đ): ${writingLine}`,
    `Ngữ liệu:\n${params.passageText.trim()}`,
    `Yêu cầu tạo 4 cấp độ câu hỏi Đọc hiểu (tổng đúng 6.0 điểm):`,
    `- Nhận biết: ${tpl.levelRequirements.nhanBiet}`,
    `- Thông hiểu: ${tpl.levelRequirements.thongHieu}`,
    `- Vận dụng: ${tpl.levelRequirements.vanDung}`,
    `- Vận dụng cao: ${tpl.levelRequirements.vanDungCao}`,
    `Yêu cầu đầu ra: ${tpl.outputNote}`,
    `Đồng thời tạo 01 câu hỏi Viết văn (4.0đ) bám sát ngữ liệu kèm Rubric chấm điểm rõ từng tiêu chí (cộng đủ 4.0đ) và các lỗi sai thường gặp kèm cách khắc phục.`,
  ].join('\n\n');
}

export const DEFAULT_WRITING_PAIR_CHECKLIST_PREVIEW: {
  stepNumber: number;
  title: string;
  checkQuestion: string;
}[] = [
  {
    stepNumber: 1,
    title: 'Bố cục & dung lượng đúng yêu cầu',
    checkQuestion:
      'Đề NLXH đủ 3 phần bài văn (Mở – Thân – Kết); đề NLVH đúng hình thức 1 đoạn văn hoàn chỉnh, không xuống dòng tùy tiện.',
  },
  {
    stepNumber: 2,
    title: 'Từ nối & mạch liên kết câu',
    checkQuestion:
      'Đã có các từ nối, phép liên kết (bởi vậy, tuy nhiên, không chỉ… mà còn…, mặt khác…) giúp ý chuyển mượt mà chưa?',
  },
  {
    stepNumber: 3,
    title: 'Dẫn chứng thực tế (NLXH)',
    checkQuestion:
      'Bài viết NLXH đã đưa ra ít nhất 01 dẫn chứng thực tế cụ thể, rõ tên người/việc/sự kiện và phân tích gắn với vấn đề chưa?',
  },
  {
    stepNumber: 4,
    title: 'Tránh lỗi diễn xuôi (NLVH)',
    checkQuestion:
      'Đoạn văn NLVH có chỉ ra từ ngữ, hình ảnh, biện pháp tu từ và phân tích tác dụng thay vì chỉ kể lại/diễn xuôi nội dung không?',
  },
  {
    stepNumber: 5,
    title: 'Chính tả, dấu câu & diễn đạt',
    checkQuestion:
      'Đã đọc lại để sửa lỗi lặp từ, câu què/câu cụt, sai chính tả và dùng từ giàu cảm xúc, phù hợp văn nghị luận chưa?',
  },
];

export function buildWritingPairPrompt(params: {
  title?: string;
  source?: string;
  passageText: string;
}): string {
  const titleLine = params.title?.trim()
    ? `Tên ngữ liệu: ${params.title.trim()}`
    : 'Tên ngữ liệu: (Tự đặt ngắn gọn phù hợp nội dung)';
  const sourceLine = params.source?.trim()
    ? `Nguồn trích dẫn: ${params.source.trim()}`
    : 'Nguồn trích dẫn: (Chưa ghi rõ)';

  return [
    'Dựa vào ngữ liệu dưới đây, hãy tạo 02 đề bài viết văn ngắn cho học sinh lớp 9 (Chương trình GDPT 2018 – Kết nối tri thức với cuộc sống):',
    titleLine,
    sourceLine,
    `Ngữ liệu:\n${params.passageText.trim()}`,
    '1. Đề NLXH (Viết bài văn): Nêu suy nghĩ về một vấn đề xã hội gợi ra từ ngữ liệu (Yêu cầu HS đưa ra ít nhất 01 dẫn chứng thực tế). Kèm định hướng vấn đề, dung lượng gợi ý, dàn ý ngắn gọn (Mở bài, Thân bài, Kết bài) và gợi ý hướng chọn dẫn chứng thực tế.',
    '2. Đề NLVH (Viết đoạn văn): Phân tích đặc sắc nghệ thuật hoặc vẻ đẹp tâm hồn nhân vật/tác giả qua ngữ liệu. Kèm trọng tâm cần làm rõ, dung lượng gợi ý, cấu trúc đoạn văn (mở đoạn, triển khai, kết đoạn) và mẹo tránh lỗi diễn xuôi.',
    '3. Yêu cầu bổ sung: Xây dựng một Bảng kiểm (Rubric Checklist 5 bước) để học sinh tự soi lỗi bài viết của mình trước khi nộp (bao gồm các kiểm tra thiết thực như: bố cục & dung lượng, đã có từ nối liên kết chưa, đã có dẫn chứng thực tế chưa, có bị lỗi diễn xuôi không, lỗi chính tả & diễn đạt).',
  ].join('\n\n');
}

