// Nội dung lộ trình (sinh từ dữ liệu cũ, chỉnh tay được). Kiểu dữ liệu: ./types.ts
import type { Phase, LessonRow, Week, VocabTopic } from "./types";

export const PROFILE = {
  "startBand": 4,
  "targetBand": 6.5,
  "weeks": 12,
  "minutesPerDay": 60
} as const;

export const PHASES: Phase[] = [
  {
    "id": 1,
    "name": "Giai đoạn 1 – Nền tảng",
    "weeks": [
      1,
      4
    ],
    "target": "4.5 – 5.0",
    "desc": "Listening Part 1–2 (Cam 18), Reading Passage 1, Writing Task 1, Speaking Part 1. Sửa ngữ pháp cốt lõi."
  },
  {
    "id": 2,
    "name": "Giai đoạn 2 – Phát triển",
    "weeks": [
      5,
      8
    ],
    "target": "5.5",
    "desc": "Listening Part 3 + nghe sâu, Reading Passage 2, Writing Task 2 + bản đồ/bảng, Speaking Part 2."
  },
  {
    "id": 3,
    "name": "Giai đoạn 3 – Luyện đề",
    "weeks": [
      9,
      12
    ],
    "target": "6.0 – 6.5",
    "desc": "Listening Part 4, Reading Passage 3, Writing Task 2, Speaking Part 3. Chủ nhật thi thử full."
  }
];

