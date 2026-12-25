import type { MoodDefinition } from "../types";

/** Mở rộng Nhóm 3: Lo âu, sợ hãi & áp lực (+8) · Nhóm 4: Tức giận, xung đột & tha thứ (+7). */
export const LO_AU_VA_TUC_GIAN_EXT: readonly MoodDefinition[] = [
  // === 3. Lo âu, sợ hãi & áp lực (+8) ===
  {
    slug: "ap-luc-thi-cu-va-hoc-tap",
    title: "Áp lực thi cử, điểm số và kỳ vọng học tập",
    groupId: "lo-au",
    prompt: "Khi kỳ thi cận kề, điểm số đè nặng và nỗi sợ không đạt kỳ vọng làm bạn rối trí.",
    intro:
      "Mùa thi dễ khiến bạn nghĩ rằng cả giá trị bản thân nằm gọn trong một con số hay bảng xếp hạng. Hãy hít thở sâu, học tập bằng tất cả sự trung tín của mình, rồi đặt kết quả vào tay Đấng ban sự sáng suốt và yêu bạn vượt trên mọi điểm số.",
    keywords: ["thi cử", "học tập", "điểm số", "kỳ thi", "ôn thi", "áp lực học hành"],
    passages: [
      {
        ref: "Đa-ni-ên 1:17–20",
        note: "Trước kỳ sát hạch khắc nghiệt nơi cung vua, chính Đức Chúa Trời ban cho Đa-ni-ên sự “thông biết tỏ sáng trong mọi thứ học thức và sự khôn ngoan” — hãy cầu xin Ngài đồng hành trong từng giờ ôn bài.",
      },
      {
        ref: "Châm-ngôn 2:6–8",
        note: "Trí hiểu bền vững không chỉ đến từ việc thức trắng đêm nhồi nhét kiến thức; chính Đức Giê-hô-va là nguồn khôn ngoan, gìn giữ tâm trí người bước đi ngay thẳng.",
      },
      {
        ref: "Thi-thiên 119:97–100",
        note: "Giữa biển tài liệu dễ làm bạn choáng ngợp, việc giữ lòng neo vào Lời Chúa giúp đầu óc lắng dịu, sáng rõ và suy xét sâu sắc hơn mọi cơn hoảng loạn.",
      },
      {
        ref: "Lu-ca 12:25–26",
        note: "Chúa Jêsus hỏi rất thật: lo lắng chẳng thể “làm cho đời mình dài thêm một khắc” và cũng chẳng giúp bạn nhớ bài tốt hơn — hãy buông nỗi sợ để tập trung vào bước học ngay trước mắt.",
      },
      {
        ref: "Phi-líp 1:9–10",
        note: "Phao-lô cầu xin cho người tin Chúa lớn lên trong sự thông biết và suy hiểu để chọn điều tốt nhất; việc học hôm nay không chỉ để qua môn, mà để rèn một tâm trí chín chắn.",
      },
      {
        ref: "2 Ti-mô-thê 2:15",
        note: "Chúa mời bạn chuyên tâm làm phần mình cách nghiêm túc, ngay thẳng trước mặt Ngài thay vì chạy theo sự hoàn hảo gượng ép hay nỗi sợ bị chê cười.",
      },
    ],
    prayer:
      "Lạy Chúa là nguồn của mọi sự khôn ngoan, kỳ thi và điểm số lúc này khiến đầu óc con căng thẳng và sợ làm mọi người thất vọng. Xin làm dịu nỗi bất an trong lòng con, ban cho con trí nhớ sáng suốt để học tập trung tín và bình an giao phó kết quả trong tay Ngài. A-men.",
  },
  {
    slug: "so-bo-lo-fomo",
    title: "Sợ bỏ lỡ và chạy đua với nhịp sống vội vã",
    groupId: "lo-au",
    prompt: "Khi thấy ai cũng đang tiến nhanh, trải nghiệm nhiều còn bạn sợ mình bị tụt lại phía sau.",
    intro:
      "Nhịp sống gấp gáp và dòng tin không bao giờ dừng khiến ta luôn bồn chồn như thể đang bỏ lỡ một cơ hội hay cuộc vui nào đó ngoài kia. Hãy chậm lại một nhịp: bạn không cần có mặt ở mọi nơi để sống một cuộc đời trọn vẹn trong Chúa.",
    keywords: ["fomo", "sợ bỏ lỡ", "vội vã", "tụt lại", "chạy đua", "bồn chồn"],
    passages: [
      {
        ref: "Truyền-đạo 6:9",
        note: "Lời nhắc rất tỉnh táo giữa thời đại lắm lựa chọn: “Sự gì thấy bằng mắt hơn là sự tham muốn buông tuồng” — biết trân trọng điều đang có trong tay quý hơn chạy đuổi theo những thứ viển vông.",
      },
      {
        ref: "Thi-thiên 16:5–6",
        note: "Khi bạn thưa được rằng “Đức Giê-hô-va là phần cơ nghiệp và là cái chén của tôi”, nỗi sợ bỏ lỡ dần lắng xuống vì bạn nhận ra phần Chúa ban cho mình vốn đã rất tốt lành.",
      },
      {
        ref: "Châm-ngôn 27:20",
        note: "Càng lướt xem và đuổi theo bao nhiêu, đôi mắt con người càng khó thỏa lòng bấy nhiêu; nhận diện sự vô đáy ấy là bước đầu giúp bạn dừng lại và thở nhẹ hơn.",
      },
      {
        ref: "Ma-thi-ơ 16:26",
        note: "Chúa Jêsus đặt lại câu hỏi cốt lõi cho người đang hối hả gom góp mọi trải nghiệm: nếu ôm trọn cả thế giới mà đánh mất sự bình an của linh hồn thì còn ích gì?",
      },
      {
        ref: "Giăng 6:35",
        note: "Mọi cuộc vui hay xu hướng ngoài kia chỉ làm dịu cơn khát trong chốc lát; chỉ khi đến cùng Chúa Jêsus, “Ta là bánh của sự sống”, lòng bạn mới thật sự no đủ.",
      },
      {
        ref: "1 Cô-rinh-tô 7:17",
        note: "Thay vì bồn chồn dõi theo lịch trình của người khác, Phao-lô nhắc bạn sống trọn vẹn và trung tín trong đúng phần ơn và mùa sống Chúa đang đặt mình vào hôm nay.",
      },
    ],
    prayer:
      "Lạy Chúa, con cứ mãi bồn chồn sợ bỏ lỡ cơ hội, sợ mình chậm nhịp hơn thế giới ngoài kia nên lòng chẳng lúc nào yên. Xin dạy con biết dừng lại khỏi cuộc chạy đua vô tận, hài lòng với phần ơn Ngài ban hôm nay và tìm thấy sự no đủ thật trong chính Chúa. A-men.",
  },
  {
    slug: "ap-luc-tuoi-tre-va-ky-vong",
    title: "Áp lực đồng trang lứa và kỳ vọng gia đình",
    groupId: "lo-au",
    prompt: "Khi bạn bè lần lượt ổn định còn bạn thấy mình chậm bước trước kỳ vọng của gia đình.",
    intro:
      "Thật nặng lòng khi xung quanh ai cũng dường như đã có nhà cửa, sự nghiệp hay mái ấm, còn bạn vẫn đang xoay xở với những câu hỏi riêng và ánh mắt trông đợi của người thân. Đời bạn không phải một đường đua chung đồng hồ; thời điểm của bạn đang nằm trong tay Chúa.",
    keywords: ["đồng trang lứa", "peer pressure", "kỳ vọng gia đình", "tuổi trẻ", "chậm bước", "khủng hoảng tuổi trẻ"],
    passages: [
      {
        ref: "Giê-rê-mi 1:6–8",
        note: "Giê-rê-mi từng chùn bước vì thấy mình còn quá nhỏ bé, nhưng Chúa phán rõ: “Chớ nói: Tôi là con trẻ” — giá trị và bước đi của bạn không bị đóng khung bởi tuổi tác hay ánh nhìn quanh mình.",
      },
      {
        ref: "Thi-thiên 31:14–15",
        note: "Khi lịch trình của bạn khác hẳn bạn bè cùng lứa, lời tuyên xưng “Kỳ mạng tôi ở nơi tay Chúa” giúp bạn thôi hoảng hốt và tin rằng Chúa không hề quên mùa của bạn.",
      },
      {
        ref: "Thi-thiên 139:16",
        note: "Từng ngày của cuộc đời bạn đã được Chúa biên rõ bằng tình yêu trước cả khi bạn chào đời — bạn không cần ép mình đi vừa đôi giày hay bản kế hoạch của bất kỳ ai khác.",
      },
      {
        ref: "1 Tê-sa-lô-ni-ca 2:4",
        note: "Sống để chiều lòng mọi kỳ vọng của họ hàng hay xã hội sẽ khiến bạn kiệt sức; sự tự do thật bắt đầu khi mục tiêu lớn nhất của bạn là sống đẹp lòng Đấng thấu hiểu tấm lòng mình.",
      },
      {
        ref: "1 Cô-rinh-tô 12:14–18",
        note: "Trong một thân thể, tay không thể làm mắt và mỗi bộ phận có chỗ đứng riêng theo thiết kế khôn ngoan của Chúa — khác biệt với bạn đồng trang lứa không đồng nghĩa với kém cỏi.",
      },
      {
        ref: "Rô-ma 12:6–8",
        note: "Mỗi người nhận một ân tứ và nhịp phát triển khác nhau; thay vì áy náy vì chưa giống ai đó, hãy trung tín vun trồng đúng điều Chúa đã trao vào tay bạn lúc này.",
      },
    ],
    prayer:
      "Lạy Cha, nhìn bạn bè xung quanh tiến nhanh và nghe những kỳ vọng từ gia đình khiến con thấy mình chậm chạp và áp lực quá. Xin giải phóng con khỏi chiếc đồng hồ so sánh của người đời, giúp con tin vững rằng kỳ mạng con ở trong tay Ngài và bước đi bình an theo ơn gọi riêng. A-men.",
  },
  {
    slug: "hoi-chung-ke-mao-danh",
    title: "Hội chứng kẻ mạo danh và tự nghi ngờ năng lực",
    groupId: "lo-au",
    prompt: "Khi bạn sợ mình không đủ giỏi, lo người khác phát hiện mình chỉ đang cố tỏ ra vững vàng.",
    intro:
      "Có những ngày thành quả đã ở trước mắt mà bên trong bạn vẫn vang lên tiếng thì thầm rằng mình chỉ ăn may và sắp bị lộ tẩy. Nhiều người được Chúa dùng lớn nhất trong Kinh Thánh cũng từng thấy mình bất tài như thế — sức lực thật không đến từ việc gồng mình, mà từ ân điển Ngài.",
    keywords: ["kẻ mạo danh", "imposter", "tự ti", "nghi ngờ bản thân", "không đủ giỏi", "tự nghi ngờ"],
    passages: [
      {
        ref: "Xuất Ê-díp-tô Ký 4:10–12",
        note: "Môi-se thú nhận mình ăn nói ngập ngừng và xin rút lui, nhưng Chúa không chờ ông thật hoàn hảo mới sai đi; Ngài hứa sẽ đi cùng và dạy ông điều cần nói ngay trong sự bất toàn ấy.",
      },
      {
        ref: "Các Quan Xét 6:14–16",
        note: "Ghi-đê-ôn thấy mình là người nhỏ bé nhất trong dòng họ nghèo nhất, nhưng câu trả lời của Chúa không phải khen ông giỏi giang, mà là lời bảo đảm vững chắc: Ta sẽ ở cùng ngươi.",
      },
      {
        ref: "Thi-thiên 18:32–34",
        note: "Bạn không phải tự gồng gánh để chứng minh mình xứng đáng đứng ở vị trí hôm nay; chính Đức Chúa Trời là Đấng thắt lưng bạn bằng năng lực và rèn luyện đôi tay bạn vững vàng.",
      },
      {
        ref: "2 Cô-rinh-tô 3:4–6",
        note: "Phao-lô giải thoát bạn khỏi áp lực phải tự đủ mọi thứ bằng một sự thật nhẹ lòng: “tài năng của chúng tôi đến từ Đức Chúa Trời” — tự tin lành mạnh bắt rễ nơi Ngài, không phải sự kiêu căng.",
      },
      {
        ref: "1 Cô-rinh-tô 15:10",
        note: "Khi bạn có thể khiêm nhường nói “tôi nay là người thể nào, là nhờ ơn Đức Chúa Trời”, bạn vừa không còn sợ bị phơi bày yếu điểm, vừa đủ dạn dĩ để cống hiến hết lòng.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 4:13",
        note: "Phi-e-rơ và Giăng vốn là những người bình thường không bằng cấp cao, nhưng sự dạn dĩ khiến ai cũng ngỡ ngàng lại đến từ một điều giản dị: họ đã ở cùng Chúa Jêsus.",
      },
    ],
    prayer:
      "Chúa ơi, con hay tự nghi ngờ năng lực mình và sợ một ngày nào đó mọi người nhận ra con chẳng giỏi như họ tưởng. Xin cất đi nỗi sợ bị phơi bày ấy, nhắc con rằng tài năng và sự vững vàng thật của con đến từ ân điển Ngài, để con phục vụ với lòng khiêm nhường và dạn dĩ. A-men.",
  },
  {
    slug: "lo-au-tin-tuc-va-the-gioi",
    title: "Bất an trước tin tức xấu và biến động thế giới",
    groupId: "lo-au",
    prompt: "Khi chiến tranh, kinh tế bất ổn và dòng tin xấu liên tiếp khiến lòng bạn nặng trĩu lo âu.",
    intro:
      "Mỗi lần mở điện thoại lên là một loạt biến động kinh tế, thiên tai, xung đột dồn dập khiến trái tim như thắt lại. Bạn không cần quay lưng với nỗi đau của thế giới, nhưng cũng đừng để dòng tin tức làm chủ tâm hồn mình — ngôi của Đức Chúa Trời chưa bao giờ bị lung lay.",
    keywords: ["tin tức xấu", "biến động", "thế giới", "chiến tranh", "bất ổn", "lướt tin tức"],
    passages: [
      {
        ref: "Thi-thiên 112:6–8",
        note: "Kinh Thánh mô tả người neo lòng vào Chúa thật bình thản giữa thời cuộc nhiễu nhương: “Người không sợ cái tin hung” vì lòng họ đặt trọn niềm tin nơi Đức Giê-hô-va.",
      },
      {
        ref: "Thi-thiên 29:10–11",
        note: "Ngay trên cơn nước lụt dâng cao của những biến động toàn cầu, Đức Giê-hô-va vẫn ngự trên ngôi vua đời đời và ban sức mạnh cùng sự bình an cho dân sự Ngài.",
      },
      {
        ref: "Ê-sai 40:15–17",
        note: "Những thế lực và biến cố nghe thật dữ dội trên bản tin hóa ra chỉ nhỏ bé như giọt nước trong thùng trước uy quyền tối thượng của Đức Chúa Trời.",
      },
      {
        ref: "Ma-thi-ơ 24:6–8",
        note: "Chúa Jêsus đã báo trước thế gian sẽ có tiếng đồn chiến tranh, đói kém và rung chuyển — không phải để dọa bạn hoảng sợ, mà để bạn giữ lòng bình tĩnh không bị bối rối.",
      },
      {
        ref: "Giăng 16:33",
        note: "Chúa Jêsus không hứa một thế giới êm ả, nhưng Ngài trao cho bạn điểm tựa không thể vỡ nát: “hãy cứ vững lòng, ta đã thắng thế gian rồi”!",
      },
      {
        ref: "1 Ti-mô-thê 2:1–2",
        note: "Thay vì bị cuốn vào vòng xoáy bất lực khi đọc tin xấu, Phao-lô chỉ cách chuyển hóa nỗi lo thành hành động thiết thực: cầu thay cho các bậc cầm quyền và cho sự bình yên của muôn người.",
      },
    ],
    prayer:
      "Lạy Đức Chúa Trời là Vua trên mọi cơn sóng gió, những tin tức xấu và biến động khắp thế giới hôm nay làm lòng con bất an quá. Xin giữ tâm trí con vững vàng không hoảng sợ, giúp con biết tắt bớt ồn ào, cầu thay cho thế giới đang đau đớn và nghỉ yên trong sự tể trị của Ngài. A-men.",
  },
  {
    slug: "ngai-thay-doi-va-chuyen-cho",
    title: "Hồi hộp trước biến chuyển lớn và đổi chỗ ở",
    groupId: "lo-au",
    prompt: "Khi sắp rời nơi quen thuộc, chuyển chỗ ở hay bước sang một giai đoạn hoàn toàn mới.",
    intro:
      "Rời bỏ những con đường quen, gương mặt thân và nhịp sống cũ luôn kéo theo cảm giác chông chênh pha lẫn hồi hộp. Dù bản đồ phía trước còn nhiều khoảng trắng chưa nhìn rõ, Đấng từng dẫn dắt bạn ở chặng cũ đã đi trước chờ bạn ở nơi mới rồi.",
    keywords: ["thay đổi", "chuyển nhà", "đổi chỗ ở", "môi trường mới", "biến chuyển", "rời xa nhà"],
    passages: [
      {
        ref: "Sáng-thế Ký 26:2–3",
        note: "Khi Y-sác phải sống như khách lạ ở một vùng đất mới đầy bất trắc, lời hứa của Chúa vẫn rất giản dị mà đủ đầy: hãy yên tâm ở nơi Ta chỉ dẫn, vì Ta sẽ ở cùng và ban phước cho ngươi.",
      },
      {
        ref: "Phục-truyền Luật-lệ Ký 1:29–31",
        note: "Nhìn lại cả chặng đường dài trước bước ngoặt mới, bạn có thể vững lòng vì Chúa đi trước mở lối và đã bồng ẵm bạn suốt dọc đường như người cha bồng con mình.",
      },
      {
        ref: "Ê-sai 42:16",
        note: "Chúa hiểu cảm giác dò dẫm ở môi trường lạ lẫm; Ngài hứa sẽ “dắt họ bởi các nẻo chẳng quen”, từng bước đổi bóng tối phía trước thành ánh sáng rõ ràng.",
      },
      {
        ref: "Thi-thiên 107:4–7",
        note: "Nếu lúc này bạn thấy mình chênh vênh như đang lưu lạc chưa có chỗ dừng chân ổn định, hãy kêu cầu Chúa — Ngài là Đấng dẫn bước bạn về đến nơi an cư bình yên.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 17:26–27",
        note: "Chỗ ở, múi giờ hay chặng đường mới của bạn không hề ngẫu nhiên; chính Đức Chúa Trời đã định giới hạn chỗ ở cho mỗi người để ở bất cứ đâu bạn cũng tìm gặp Ngài thật gần.",
      },
      {
        ref: "Hê-bơ-rơ 11:9–10",
        note: "Áp-ra-ham từng sống trong những chiếc trại tạm giữa đất lạ mà lòng vẫn bình an, vì quê hương vững chắc thật sự của ông đặt nơi thành mà Đức Chúa Trời xây dựng.",
      },
    ],
    prayer:
      "Lạy Chúa thành tín, đứng trước sự thay đổi lớn và nơi ở mới, lòng con vừa hồi hộp vừa lưu luyến những điều quen thuộc. Xin đi trước dọn đường cho con trên những nẻo chưa từng quen, cho con sớm tìm thấy sự bình yên và cảm nhận Ngài ở thật gần giữa khung cảnh mới này. A-men.",
  },
  {
    slug: "cang-thang-ve-ngoai-hinh",
    title: "Lo âu về ngoại hình và tiêu chuẩn sắc đẹp",
    groupId: "lo-au",
    prompt: "Khi soi gương chỉ thấy khuyết điểm và chật vật trước những chuẩn mực sắc đẹp quanh mình.",
    intro:
      "Rất dễ rơi vào cảm giác tự ti khi mỗi ngày ta đều bị bao vây bởi những hình ảnh đã qua chỉnh sửa và những lời nhận xét vô tình về vóc dáng, làn da hay tuổi tác. Hôm nay, hãy thử nhìn lại chính thân thể mình qua đôi mắt trân trọng của Đấng đã nắn nên bạn.",
    keywords: ["ngoại hình", "vóc dáng", "tự ti nhan sắc", "sắc đẹp", "cân nặng", "body image"],
    passages: [
      {
        ref: "Sáng-thế Ký 1:31",
        note: "Ngay sau khi tạo dựng con người, Đức Chúa Trời nhìn ngắm công trình của Ngài và tuyên bố “thật rất tốt lành” — thân thể bạn không phải một lỗi thiết kế cần phải ghét bỏ.",
      },
      {
        ref: "Ê-sai 64:8",
        note: "Bạn không được tạo ra ngẫu nhiên hay cẩu thả; mỗi đường nét nơi con người bạn đều mang dấu tay chăm chút của Người Thợ Gốm nhân từ cũng là Cha trên trời của bạn.",
      },
      {
        ref: "Châm-ngôn 31:30",
        note: "Mọi chuẩn mực sắc đẹp của từng thời đại đều mau qua và dễ đánh lừa; phẩm giá không bao giờ phai tàn lại nằm ở một đời sống kính sợ Chúa và nhân hậu.",
      },
      {
        ref: "1 Phi-e-rơ 3:3–4",
        note: "Kinh Thánh chuyển hướng ánh nhìn của bạn từ vẻ trau chuốt mong manh bên ngoài sang vẻ đẹp bền lâu: “sự tinh sạch chẳng hư nát của tâm thần dịu dàng im lặng” thật quý trước mặt Chúa.",
      },
      {
        ref: "2 Cô-rinh-tô 4:7",
        note: "Thân thể con người vốn mong manh như chiếc chậu đất có vết rạn và dấu thời gian, nhưng chính trong chiếc bình bình thường ấy, Chúa lại đặt kho báu vinh hiển của Ngài.",
      },
      {
        ref: "Lu-ca 12:22–24",
        note: "Chúa Jêsus nhắc nhẹ giữa nỗi ám ảnh về áo quần và dáng vẻ: sự sống và thân thể bạn quý giá hơn rất nhiều so với những lớp vỏ ngoài người đời thường dùng để chấm điểm nhau.",
      },
    ],
    prayer:
      "Lạy Cha là Đấng đã nắn nên con, có những lúc soi gương con chỉ thấy khuyết điểm và khắt khe với chính cơ thể mình. Xin chữa lành ánh nhìn của con khỏi những chuẩn mực khắc nghiệt của đời này, giúp con biết trân trọng thân thể Ngài ban và nuôi dưỡng vẻ đẹp dịu dàng bền lâu từ bên trong. A-men.",
  },
  {
    slug: "lo-cho-nguoi-than-phuong-xa",
    title: "Bồn chồn lo lắng cho sự bình an của người thân",
    groupId: "lo-au",
    prompt: "Khi thương cha mẹ, con cái hay người yêu dấu ở xa mà không thể ở ngay bên cạnh che chở.",
    intro:
      "Yêu ai đó thật sâu ở phương xa đôi khi kéo theo nỗi thấp thỏm mỗi khi trời trở gió, họ đau ốm hay lâu chưa hồi âm tin nhắn. Tay bạn có thể không với tới được khoảng cách địa lý ấy, nhưng lời cầu nguyện luôn chạm tới Đấng đang ở ngay bên cạnh họ lúc này.",
    keywords: ["lo cho người thân", "gia đình ở xa", "cha mẹ", "con cái", "bình an", "xa nhà"],
    passages: [
      {
        ref: "E-xơ-ra 8:21–23",
        note: "Trước chuyến đi dài đầy hiểm nguy cho cả gia đình và con trẻ, E-xơ-ra hạ mình cầu xin Chúa che chở — và Kinh Thánh ghi lại đầy an ủi rằng bàn tay nhân từ của Ngài đã nhậm lời.",
      },
      {
        ref: "Gióp 1:5",
        note: "Gióp không thể theo sát từng bước chân các con khi chúng trưởng thành, nhưng ông đều đặn dậy sớm đem từng đứa con đến trước mặt Chúa — biến nỗi lo thương thành lời cầu thay bền bỉ.",
      },
      {
        ref: "Thi-thiên 121:5–6",
        note: "Khoảng cách địa lý giới hạn tầm tay bạn nhưng không bao giờ giới hạn Đức Giê-hô-va; Ngài là bóng che ở ngay bên hữu người bạn thương suốt cả ngày lẫn đêm.",
      },
      {
        ref: "2 Tê-sa-lô-ni-ca 3:3–5",
        note: "Khi không thể tự mình bảo vệ người thân khỏi những bất trắc ngoài kia, bạn có thể neo lòng vào lời hứa chắc chắn: Chúa là Đấng thành tín sẽ làm họ vững vàng và gìn giữ họ khỏi điều ác.",
      },
      {
        ref: "3 Giăng 1:2–4",
        note: "Lời chúc giản dị mà ấm áp của sứ đồ Giăng gửi người bạn ở xa trở thành mẫu cầu nguyện thật đẹp cho gia đình bạn hôm nay: xin cho họ khỏe mạnh phần xác và bình an sâu sắc trong linh hồn.",
      },
      {
        ref: "Cô-lô-se 2:5",
        note: "Phao-lô thấu hiểu nỗi nhớ khi xa cách những người yêu dấu: “dẫu thân tôi xa cách, nhưng tâm thần tôi vẫn ở cùng anh em” — tình thương trong Chúa luôn vượt qua mọi ranh giới không gian.",
      },
    ],
    prayer:
      "Lạy Chúa nhân từ, lòng con cứ bồn chồn lo lắng cho sự bình an và sức khỏe của những người thân yêu đang ở xa vòng tay con. Con xin gửi gắm từng người trong gia đình con vào sự gìn giữ thành tín của Ngài; xin che chở họ ngày cũng như đêm và ban cho lòng con sự bình an khi cầu thay. A-men.",
  },

  // === 4. Tức giận, xung đột & tha thứ (+7) ===
  {
    slug: "moi-truong-lam-viec-doc-hai",
    title: "Làm việc trong môi trường công sở độc hại",
    groupId: "tuc-gian",
    prompt: "Khi sếp bất công, đồng nghiệp ganh đua hay văn hóa làm việc ngột ngạt vắt kiệt tâm trí bạn.",
    intro:
      "Mỗi sáng bước vào nơi làm việc đầy cạnh tranh ngầm, soi mói hay đối xử thiếu công bằng có thể làm bạn vừa giận vừa kiệt quệ. Chúa nhìn thấy từng nỗ lực thầm lặng của bạn; Ngài ban cho bạn sự khôn ngoan để giữ lòng ngay thẳng, đặt ranh giới tỉnh táo và không bị môi trường ấy làm chai cứng.",
    keywords: ["công sở độc hại", "toxic workplace", "sếp khó tính", "đồng nghiệp", "áp lực công việc", "bất công nơi làm việc"],
    passages: [
      {
        ref: "Đa-ni-ên 6:3–5",
        note: "Đa-ni-ên từng làm việc giữa những đồng nghiệp ganh tị chỉ chực bới móc để hạ bệ ông, nhưng sự trung tín và minh bạch hằng ngày của ông trở thành lớp giáp vững chắc nhất.",
      },
      {
        ref: "Sáng-thế Ký 31:41–42",
        note: "Gia-cốp từng bị người chủ gian dối thay đổi tiền công đến mười lần, nhưng Đức Chúa Trời đã “xem thấy nỗi đau-khổ tôi cùng công việc hai tay tôi làm” và đích thân bảo vệ, mở lối thoát cho ông.",
      },
      {
        ref: "Châm-ngôn 22:24–25",
        note: "Giữa một tập thể đầy cáu gắt và đấu đá, giữ ranh giới lành mạnh là điều khôn ngoan để bạn không vô tình học theo sự cay nghiệt rồi tự đánh mất chính mình.",
      },
      {
        ref: "1 Phi-e-rơ 2:18",
        note: "Giữ thái độ chuyên nghiệp và tự trọng ngay cả khi cấp trên khó tính không phải là cam chịu yếu đuối, mà là chọn sống theo chuẩn mực cao hơn thái độ bất công quanh mình.",
      },
      {
        ref: "Ê-phê-sô 6:6–8",
        note: "Khi công sức bạn làm không được con người ghi nhận công bằng, hãy nhớ bạn đang làm việc trước mặt Chúa — Đấng không bao giờ bỏ sót hay quên thưởng một việc lành nào.",
      },
      {
        ref: "Ma-thi-ơ 5:44",
        note: "Cầu nguyện cho người đang làm khó bạn nơi công sở không biến điều sai thành đúng, nhưng đó là cách Chúa Jêsus bảo vệ trái tim bạn khỏi bị nỗi căm ghét đầu độc mỗi ngày.",
      },
    ],
    prayer:
      "Lạy Chúa, bầu không khí căng thẳng và thiếu công bằng ở nơi làm việc khiến con mệt mỏi và dễ sinh lòng cay đắng. Xin bảo vệ tấm lòng con khỏi bị nhiễm sự độc hại ấy, ban cho con sự khôn ngoan để làm việc ngay thẳng, biết lúc nào cần kiên nhẫn và lúc nào cần bước sang trang mới. A-men.",
  },
  {
    slug: "ton-thuong-vi-hoi-thanh",
    title: "Tổn thương bởi người trong Hội Thánh",
    groupId: "tuc-gian",
    prompt: "Khi lời phán xét, sự giả hình hay cách đối xử thiếu yêu thương từ người cùng niềm tin làm bạn đau.",
    intro:
      "Không nỗi đau nào khó gọi tên bằng việc bị tổn thương ngay tại nơi lẽ ra phải an toàn nhất. Nếu bạn từng hụt hẫng vì người lãnh đạo hay anh chị em trong Hội Thánh, hãy nhớ rằng những vết thương do con người gây ra không bao giờ phản ánh tấm lòng thật của Chúa Jêsus dành cho bạn.",
    keywords: ["tổn thương hội thánh", "church hurt", "tín đồ", "mục sư", "giả hình", "thất vọng hội thánh"],
    passages: [
      {
        ref: "Ê-xê-chi-ên 34:11–16",
        note: "Khi những người chăn là con người làm tổn thương hay bỏ mặc bầy chiên, chính Đức Chúa Trời đứng ra tuyên bố Ngài sẽ tự đi tìm, băng bó vết gãy và nâng đỡ người yếu đau.",
      },
      {
        ref: "Ê-sai 42:3",
        note: "Nếu lòng tin của bạn lúc này mỏng manh như ngọn đèn sắp tắt sau nhiều lần bị phán xét, hãy yên tâm: Chúa “chẳng bẻ cây sậy đã giập” mà nâng niu bạn bằng sự dịu dàng tuyệt đối.",
      },
      {
        ref: "Thi-thiên 146:3–5",
        note: "Con người — kể cả những người được tôn trọng nhất — đều hữu hạn và có thể làm ta thất vọng; tách niềm tin đặt nơi Đức Chúa Trời khỏi sự bất toàn của con người sẽ giúp lòng bạn dần được chữa lành.",
      },
      {
        ref: "Ma-thi-ơ 23:2–4",
        note: "Chúa Jêsus chưa bao giờ bênh vực thói đạo đức giả hay việc chất gánh nặng tôn giáo lên vai người khác; Ngài nhìn thấy rõ sự bất nhất ấy và đứng về phía những tấm lòng đang mệt mỏi.",
      },
      {
        ref: "Giăng 10:11–14",
        note: "Khác hẳn kẻ chăn thuê chỉ lo lợi ích mình, Chúa Jêsus khẳng định “Ta là người chăn hiền lành” — Đấng không lợi dụng hay bỏ rơi bạn, mà sẵn sàng hy sinh chính mạng sống Ngài vì bạn.",
      },
      {
        ref: "3 Giăng 1:9–11",
        note: "Ngay cả Hội Thánh đầu tiên cũng từng có người ham quyền, nói xấu và đẩy anh em ra ngoài như Đi-ô-trép; Kinh Thánh không giấu thực tế ấy, nhưng khuyên bạn đừng vì điều dữ mà rời bỏ điều lành.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus là Đấng Chăn Hiền Lành, những vết thương từ chính người cùng niềm tin làm lòng con vừa đau vừa e dè không dám mở cửa nữa. Xin Ngài đích thân băng bó nỗi tổn thương sâu kín này, giúp con phân biệt được sự bất toàn của con người với tình yêu chân thật không bao giờ thay đổi của Ngài. A-men.",
  },
  {
    slug: "so-sanh-tren-mang-xa-hoi",
    title: "So sánh và chạnh lòng khi lướt mạng xã hội",
    groupId: "tuc-gian",
    prompt: "Khi lướt thấy cuộc sống rực rỡ của người khác rồi tự nhiên thấy đời mình nhạt nhẽo, thua kém.",
    intro:
      "Mạng xã hội luôn bày ra những khoảnh khắc đẹp nhất của hàng trăm người cùng lúc, khiến ta dễ mang hậu trường lộn xộn của mình đi so với sân khấu rực rỡ của họ. Hãy đặt điện thoại xuống vài phút để đôi mắt và tấm lòng bạn được nghỉ ngơi trong ánh nhìn của Chúa.",
    keywords: ["mạng xã hội", "so sánh", "chạnh lòng", "ghen tị", "lướt điện thoại", "tự ti"],
    passages: [
      {
        ref: "Thi-thiên 119:36–37",
        note: "Một lời cầu nguyện ngắn rất hợp trước khi mở màn hình: “Xin xây mắt tôi khỏi xem những vật hư không” để tâm hồn bạn không bị kéo vào lòng tham lam và bất mãn.",
      },
      {
        ref: "Châm-ngôn 13:7",
        note: "Hàng ngàn năm trước thời đại mạng xã hội, Kinh Thánh đã chỉ ra một sự thật quen thuộc: có người cố phô trương vẻ giàu sang bên ngoài nhưng bên trong lại trống rỗng chẳng có gì.",
      },
      {
        ref: "Châm-ngôn 23:17–18",
        note: "Đừng để lòng bạn phân bì với những hào nhoáng lướt qua mỗi ngày; bước đi thành thật trước mặt Chúa mới mở ra một tương lai vững bền và hy vọng không luống công.",
      },
      {
        ref: "2 Cô-rinh-tô 10:12",
        note: "Phao-lô thẳng thắn gọi việc tự lấy nhau làm thước đo so sánh là thiếu khôn ngoan — bởi mỗi người bước trên một hành trình riêng và chỉ có một Đấng đánh giá công minh.",
      },
      {
        ref: "Ma-thi-ơ 6:1–4",
        note: "Chúa Jêsus kéo bạn rời khỏi cơn khát được chú ý và tán dương công khai để sống tự do trước mặt Cha trên trời, Đấng nhìn thấy và trân quý cả những điều tốt đẹp thầm lặng nhất.",
      },
      {
        ref: "1 Giăng 2:15–17",
        note: "Sự mê tham của mắt và hào quang khoe khoang của đời này rồi sẽ lướt qua thật nhanh như một bài đăng cũ; điều duy nhất ở lại lâu bền là một đời sống bước đi theo ý muốn Chúa.",
      },
    ],
    prayer:
      "Lạy Chúa, cứ mỗi lần lướt mạng xã hội quá lâu, con lại dễ so sánh, chạnh lòng và quên mất biết bao ơn lành Ngài đang đặt trong cuộc đời mình. Xin xây mắt con khỏi những hào nhoáng chóng qua, dạy con biết trân trọng những điều giản dị thật sự và sống tự do trước ánh nhìn yêu thương của Cha. A-men.",
  },
  {
    slug: "bi-chi-trich-va-dam-tieu",
    title: "Bị chỉ trích, phán xét và đàm tiếu sau lưng",
    groupId: "tuc-gian",
    prompt: "Khi nghe thấy lời xì xào, chê bai hay đánh giá thiếu thiện chí nhắm vào mình.",
    intro:
      "Bị người khác bàn tán sau lưng hoặc chỉ trích khắc nghiệt dễ khiến lòng bạn vừa tổn thương vừa sôi sục muốn thanh minh ngay lập tức. Hãy dừng lại trước khi lao vào giải thích với tất cả mọi người: danh dự và sự bình an của bạn không nằm trong miệng lưỡi thiên hạ.",
    keywords: ["chỉ trích", "đàm tiếu", "nói xấu sau lưng", "phán xét", "tin đồn", "bị chê bai"],
    passages: [
      {
        ref: "Truyền-đạo 7:21–22",
        note: "Lời khuyên đầy hài hước mà giải phóng: đừng cố nghe ngóng hay ôm lấy mọi lời bàn tán quanh mình, vì chính ta cũng từng có lúc buột miệng nói thiếu công bằng về người khác.",
      },
      {
        ref: "Châm-ngôn 26:20–22",
        note: "Lời đàm tiếu bùng cháy nhờ người tiếp củi; khi bạn chọn không đôi co hay truyền đi những lời cay độc ấy nữa, ngọn lửa tranh cãi sẽ tự khắc lụi dần.",
      },
      {
        ref: "Nê-hê-mi 6:6–9",
        note: "Kẻ chống đối tung tin đồn thất thiệt để làm Nê-hê-mi nản lòng bỏ dở việc xây thành; ông tỉnh táo bác bỏ gọn gàng rồi cầu nguyện: “hỡi Chúa, hãy làm cho tay tôi mạnh mẽ”.",
      },
      {
        ref: "1 Cô-rinh-tô 4:3–5",
        note: "Tòa án dư luận không có tiếng nói cuối cùng trên cuộc đời bạn; Phao-lô nhắc bạn đặt lòng bình an nơi Chúa, Đấng thấu rõ động cơ ẩn giấu và sẽ soi sáng mọi sự thật.",
      },
      {
        ref: "Tít 2:7–8",
        note: "Lời phản hồi thuyết phục nhất trước sự soi mói không phải những câu cãi lại gay gắt, mà là nếp sống ngay thẳng và lời ăn tiếng nói chuẩn mực không chỗ trách được.",
      },
      {
        ref: "1 Phi-e-rơ 2:15",
        note: "Kiên trì làm điều lành dù bị hiểu lầm hay chê bai đòi hỏi bản lĩnh lớn, nhưng đó chính là cách nhẹ nhàng mà sâu sắc nhất để làm lặng đi những lời dại dột.",
      },
    ],
    prayer:
      "Lạy Chúa biết rõ lòng con, những lời đàm tiếu và chỉ trích thiếu công bằng lúc này làm con rất chạnh lòng và muốn nóng nảy đáp trả. Xin làm vững mạnh đôi tay con để tiếp tục sống ngay thẳng, giữ miệng con khỏi đôi co vô ích và đặt danh dự con trong tay Đấng xét đoán công bình. A-men.",
  },
  {
    slug: "kho-chiu-voi-su-cham-tre",
    title: "Cáu gắt trước những chuyện nhỏ nhặt hằng ngày",
    groupId: "tuc-gian",
    prompt: "Khi kẹt xe, chờ đợi, sự cố vặt vãnh hay lỗi nhỏ của người khác làm bạn dễ bực bội, gắt gỏng.",
    intro:
      "Không phải lúc nào cơn giận cũng đến từ biến cố lớn; lắm khi chỉ một phút kẹt xe, món đồ hỏng hay sự chậm chạp của ai đó cũng đủ làm ta gắt lên với người thương nhất. Một hơi thở chậm lúc này có thể cứu cả ngày hôm nay khỏi những lời nói khiến bạn hối tiếc.",
    keywords: ["cáu gắt", "nóng tính", "chậm trễ", "bực mình", "mất kiên nhẫn", "chuyện nhỏ nhặt"],
    passages: [
      {
        ref: "Châm-ngôn 25:28",
        note: "Để từng chuyện vặt vãnh trong ngày dễ dàng chọc giận mình cũng giống như sống trong một tòa thành vỡ tường — sự tự chủ nhỏ bé mỗi ngày chính là vách bảo vệ bình an cho tâm hồn bạn.",
      },
      {
        ref: "Châm-ngôn 29:11",
        note: "Xả hết bực dọc ra ngay tức khắc có vẻ hả dạ trong vài giây nhưng lại để lại dư chấn nặng nề; người khôn ngoan biết hít sâu một nhịp để nguôi lấp và giữ cơn nóng lại.",
      },
      {
        ref: "Thi-thiên 145:8–9",
        note: "Mỗi khi mất kiên nhẫn trước sự chậm chạp hay vụng về của người khác, hãy nhớ Đức Chúa Trời đã chậm nóng giận và giàu lòng thương xót với chính những thiếu sót hằng ngày của bạn biết bao.",
      },
      {
        ref: "Phi-líp 4:5",
        note: "Lời nhắc thật gọn giữa một ngày lắm chuyện trái ý: hãy để sự nhu mì hiện rõ trong cách bạn đối xử với mọi người, vì “Chúa đã gần rồi” — Ngài đang hiện diện ngay giây phút này.",
      },
      {
        ref: "Gia-cơ 1:26",
        note: "Đức tin trưởng thành không chỉ nằm ở những lúc cầu nguyện trang nghiêm, mà lộ rõ nhất ở việc bạn có kìm giữ nổi lưỡi mình khi gặp một sự cố nhỏ khó chịu hay không.",
      },
      {
        ref: "2 Phi-e-rơ 1:5–7",
        note: "Sự tiết độ và nhịn nhục không tự nhiên rơi xuống; từng lần chậm trễ hay bất tiện nhỏ trong ngày chính là phòng tập lặng lẽ để Chúa rèn sự dịu dàng và yêu thương trong bạn.",
      },
    ],
    prayer:
      "Chúa ơi, hôm nay lòng con chật hẹp quá, chỉ vài chuyện nhỏ nhặt và sự chậm trễ cũng khiến con bực bội, dễ buông lời gắt gỏng. Xin nhớ đến sự kiên nhẫn vô hạn Ngài dành cho con mà nới rộng tấm lòng con ra, ban cho con sự tự chủ và nét nhu mì giữa những vấp váp đời thường. A-men.",
  },
  {
    slug: "bat-dong-quan-diem-gay-gat",
    title: "Bất đồng quan điểm gay gắt trong cộng đồng",
    groupId: "tuc-gian",
    prompt: "Khi tranh luận về lối sống, niềm tin hay thời sự trở nên căng thẳng, chia rẽ và khó lắng nghe nhau.",
    intro:
      "Giữa một thế giới dễ phân cực, những cuộc trao đổi khác biệt quan điểm rất nhanh biến thành trận chiến hơn thua nơi ai cũng muốn nói thật to mà chẳng ai muốn nghe. Bạn hoàn toàn có thể giữ vững lập trường của mình mà vẫn giữ được sự tôn trọng và dịu dàng với con người trước mặt.",
    keywords: ["bất đồng quan điểm", "tranh luận", "phân cực", "chia rẽ", "cãi nhau", "khác biệt"],
    passages: [
      {
        ref: "Châm-ngôn 18:13",
        note: "Nguyên tắc đầu tiên để hạ nhiệt mọi cuộc tranh cãi gay gắt: “Trả lời trước khi nghe” chỉ phơi bày sự vội vàng; lắng nghe thật sự cho thấy sự tôn trọng trước cả khi đồng ý.",
      },
      {
        ref: "Châm-ngôn 20:3",
        note: "Thắng một cuộc cãi vã mà đánh mất mối quan hệ không phải là vinh dự; bản lĩnh thật sự nằm ở người biết chủ động dừng lại và tránh sa vào cuộc tranh cạnh vô ích.",
      },
      {
        ref: "Rô-ma 14:1–4",
        note: "Phao-lô dạy cộng đồng biết đón nhận nhau cả trong những điểm khác biệt chưa đồng nhất: đừng vội khinh dể hay chụp mũ xét đoán, vì mỗi người đều đang đứng trước chủ mình là Chúa.",
      },
      {
        ref: "1 Cô-rinh-tô 1:10",
        note: "Khi sự chia phe đe dọa xé nhỏ tập thể hay gia đình, lời kêu gọi của Phao-lô nhắc ta tìm lại điều gắn kết sâu hơn mọi quan điểm trái chiều: hiệp một trong tấm lòng yêu thương của Đấng Christ.",
      },
      {
        ref: "Tít 3:1–2",
        note: "Ngay cả khi bất đồng sâu sắc trong xã hội, người theo Chúa vẫn được mời gọi sống khác biệt: không nói xấu ai, không hiếu chiến, mà cư xử mềm mại và nhã nhặn với mọi người.",
      },
      {
        ref: "2 Ti-mô-thê 2:23",
        note: "Không phải mọi cuộc tranh luận đều đáng để bạn đổ hết năng lượng vào; biết từ chối những màn biện luận vô bổ chỉ sinh thêm hiềm khích là dấu hiệu của sự trưởng thành.",
      },
    ],
    prayer:
      "Lạy Chúa của sự hòa bình, những bất đồng gay gắt quanh con lúc này dễ kéo con vào tâm thế hơn thua, phán xét và nặng lời. Xin cho con đôi tai biết lắng nghe trước khi đáp, sự khôn ngoan để biết cuộc tranh luận nào nên dừng lại, và tấm lòng mềm mại luôn coi trọng con người hơn phần thắng. A-men.",
  },
  {
    slug: "buong-bo-noi-oan-cu",
    title: "Học cách buông bỏ nỗi oán giận đã giữ nhiều năm",
    groupId: "tuc-gian",
    prompt: "Khi chuyện cũ đã trôi qua rất lâu nhưng nỗi giận và vết hằn vẫn còn đè nặng trong ký ức bạn.",
    intro:
      "Mang theo một nỗi oán giận suốt nhiều năm giống như đeo mãi chiếc ba lô đá trên vai: người gây lỗi có khi đã bước tiếp từ lâu, còn chính bạn lại bị giữ chặt trong quá khứ. Buông bỏ không có nghĩa là xem nhẹ điều đã xảy ra, mà là trao lại công lý cho Chúa để tâm hồn bạn được tự do sống tiếp.",
    keywords: ["buông bỏ", "oán giận cũ", "tha thứ", "quá khứ đau buồn", "giận lâu năm", "chữa lành"],
    passages: [
      {
        ref: "Sáng-thế Ký 41:51–52",
        note: "Sau nhiều năm bị hãm hại và tù oan, Giô-sép đặt tên con đầu lòng để ghi dấu ơn Chúa “làm cho ta quên điều cực nhọc” — quá khứ đau buồn không còn quyền định nghĩa phần đời còn lại của bạn.",
      },
      {
        ref: "Châm-ngôn 17:9",
        note: "Mỗi lần tua đi tua lại lỗi cũ trong tâm trí hay trong câu chuyện, vết thương lại bị xé rách thêm lần nữa; chọn che lấp và thôi nhắc lại là bước dũng cảm mở đường cho tình yêu và bình an.",
      },
      {
        ref: "Thi-thiên 103:10–12",
        note: "Chính Đức Chúa Trời đã không đãi chúng ta theo tội lỗi mình mà cất sự vi phạm đi xa như phương đông cách phương tây — chạm vào lượng tha thứ lớn lao ấy giúp tay ta dần nới lỏng món nợ cũ.",
      },
      {
        ref: "Ma-thi-ơ 6:14–15",
        note: "Chúa Jêsus nói rõ mà đầy yêu thương: giữ chặt sự không tha thứ sẽ khép chặt chính lòng ta lại trước dòng chảy ân điển của Cha; buông người kia ra cũng là giải thoát cho chính mình.",
      },
      {
        ref: "Lu-ca 6:37",
        note: "Bước xuống khỏi chiếc ghế quan tòa sau nhiều năm xét đoán thật không dễ, nhưng lời Chúa Jêsus mở ra một vòng tròn chữa lành mới: khi bạn chọn tha thứ, chính linh hồn bạn nhận lại sự nhẹ nhõm.",
      },
      {
        ref: "Phi-lê-môn 1:15–18",
        note: "Phao-lô không xóa nhòa món nợ hay tổn thất có thật trong quá khứ của Phi-lê-môn, mà đứng ra nhận lấy để hai người có thể mở trang mới — Chúa Jêsus cũng đã gánh thay mọi món nợ để bạn được quyền buông xuống.",
      },
    ],
    prayer:
      "Lạy Cha hay tha thứ, con đã ôm nỗi oán giận cũ này quá nhiều năm và thật sự mỏi mệt khi quá khứ cứ ghì chặt lòng con lại. Tự sức con không dễ gì buông xuôi; xin tình yêu đã tha thứ trọn vẹn cho con chạm vào ký ức đau buồn ấy, giúp con đặt món nợ xưa vào tay Ngài và bước tới trong tự do. A-men.",
  },
];
