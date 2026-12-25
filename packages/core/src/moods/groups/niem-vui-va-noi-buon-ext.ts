import type { MoodDefinition } from "../types";

/** Mở rộng Nhóm 1: Niềm vui & biết ơn (+8) · Nhóm 2: Nỗi buồn, mất mát & cô đơn (+7). */
export const NIEM_VUI_VA_NOI_BUON_EXT: readonly MoodDefinition[] = [
  // === 1. Niềm vui & biết ơn (+8) ===
  {
    slug: "tet-ta-on-dau-nam",
    title: "Tết đến và lòng tạ ơn đầu năm",
    groupId: "niem-vui",
    prompt: "Khi năm cũ khép lại, gia đình sum vầy và bạn muốn dâng năm mới lên Chúa.",
    intro:
      "Thời khắc giao mùa luôn mang theo vừa biết ơn lẫn chút bâng khuâng. Trước khi bước vào những kế hoạch mới, hãy dừng lại nhìn chặng đường Chúa đã dắt đưa mình qua năm cũ và bình an trao trọn năm mới trong tay Ngài.",
    keywords: ["tết", "năm mới", "giao thừa", "đầu năm", "tạ ơn", "sum vầy"],
    passages: [
      {
        ref: "Thi-thiên 65:11",
        note: "Tác giả Thi-thiên nhìn cả vòng quay thời gian như món quà: Chúa lấy “sự nhân từ mình đội cho năm làm mão triều” và gieo phước dọc từng bước đường.",
      },
      {
        ref: "Phục-truyền Luật-lệ Ký 11:12",
        note: "Bước vào năm mới, điều an lòng nhất không phải là biết trước tương lai, mà là biết “mắt Ngài hằng đoái xem nó từ đầu năm đến cuối” trong từng ngày thường.",
      },
      {
        ref: "1 Sa-mu-ên 7:12",
        note: "Sa-mu-ên dựng hòn đá Ê-bên-Ê-xe để không quên ơn cũ; ngày đầu năm cũng là dịp đẹp để thưa rằng “Đức Giê-hô-va đã cứu giúp chúng tôi đến bây giờ”.",
      },
      {
        ref: "Ê-sai 43:18–19",
        note: "Nếu năm cũ còn điều dang dở, Lời Chúa mở ra trang mới: “ta sắp làm một việc mới”, vạch đường giữa đồng vắng và khơi suối nơi tưởng khô cằn.",
      },
      {
        ref: "Phi-líp 1:3–6",
        note: "Mùa sum họp nhắc ta tạ ơn Chúa về những người thân yêu bên cạnh, và vững tin rằng “Đấng đã khởi làm việc lành” sẽ tiếp tục làm trọn trong năm mới.",
      },
      {
        ref: "Khải-huyền 21:5",
        note: "Giữa niềm vui đổi mới của đất trời ngày xuân, lời hứa “ta làm mới lại hết thảy muôn vật” neo hy vọng của bạn vào Đấng trung tín và chân thật.",
      },
    ],
    prayer:
      "Lạy Cha nhân từ, con cúi đầu cảm tạ Ngài đã gìn giữ gia đình con bình an đi qua trọn một năm cũ. Bước vào năm mới, con dâng từng dự định, từng người thân yêu trong tay Chúa; xin mắt Ngài hằng đoái xem và dẫn dắt chúng con suốt bốn mùa. A-men.",
  },
  {
    slug: "mua-giang-sinh-ky-dieu",
    title: "Mùa Giáng Sinh và phép lạ Đấng Em-ma-nu-ên",
    groupId: "niem-vui",
    prompt: "Khi muốn lắng lại giữa mùa lễ hội để ngắm nhìn tình yêu Chúa đến làm người.",
    intro:
      "Phép lạ lớn nhất của Giáng Sinh không nằm ở ánh đèn rực rỡ mà ở máng cỏ đơn sơ nơi Con Đức Chúa Trời bước vào thế giới mỏng manh của chúng ta. Hãy dừng nhịp vội vã để đón nhận Đấng Em-ma-nu-ên đang ở ngay cùng bạn.",
    keywords: ["giáng sinh", "noel", "máng cỏ", "em-ma-nu-ên", "bết-lê-hem", "mùa lễ"],
    passages: [
      {
        ref: "Ê-sai 9:6",
        note: "Hàng trăm năm trước đêm Giáng Sinh, Ê-sai đã gọi tên con trẻ ấy là “Đấng Mưu luận”, “Cha Đời đời” và “Chúa Bình an” — Đấng gánh lấy mọi gánh nặng trên vai Ngài.",
      },
      {
        ref: "Mi-chê 5:2",
        note: "Đức Chúa Trời chọn làng nhỏ Bết-lê-hem để khởi đầu công trình cứu rỗi vĩ đại, nhắc rằng Ngài yêu thương bước vào những góc nhỏ bé và bình dị nhất.",
      },
      {
        ref: "Ma-thi-ơ 1:21–23",
        note: "Hai danh xưng của đêm Thánh gói trọn Tin Lành: Chúa Jêsus đến để “cứu dân mình ra khỏi tội”, và Em-ma-nu-ên nghĩa là “Đức Chúa Trời ở cùng chúng ta”.",
      },
      {
        ref: "Lu-ca 2:10–14",
        note: "Tin vui đầu tiên được báo cho những người chăn chiên thầm lặng giữa đồng đêm, khẳng định rằng “một sự vui mừng lớn cho muôn dân” mở rộng cho mọi tấm lòng.",
      },
      {
        ref: "Giăng 1:14",
        note: "Giáng Sinh là giây phút “Ngôi Lời đã trở nên xác thịt, ở giữa chúng ta, đầy ơn và lẽ thật” — Chúa không đứng từ xa nhìn xuống, mà đến ở kề bên bạn.",
      },
      {
        ref: "Ga-la-ti 4:4–5",
        note: "Chúa Jêsus giáng sinh đúng kỳ hạn để giải phóng chúng ta khỏi gánh nặng luật lệ và mở đường cho bạn bước vào mái nhà ấm áp với tư cách con yêu của Cha.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus, Đấng Em-ma-nu-ên, con kinh ngạc trước tình yêu khiêm nhường đã đưa Ngài từ ngôi vinh hiển xuống máng cỏ đơn sơ vì con. Giữa mùa Giáng Sinh rộn ràng, xin giữ lòng con tĩnh lặng, ấm áp và tràn đầy lòng tôn thờ Ngài. A-men.",
  },
  {
    slug: "hy-vong-phuc-sinh",
    title: "Niềm vui và hy vọng Phục Sinh",
    groupId: "niem-vui",
    prompt: "Khi kỷ niệm lễ Phục Sinh hoặc cần bám lấy quyền năng sống lại của Chúa Jêsus.",
    intro:
      "Ngôi mộ trống là lời khẳng định mạnh mẽ nhất rằng bóng tối, thất bại và ngay cả sự chết đều không có tiếng nói sau cùng. Hy vọng Phục Sinh không chỉ dành cho một ngày lễ, mà thắp sáng từng sáng mai bạn thức dậy.",
    keywords: ["phục sinh", "mộ trống", "sống lại", "chiến thắng", "hy vọng sống", "chúa jêsus"],
    passages: [
      {
        ref: "Gióp 19:25–26",
        note: "Giữa nỗi đau tột cùng, Gióp vẫn giữ chặt một niềm xác tín vượt thời gian: “Đấng cứu chuộc tôi vẫn sống” và mắt mình sẽ được nhìn thấy Đức Chúa Trời.",
      },
      {
        ref: "Thi-thiên 16:9–10",
        note: "Niềm vui của người thuộc về Chúa chạm đến cả thân thể lẫn linh hồn, vì Ngài hứa “sẽ chẳng bỏ linh hồn tôi trong âm phủ” hay để sự tối tăm nuốt chửng.",
      },
      {
        ref: "Lu-ca 24:5–6",
        note: "Câu hỏi bên ngôi mộ trống đánh thức mọi trái tim đang cúi mặt u buồn: “Ngài không ở đây đâu, song Ngài đã sống lại” — Chúa đang sống và bước đi trước bạn.",
      },
      {
        ref: "Giăng 11:25–26",
        note: "Chúa Jêsus không chỉ ban sự sống lại như một sự kiện tương lai; chính Ngài tuyên bố “Ta là sự sống lại và sự sống” để nâng bạn dậy ngay hôm nay.",
      },
      {
        ref: "1 Cô-rinh-tô 15:54–57",
        note: "Bởi sự phục sinh của Chúa Jêsus, “Sự chết đã bị nuốt mất trong sự thắng”, biến nỗi sợ lớn nhất của nhân loại thành khúc ca tạ ơn tràn đầy đắc thắng.",
      },
      {
        ref: "1 Phi-e-rơ 1:3–4",
        note: "Nhờ Chúa Jêsus từ kẻ chết sống lại, bạn được ban cho “sự trông cậy sống” và một cơ nghiệp bền vững trên trời không thời gian nào làm phai nhạt.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus Phục Sinh, con tôn vinh Ngài vì ngôi mộ đã trống và sự chết không thể cầm giữ Đấng ban sự sống. Xin quyền năng phục sinh của Ngài làm tươi mới tâm hồn con hôm nay, để con bước đi với niềm hy vọng sống động chẳng hề tắt. A-men.",
  },
  {
    slug: "don-chao-con-yeu",
    title: "Đón chào sự sống mới trong gia đình",
    groupId: "niem-vui",
    prompt: "Khi vui mừng đón tin mang thai, chào đón em bé ra đời hay nhận con nuôi vào mái ấm.",
    intro:
      "Một sinh linh bé nhỏ xuất hiện làm thay đổi nhịp sống cả gia đình và đánh thức niềm kinh ngạc sâu xa nhất trước Đấng Tạo Hóa. Giữa hân hoan xen lẫn hồi hộp, hãy dâng con trẻ và mái ấm mới trong vòng tay ban phước của Chúa.",
    keywords: ["sinh con", "mang thai", "em bé", "con yêu", "sự sống mới", "chào đời"],
    passages: [
      {
        ref: "Thi-thiên 127:3–5",
        note: "Kinh Thánh nhắc cha mẹ nhìn con trẻ không phải như gánh nặng, mà là “cơ nghiệp bởi Đức Giê-hô-va mà ra” và là phần thưởng quý giá Ngài ký thác.",
      },
      {
        ref: "Thi-thiên 139:13–14",
        note: "Trước khi bạn chạm vào đôi tay bé xíu ấy, chính Đức Chúa Trời đã “Dệt thành tôi trong lòng mẹ tôi” bằng sự chăm chút kỳ diệu và yêu thương.",
      },
      {
        ref: "1 Sa-mu-ên 1:27–28",
        note: "Giống như An-ne dâng Sa-mu-ên cho Chúa ngay khi đón con, lòng biết ơn đẹp nhất của cha mẹ là trao cuộc đời con cho Đấng yêu con hơn cả chúng ta.",
      },
      {
        ref: "Châm-ngôn 17:6",
        note: "Một em bé chào đời nối kết các thế hệ trong gia đình bằng niềm vui mới, nhắc ông bà và cha mẹ về vòng tay yêu thương truyền từ đời này sang đời kia.",
      },
      {
        ref: "Mác 10:13–16",
        note: "Chúa Jêsus không bao giờ xem trẻ nhỏ là phiền toái; Ngài dịu dàng bồng lấy chúng, đặt tay chúc phước và dạy người lớn học lại lòng tin cậy đơn sơ.",
      },
      {
        ref: "Giăng 16:21",
        note: "Chúa Jêsus thấu hiểu cả cơn đau lẫn giây phút vỡ òa của người mẹ khi “đứa con đã lọt lòng”, biến mọi nhọc nhằn chờ đợi thành niềm mừng rỡ khôn xiết.",
      },
    ],
    prayer:
      "Lạy Cha là Đấng tạo dựng sự sống, lòng con ngập tràn biết ơn trước món quà quý giá Ngài vừa gửi đến gia đình chúng con. Xin che chở mẹ và bé bình an khỏe mạnh, và ban cho vợ chồng con sự khôn ngoan, kiên nhẫn để nuôi dạy con lớn lên trong tình yêu Chúa. A-men.",
  },
  {
    slug: "thanh-cong-va-khiem-nhuong",
    title: "Khiêm nhường tạ ơn khi gặt hái thành công",
    groupId: "niem-vui",
    prompt: "Khi vừa đạt cột mốc lớn, thăng tiến hay hoàn thành dự án và muốn giữ lòng khiêm nhu.",
    intro:
      "Thành quả sau những tháng ngày nỗ lực thật đáng trân trọng và mừng vui. Nhưng chính lúc đứng trên đỉnh cao, lòng người dễ quên mất nguồn gốc mọi ân tứ; dừng lại tạ ơn sẽ giữ niềm vui thành công luôn trong trẻo và vững bền.",
    keywords: ["thành công", "thăng tiến", "thành tựu", "khiêm nhường", "biết ơn", "tự hào"],
    passages: [
      {
        ref: "Phục-truyền Luật-lệ Ký 8:17–18",
        note: "Khi gặt hái kết quả tốt đẹp, Môi-se nhắc dân Chúa đừng vội tự mãn, mà hãy nhớ rằng chính Ngài “ban cho ngươi sức lực” để làm nên mọi thành tựu ấy.",
      },
      {
        ref: "1 Sử-ký 29:11–12",
        note: "Đứng giữa vinh quang của cả vương quốc, vua Đa-vít vẫn thưa thật rằng “sự giàu có” và “sự vinh quang, đều do Chúa mà đến” chứ chẳng phải công riêng mình.",
      },
      {
        ref: "Thi-thiên 115:1",
        note: "Câu cầu nguyện ngắn giữ trái tim không bị ánh hào quang làm mờ mắt: “Sự vinh hiển chớ về chúng tôi” nhưng trọn vẹn quy về danh nhân từ của Chúa.",
      },
      {
        ref: "Giê-rê-mi 9:23–24",
        note: "Thành công, trí tuệ hay địa vị đều có thể đổi thay; điều đáng tự hào sâu xa nhất vẫn là biết rõ Chúa và bước theo sự thương xót, chánh trực của Ngài.",
      },
      {
        ref: "1 Cô-rinh-tô 4:7",
        note: "Câu hỏi nhẹ nhàng của Phao-lô giúp ta mỉm cười hạ cái tôi xuống: “Ngươi há có điều chi mà chẳng đã nhận lãnh sao?” — mọi tài năng đều là ơn ban.",
      },
      {
        ref: "2 Cô-rinh-tô 3:5",
        note: "Nhận ra rằng “tài năng của chúng tôi đến từ Đức Chúa Trời” không hạ thấp nỗ lực của bạn, mà giải phóng bạn khỏi áp lực phải tự chứng tỏ mình mãi.",
      },
    ],
    prayer:
      "Lạy Chúa, con cảm tạ Ngài vì thành quả đẹp đẽ hôm nay sau bao ngày cố gắng. Xin giữ lòng con luôn khiêm nhường và tỉnh thức, biết mọi trí tuệ, cơ hội và sức lực đều từ tay Chúa ban, để thành công này trở thành nguồn phước cho nhiều người. A-men.",
  },
  {
    slug: "vui-trong-su-rong-rai",
    title: "Niềm vui của tấm lòng rộng rãi và sẻ chia",
    groupId: "niem-vui",
    prompt: "Khi muốn mở rộng bàn tay cho đi và nếm trải sự tự do của lòng quảng đại.",
    intro:
      "Thế giới dạy ta tích trữ càng nhiều càng an toàn, nhưng Kinh Thánh mở ra nghịch lý kỳ diệu: bàn tay biết mở ra sẻ chia lại là bàn tay đón nhận niềm vui sâu sắc nhất. Cho đi bằng lòng vui vẻ biến tiền bạc thành nhịp cầu yêu thương.",
    keywords: ["rộng rãi", "cho đi", "sẻ chia", "dâng hiến", "quảng đại", "từ thiện"],
    passages: [
      {
        ref: "Phục-truyền Luật-lệ Ký 15:10",
        note: "Chúa không chỉ nhìn món quà ta trao, mà nhìn cả tấm lòng phía sau: hãy giúp đỡ anh em mình và “chớ cho mà có lòng tiếc”, vì Ngài ban phước cho người quảng đại.",
      },
      {
        ref: "Châm-ngôn 11:24–25",
        note: "Châm-ngôn khẳng định quy luật lạ lùng của ân điển: “Lòng rộng rãi sẽ được no nê”, và người mang lại sự tươi mát cho kẻ khác cũng được chính Chúa tưới gội.",
      },
      {
        ref: "Châm-ngôn 22:9",
        note: "Mắt từ thiện biết nhìn thấy nhu cầu thầm lặng quanh mình và sẵn lòng “ban bánh mình cho kẻ nghèo khó” — đó là nguồn phước không tiền bạc nào mua được.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 20:35",
        note: "Phao-lô nhắc lại lời quý báu chính Chúa Jêsus đã phán: “Ban cho thì có phước hơn là nhận lãnh”, vì sự cho đi khiến lòng ta trở nên giống Cha trên trời.",
      },
      {
        ref: "2 Cô-rinh-tô 9:6–8",
        note: "Sự rộng rãi không bao giờ đến từ ép uổng; “Đức Chúa Trời yêu kẻ thí của cách vui lòng” và Ngài đủ quyền chu cấp để bạn tiếp tục gieo những việc lành.",
      },
      {
        ref: "1 Ti-mô-thê 6:18–19",
        note: "Khi bạn sẵn sàng “ban phát và phân chia của mình có”, bạn đang đổi những tài sản chóng qua lấy một nền tảng bền vững và nếm trải sự sống thật.",
      },
    ],
    prayer:
      "Lạy Cha quảng đại, Ngài đã không tiếc điều gì mà ban chính Con Một cho con. Xin giải phóng lòng con khỏi nỗi sợ thiếu thốn, để con được trải nghiệm niềm vui ngọt ngào khi mở rộng bàn tay sẻ chia thời gian, tấm lòng và tài chánh với những ai đang cần. A-men.",
  },
  {
    slug: "nghi-ngoi-ngay-sa-bat",
    title: "Tận hưởng nhịp nghỉ ngơi và tĩnh lặng với Chúa",
    groupId: "niem-vui",
    prompt: "Khi quyết định gác lại việc bận để hít thở, nghỉ ngơi và vui hưởng sự hiện diện của Chúa.",
    intro:
      "Nghỉ ngơi không phải là lười biếng hay phần thưởng chỉ dành cho người làm xong hết mọi việc, mà là nhịp sống Chúa đã khắc sẵn từ buổi sáng thế. Dừng lại một ngày là cách giản dị nói với Chúa rằng: thế giới này do Ngài gìn giữ, không phải con.",
    keywords: ["nghỉ ngơi", "sa-bát", "tĩnh lặng", "chủ nhật", "thư thái", "yên nghỉ"],
    passages: [
      {
        ref: "Sáng-thế Ký 2:2–3",
        note: "Chính Đấng không hề mệt mỏi đã chọn dừng lại vào ngày thứ bảy và “ban phước cho ngày thứ bảy”, đặt sự yên nghỉ như món quà thánh ngay trong nhịp sáng tạo.",
      },
      {
        ref: "Xuất Ê-díp-tô Ký 33:14",
        note: "Sự nghỉ ngơi sâu nhất không chỉ là ngưng việc tay chân, mà là nghe lời hứa êm dịu của Chúa: “Chính mình ta sẽ đi cùng ngươi, và ta sẽ cho ngươi an nghỉ”.",
      },
      {
        ref: "Thi-thiên 127:2",
        note: "Thức khuya dậy sớm trong âu lo không làm ta bình an hơn; câu Kinh Thánh này dịu dàng nhắc rằng “Chúa cũng ban giấc ngủ cho kẻ Ngài yêu mến” khi ta biết buông tay.",
      },
      {
        ref: "Ê-sai 58:13–14",
        note: "Ngày nghỉ không phải là danh sách điều cấm đoán nặng nề, mà là dịp gác lại toan tính riêng để “xưng ngày Sa-bát là ngày vui thích” bên Đức Giê-hô-va.",
      },
      {
        ref: "Mác 6:31",
        note: "Ngay lúc đoàn đông vây quanh và công việc dồn dập nhất, chính Chúa Jêsus bảo môn đồ: “Hãy đi tẻ ra trong nơi vắng vẻ, nghỉ ngơi một chút” để hồi phục.",
      },
      {
        ref: "Hê-bơ-rơ 4:9–10",
        note: "Sự yên nghỉ trong Đấng Christ giải phóng tâm hồn khỏi cơn khát phải chứng minh giá trị bản thân, mời bạn tin cậy vào công việc trọn vẹn Ngài đã làm xong.",
      },
    ],
    prayer:
      "Lạy Chúa của sự yên nghỉ, hôm nay con xin phép đặt xuống những danh sách việc chưa xong và mọi lo toan thường ngày. Xin cho con trọn vẹn hít thở bình an trong sự hiện diện Ngài, hồi phục thân xác và vui hưởng tình yêu Cha cách nhẹ nhàng. A-men.",
  },
  {
    slug: "chua-nham-loi-cau-nguyen",
    title: "Vỡ òa tạ ơn khi Chúa nhậm lời cầu nguyện",
    groupId: "niem-vui",
    prompt: "Khi lời cầu nguyện lâu ngày vừa được Chúa đáp lời và lòng bạn tràn ngập xúc động.",
    intro:
      "Có những lời cầu nguyện ta đã kiên trì dâng lên qua bao đêm dài, để rồi một ngày cánh cửa mở ra vượt quá sức tưởng tượng. Đừng vội lướt qua phép lạ ấy; hãy dừng lại khắc ghi sự thành tín của Chúa để nuôi dưỡng đức tin cho những chặng sau.",
    keywords: ["nhậm lời", "đáp lời", "phép lạ", "cầu nguyện", "chứng nhân", "vỡ òa"],
    passages: [
      {
        ref: "Thi-thiên 66:19–20",
        note: "Lời chứng rạng rỡ của người vừa bước qua chờ đợi: “Đức Chúa Trời thật có nghe” và Ngài không hề rút lại lòng nhân từ khỏi những lời kêu cầu chân thành.",
      },
      {
        ref: "Thi-thiên 116:1–2",
        note: "Mỗi lần Chúa nghiêng tai đáp lời không chỉ giải quyết một nan đề, mà còn kéo trái tim ta lại gần hơn: “Tôi yêu mến Đức Giê-hô-va, vì Ngài nghe tiếng tôi”.",
      },
      {
        ref: "1 Sa-mu-ên 2:1–2",
        note: "Khi lời khẩn xin được nhậm, An-ne không chỉ vui vì món quà nhận được mà ca ngợi chính Đấng ban ơn: “không có hòn đá nào như Đức Chúa Trời của chúng ta”.",
      },
      {
        ref: "Đa-ni-ên 2:23",
        note: "Ngay giây phút nhận được câu trả lời rõ ràng, việc đầu tiên Đa-ni-ên làm là quay lại cảm ơn và ngợi khen Đấng đã ban khôn ngoan cùng quyền phép cho mình.",
      },
      {
        ref: "Lu-ca 17:15–16",
        note: "Trong mười người được chữa lành, chỉ một người quay lại sấp mình dưới chân Chúa Jêsus; lòng biết ơn sâu sắc nhất là chạy về với chính Đấng chữa lành bạn.",
      },
      {
        ref: "Ê-phê-sô 3:20–21",
        note: "Câu trả lời hôm nay chỉ là một thoáng nhìn vào quyền năng của Đấng “có thể làm trổi hơn vô cùng mọi việc chúng ta cầu xin hoặc suy tưởng” trong đời bạn.",
      },
    ],
    prayer:
      "Lạy Chúa thành tín, mắt con nhòa lệ vì xúc động trước điều tuyệt diệu Ngài vừa làm. Cảm tạ Chúa đã lắng nghe tiếng kêu cầu bé nhỏ của con và đáp lời đúng thời điểm tốt lành nhất. Xin giúp con luôn nhớ ơn này và làm chứng về tình yêu Ngài. A-men.",
  },

  // === 2. Nỗi buồn, mất mát & cô đơn (+7) ===
  {
    slug: "tram-cam-mua-toi-tam",
    title: "Trầm cảm và những ngày mây đen trĩu nặng",
    groupId: "noi-buon",
    prompt: "Khi màn sương nặng nề phủ kín tâm trí, ngay cả việc bước qua một ngày cũng quá sức.",
    intro:
      "Những mùa trầm cảm không phải là dấu hiệu đức tin yếu kém, và bạn không cần phải gượng cười hay giả vờ ổn trước mặt Chúa. Kinh Thánh có chỗ cho cả những tiếng kêu trong đêm tối, nơi Chúa Jêsus ngồi lặng lẽ ngay cạnh bạn.",
    keywords: ["trầm cảm", "tối tăm", "nặng nề", "u ám", "cạn kiệt", "đau khổ tâm trí"],
    passages: [
      {
        ref: "Thi-thiên 88:1–2",
        note: "Thi-thiên này kết thúc mà chưa thấy tia nắng nào, nhưng tác giả vẫn gọi Ngài là “Đức Chúa Trời về sự cứu rỗi tôi” — chỉ riêng việc bạn còn thưa với Chúa đã là đức tin.",
      },
      {
        ref: "Ca-thương 3:19–21",
        note: "Tiên tri không hề che giấu vị đắng và nỗi hao mòn của linh hồn; giữa đáy sâu đau buồn ấy, ông nhẹ nhàng bám lấy một mầm nhỏ đủ để “có sự trông mong”.",
      },
      {
        ref: "Thi-thiên 139:11–12",
        note: "Khi màn đêm trầm uất khiến bạn thấy mình biến mất trong bóng tối, Lời Chúa dịu dàng khẳng định “sự tối tăm không thể giấu chi khỏi Chúa” — Ngài vẫn nhìn rõ bạn.",
      },
      {
        ref: "Ê-sai 50:10",
        note: "Kinh Thánh thừa nhận ngay cả người kính sợ Chúa vẫn có mùa “đi trong tối tăm và không có sự sáng”; lúc ấy bạn không cần tự thắp đèn, chỉ cần nương tựa vào Ngài.",
      },
      {
        ref: "Ma-thi-ơ 26:37–38",
        note: "Trong vườn Ghết-sê-ma-nê, chính Chúa Jêsus từng thốt lên “Linh hồn ta buồn bực cho đến chết” — Ngài không trách móc sự suy sụp của bạn, mà thấu hiểu tận xương tủy.",
      },
      {
        ref: "2 Cô-rinh-tô 7:5–6",
        note: "Ngay cả sứ đồ Phao-lô cũng trải qua những ngày trong lòng đầy lo sợ và không yên nghỉ; Chúa thường gửi sự yên ủi cho kẻ ngã lòng qua sự có mặt của một người bạn hay chuyên gia tận tâm.",
      },
    ],
    prayer:
      "Lạy Chúa, hôm nay lòng con nặng trĩu và mây đen phủ kín đến nỗi con chẳng biết cầu nguyện sao cho đủ lời. Xin Ngài cứ ở đây, ngồi lặng lẽ bên con trong bóng tối này, giữ lấy con từng hơi thở và đưa đến những bàn tay biết nâng đỡ con. A-men.",
  },
  {
    slug: "hiem-muon-say-thai",
    title: "Nỗi đau hiếm muộn và mất con trước ngày chào đời",
    groupId: "noi-buon",
    prompt: "Khi mang nỗi đau thầm lặng vì mong con mãi chưa đến hoặc vừa mất đi sinh linh bé bỏng.",
    intro:
      "Nỗi đau hiếm muộn hay sảy thai thường rất cô đơn vì nhiều người xung quanh không biết chia sẻ thế nào. Trước mặt Đức Chúa Trời, từng giọt nước mắt và sinh linh bé nhỏ bạn thương nhớ đều vô cùng quý giá, không bao giờ bị lãng quên.",
    keywords: ["hiếm muộn", "sảy thai", "mong con", "mất con", "vô sinh", "nỗi đau thầm lặng"],
    passages: [
      {
        ref: "1 Sa-mu-ên 1:10–11",
        note: "An-ne mang nỗi đau hiếm muộn nhiều năm và “vừa cầu khẩn Đức Giê-hô-va, vừa tuôn tràn giọt lệ”; Chúa không bao giờ chê trách lời cầu nguyện đẫm nước mắt của bạn.",
      },
      {
        ref: "2 Sa-mu-ên 12:22–23",
        note: "Đa-vít từng khóc lóc cầu xin nhưng vẫn mất đi đứa con bé bỏng; giữa chia ly đớn đau, ông tìm thấy bình an trong niềm tin rằng một ngày sẽ gặp lại con nơi Chúa.",
      },
      {
        ref: "Thi-thiên 56:8",
        note: "Chẳng giọt lệ nào bạn khóc thầm trong phòng kín bị rơi vào hư không; Chúa trân trọng cất giữ “nước mắt tôi trong ve của Chúa” và ghi nhớ từng nỗi đau của bạn.",
      },
      {
        ref: "Ê-sai 56:4–5",
        note: "Với những ai chịu nỗi đau không thể có con theo lẽ tự nhiên, Chúa hứa một chỗ đứng danh dự trong nhà Ngài và “một danh tốt hơn danh của con trai con gái”.",
      },
      {
        ref: "Lu-ca 1:6–7",
        note: "Xa-cha-ri và Ê-li-sa-bét sống “công bình trước mặt Đức Chúa Trời” mà vẫn hiếm muộn suốt nhiều năm — đoạn Kinh Thánh này xóa tan mọi mặc cảm rằng nỗi đau của bạn là hình phạt.",
      },
      {
        ref: "Rô-ma 8:26",
        note: "Khi nỗi đau quá sâu khiến bạn không cất nổi lời nào, chính Đức Thánh Linh dùng “sự thở than không thể nói ra được” để thay bạn kêu cầu trước ngôi Cha.",
      },
    ],
    prayer:
      "Lạy Cha đầy lòng thương xót, trái tim con đang trống trải và đau nhói trước nỗi mất mát cùng mong mỏi khôn nguôi này. Con trao những giọt nước mắt và niềm thương nhớ sâu kín nhất vào tay Ngài; xin ôm ấp, chữa lành và giữ vững vợ chồng con trong tình yêu Ngài. A-men.",
  },
  {
    slug: "tuong-nho-thu-sau-thuong-kho",
    title: "Suy ngẫm Thứ Sáu Thương Khó và thập tự giá",
    groupId: "noi-buon",
    prompt: "Khi muốn dừng lại lặng lẽ dưới chân thập tự giá để suy ngẫm về sự hy sinh của Chúa Jêsus.",
    intro:
      "Trước ánh bình minh Phục Sinh là buổi chiều lặng gió của Thứ Sáu Thương Khó. Đứng dưới chân thập tự giá giúp ta đối diện chân thật với nỗi đau của thế giới, đồng thời nhận ra tình yêu lớn đến nhường nào đã sẵn lòng gánh thay cho mình.",
    keywords: ["thứ sáu thương khó", "thập tự giá", "thương khó", "hy sinh", "gô-gô-tha", "tuần thánh"],
    passages: [
      {
        ref: "Ê-sai 53:4–5",
        note: "Chúa Jêsus không đứng ngoài khổ đau của nhân loại; “Thật người đã mang sự đau ốm của chúng ta” và chịu lằn roi để mở ra con đường bình an cùng chữa lành.",
      },
      {
        ref: "Thi-thiên 22:1–2",
        note: "Trên thập tự giá, Chúa Jêsus đã thốt lên chính tiếng kêu của Thi-thiên này, để từ đó về sau không một người đau khổ nào phải bước qua bóng tối một mình nữa.",
      },
      {
        ref: "Xa-cha-ri 12:10",
        note: "Nhìn lên “Đấng chúng nó đã đâm” chạm sâu vào trái tim con người, biến sự hờ hững thành nỗi ăn năn dịu dàng và mở cửa cho dòng ơn phước tuôn tràn.",
      },
      {
        ref: "Giăng 19:28–30",
        note: "Lời cuối cùng “Mọi việc đã được trọn” không phải tiếng thở dài của kẻ thua cuộc, mà là lời tuyên bố món nợ tội lỗi đã được Chúa Jêsus trả xong hoàn toàn.",
      },
      {
        ref: "Rô-ma 5:8",
        note: "Thập tự giá là bằng chứng rõ ràng nhất rằng Chúa không đợi ta trở nên hoàn hảo mới yêu; ngay “khi chúng ta còn là người có tội, thì Đấng Christ vì chúng ta chịu chết”.",
      },
      {
        ref: "1 Phi-e-rơ 2:24",
        note: "Chúa Jêsus đã “gánh tội lỗi chúng ta trong thân thể Ngài trên cây gỗ” để gỡ bỏ xiềng xích quá khứ và mời bạn bước vào đời sống mới trong sự công bình.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus, con đứng lặng dưới chân thập tự giá hôm nay với lòng tan vỡ lẫn biết ơn sâu xa. Cảm tạ Ngài đã không bỏ rơi con, nhưng sẵn lòng gánh trọn đau thương và tội lỗi con trên thân thể Ngài. Xin cho con trọn đời bước đi xứng đáng với tình yêu ấy. A-men.",
  },
  {
    slug: "co-don-giua-dam-dong",
    title: "Cô đơn ngay giữa đám đông và mạng xã hội",
    groupId: "noi-buon",
    prompt: "Khi xung quanh đầy người và tin nhắn nhưng trong lòng vẫn thấy lạc lõng, không ai thấu hiểu.",
    intro:
      "Có một nỗi cô đơn còn buốt hơn ở một mình: đó là ngồi giữa bàn tiệc, văn phòng hay dòng tin nhắn tấp nập mà vẫn thấy chẳng ai thật sự nhìn thấy lòng mình. Giữa đám đông ồn ào ấy, có một Đấng luôn nhận ra từng nhịp thở khẽ của bạn.",
    keywords: ["cô đơn giữa đám đông", "lạc lõng", "không ai hiểu", "xa cách", "lẻ loi", "trống vắng"],
    passages: [
      {
        ref: "Sáng-thế Ký 16:13",
        note: "Khi bị đẩy ra ngoài lề và không ai đoái hoài, A-ga gặp Chúa giữa đồng vắng và gọi Ngài là “Đức Chúa Trời hay đoái xem” — Đấng nhìn thấy bạn ngay nơi vắng lặng nhất.",
      },
      {
        ref: "Thi-thiên 142:4–5",
        note: "Đa-vít diễn tả đúng cảm giác lạc lõng khi “Chẳng có ai nhận biết tôi” và chẳng ai hỏi thăm linh hồn mình; rồi ông quay về nương tựa nơi Chúa là phần cơ nghiệp vững chắc.",
      },
      {
        ref: "Châm-ngôn 14:10",
        note: "Kinh Thánh hiểu rằng “Lòng nhìn biết sự cay đắng của lòng” — có những góc sâu trong tâm hồn mà người ngoài khó chạm tới trọn vẹn, chỉ Đấng tạo dựng bạn mới thấu tường.",
      },
      {
        ref: "Mác 5:30–32",
        note: "Giữa đám đông chen chúc lấn ép, Chúa Jêsus vẫn lập tức dừng lại và nhìn quanh tìm một người phụ nữ lặng lẽ chạm vào gấu áo Ngài — bạn không bao giờ chìm khuất trước mắt Chúa.",
      },
      {
        ref: "Giăng 1:48",
        note: "Chúa Jêsus nói với Na-tha-na-ên “ta đã thấy ngươi lúc ở dưới cây vả”; ngay trong những giây phút riêng tư tưởng chẳng ai hay, Ngài đã nhìn thấy và trân quý bạn.",
      },
      {
        ref: "2 Ti-mô-thê 4:16–17",
        note: "Phao-lô cũng từng đối diện cảnh chẳng có ai đứng bên mình, nhưng ông kinh nghiệm điều sâu xa nhất: “Chúa đã giúp đỡ ta và thêm sức cho ta” suốt chặng đơn độc ấy.",
      },
    ],
    prayer:
      "Lạy Chúa là Đấng hay đoái xem, giữa bao người qua lại hôm nay lòng con vẫn thấy lạc lõng và khó sẻ chia. Cảm tạ Ngài vì con chưa bao giờ vô hình trước mắt Chúa; xin lấp đầy khoảng trống sâu kín trong con và kết nối con với những tấm lòng chân thành. A-men.",
  },
  {
    slug: "tiec-nuoi-thanh-xuan-va-co-hoi",
    title: "Tiếc nuối những điều đã lỡ và năm tháng trôi qua",
    groupId: "noi-buon",
    prompt: "Khi ngoái nhìn quá khứ và ray rứt vì những cơ hội đã tuột mất hay năm tháng lãng phí.",
    intro:
      "Giá như ngày ấy mình chọn khác đi — câu hỏi đó có thể rút cạn sức sống của hiện tại nếu ta cứ ở mãi trong quá khứ. Nhưng Đức Chúa Trời của Kinh Thánh không bị giới hạn bởi những cánh cửa đã khép; Ngài có quyền chuộc lại cả những năm tháng tưởng đã mất.",
    keywords: ["tiếc nuối", "hối tiếc", "quá khứ", "bỏ lỡ", "thanh xuân", "giá như"],
    passages: [
      {
        ref: "Giô-ên 2:25–26",
        note: "Lời hứa ấm lòng cho những năm tháng tưởng bị tàn phá: “Ta sẽ đền bù cho các ngươi về mấy năm đã bị cắn phá” — trong tay Chúa, không mùa nào thật sự vô ích.",
      },
      {
        ref: "Truyền-đạo 3:11",
        note: "Dù hiện tại ta chưa ghép hết các mảnh đời lại được, “Phàm vật Đức Chúa Trời đã làm nên đều là tốt lành trong thì nó” — Ngài vẫn đang dệt nên bức tranh đẹp từ câu chuyện của bạn.",
      },
      {
        ref: "Thi-thiên 90:14–15",
        note: "Môi-se không xin quay ngược đồng hồ, mà cầu xin Chúa đổ đầy sự nhân từ vào mỗi buổi sáng và ban lại niềm vui tương xứng với những năm tháng nhọc nhằn đã qua.",
      },
      {
        ref: "Ê-sai 46:10",
        note: "Những quyết định vụng về của ta không làm hỏng kế hoạch của Đấng biết sự cuối cùng từ buổi ban đầu; “Mưu của ta sẽ lập” là điểm tựa để bạn bình an bước tiếp.",
      },
      {
        ref: "Phi-líp 3:13–14",
        note: "Phao-lô từng mang quá khứ nặng nề nhưng chọn “quên lửng sự ở đằng sau, mà bươn theo sự ở đằng trước”, hướng ánh nhìn về ơn gọi Chúa vẫn đang mở ra phía trước.",
      },
      {
        ref: "2 Cô-rinh-tô 7:10",
        note: "Nỗi buồn lành mạnh trước mặt Chúa không giam bạn trong tự trách, mà dẫn tới sự đổi mới sâu sắc để từ nay bước đi nhẹ nhõm hơn mà không còn bị quá khứ trói buộc.",
      },
    ],
    prayer:
      "Lạy Chúa của thời gian, lòng con còn nhiều tiếc nuối khi nghĩ về những cơ hội đã qua và năm tháng chưa trọn vẹn. Con xin trao lại hết quá khứ trong bàn tay chuộc lại của Ngài; xin giúp con thôi ngoái lại trong ân hận và mạnh mẽ sống trọn từng ngày mới Chúa ban. A-men.",
  },
  {
    slug: "tinh-ban-phai-nhat",
    title: "Buồn khi tình bạn thân dần phai nhạt",
    groupId: "noi-buon",
    prompt: "Khi những người bạn từng rất thân dần xa cách vì thời gian, hoàn cảnh hay khác lối rẽ.",
    intro:
      "Không phải tình bạn nào cũng kết thúc bằng một cuộc cãi vã; nhiều khi chỉ là cuộc sống rẽ sang hai hướng khiến những cuộc trò chuyện thưa dần. Nỗi buồn ấy hoàn toàn thật, và Kinh Thánh dạy ta vừa biết trân trọng ký ức vừa bình an bước tiếp.",
    keywords: ["tình bạn", "xa cách", "bạn cũ", "phai nhạt", "rời xa", "chia tay bạn"],
    passages: [
      {
        ref: "Thi-thiên 55:12–14",
        note: "Đa-vít không giấu nỗi nhói lòng khi nhớ về người “Bậu bạn tôi, thiết hữu tôi” từng cùng đi nhà Chúa; nỗi buồn mất đi sự gắn bó xưa rất xứng đáng được trút ra cùng Ngài.",
      },
      {
        ref: "Châm-ngôn 17:17",
        note: "Tình bạn thật luôn quý giá như kho báu; dẫu có mối quan hệ phai dần, câu Châm-ngôn này vẫn giữ lòng bạn cởi mở để đón nhận và trở thành người bạn trung tín.",
      },
      {
        ref: "Truyền-đạo 3:1–6",
        note: "Mọi chặng đường dưới trời đều có kỳ tiết, “có kỳ tìm, và có kỳ mất”; nhận ra có những tình bạn Chúa gửi cho một mùa giúp ta biết ơn thay vì cay đắng.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 15:39–40",
        note: "Ngay cả hai người bạn đồng hành gắn bó như Phao-lô và Ba-na-ba cũng có lúc “phân rẽ nhau” mỗi người một ngả, nhưng ân điển Chúa vẫn dẫn dắt và dùng cả hai.",
      },
      {
        ref: "Giăng 15:15",
        note: "Khi các mối quan hệ trần gian đổi thay theo năm tháng, lời Chúa Jêsus phán “ta đã gọi các ngươi là bạn hữu ta” là tình bạn sâu bền duy nhất chẳng bao giờ phai nhạt.",
      },
      {
        ref: "Rô-ma 12:18",
        note: "Bạn không thể níu giữ một mối quan hệ từ một phía, nhưng luôn có thể giữ lòng mình nhẹ nhõm, chúc phước cho bạn cũ và “hết sức mình mà hòa thuận với mọi người”.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus là Bạn Hữu trung tín nhất của con, lòng con có chút hụt hẫng khi tình bạn từng rất quý dần thưa vắng. Con cảm ơn Ngài vì những kỷ niệm đẹp đã có, xin chúc phước cho người bạn ấy trên lối đi mới và giúp con giữ tấm lòng dịu dàng, rộng mở. A-men.",
  },
  {
    slug: "du-hoc-va-lap-nghiep-xu-nguoi",
    title: "Chênh vênh khi du học và lập nghiệp xứ người",
    groupId: "noi-buon",
    prompt: "Khi tự xoay xở nơi đất khách với rào cản ngôn ngữ, văn hóa và cảm giác lạc lõng.",
    intro:
      "Sống, học tập hay lập nghiệp ở một đất nước xa lạ đòi hỏi nhiều bản lĩnh hơn vẻ hào nhoáng người ngoài thường thấy. Giữa những buổi tối tự nấu ăn một mình hay áp lực hội nhập, bạn không bao giờ đi xa khỏi vòng tay dẫn dắt của Chúa.",
    keywords: ["du học", "nước ngoài", "xứ người", "đất khách", "lập nghiệp", "xa nhà"],
    passages: [
      {
        ref: "Sáng-thế Ký 28:15",
        note: "Đêm đầu tiên Gia-cốp ngủ ngoài trời trên đường xa nhà, Chúa đến với lời hứa chắc nịch: “ngươi đi đâu, sẽ theo gìn giữ đó” và Ngài chẳng bao giờ bỏ rơi bạn.",
      },
      {
        ref: "Giê-rê-mi 29:4–7",
        note: "Chúa mời những người sống nơi đất khách đừng chỉ sống tạm bợ trong nỗi chờ về, mà hãy bén rễ, “tìm sự bình an cho thành” mình đang ở và cầu nguyện cho nơi ấy.",
      },
      {
        ref: "Đa-ni-ên 1:8–9",
        note: "Giữa nền văn hóa xa lạ ở Ba-by-lôn, Đa-ni-ên giữ vững bản sắc đức tin cách lịch thiệp và được Đức Chúa Trời ban cho “ơn và thương xót” trước mắt những người quanh mình.",
      },
      {
        ref: "Thi-thiên 139:9–10",
        note: "Dù múi giờ cách biệt hay ở tận bên kia đại dương, tại đó “tay Chúa cũng sẽ dẫn dắt tôi” và tay hữu Ngài luôn nắm chặt lấy bạn mỗi ngày.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 17:26–27",
        note: "Không phải ngẫu nhiên bạn có mặt ở thành phố này vào thời điểm này; chính Chúa định trước “thì giờ đời người ta cùng giới hạn chỗ ở” để bạn tìm gặp Ngài gần hơn.",
      },
      {
        ref: "Hê-bơ-rơ 11:13–16",
        note: "Cảm giác hơi lạc lõng nơi đất khách cũng nhắc ta một chân lý sâu xa: mọi con cái Chúa đều là “kẻ khách và bộ hành trên đất”, đang hướng về quê hương trọn vẹn trên trời.",
      },
    ],
    prayer:
      "Lạy Cha ở khắp mọi nơi, con đang cảm thấy chênh vênh giữa xứ người xa lạ với bao điều phải tự gồng gánh. Xin nắm chặt tay con từng ngày, gìn giữ gia đình con nơi quê nhà bình an, và ban cho con một cộng đồng ấm áp cùng bản lĩnh để tỏa sáng vì Ngài nơi đây. A-men.",
  },
];