/** Kho bài Cambridge 17 & 18. id = "<sách>-<test>-<L|R|W|S><part>" */
export const LESSON_ROWS: LessonRow[] = [
  {
    "id": "17-1-L1",
    "title": "Buckworth Conservation Group",
    "topic": "Nhóm tình nguyện bảo tồn thiên nhiên",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-1-L2",
    "title": "Boat trip round Tasmania",
    "topic": "Chuyến du thuyền quanh đảo Tasmania",
    "qtypes": "Multiple choice, chọn 2 đáp án",
    "total": 10
  },
  {
    "id": "17-1-L3",
    "title": "Work experience for veterinary science students",
    "topic": "Thực tập của sinh viên ngành thú y",
    "qtypes": "Multiple choice, matching",
    "total": 10
  },
  {
    "id": "17-1-L4",
    "title": "Labyrinths",
    "topic": "Mê cung trong lịch sử và đời sống",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-1-R1",
    "title": "The development of the London underground railway",
    "topic": "Lịch sử tàu điện ngầm London",
    "qtypes": "Note/sentence completion, True/False/Not Given",
    "total": 13
  },
  {
    "id": "17-1-R2",
    "title": "Stadiums: past, present and future",
    "topic": "Sân vận động qua các thời kỳ",
    "qtypes": "Matching information, summary completion, chọn 2 đáp án",
    "total": 13
  },
  {
    "id": "17-1-R3",
    "title": "To catch a king",
    "topic": "Cuộc chạy trốn của vua Charles II (1651)",
    "qtypes": "Summary (phrase list), Yes/No/Not Given, multiple choice",
    "total": 14
  },
  {
    "id": "17-1-W1",
    "title": "Task 1 – Maps",
    "topic": "Khu công nghiệp Norbiton: hiện tại và quy hoạch tương lai",
    "qtypes": "Maps (so sánh 2 bản đồ)",
    "total": 0
  },
  {
    "id": "17-1-W2",
    "title": "Task 2 – Taking risks",
    "topic": "Chấp nhận rủi ro trong công việc và cuộc sống: lợi có lớn hơn hại?",
    "qtypes": "Advantages outweigh disadvantages",
    "total": 0
  },
  {
    "id": "17-1-S1",
    "title": "Part 1 – History",
    "topic": "Lịch sử",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "17-1-S2",
    "title": "Part 2 – The neighbourhood you lived in as a child",
    "topic": "Khu phố bạn sống hồi nhỏ",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "17-1-S3",
    "title": "Part 3 – Neighbours; facilities in cities",
    "topic": "Hàng xóm; tiện ích đô thị",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "17-2-L1",
    "title": "Voluntary work in Southoe village",
    "topic": "Công việc tình nguyện ở làng Southoe",
    "qtypes": "Note + table completion",
    "total": 10
  },
  {
    "id": "17-2-L2",
    "title": "Oniton Hall",
    "topic": "Tham quan trang viên Oniton Hall",
    "qtypes": "Multiple choice, matching",
    "total": 10
  },
  {
    "id": "17-2-L3",
    "title": "A production of Romeo and Juliet",
    "topic": "Thảo luận vở kịch Romeo và Juliet",
    "qtypes": "Chọn 2 đáp án, matching, multiple choice",
    "total": 10
  },
  {
    "id": "17-2-L4",
    "title": "Digital technology and the Icelandic language",
    "topic": "Công nghệ số ảnh hưởng tiếng Iceland",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-2-R1",
    "title": "The Dead Sea Scrolls",
    "topic": "Phát hiện cuộn sách cổ Biển Chết",
    "qtypes": "Note completion, True/False/Not Given",
    "total": 13
  },
  {
    "id": "17-2-R2",
    "title": "A second attempt at domesticating the tomato",
    "topic": "Thuần hoá lại cây cà chua bằng công nghệ gen",
    "qtypes": "Matching information, matching researchers, sentence completion",
    "total": 13
  },
  {
    "id": "17-2-R3",
    "title": "Insight or evolution?",
    "topic": "Khám phá khoa học: thiên tài hay thử–sai?",
    "qtypes": "Multiple choice, Yes/No/Not Given, summary (word list)",
    "total": 14
  },
  {
    "id": "17-2-W1",
    "title": "Task 1 – Table + 2 pie charts",
    "topic": "Nguồn thu và cách chi ngân sách cảnh sát (2017 vs 2018)",
    "qtypes": "Table + pie charts",
    "total": 0
  },
  {
    "id": "17-2-W2",
    "title": "Task 2 – Children and smartphones",
    "topic": "Vì sao trẻ dùng smartphone nhiều giờ? Tích cực hay tiêu cực?",
    "qtypes": "Two-part question",
    "total": 0
  },
  {
    "id": "17-2-S1",
    "title": "Part 1 – Reading",
    "topic": "Thói quen đọc",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "17-2-S2",
    "title": "Part 2 – A big city you would like to visit",
    "topic": "Thành phố lớn bạn muốn đến",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "17-2-S3",
    "title": "Part 3 – Visiting cities; growth of cities",
    "topic": "Du lịch thành phố; sự phát triển đô thị",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "17-3-L1",
    "title": "Advice on surfing holidays",
    "topic": "Tư vấn kỳ nghỉ lướt sóng",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-3-L2",
    "title": "Childcare service",
    "topic": "Dịch vụ trông trẻ ngoài giờ ở trường",
    "qtypes": "Chọn 2 đáp án, multiple choice, matching",
    "total": 10
  },
  {
    "id": "17-3-L3",
    "title": "Holly's work placement tutorial",
    "topic": "Buổi hướng dẫn thực tập ngành tổ chức sự kiện",
    "qtypes": "Multiple choice, matching",
    "total": 10
  },
  {
    "id": "17-3-L4",
    "title": "Bird migration theory",
    "topic": "Lý thuyết về chim di cư",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-3-R1",
    "title": "The thylacine",
    "topic": "Sự tuyệt chủng của hổ Tasmania",
    "qtypes": "Note completion, True/False/Not Given",
    "total": 13
  },
  {
    "id": "17-3-R2",
    "title": "Palm oil",
    "topic": "Dầu cọ và tác động môi trường",
    "qtypes": "Matching information, chọn 2 đáp án, sentence completion",
    "total": 13
  },
  {
    "id": "17-3-R3",
    "title": "Building the Skyline: Manhattan's Skyscrapers",
    "topic": "Sự ra đời nhà chọc trời ở Manhattan",
    "qtypes": "Multiple choice, Yes/No/Not Given, summary (phrase list)",
    "total": 14
  },
  {
    "id": "17-3-W1",
    "title": "Task 1 – Bar chart",
    "topic": "Chi tiêu trung bình hằng tuần của gia đình (1968 vs 2018)",
    "qtypes": "Bar chart",
    "total": 0
  },
  {
    "id": "17-3-W2",
    "title": "Task 2 – Doctors & engineers working abroad",
    "topic": "Bác sĩ, kỹ sư nên làm ở nước đào tạo hay được tự do ra nước ngoài?",
    "qtypes": "Discussion + opinion",
    "total": 0
  },
  {
    "id": "17-3-S1",
    "title": "Part 1 – Drinks",
    "topic": "Đồ uống",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "17-3-S2",
    "title": "Part 2 – A monument you like",
    "topic": "Một công trình/tượng đài bạn thích",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "17-3-S3",
    "title": "Part 3 – Public monuments; architecture",
    "topic": "Tượng đài công cộng; kiến trúc",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "17-4-L1",
    "title": "Easy Life Cleaning Services",
    "topic": "Dịch vụ dọn dẹp nhà cửa",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-4-L2",
    "title": "High staff turnover in hotels",
    "topic": "Nhân viên khách sạn nghỉ việc nhiều",
    "qtypes": "Multiple choice, matching",
    "total": 10
  },
  {
    "id": "17-4-L3",
    "title": "Items of sporting equipment",
    "topic": "Lịch sử dụng cụ thể thao",
    "qtypes": "Chọn 2 đáp án, matching",
    "total": 10
  },
  {
    "id": "17-4-L4",
    "title": "Maple syrup",
    "topic": "Siro cây phong",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "17-4-R1",
    "title": "Bats to the rescue",
    "topic": "Dơi giúp diệt sâu hại lúa ở Madagascar",
    "qtypes": "True/False/Not Given, table completion",
    "total": 13
  },
  {
    "id": "17-4-R2",
    "title": "Does education fuel economic growth?",
    "topic": "Giáo dục có thúc đẩy tăng trưởng kinh tế?",
    "qtypes": "Matching information, summary completion, chọn 2 đáp án",
    "total": 13
  },
  {
    "id": "17-4-R3",
    "title": "Timur Gareyev – blindfold chess champion",
    "topic": "Nhà vô địch cờ vua bịt mắt và bộ não",
    "qtypes": "Matching information, True/False/Not Given, summary",
    "total": 14
  },
  {
    "id": "17-4-W1",
    "title": "Task 1 – Graph",
    "topic": "Số cửa hàng đóng cửa và mở mới (2011–2018)",
    "qtypes": "Line graph",
    "total": 0
  },
  {
    "id": "17-4-W2",
    "title": "Task 2 – Alternative medicine",
    "topic": "Ngày càng nhiều người dùng y học thay thế: tích cực hay tiêu cực?",
    "qtypes": "Positive / negative development",
    "total": 0
  },
  {
    "id": "17-4-S1",
    "title": "Part 1 – Maps",
    "topic": "Bản đồ",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "17-4-S2",
    "title": "Part 2 – A time you had to do something in a hurry",
    "topic": "Lần bạn phải làm gì đó thật vội",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "17-4-S3",
    "title": "Part 3 – Arriving late; managing study time",
    "topic": "Đến muộn; quản lý thời gian học",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "18-1-L1",
    "title": "Transport survey",
    "topic": "Khảo sát giao thông",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-1-L2",
    "title": "Becoming a volunteer for ACE",
    "topic": "Làm tình nguyện viên cho tổ chức ACE",
    "qtypes": "Multiple choice, chọn 2 đáp án, matching",
    "total": 10
  },
  {
    "id": "18-1-L3",
    "title": "Jobs in fashion design",
    "topic": "Nghề thiết kế thời trang",
    "qtypes": "Multiple choice, chọn 2 đáp án",
    "total": 10
  },
  {
    "id": "18-1-L4",
    "title": "Elephant translocation",
    "topic": "Di dời voi đến khu bảo tồn mới",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-1-R1",
    "title": "Urban farming",
    "topic": "Nông trại trên sân thượng ở Paris",
    "qtypes": "Sentence + table completion, True/False/Not Given",
    "total": 13
  },
  {
    "id": "18-1-R2",
    "title": "Forest management in Pennsylvania, USA",
    "topic": "Quản lý rừng và gỗ làm năng lượng sinh học",
    "qtypes": "Matching information, matching, sentence completion",
    "total": 13
  },
  {
    "id": "18-1-R3",
    "title": "Conquering Earth's space junk problem",
    "topic": "Rác vũ trụ quanh Trái Đất",
    "qtypes": "Matching information, summary, matching people",
    "total": 14
  },
  {
    "id": "18-1-W1",
    "title": "Task 1 – Line graph (ĐÃ LÀM)",
    "topic": "Tỉ lệ dân số sống ở thành phố tại 4 nước châu Á",
    "qtypes": "Line graph",
    "total": 0
  },
  {
    "id": "18-1-W2",
    "title": "Task 2 – Aim of science (ĐÃ LÀM)",
    "topic": "Mục đích chính của khoa học là cải thiện cuộc sống?",
    "qtypes": "Opinion",
    "total": 0
  },
  {
    "id": "18-1-S1",
    "title": "Part 1 – Paying bills",
    "topic": "Thanh toán hoá đơn",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "18-1-S2",
    "title": "Part 2 – Food or drink you learned to prepare",
    "topic": "Món ăn/đồ uống bạn đã học làm",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "18-1-S3",
    "title": "Part 3 – Children learning to cook; professional chefs",
    "topic": "Trẻ em học nấu ăn; đầu bếp chuyên nghiệp",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "18-2-L1",
    "title": "Working at Milo's Restaurants",
    "topic": "Tuyển dụng ở chuỗi nhà hàng Milo's",
    "qtypes": "Note + table completion",
    "total": 10
  },
  {
    "id": "18-2-L2",
    "title": "Housing development",
    "topic": "Dự án khu nhà ở mới",
    "qtypes": "Chọn 2 đáp án, map labelling",
    "total": 10
  },
  {
    "id": "18-2-L3",
    "title": "The Laki eruption",
    "topic": "Vụ phun trào núi lửa Laki (1783)",
    "qtypes": "Multiple choice, chọn 2 đáp án, matching",
    "total": 10
  },
  {
    "id": "18-2-L4",
    "title": "Pockets",
    "topic": "Lịch sử chiếc túi áo trong thời trang châu Âu",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-2-R1",
    "title": "Stonehenge",
    "topic": "Bãi đá cổ Stonehenge: xây thế nào, để làm gì",
    "qtypes": "Note completion, True/False/Not Given",
    "total": 13
  },
  {
    "id": "18-2-R2",
    "title": "Living with artificial intelligence",
    "topic": "Sống chung với trí tuệ nhân tạo",
    "qtypes": "Multiple choice, Yes/No/Not Given, summary",
    "total": 13
  },
  {
    "id": "18-2-R3",
    "title": "An ideal city",
    "topic": "Thành phố lý tưởng của Leonardo da Vinci",
    "qtypes": "True/False/Not Given, summary completion",
    "total": 14
  },
  {
    "id": "18-2-W1",
    "title": "Task 1 – Bar chart",
    "topic": "Số hộ gia đình Mỹ theo mức thu nhập (2007, 2011, 2015)",
    "qtypes": "Bar chart",
    "total": 0
  },
  {
    "id": "18-2-W2",
    "title": "Task 2 – University: other subjects?",
    "topic": "Sinh viên nên học thêm môn khác hay chỉ tập trung chuyên ngành?",
    "qtypes": "Discussion + opinion",
    "total": 0
  },
  {
    "id": "18-2-S1",
    "title": "Part 1 – Science",
    "topic": "Khoa học",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "18-2-S2",
    "title": "Part 2 – A tourist attraction you would recommend",
    "topic": "Một điểm du lịch ở nước bạn đáng giới thiệu",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "18-2-S3",
    "title": "Part 3 – Museums & galleries; tourism",
    "topic": "Bảo tàng, phòng tranh; ngành du lịch",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "18-3-L1",
    "title": "Wayside Camera Club",
    "topic": "Đăng ký câu lạc bộ nhiếp ảnh",
    "qtypes": "Form/note + table completion",
    "total": 10
  },
  {
    "id": "18-3-L2",
    "title": "Picking wild mushrooms",
    "topic": "Hái nấm dại an toàn",
    "qtypes": "Chọn 2 đáp án, multiple choice",
    "total": 10
  },
  {
    "id": "18-3-L3",
    "title": "Automation and the future of work",
    "topic": "Tự động hoá và tương lai việc làm",
    "qtypes": "Chọn 2 đáp án, matching",
    "total": 10
  },
  {
    "id": "18-3-L4",
    "title": "Space Traffic Management",
    "topic": "Quản lý giao thông ngoài vũ trụ",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-3-R1",
    "title": "Materials to take us beyond concrete",
    "topic": "Vật liệu xây dựng thay thế bê tông",
    "qtypes": "Matching information, summary, matching people",
    "total": 13
  },
  {
    "id": "18-3-R2",
    "title": "The steam car",
    "topic": "Xe hơi chạy bằng hơi nước",
    "qtypes": "Matching headings, multiple choice, summary",
    "total": 13
  },
  {
    "id": "18-3-R3",
    "title": "The case for mixed-ability classes",
    "topic": "Lớp học trộn trình độ hay chia lớp theo năng lực",
    "qtypes": "Multiple choice, summary (phrase list), Yes/No/Not Given",
    "total": 14
  },
  {
    "id": "18-3-W1",
    "title": "Task 1 – Plans",
    "topic": "Sơ đồ thư viện 20 năm trước và hiện nay",
    "qtypes": "Plans / maps",
    "total": 0
  },
  {
    "id": "18-3-W2",
    "title": "Task 2 – Moving to cities",
    "topic": "Người nông thôn chuyển lên thành phố: tích cực hay tiêu cực?",
    "qtypes": "Positive / negative development",
    "total": 0
  },
  {
    "id": "18-3-S1",
    "title": "Part 1 – Online shopping",
    "topic": "Mua sắm online",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "18-3-S2",
    "title": "Part 2 – Visiting a family member's home",
    "topic": "Lần đến thăm nhà người thân mà bạn thích",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "18-3-S3",
    "title": "Part 3 – Family occasions; family life",
    "topic": "Dịp sum họp gia đình; đời sống gia đình",
    "qtypes": "Speaking Part 3",
    "total": 0
  },
  {
    "id": "18-4-L1",
    "title": "Job details from an employment agency",
    "topic": "Thông tin việc làm từ công ty giới thiệu việc",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-4-L2",
    "title": "The Museum of Farming Life",
    "topic": "Tham quan bảo tàng đời sống nông trại",
    "qtypes": "Multiple choice, matching",
    "total": 10
  },
  {
    "id": "18-4-L3",
    "title": "Origami in education",
    "topic": "Gấp giấy origami trong giáo dục",
    "qtypes": "Chọn 2 đáp án, matching, multiple choice",
    "total": 10
  },
  {
    "id": "18-4-L4",
    "title": "Victor Hugo",
    "topic": "Nhà văn Victor Hugo",
    "qtypes": "Note completion",
    "total": 10
  },
  {
    "id": "18-4-R1",
    "title": "Green roofs",
    "topic": "Mái nhà xanh ở đô thị",
    "qtypes": "Matching information, summary, chọn 2 đáp án",
    "total": 13
  },
  {
    "id": "18-4-R2",
    "title": "The growth mindset",
    "topic": "Tư duy phát triển trong giáo dục",
    "qtypes": "Multiple choice, matching people, Yes/No/Not Given",
    "total": 13
  },
  {
    "id": "18-4-R3",
    "title": "Alfred Wegener and continental drift",
    "topic": "Alfred Wegener và thuyết trôi dạt lục địa",
    "qtypes": "Yes/No/Not Given, summary (phrase list), multiple choice",
    "total": 14
  },
  {
    "id": "18-4-W1",
    "title": "Task 1 – Graph",
    "topic": "Biến động giá trung bình hằng tháng của 3 kim loại (2014)",
    "qtypes": "Line graph",
    "total": 0
  },
  {
    "id": "18-4-W2",
    "title": "Task 2 – Ageing population",
    "topic": "Dân số già hoá: lợi có lớn hơn hại?",
    "qtypes": "Advantages outweigh disadvantages",
    "total": 0
  },
  {
    "id": "18-4-S1",
    "title": "Part 1 – Sleep",
    "topic": "Giấc ngủ",
    "qtypes": "Speaking Part 1",
    "total": 0
  },
  {
    "id": "18-4-S2",
    "title": "Part 2 – Someone who became a good friend",
    "topic": "Lần gặp người sau này thành bạn thân",
    "qtypes": "Speaking Part 2",
    "total": 0
  },
  {
    "id": "18-4-S3",
    "title": "Part 3 – Friends at school; making friends",
    "topic": "Bạn bè ở trường; kết bạn",
    "qtypes": "Speaking Part 3",
    "total": 0
  }
];

/** Writing Cam 18 Test 1 đã làm trước khi dùng app */
export const ALREADY_DONE = [
  "18-1-W1",
  "18-1-W2"
];

/** 12 tuần. L: [ngày1-a, ngày1-b, ngày5] (null = nghe sâu / chép chính tả) · R: [ngày2, ngày5] · W: [ngày3, ngày6] · S: [ngày4, ngày6] */
export const WEEKS: Week[] = [
  {
    "w": 1,
    "theme": "Công việc & Lịch sử cổ đại",
    "vocab": "work",
    "grammar": "Thì hiện tại: đơn, tiếp diễn, hoàn thành",
    "pron": "Âm cuối /s/, /z/, /ɪz/",
    "L": [
      "18-4-L1",
      "18-2-L1",
      null
    ],
    "R": [
      "17-2-R1",
      "18-2-R1"
    ],
    "W": [
      "17-3-W1",
      null
    ],
    "S": [
      "17-1-S1",
      "18-1-S1"
    ]
  },
  {
    "w": 2,
    "theme": "Thiên nhiên & Động vật",
    "vocab": "environment",
    "grammar": "Quá khứ đơn & quá khứ tiếp diễn; so sánh hơn/nhất",
    "pron": "Đuôi -ed: /t/, /d/, /ɪd/",
    "L": [
      "18-3-L1",
      "18-3-L2",
      null
    ],
    "R": [
      "17-3-R1",
      "17-4-R1"
    ],
    "W": [
      "17-4-W1",
      null
    ],
    "S": [
      "17-3-S1",
      "18-4-S1"
    ]
  },
  {
    "w": 3,
    "theme": "Thành phố & Giao thông",
    "vocab": "urban",
    "grammar": "Mệnh đề quan hệ (who, which, that, where)",
    "pron": "Trọng âm từ 2–3 âm tiết",
    "L": [
      "18-1-L1",
      "18-2-L2",
      null
    ],
    "R": [
      "17-1-R1",
      "18-4-R1"
    ],
    "W": [
      "18-2-W1",
      null
    ],
    "S": [
      "17-4-S1",
      "18-3-S1"
    ]
  },
  {
    "w": 4,
    "theme": "Du lịch, Ẩm thực & Vật liệu",
    "vocab": "travel",
    "grammar": "Câu điều kiện loại 1, 2; câu bị động",
    "pron": "Nối âm phụ âm – nguyên âm",
    "L": [
      "18-1-L2",
      "18-4-L2",
      null
    ],
    "R": [
      "18-1-R1",
      "18-3-R1"
    ],
    "W": [
      "18-3-W2",
      null
    ],
    "S": [
      "17-2-S1",
      "18-2-S1"
    ],
    "test": {
      "kind": "mini",
      "ref": "Cam 16 Test 1"
    }
  },
  {
    "w": 5,
    "theme": "Giáo dục",
    "vocab": "education",
    "grammar": "Mạo từ a/an/the; danh từ đếm được & không đếm được",
    "pron": "Ngữ điệu câu hỏi và câu kể",
    "L": [
      "18-4-L3",
      null,
      null
    ],
    "R": [
      "17-4-R2",
      "18-4-R2"
    ],
    "W": [
      "18-2-W2",
      null
    ],
    "S": [
      "17-4-S2",
      "18-4-S2"
    ]
  },
  {
    "w": 6,
    "theme": "Công nghệ & Khoa học",
    "vocab": "technology",
    "grammar": "Từ nối & liên kết (however, whereas, as a result…)",
    "pron": "Nhấn trọng âm câu",
    "L": [
      "18-3-L3",
      null,
      null
    ],
    "R": [
      "18-2-R2",
      "18-3-R2"
    ],
    "W": [
      "17-2-W2",
      null
    ],
    "S": [
      "18-1-S2",
      "18-3-S2"
    ]
  },
  {
    "w": 7,
    "theme": "Thực phẩm, Nông nghiệp & Nghề nghiệp",
    "vocab": "food",
    "grammar": "Mệnh đề trạng ngữ (although, unless, so that…)",
    "pron": "Ngắt cụm ý khi nói (chunking)",
    "L": [
      "18-1-L3",
      null,
      null
    ],
    "R": [
      "17-3-R2",
      "17-2-R2"
    ],
    "W": [
      "17-2-W1",
      null
    ],
    "S": [
      "17-2-S2",
      "18-2-S2"
    ]
  },
  {
    "w": 8,
    "theme": "Văn hoá, Nghệ thuật & Tài nguyên",
    "vocab": "culture",
    "grammar": "Modal verbs & hedging (may, might, tend to…)",
    "pron": "Tốc độ nói, giảm từ đệm (uhm, ah)",
    "L": [
      "18-2-L3",
      null,
      null
    ],
    "R": [
      "17-1-R2",
      "18-1-R2"
    ],
    "W": [
      "17-1-W1",
      null
    ],
    "S": [
      "17-1-S2",
      "17-3-S2"
    ],
    "test": {
      "kind": "mini",
      "ref": "Cam 16 Test 2"
    }
  },
  {
    "w": 9,
    "theme": "Khoa học & Vũ trụ",
    "vocab": "science",
    "grammar": "Lỗi sai phổ biến của người Việt (S-V agreement, mạo từ, thì)",
    "pron": "Ghi âm, nghe lại, sửa phát âm",
    "L": [
      "18-3-L4",
      null,
      null
    ],
    "R": [
      "18-1-R3",
      "18-4-R3"
    ],
    "W": [
      "17-3-W2",
      "18-4-W1"
    ],
    "S": [
      "17-4-S3",
      "18-1-S3"
    ],
    "test": {
      "kind": "full",
      "ref": "Cam 19 Test 1"
    }
  },
  {
    "w": 10,
    "theme": "Trí óc, Ngôn ngữ & Sức khoẻ",
    "vocab": "health",
    "grammar": "Cấu trúc nâng cao: rút gọn mệnh đề, cleft sentence",
    "pron": "Shadowing 10 phút",
    "L": [
      "18-1-L4",
      null,
      null
    ],
    "R": [
      "17-2-R3",
      "17-4-R3"
    ],
    "W": [
      "17-4-W2",
      "18-3-W1"
    ],
    "S": [
      "18-3-S3",
      "18-4-S3"
    ],
    "test": {
      "kind": "full",
      "ref": "Cam 19 Test 2"
    }
  },
  {
    "w": 11,
    "theme": "Lịch sử & Xã hội",
    "vocab": "history",
    "grammar": "Ôn tổng hợp theo sổ lỗi cá nhân",
    "pron": "Shadowing & tự nhận xét ghi âm",
    "L": [
      "18-2-L4",
      "18-4-L4",
      null
    ],
    "R": [
      "17-1-R3",
      "18-2-R3"
    ],
    "W": [
      "18-4-W2",
      "17-1-W2"
    ],
    "S": [
      "17-1-S3",
      "17-2-S3"
    ],
    "test": {
      "kind": "full",
      "ref": "Cam 19 Test 3"
    }
  },
  {
    "w": 12,
    "theme": "Kinh tế, Đô thị & Ôn tổng",
    "vocab": "economy",
    "grammar": "Ôn nhẹ – không học kiến thức mới",
    "pron": "Ngủ đủ, kiểm tra thủ tục thi",
    "L": [
      null,
      null,
      null
    ],
    "R": [
      "17-3-R3",
      "18-3-R3"
    ],
    "W": [
      null,
      null
    ],
    "S": [
      "17-3-S3",
      "18-2-S3"
    ],
    "test": {
      "kind": "full",
      "ref": "Cam 19 Test 4"
    }
  }
];

export const VOCAB_TOPICS: Record<string, VocabTopic> = {
  "work": {
    "name": "Work & Ancient history",
    "week": 1,
    "words": [
      {
        "w": "employment agency",
        "m": "công ty giới thiệu việc làm",
        "ex": "I found my first job through an employment agency."
      },
      {
        "w": "staff turnover",
        "m": "tỉ lệ nhân viên nghỉ việc",
        "ex": "High staff turnover is expensive for hotels."
      },
      {
        "w": "applicant",
        "m": "ứng viên",
        "ex": "There were 50 applicants for the position."
      },
      {
        "w": "shift",
        "m": "ca làm việc",
        "ex": "She works the night shift at the hotel."
      },
      {
        "w": "reference",
        "m": "thư giới thiệu (của người cũ)",
        "ex": "Please provide two references from previous employers."
      },
      {
        "w": "full-time / part-time",
        "m": "toàn thời gian / bán thời gian",
        "ex": "He has a part-time job at a restaurant."
      },
      {
        "w": "job satisfaction",
        "m": "sự hài lòng trong công việc",
        "ex": "Job satisfaction matters more than salary to many people."
      },
      {
        "w": "ancient",
        "m": "cổ đại",
        "ex": "Stonehenge is an ancient monument."
      },
      {
        "w": "archaeologist",
        "m": "nhà khảo cổ",
        "ex": "Archaeologists found tools near the site."
      },
      {
        "w": "excavate",
        "m": "khai quật",
        "ex": "The team excavated the area for ten years."
      },
      {
        "w": "manuscript",
        "m": "bản viết tay",
        "ex": "The scrolls are among the oldest manuscripts in the world."
      },
      {
        "w": "date back to",
        "m": "có từ (thời điểm)",
        "ex": "The stones date back to around 3000 BC."
      }
    ]
  },
  "environment": {
    "name": "Nature & Animals",
    "week": 2,
    "words": [
      {
        "w": "conservation",
        "m": "sự bảo tồn",
        "ex": "The group does conservation work every weekend."
      },
      {
        "w": "habitat",
        "m": "môi trường sống",
        "ex": "Farming destroyed the animal's natural habitat."
      },
      {
        "w": "extinct",
        "m": "tuyệt chủng",
        "ex": "The thylacine became extinct in the 1930s."
      },
      {
        "w": "species",
        "m": "loài",
        "ex": "Many species of bats eat insects."
      },
      {
        "w": "predator",
        "m": "động vật săn mồi",
        "ex": "The thylacine was a top predator in Tasmania."
      },
      {
        "w": "pest",
        "m": "sâu bệnh, loài gây hại",
        "ex": "Bats help farmers control pests in rice fields."
      },
      {
        "w": "crop",
        "m": "cây trồng, vụ mùa",
        "ex": "Rice is the main crop in this region."
      },
      {
        "w": "wildlife",
        "m": "động vật hoang dã",
        "ex": "The park is home to a lot of wildlife."
      },
      {
        "w": "poisonous",
        "m": "có độc",
        "ex": "Some wild mushrooms are poisonous."
      },
      {
        "w": "hunt",
        "m": "săn bắt",
        "ex": "Farmers hunted the animal because it attacked sheep."
      },
      {
        "w": "ecosystem",
        "m": "hệ sinh thái",
        "ex": "Removing one species can damage the whole ecosystem."
      },
      {
        "w": "endangered",
        "m": "có nguy cơ tuyệt chủng",
        "ex": "These birds are now endangered."
      }
    ]
  },
  "urban": {
    "name": "Cities & Transport",
    "week": 3,
    "words": [
      {
        "w": "underground railway",
        "m": "tàu điện ngầm",
        "ex": "London built the first underground railway in 1863."
      },
      {
        "w": "commuter",
        "m": "người đi làm hằng ngày",
        "ex": "Thousands of commuters use the line every morning."
      },
      {
        "w": "traffic congestion",
        "m": "ùn tắc giao thông",
        "ex": "Traffic congestion wastes millions of hours each year."
      },
      {
        "w": "public transport",
        "m": "phương tiện công cộng",
        "ex": "Cheap public transport reduces car use."
      },
      {
        "w": "infrastructure",
        "m": "cơ sở hạ tầng",
        "ex": "The city needs to invest in infrastructure."
      },
      {
        "w": "residential",
        "m": "thuộc khu dân cư",
        "ex": "The area will become residential."
      },
      {
        "w": "housing development",
        "m": "khu nhà ở mới",
        "ex": "A new housing development will be built next to the park."
      },
      {
        "w": "pedestrian",
        "m": "người đi bộ",
        "ex": "The bridge is only for pedestrians and cyclists."
      },
      {
        "w": "construction",
        "m": "sự xây dựng",
        "ex": "Construction of the tunnel took five years."
      },
      {
        "w": "green roof",
        "m": "mái nhà phủ cây xanh",
        "ex": "Green roofs keep buildings cool in summer."
      },
      {
        "w": "urban",
        "m": "thuộc đô thị",
        "ex": "Urban areas are growing fast in Asia."
      },
      {
        "w": "overcrowded",
        "m": "quá đông đúc",
        "ex": "Trains are overcrowded during rush hour."
      }
    ]
  },
  "travel": {
    "name": "Travel, Food & Materials",
    "week": 4,
    "words": [
      {
        "w": "accommodation",
        "m": "chỗ ở",
        "ex": "The price includes accommodation and meals."
      },
      {
        "w": "itinerary",
        "m": "lịch trình",
        "ex": "The itinerary includes a boat trip around the island."
      },
      {
        "w": "destination",
        "m": "điểm đến",
        "ex": "Tasmania is a popular destination for nature lovers."
      },
      {
        "w": "equipment hire",
        "m": "thuê dụng cụ",
        "ex": "Equipment hire costs $20 a day."
      },
      {
        "w": "beginner",
        "m": "người mới bắt đầu",
        "ex": "The surf school offers lessons for beginners."
      },
      {
        "w": "ingredient",
        "m": "nguyên liệu",
        "ex": "The restaurant uses fresh local ingredients."
      },
      {
        "w": "rooftop",
        "m": "sân thượng",
        "ex": "Vegetables are grown on a rooftop in Paris."
      },
      {
        "w": "soil",
        "m": "đất trồng",
        "ex": "These plants grow without soil."
      },
      {
        "w": "concrete",
        "m": "bê tông",
        "ex": "Concrete produces a lot of carbon dioxide."
      },
      {
        "w": "durable",
        "m": "bền",
        "ex": "This new material is light but durable."
      },
      {
        "w": "sustainable",
        "m": "bền vững",
        "ex": "Builders are looking for more sustainable materials."
      },
      {
        "w": "alternative",
        "m": "phương án thay thế",
        "ex": "Wood can be an alternative to concrete."
      }
    ]
  },
  "education": {
    "name": "Education",
    "week": 5,
    "words": [
      {
        "w": "curriculum",
        "m": "chương trình học",
        "ex": "Origami could be added to the maths curriculum."
      },
      {
        "w": "work placement",
        "m": "kỳ thực tập",
        "ex": "Students do a work placement in their second year."
      },
      {
        "w": "practical experience",
        "m": "kinh nghiệm thực tế",
        "ex": "Vets need a lot of practical experience."
      },
      {
        "w": "literacy",
        "m": "khả năng đọc viết",
        "ex": "Literacy rates rose quickly in the 19th century."
      },
      {
        "w": "economic growth",
        "m": "tăng trưởng kinh tế",
        "ex": "Education can fuel economic growth."
      },
      {
        "w": "mindset",
        "m": "tư duy, lối nghĩ",
        "ex": "A growth mindset helps students learn from mistakes."
      },
      {
        "w": "intelligence",
        "m": "trí thông minh",
        "ex": "Some people think intelligence is fixed."
      },
      {
        "w": "motivation",
        "m": "động lực",
        "ex": "Praise can increase students' motivation."
      },
      {
        "w": "childcare",
        "m": "việc trông trẻ",
        "ex": "The school offers childcare until 6 pm."
      },
      {
        "w": "assess",
        "m": "đánh giá",
        "ex": "Students are assessed at the end of each term."
      },
      {
        "w": "acquire",
        "m": "tiếp thu",
        "ex": "Children acquire skills through play."
      },
      {
        "w": "specialise in",
        "m": "chuyên về",
        "ex": "Some students prefer to specialise in one subject."
      }
    ]
  },
  "technology": {
    "name": "Technology & Science",
    "week": 6,
    "words": [
      {
        "w": "automation",
        "m": "tự động hoá",
        "ex": "Automation has replaced many factory jobs."
      },
      {
        "w": "artificial intelligence",
        "m": "trí tuệ nhân tạo",
        "ex": "Artificial intelligence is changing many industries."
      },
      {
        "w": "algorithm",
        "m": "thuật toán",
        "ex": "The app uses an algorithm to recommend videos."
      },
      {
        "w": "machine",
        "m": "máy móc",
        "ex": "Machines can now do many routine tasks."
      },
      {
        "w": "eruption",
        "m": "sự phun trào",
        "ex": "The volcanic eruption affected the climate in Europe."
      },
      {
        "w": "engine",
        "m": "động cơ",
        "ex": "The steam car had a powerful engine."
      },
      {
        "w": "invention",
        "m": "phát minh",
        "ex": "The steam engine was a key invention."
      },
      {
        "w": "efficient",
        "m": "hiệu quả",
        "ex": "Electric cars are more efficient than steam cars."
      },
      {
        "w": "obsolete",
        "m": "lỗi thời",
        "ex": "Some jobs will become obsolete."
      },
      {
        "w": "screen time",
        "m": "thời gian dùng màn hình",
        "ex": "Children's screen time has increased."
      },
      {
        "w": "addicted to",
        "m": "nghiện",
        "ex": "Some teenagers are addicted to their phones."
      },
      {
        "w": "values",
        "m": "giá trị (đạo đức)",
        "ex": "AI should share human values."
      }
    ]
  },
  "food": {
    "name": "Food, Farming & Careers",
    "week": 7,
    "words": [
      {
        "w": "agriculture",
        "m": "nông nghiệp",
        "ex": "Agriculture is still important in rural areas."
      },
      {
        "w": "harvest",
        "m": "thu hoạch",
        "ex": "Farmers harvest the crop in autumn."
      },
      {
        "w": "plantation",
        "m": "đồn điền",
        "ex": "Palm oil plantations replaced rainforest."
      },
      {
        "w": "deforestation",
        "m": "phá rừng",
        "ex": "Deforestation is a major environmental problem."
      },
      {
        "w": "domesticate",
        "m": "thuần hoá",
        "ex": "Tomatoes were domesticated thousands of years ago."
      },
      {
        "w": "gene",
        "m": "gen",
        "ex": "Scientists edited the plant's genes."
      },
      {
        "w": "wild",
        "m": "hoang dã",
        "ex": "Wild tomatoes are small but nutritious."
      },
      {
        "w": "yield",
        "m": "sản lượng",
        "ex": "The new plant gives a higher yield."
      },
      {
        "w": "livestock",
        "m": "gia súc",
        "ex": "The museum shows how farmers kept livestock."
      },
      {
        "w": "designer",
        "m": "nhà thiết kế",
        "ex": "Fashion designers often start as assistants."
      },
      {
        "w": "event management",
        "m": "quản lý sự kiện",
        "ex": "Holly is studying event management."
      },
      {
        "w": "deadline",
        "m": "hạn chót",
        "ex": "Working to deadlines is an important skill."
      }
    ]
  },
  "culture": {
    "name": "Culture, Arts & Resources",
    "week": 8,
    "words": [
      {
        "w": "performance",
        "m": "buổi biểu diễn",
        "ex": "The performance of Romeo and Juliet was modern."
      },
      {
        "w": "audience",
        "m": "khán giả",
        "ex": "The audience loved the ending."
      },
      {
        "w": "heritage",
        "m": "di sản",
        "ex": "The hall is part of the national heritage."
      },
      {
        "w": "estate",
        "m": "điền trang",
        "ex": "Visitors can walk around the estate."
      },
      {
        "w": "stadium",
        "m": "sân vận động",
        "ex": "The stadium can hold 60,000 people."
      },
      {
        "w": "venue",
        "m": "địa điểm tổ chức",
        "ex": "The stadium is also a venue for concerts."
      },
      {
        "w": "volunteer",
        "m": "tình nguyện viên",
        "ex": "Volunteers help at local events."
      },
      {
        "w": "timber",
        "m": "gỗ (xây dựng)",
        "ex": "The forest provides timber for building."
      },
      {
        "w": "renewable",
        "m": "tái tạo được",
        "ex": "Wood can be a renewable source of energy."
      },
      {
        "w": "monument",
        "m": "tượng đài, công trình kỷ niệm",
        "ex": "The monument was built in 1900."
      },
      {
        "w": "tradition",
        "m": "truyền thống",
        "ex": "This festival is an old tradition."
      },
      {
        "w": "community",
        "m": "cộng đồng",
        "ex": "The stadium brings the local community together."
      }
    ]
  },
  "science": {
    "name": "Science & Space",
    "week": 9,
    "words": [
      {
        "w": "orbit",
        "m": "quỹ đạo",
        "ex": "Thousands of satellites orbit the Earth."
      },
      {
        "w": "satellite",
        "m": "vệ tinh",
        "ex": "The satellite was launched in 2010."
      },
      {
        "w": "debris",
        "m": "mảnh vỡ",
        "ex": "Space debris can damage satellites."
      },
      {
        "w": "collision",
        "m": "va chạm",
        "ex": "A collision in space creates more debris."
      },
      {
        "w": "migration",
        "m": "sự di cư",
        "ex": "Bird migration happens every autumn."
      },
      {
        "w": "theory",
        "m": "lý thuyết",
        "ex": "Wegener's theory was rejected at first."
      },
      {
        "w": "evidence",
        "m": "bằng chứng",
        "ex": "He did not have enough evidence."
      },
      {
        "w": "continent",
        "m": "lục địa",
        "ex": "The continents were once joined together."
      },
      {
        "w": "track",
        "m": "theo dõi",
        "ex": "Scientists track objects in space."
      },
      {
        "w": "relocate",
        "m": "di dời",
        "ex": "The elephants were relocated to a new park."
      },
      {
        "w": "hypothesis",
        "m": "giả thuyết",
        "ex": "The results supported the hypothesis."
      },
      {
        "w": "phenomenon",
        "m": "hiện tượng",
        "ex": "Migration is a natural phenomenon."
      }
    ]
  },
  "health": {
    "name": "Mind, Language & Health",
    "week": 10,
    "words": [
      {
        "w": "cognitive",
        "m": "thuộc nhận thức",
        "ex": "Chess improves cognitive skills."
      },
      {
        "w": "memory",
        "m": "trí nhớ",
        "ex": "Blindfold chess requires an amazing memory."
      },
      {
        "w": "creativity",
        "m": "sự sáng tạo",
        "ex": "Is discovery the result of creativity or luck?"
      },
      {
        "w": "insight",
        "m": "sự thấu hiểu đột ngột",
        "ex": "The idea came to him in a moment of insight."
      },
      {
        "w": "trial and error",
        "m": "thử và sai",
        "ex": "Many inventions come from trial and error."
      },
      {
        "w": "relaxation",
        "m": "sự thư giãn",
        "ex": "Walking a labyrinth can help relaxation."
      },
      {
        "w": "mental health",
        "m": "sức khoẻ tinh thần",
        "ex": "Exercise is good for mental health."
      },
      {
        "w": "alternative medicine",
        "m": "y học thay thế",
        "ex": "Acupuncture is a form of alternative medicine."
      },
      {
        "w": "treatment",
        "m": "sự điều trị",
        "ex": "The treatment was not effective."
      },
      {
        "w": "vocabulary",
        "m": "vốn từ vựng",
        "ex": "Young people use English vocabulary online."
      },
      {
        "w": "threaten",
        "m": "đe doạ",
        "ex": "Digital technology threatens small languages."
      },
      {
        "w": "preserve",
        "m": "gìn giữ",
        "ex": "We must preserve our language."
      }
    ]
  },
  "history": {
    "name": "History & Society",
    "week": 11,
    "words": [
      {
        "w": "escape",
        "m": "chạy trốn",
        "ex": "The king escaped to France."
      },
      {
        "w": "reign",
        "m": "triều đại",
        "ex": "During his reign, the country grew rich."
      },
      {
        "w": "monarch",
        "m": "quốc vương",
        "ex": "Charles II was an English monarch."
      },
      {
        "w": "disguise",
        "m": "cải trang",
        "ex": "He escaped in disguise."
      },
      {
        "w": "loyal",
        "m": "trung thành",
        "ex": "Loyal friends helped him hide."
      },
      {
        "w": "fashion",
        "m": "thời trang",
        "ex": "Pockets changed with fashion."
      },
      {
        "w": "novelist",
        "m": "tiểu thuyết gia",
        "ex": "Victor Hugo was a famous French novelist."
      },
      {
        "w": "exile",
        "m": "sự lưu vong",
        "ex": "Hugo lived in exile for many years."
      },
      {
        "w": "ageing population",
        "m": "dân số già hoá",
        "ex": "An ageing population puts pressure on healthcare."
      },
      {
        "w": "retirement",
        "m": "sự nghỉ hưu",
        "ex": "People now work longer before retirement."
      },
      {
        "w": "take risks",
        "m": "chấp nhận rủi ro",
        "ex": "Successful people are often willing to take risks."
      },
      {
        "w": "social",
        "m": "thuộc xã hội",
        "ex": "The city had serious social problems."
      }
    ]
  },
  "economy": {
    "name": "Economy, Cities & Review",
    "week": 12,
    "words": [
      {
        "w": "skyscraper",
        "m": "nhà chọc trời",
        "ex": "Manhattan is famous for its skyscrapers."
      },
      {
        "w": "land value",
        "m": "giá trị đất",
        "ex": "High land values led to taller buildings."
      },
      {
        "w": "investment",
        "m": "sự đầu tư",
        "ex": "Building towers needs huge investment."
      },
      {
        "w": "demand",
        "m": "nhu cầu",
        "ex": "Demand for office space grew quickly."
      },
      {
        "w": "income",
        "m": "thu nhập",
        "ex": "Average household income fell after 2007."
      },
      {
        "w": "budget",
        "m": "ngân sách",
        "ex": "The police budget increased in 2018."
      },
      {
        "w": "expenditure",
        "m": "chi tiêu",
        "ex": "Expenditure on housing has doubled."
      },
      {
        "w": "fluctuate",
        "m": "dao động",
        "ex": "Metal prices fluctuated throughout 2014."
      },
      {
        "w": "ability",
        "m": "năng lực",
        "ex": "Students of mixed ability learn together."
      },
      {
        "w": "stream",
        "m": "chia lớp theo trình độ",
        "ex": "Some schools stream students by ability."
      },
      {
        "w": "export",
        "m": "xuất khẩu",
        "ex": "Canada exports maple syrup."
      },
      {
        "w": "production",
        "m": "sản xuất",
        "ex": "Syrup production depends on the weather."
      }
    ]
  }
};

export const WRITING_CHECKLIST: Record<1 | 2, string[]> = {
  "1": [
    "Câu mở bài paraphrase đề (không chép nguyên văn)",
    "Có đoạn Overview nêu 2 đặc điểm chính (không số liệu chi tiết)",
    "Chọn số liệu nổi bật để so sánh, không liệt kê hết",
    "Dùng đa dạng từ xu hướng/so sánh (rise sharply, twice as high as…)",
    "Bản đồ/sơ đồ: dùng bị động (was replaced, has been built…)",
    "Đủ 150 từ, viết trong 20 phút"
  ],
  "2": [
    "Trả lời ĐÚNG và ĐỦ mọi phần câu hỏi của đề",
    "Mở bài có thesis nêu rõ quan điểm",
    "Mỗi đoạn thân bài 1 ý chính + giải thích + ví dụ",
    "Từ nối tự nhiên, không lặp 'Firstly, Secondly' máy móc",
    "Có ít nhất 3–4 câu phức (although, which, if…)",
    "Đủ 250 từ, viết trong 40 phút",
    "Kết bài nhắc lại quan điểm, không thêm ý mới",
    "Soát lỗi: S-V agreement, số nhiều, mạo từ, chính tả"
  ]
};

/** Câu hỏi GỢI Ý tự soạn theo chủ đề sách (không phải nguyên văn Cambridge) */
export const SPEAKING_HINTS: Record<string, string[]> = {
  "17-1-S1": [
    "Did you like studying history at school?",
    "Do you enjoy watching historical films?",
    "What period of history interests you most?"
  ],
  "17-1-S3": [
    "Is it important to know your neighbours?",
    "How can neighbours help each other?",
    "What facilities should every city have?"
  ],
  "17-2-S1": [
    "Do you like reading?",
    "What did you read as a child?",
    "Do you prefer paper books or e-books?"
  ],
  "17-2-S3": [
    "Why do people visit cities on holiday?",
    "What problems do tourists cause in cities?",
    "Why are cities growing so fast?"
  ],
  "17-3-S1": [
    "What do you usually drink every day?",
    "Do you prefer tea or coffee?",
    "Do people in your country drink a lot of water?"
  ],
  "17-3-S3": [
    "Why do cities build monuments?",
    "Should governments spend money on monuments?",
    "What makes a building beautiful?"
  ],
  "17-4-S1": [
    "Do you often use maps?",
    "Do you prefer paper maps or phone maps?",
    "Are you good at finding your way?"
  ],
  "17-4-S3": [
    "Why are some people always late?",
    "Is being late rude in your culture?",
    "How can students manage their study time?"
  ],
  "18-1-S1": [
    "How do you usually pay your bills?",
    "Do you ever forget to pay bills?",
    "Do you prefer paying online or in cash?"
  ],
  "18-1-S3": [
    "Should children learn to cook at school?",
    "Why do people like watching cooking shows?",
    "Is being a chef a good job?"
  ],
  "18-2-S1": [
    "Did you like science at school?",
    "What science subject was your favourite?",
    "How does science help us in daily life?"
  ],
  "18-2-S3": [
    "Why do people visit museums?",
    "Should museums be free?",
    "What are the effects of tourism on a country?"
  ],
  "18-3-S1": [
    "Do you often shop online?",
    "What do you usually buy online?",
    "What are the problems of online shopping?"
  ],
  "18-3-S3": [
    "What family occasions are important in your country?",
    "Do families spend less time together now?",
    "Who usually does housework in families?"
  ],
  "18-4-S1": [
    "How many hours do you usually sleep?",
    "Do you take naps during the day?",
    "Do you often remember your dreams?"
  ],
  "18-4-S3": [
    "Is it easy to make friends at school?",
    "Are school friends important?",
    "How do people make new friends as adults?"
  ]
};

export const SPEAKING_TIPS: Record<1 | 2 | 3, string> = {
  "1": "Trả lời 2–3 câu: trả lời trực tiếp → lý do → ví dụ ngắn. Không trả lời Yes/No cụt.",
  "2": "Mở sách xem các gợi ý (You should say…). 1 phút ghi từ khoá, rồi nói đủ 2 phút theo thứ tự gợi ý.",
  "3": "Quan điểm → giải thích → ví dụ/so sánh → hệ quả. Dùng: 'It depends…', 'On the one hand…'."
};

export const HOW: Record<"L" | "R" | "W" | "S", string> = {
  "L": "Nghe 1 lần như thi thật → chấm → nghe lại câu sai kèm transcript → chép 5–8 từ/cụm mới vào thẻ (nút ＋ Từ).",
  "R": "Bấm giờ 20 phút → chấm → tìm câu chứa đáp án và gạch paraphrase → chép 8–10 từ mới vào thẻ.",
  "W": "Mở đề trong sách, viết ở tab Writing (có bấm giờ), tự chấm bằng checklist, dùng từ vựng của tuần.",
  "S": "Mở tab Speaking, trả lời đề này, ghi âm và nghe lại. Cố dùng 3–5 từ mới của tuần."
};
