import type { MoodDefinition } from "../types";

/** Bổ sung Nhóm 7: Gia đình, tình yêu & các mối quan hệ (8) · Nhóm 8: Công việc, khôn ngoan & định hướng sống (7). */
export const GIA_DINH_VA_DINH_HUONG_EXT: readonly MoodDefinition[] = [
  // === 7. Gia đình, tình yêu & các mối quan hệ — mở rộng (8) ===
  {
    slug: "cham-soc-cha-me-gia",
    title: "Chăm sóc cha mẹ già yếu trong thế hệ bánh mì kẹp",
    groupId: "gia-dinh",
    prompt: "Khi vừa lo công việc, con nhỏ vừa gồng gánh chăm nom cha mẹ tuổi xế chiều.",
    intro:
      "Nhìn cha mẹ từng bước yếu đi giữa lúc mình cũng quay cuồng với mưu sinh và gia đình riêng là một sức nặng rất thật, vừa thương vừa lắm lúc kiệt lực. Kinh Thánh trân trọng sâu sắc tấm lòng phụng dưỡng thầm lặng ấy và nhắc rằng Chúa nhìn thấy từng bữa cơm, từng đêm thức trắng của bạn.",
    keywords: ["cha mẹ già", "phụng dưỡng", "bánh mì kẹp", "chăm sóc người già", "báo hiếu", "tuổi xế chiều"],
    passages: [
      {
        ref: "Ru-tơ 4:15",
        note: "Tình thương bền bỉ của Ru-tơ dành cho mẹ chồng góa bụa trở thành niềm “an ủi lòng bà, dưỡng già bà” — nhắc bạn rằng sự hiện diện thủy chung quý hơn mọi món quà vật chất.",
      },
      {
        ref: "Sáng-thế Ký 47:11–12",
        note: "Giữa trọng trách lớn ngoài xã hội, Giô-sép vẫn lo chỗ ở yên ổn và chu cấp chu đáo cho người cha tuổi già — một hình mẫu bình tĩnh và có kế hoạch cho người đang gánh hai đầu.",
      },
      {
        ref: "Lê-vi Ký 19:32",
        note: "Kính trọng mái tóc bạc gắn liền với lòng kính sợ Chúa. Khi mỏi mệt dễ cáu gắt với sự chậm chạp của cha mẹ, câu này kéo lòng bạn trở về sự tôn trọng dịu dàng.",
      },
      {
        ref: "Thi-thiên 71:9",
        note: "Lời kêu van “chớ từ bỏ tôi trong thì già cả” giúp bạn nghe thấu nỗi sợ bị lãng quên đằng sau những lúc cha mẹ khó tính, từ đó chăm sóc bằng sự cảm thông sâu hơn.",
      },
      {
        ref: "1 Ti-mô-thê 5:8",
        note: "Săn sóc người thân trong nhà không phải chuyện ngoài lề làm cản trở đời sống thuộc linh, mà chính là cách sống đạo chân thật và cụ thể nhất trước mặt Chúa.",
      },
      {
        ref: "Mác 7:10–13",
        note: "Chúa Jêsus không chấp nhận bất kỳ lý do bận rộn hay nghi thức nào làm cớ bỏ bê cha mẹ lúc tuổi già, khẳng định trách nhiệm yêu thương thực tế luôn có giá trị cao trước mặt Ngài.",
      },
    ],
    prayer:
      "Lạy Cha nhân từ, có những ngày con thấy mình bị kẹp giữa công việc, con cái và nỗi lo cho sức khỏe cha mẹ già yếu mà kiệt sức. Xin thêm sức mới, lòng kiên nhẫn và sự khôn ngoan để con chăm sóc cha mẹ bằng tình yêu dịu dàng, không cay đắng hay oán trách. A-men.",
  },
  {
    slug: "cang-thang-le-nghi-gia-dinh",
    title: "Ứng xử khôn ngoan khi gia đình khác niềm tin và lễ nghi",
    groupId: "gia-dinh",
    prompt: "Khi đối diện khác biệt đức tin trong ngày giỗ, lễ Tết hay phong tục gia đình.",
    intro:
      "Giữ trọn niềm tin nơi Chúa mà vẫn yêu thương, kính trọng ông bà cha mẹ giữa những dịp lễ nghi gia đình chưa bao giờ là điều dễ dàng. Kinh Thánh không kêu gọi ta đối đầu gay gắt, mà dạy cách đứng vững trong lương tâm cùng thái độ nhã nhặn, ấm áp và đầy tình thân.",
    keywords: ["khác niềm tin", "lễ nghi", "ngày giỗ", "phong tục", "gia đình chưa tin", "lương tâm"],
    passages: [
      {
        ref: "2 Các Vua 5:17–19",
        note: "Trước nỗi băn khoăn rất thật của Na-a-man khi phải dìu chủ già vào đền thờ cũ, tiên tri Ê-li-sê chỉ đáp nhẹ nhàng: “Hãy đi bình yên” — đầy ân điển thay vì soi xét khắc nghiệt.",
      },
      {
        ref: "Đa-ni-ên 1:8–13",
        note: "Đa-ni-ên giữ vững ranh giới đức tin nhưng không hề lớn tiếng tranh cãi; ông thưa chuyện lễ phép, tôn trọng nỗi lo của người quản lý và đề xuất một giải pháp hòa nhã.",
      },
      {
        ref: "Châm-ngôn 25:15",
        note: "Khi không khí gia đình căng thẳng vì khác biệt nếp sống, tranh luận thắng thua chỉ làm vết nứt sâu thêm; chính sự kiên nhẫn và “lưỡi mềm dịu bẻ gãy các xương” mới mở được lòng người thân.",
      },
      {
        ref: "1 Cô-rinh-tô 10:27–29",
        note: "Phao-lô dạy giữ cân bằng tinh tế bên mâm cơm cùng người khác niềm tin: sống tự do không câu nệ quá mức, nhưng luôn nhạy bén với lương tâm và sự hiểu lầm có thể xảy ra.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 17:22–24",
        note: "Phao-lô không chê bai hay chế giễu lòng thành kính của người A-thên, mà bắt đầu từ sự trân trọng chân thành — gợi ý cho bạn cách tôn trọng tấm lòng hiếu kính của gia đình mình.",
      },
      {
        ref: "Tít 3:1–2",
        note: "Lời nhắc thực tế cho mỗi buổi sum họp: tránh tranh cạnh, không nói nặng lời, luôn giữ thái độ mềm mại và sẵn sàng phụ giúp mọi việc lành để người nhà thấy tình yêu thật.",
      },
    ],
    prayer:
      "Lạy Cha khôn ngoan, Ngài biết con vừa muốn trung tín với Chúa vừa thương cha mẹ và không muốn làm người thân đau lòng trong những dịp lễ nghi gia đình. Xin ban cho con sự sáng suốt, lời nói mềm dịu và hành động hiếu thảo để giữ trọn cả đức tin lẫn hòa khí trong nhà. A-men.",
  },
  {
    slug: "ly-hon-hon-nhan-do-vo",
    title: "Bước qua ly hôn và chữa lành sau hôn nhân đổ vỡ",
    groupId: "gia-dinh",
    prompt: "Khi hôn nhân tan vỡ, lòng đầy mất mát, tổn thương hoặc mặc cảm trước ánh nhìn xung quanh.",
    intro:
      "Ly hôn không chỉ là kết thúc một tờ giấy mà là sự tan vỡ của biết bao ước mơ, niềm tin và nếp nhà quen thuộc. Giữa nỗi cô đơn và cảm giác bị phán xét, hãy nhớ Chúa không quay lưng với tấm lòng tan nát; Ngài bước sát bên bạn để băng bó và mở lại một tương lai bình an.",
    keywords: ["ly hôn", "đổ vỡ", "tan vỡ hôn nhân", "chữa lành", "sau ly hôn", "làm lại"],
    passages: [
      {
        ref: "Ê-sai 54:5–8",
        note: "Lời vỗ về sâu thẳm cho trái tim thấy mình bị bỏ rơi và hổ thẹn: Đấng Tạo Hóa không khinh chê nỗi đau của bạn, mà hứa sẽ “lấy lòng thương xót cả thể mà thâu ngươi lại”.",
      },
      {
        ref: "Ô-sê 2:14–15",
        note: "Ngay giữa đồng vắng lặng lẽ sau đổ vỡ, Chúa vẫn nói lời ngọt ngào với tâm hồn bạn và có quyền biến “trũng A-cô sẽ trở nên cửa trông cậy” cho chặng đường phía trước.",
      },
      {
        ref: "Ca-thương 3:31–33",
        note: "Chúa không hề bỏ rơi bạn mãi mãi và cũng chẳng vui lòng khi thấy bạn khổ đau; sau mùa nước mắt, lòng nhân từ dư dật của Ngài vẫn sẵn sàng nâng bạn dậy.",
      },
      {
        ref: "Lu-ca 4:18–19",
        note: "Sứ mệnh Chúa Jêsus công bố ngay từ đầu là giải phóng những tâm hồn bị đè nặng và tổn thương — đổ vỡ hôm nay không phải dấu chấm hết cho đời sống bạn trong năm lành của Chúa.",
      },
      {
        ref: "Giăng 8:10–11",
        note: "Giữa những lời xì xào và tự trách nặng nề nhất, lời Chúa Jêsus “Ta cũng không định tội ngươi” cất đi gánh mặc cảm để bạn ngẩng đầu bước tiếp trong ân điển và sự ngay thẳng.",
      },
      {
        ref: "Hê-bơ-rơ 12:12–13",
        note: "Chữa lành sau ly hôn không diễn ra trong một đêm; câu này khích lệ bạn nâng đôi tay mỏi mệt lên, bước từng bước vững chắc trên con đường phẳng phiu để vết thương dần lành lại.",
      },
    ],
    prayer:
      "Lạy Cha thương xót, hôn nhân đổ vỡ để lại trong lòng con quá nhiều vết xước, trống trải và nỗi buồn khó gọi tên. Con xin trao hết nước mắt, mặc cảm và cả tương lai chênh vênh này cho Ngài; xin băng bó trái tim tan vỡ của con và dẫn con bước sang mùa chữa lành mới. A-men.",
  },
  {
    slug: "chuan-bi-ket-hon",
    title: "Chuẩn bị bước vào hôn nhân và xây dựng mái ấm",
    groupId: "gia-dinh",
    prompt: "Khi hai bạn chuẩn bị về chung một nhà và muốn đặt nền móng vững chắc cho hôn nhân.",
    intro:
      "Đám cưới diễn ra trong một ngày, nhưng hôn nhân là hành trình đồng hành suốt nhiều thập kỷ với cả niềm vui lẫn thử thách không báo trước. Chuẩn bị kỹ lưỡng cho tấm lòng, cách trò chuyện và nền tảng đức tin ngay từ hôm nay là món quà lớn nhất hai bạn dành cho mái ấm tương lai.",
    keywords: ["kết hôn", "tiền hôn nhân", "đám cưới", "xây dựng gia đình", "về chung một nhà", "vợ chồng mới"],
    passages: [
      {
        ref: "Châm-ngôn 24:27",
        note: "Lời khuyên rất thực tế cho người sắp lập gia đình: hãy chuẩn bị vững vàng công việc, trách nhiệm và kỷ luật cá nhân trước rồi hãy cất dựng mái nhà chung.",
      },
      {
        ref: "Nhã-ca 2:15–16",
        note: "Hãy sớm nhận diện và giải quyết “những con chồn nhỏ phá hại vườn nho” — những thói quen ích kỷ, chuyện tiền bạc hay hiểu lầm nhỏ — trước khi chúng âm thầm làm tổn hại tình yêu.",
      },
      {
        ref: "Ô-sê 2:19–20",
        note: "Bức tranh giao ước hôn nhân đẹp bền vững gồm năm cột trụ: công bình, chánh trực, nhân từ, thương xót và thành tín — sâu xa hơn nhiều so với cảm xúc lãng mạn ban đầu.",
      },
      {
        ref: "Ma-thi-ơ 7:24–25",
        note: "Mưa gió và áp lực rồi sẽ ghé thăm mọi gia đình; đặt nền hôn nhân trên việc cùng lắng nghe và sống theo lời Chúa Jêsus giúp mái ấm đứng vững qua mọi biến động.",
      },
      {
        ref: "Giăng 2:1–5",
        note: "Mời Chúa Jêsus hiện diện từ ngày cưới tại Ca-na nhắc hai bạn rằng khi niềm vui hay sức lực cạn vơi giữa đời sống gia đình, thái độ “Người biểu chi, hãy vâng theo cả” luôn mở đường cho phép lạ.",
      },
      {
        ref: "Ê-phê-sô 5:21",
        note: "Nguyên tắc vàng trước khi bước vào đời sống vợ chồng: không tranh phần hơn thua, mà cả hai cùng hạ mình nhường nhịn và nâng đỡ nhau bởi lòng kính sợ Đấng Christ.",
      },
    ],
    prayer:
      "Lạy Cha là Đấng thiết lập hôn nhân, con tạ ơn Chúa vì hành trình đưa hai chúng con đến ngưỡng cửa lập gia đình. Xin dạy chúng con biết chuẩn bị tấm lòng khiêm nhường, thành thật giải quyết từng điều nhỏ và xây mái ấm trên vầng đá vững chắc của lời Ngài. A-men.",
  },
  {
    slug: "nuoi-day-con-tuoi-teen",
    title: "Nuôi dạy con tuổi thiếu niên và khoảng cách thế hệ",
    groupId: "gia-dinh",
    prompt: "Khi con bước vào tuổi dậy thì, khép lòng, phản biện hoặc khác biệt suy nghĩ với cha mẹ.",
    intro:
      "Nuôi con tuổi thiếu niên là lúc cha mẹ phải học chuyển từ vai trò người cầm tay dẫn bước sang người đồng hành biết lắng nghe và tin cậy. Đằng sau những cánh cửa phòng đóng kín hay câu trả lời cộc lốc thường là một trái tim đang tìm bản sắc và rất cần sự bình tĩnh, bao dung của bạn.",
    keywords: ["tuổi teen", "tuổi dậy thì", "thiếu niên", "khoảng cách thế hệ", "dạy con lớn", "lắng nghe con"],
    passages: [
      {
        ref: "Châm-ngôn 20:5",
        note: "Suy nghĩ của con tuổi lớn giống như “nước sâu” không dễ nhìn thấy trên bề mặt; thay vì tra hỏi gay gắt, sự kiên nhẫn và những câu hỏi tôn trọng mới múc lên được nỗi lòng thật của con.",
      },
      {
        ref: "1 Sa-mu-ên 3:8–10",
        note: "Ông Hê-li kiên nhẫn chỉ dẫn để cậu bé Sa-mu-ên tự mình nhận ra tiếng Chúa — nhắc bạn rằng mục tiêu nuôi con tuổi lớn là giúp con có đức tin trưởng thành của riêng mình.",
      },
      {
        ref: "Thi-thiên 144:12",
        note: "Thay vì chỉ nhìn vào khuyết điểm và lo âu, hãy cầu nguyện chúc phước cho con trai vững vàng như cây đang lớn mạnh, con gái kiên cố và thanh lịch như đá góc nhà.",
      },
      {
        ref: "Lu-ca 2:48–52",
        note: "Ngay cả cha mẹ trần thế của Chúa Jêsus cũng có lúc bối rối không hiểu con ở tuổi mười hai, nhưng “Mẹ Ngài ghi các lời ấy vào lòng” và kiên nhẫn dõi theo con khôn lớn từng ngày.",
      },
      {
        ref: "Cô-lô-se 3:21",
        note: "Lời cảnh báo trực diện cho cha mẹ có con tuổi nhạy cảm: “chớ hề chọc giận con cái mình, e chúng nó ngã lòng chăng” — vì sự so sánh và áp đặt dễ dập tắt lòng tin của con.",
      },
      {
        ref: "1 Tê-sa-lô-ni-ca 2:11–12",
        note: "Phao-lô nêu ba nhịp điệu dịu dàng khi dìu dắt người trẻ: khuyên lơn, yên ủi và khích lệ sống xứng đáng — giữ ranh giới rõ ràng mà vẫn đầy ấm áp và niềm tin nơi con.",
      },
    ],
    prayer:
      "Lạy Cha thiên thượng, có những ngày con thật sự bối rối trước sự thay đổi và khoảng cách của con mình ở tuổi thiếu niên. Xin ban cho con đôi tai biết lắng nghe trước khi giảng giải, tấm lòng bình tĩnh không chọc giận con, và đức tin để giao phó sự trưởng thành của con trong tay Chúa. A-men.",
  },
  {
    slug: "hoa-giai-voi-cha-me",
    title: "Chữa lành vết thương cũ và hòa giải với cha mẹ",
    groupId: "gia-dinh",
    prompt: "Khi mang tổn thương từ tuổi thơ, bất đồng kéo dài và khao khát bình an với cha mẹ.",
    intro:
      "Những vết thương từ chính gia đình gốc thường âm ỉ lâu nhất vì chúng chạm vào nhu cầu được yêu thương sâu thẳm nhất của ta. Hòa giải không có nghĩa là phủ nhận nỗi đau đã qua, mà là để tình yêu trọn vẹn của Cha trên trời chữa lành lòng bạn trước, rồi mở lối cho ân điển giữa hai thế hệ.",
    keywords: ["hòa giải", "tổn thương tuổi thơ", "bất hòa cha mẹ", "tha thứ cha mẹ", "chữa lành gia đình", "gia đình gốc"],
    passages: [
      {
        ref: "Ma-la-chi 4:5–6",
        note: "Cựu Ước khép lại bằng lời hứa đầy hy vọng rằng Chúa khao khát “làm cho lòng cha trở lại cùng con cái, lòng con cái trở lại cùng cha” — Ngài vẫn đang hành động để hàn gắn các thế hệ.",
      },
      {
        ref: "Sáng-thế Ký 45:14–15",
        note: "Sau nhiều năm xa cách vì nỗi đau sâu sắc trong nhà, cái ôm đẫm nước mắt của Giô-sép mới mở lại được khoảnh khắc gia đình thật sự ngồi xuống nói chuyện với nhau.",
      },
      {
        ref: "Thi-thiên 103:13–14",
        note: "Chúa thương xót bạn như người Cha trọn vẹn và nhớ rằng “chúng tôi bằng bụi đất” — tựa vào tình yêu Ngài giúp bạn nhìn thấy sự bất toàn đầy giới hạn của cha mẹ bằng đôi mắt bao dung hơn.",
      },
      {
        ref: "Châm-ngôn 17:9",
        note: "Nhắc đi nhắc lại lỗi cũ chỉ làm tường ngăn thêm dày; khi vết thương đã được mang đến trước Chúa, học cách buông bớt những đòi hỏi trả giá sẽ mở đường cho tình thân thở lại.",
      },
      {
        ref: "Lu-ca 6:35–37",
        note: "Chúa Jêsus mời bạn sống rộng lượng với sự thương xót và tha thứ — không phải vì những gì đã xảy ra là nhẹ nhàng, mà để lòng bạn được giải thoát khỏi xiềng xích cay đắng.",
      },
      {
        ref: "Phi-lê-môn 1:15–17",
        note: "Bức thư ngắn của Phao-lô cho thấy một mối quan hệ từng rạn vỡ hoàn toàn có thể được đón nhận lại trên nền tảng mới của ân điển, không còn bị giam trong quá khứ.",
      },
    ],
    prayer:
      "Lạy Cha trọn vẹn của con, Ngài thấy rõ những vết thương âm ỉ từ quá khứ giữa con và cha mẹ mà đôi khi con chẳng biết mở lời thế nào. Xin lấy tình yêu Ngài chữa lành lòng con trước, giải phóng con khỏi cay đắng, và dẫn dắt từng bước hòa giải khôn ngoan theo thời điểm của Chúa. A-men.",
  },
  {
    slug: "lam-cha-me-don-than",
    title: "Làm cha hoặc mẹ đơn thân gồng gánh gia đình",
    groupId: "gia-dinh",
    prompt: "Khi một mình vừa kiếm sống vừa chăm dạy con và thấy đôi vai quá mỏi mệt.",
    intro:
      "Làm cha hoặc mẹ đơn thân nghĩa là phải gánh trọn hai vai trong khi vẫn chỉ có một đôi tay và hai mươi bốn giờ mỗi ngày. Giữa những buổi tối lặng lẽ một mình lo toan mọi quyết định, hãy tin rằng ngôi nhà của bạn không hề thiếu người chở che, vì chính Chúa đứng kề bên nhận phần gánh cùng bạn.",
    keywords: ["cha mẹ đơn thân", "mẹ đơn thân", "bố đơn thân", "nuôi con một mình", "gồng gánh", "chỗ dựa"],
    passages: [
      {
        ref: "Sáng-thế Ký 21:17–19",
        note: "Khi A-ga cạn nước giữa đồng vắng và tưởng chừng không thể lo nổi cho con, Đức Chúa Trời nghe tiếng đứa trẻ, khích lệ nàng đứng dậy và mở mắt nàng thấy giếng nước ngay trước mặt.",
      },
      {
        ref: "2 Các Vua 4:1–7",
        note: "Người mẹ góa chỉ còn duy nhất một hũ dầu nhỏ trước áp lực nợ nần, nhưng khi tin cậy làm theo lời Chúa, Ngài làm nguồn dầu chảy mãi đủ trả nợ và nuôi sống mấy mẹ con.",
      },
      {
        ref: "Thi-thiên 68:5–6",
        note: "Chúa tự xưng Ngài là “Cha kẻ mồ côi, và quan xét của người góa bụa” — bạn không phải một mình gồng gánh tương lai con cái, vì Đấng Toàn Năng trực tiếp bênh vực mái nhà bạn.",
      },
      {
        ref: "Ê-sai 40:11",
        note: "Hình ảnh Đấng Chăn Chiên ẵm chiên con vào lòng và từ từ dắt những chiên mẹ đang nuôi con cho thấy Chúa hiểu rõ tốc độ mỏi mệt của bạn và không bao giờ thúc ép khắc nghiệt.",
      },
      {
        ref: "Lu-ca 7:12–15",
        note: "Chúa Jêsus nhìn thấy người mẹ đơn thân đi giữa nỗi đau mất mát, lập tức động lòng thương xót phán “Đừng khóc” và hành động cứu giúp — Ngài vẫn để tâm từng giọt nước mắt thầm lặng của bạn.",
      },
      {
        ref: "Gia-cơ 1:27",
        note: "Chúa đặt nỗi khó khăn của những gia đình đơn thân vào trung tâm tấm lòng cộng đồng đức tin — nhắc bạn rằng bạn có quyền mở lòng đón nhận sự nâng đỡ thay vì tự ép mình gánh tất cả.",
      },
    ],
    prayer:
      "Lạy Cha của kẻ mồ côi và Đấng nâng đỡ người đơn chiếc, có những đêm con thấy đôi vai mình quá nặng khi vừa lo cơm áo vừa dạy dỗ con một mình. Xin mở mắt con thấy giếng nước chu cấp của Ngài, giữ gìn con cái con bình an và ấp ủ cả gia đình nhỏ của con trong vòng tay Chúa. A-men.",
  },
  {
    slug: "chung-song-voi-anh-chi-em",
    title: "Giữ hòa khí giữa anh chị em và đại gia đình",
    groupId: "gia-dinh",
    prompt: "Khi anh chị em hay họ hàng dễ so bì, va chạm vì chuyện nhà, tiền bạc hay cách sống.",
    intro:
      "Cùng lớn lên dưới một mái nhà không đồng nghĩa với việc anh chị em sẽ luôn đồng quan điểm khi trưởng thành. Những so sánh âm thầm, chuyện chia sẻ trách nhiệm hay lời nói thiếu tế nhị rất dễ làm nguội tình ruột thịt — và Kinh Thánh chỉ ra con đường khiêm nhường để giữ lửa ấm cho đại gia đình.",
    keywords: ["anh chị em", "đại gia đình", "họ hàng", "hòa khí", "so bì", "tình ruột thịt"],
    passages: [
      {
        ref: "Sáng-thế Ký 33:4",
        note: "Sau nhiều năm chia rẽ và tổn thương sâu sắc, cảnh Ê-sau chạy tới ôm cổ em mình cùng khóc nhắc bạn rằng tình anh em vẫn có thể được chữa lành khi ta chọn buông bỏ toan tính cũ.",
      },
      {
        ref: "Châm-ngôn 18:19",
        note: "Càng là ruột thịt, một lời làm mếch lòng lại càng khó hàn gắn hơn cả chiếm thành kiên cố — lời nhắc tỉnh táo để bạn cân nhắc kỹ trước mỗi câu nói trong lúc nóng giận.",
      },
      {
        ref: "Châm-ngôn 17:1",
        note: "Câu châm ngôn ngắn mà sâu: “Thà một miếng bánh khô mà hòa thuận” còn hơn tiệc tùng linh đình mà lòng đầy cãi vã — nhắc ta luôn đặt tình thân cao hơn thể diện hay hơn thua.",
      },
      {
        ref: "Rô-ma 12:16",
        note: "Hòa khí trong đại gia đình lớn lên khi không ai tự đặt mình ở chiếu trên; chọn sống khiêm nhượng và lắng nghe người ít tiếng nói hơn giúp mọi người cảm thấy được tôn trọng.",
      },
      {
        ref: "Ga-la-ti 5:26",
        note: "So bì thành công, con cái hay tài sản giữa anh chị em là mầm mống ghen tị và chọc tức nhau; buông bỏ danh vọng giả dối giúp bạn thật lòng vui với điều tốt đẹp của người nhà.",
      },
      {
        ref: "1 Phi-e-rơ 3:8",
        note: "Bốn phẩm chất giữ đại gia đình gắn bó lâu dài: đồng cảm, thương yêu anh em, lòng nhân từ và đức khiêm nhường — bắt đầu từ chính cách bạn bước vào buổi gặp mặt kế tiếp.",
      },
    ],
    prayer:
      "Lạy Cha của đại gia đình chúng con, xin gìn giữ tình anh chị em và họ hàng con khỏi sự so bì, tự ái và những lời nói vô tình làm tổn thương nhau. Xin ban cho con tấm lòng khiêm nhường, biết nhường nhịn và chủ động gieo sự hòa thuận để mỗi lần sum họp đều ngập tràn bình an. A-men.",
  },

  // === 8. Công việc, khôn ngoan & định hướng sống — mở rộng (7) ===
  {
    slug: "bat-dau-cong-viec-moi",
    title: "Bắt đầu công việc mới hoặc môi trường mới",
    groupId: "dinh-huong",
    prompt: "Khi mới nhận việc, chuyển môi trường và vừa hào hứng vừa lo lắng mình có làm tốt không.",
    intro:
      "Những tuần đầu ở một nơi làm việc mới thường đi kèm cảm giác bỡ ngỡ, áp lực chứng tỏ bản thân và đôi chút nghi ngờ năng lực mình. Bạn không bước vào cánh cửa mới ấy một mình; sự hiện diện bình an của Chúa đi cùng bạn trong từng cuộc họp, từng đầu việc nhỏ nhất.",
    keywords: ["công việc mới", "nhận việc", "môi trường mới", "thử việc", "đồng nghiệp mới", "khởi đầu mới"],
    passages: [
      {
        ref: "Sáng-thế Ký 39:2–4",
        note: "Đặt chân vào một môi trường hoàn toàn xa lạ, Giô-sép trung tín làm tốt từng việc được giao và Chúa làm cho công việc tay chàng thạnh vượng, nhờ đó chàng sớm được tin cậy.",
      },
      {
        ref: "Đa-ni-ên 6:3",
        note: "Điều giúp Đa-ni-ên nổi bật giữa môi trường nhiều cạnh tranh không phải mưu mẹo đánh bóng bản thân, mà là linh tánh ngay thẳng, tinh thần xuất sắc và sự đáng tin lâu dài.",
      },
      {
        ref: "Châm-ngôn 22:29",
        note: "Thay vì sốt ruột muốn được ghi nhận ngay, hãy đầu tư rèn giũa tay nghề và sự siêng năng trong chuyên môn — chất lượng công việc thật sự sẽ tự mở đường cho bạn.",
      },
      {
        ref: "Nê-hê-mi 2:4–5",
        note: "Ngay trước câu trả lời quan trọng với vua, Nê-hê-mi kịp “cầu nguyện cùng Đức Chúa của các từng trời” trong vài giây ngắn ngủi — thói quen tuyệt vời trước mỗi buổi họp hay thử thách mới.",
      },
      {
        ref: "Ê-phê-sô 6:7–8",
        note: "Làm việc bằng tấm lòng yêu mến như đang phục vụ chính Chúa giúp bạn giữ tinh thần vững vàng, không lệ thuộc cảm xúc vào lời khen chê nhất thời nơi công sở mới.",
      },
      {
        ref: "1 Tê-sa-lô-ni-ca 4:11–12",
        note: "Lối sống điềm đạm, tập trung làm trọn phần việc của mình và tránh thị phi văn phòng là cách nhanh nhất để bạn xây dựng uy tín đẹp trong mắt đồng nghiệp mới.",
      },
    ],
    prayer:
      "Lạy Cha đồng hành cùng con, tạ ơn Ngài đã mở ra cánh cửa công việc mới này. Xin cất đi nỗi lo lắng bỡ ngỡ trong lòng con, ban cho con tinh thần học hỏi khiêm nhường, sự sáng suốt trong từng đầu việc và thái độ ngay thẳng để làm sáng danh Chúa nơi môi trường mới. A-men.",
  },
  {
    slug: "chia-se-duc-tin-diu-dang",
    title: "Chia sẻ đức tin cách dịu dàng và chân thành",
    groupId: "dinh-huong",
    prompt: "Khi muốn kể về Chúa cho bạn bè hay người thân mà không gượng ép hay tranh cãi.",
    intro:
      "Nhiều người yêu Chúa nhưng vẫn ngập ngừng khi nói về đức tin vì sợ mình nói vụng, sợ bị hiểu lầm là áp đặt hay làm khó xử bạn bè. Kinh Thánh cho thấy cách làm chứng chạm đến lòng người nhất không phải bài tranh luận sắc bén, mà là câu chuyện chân thật đi kèm tình yêu kiên nhẫn.",
    keywords: ["chia sẻ đức tin", "làm chứng", "truyền giáo", "kể về Chúa", "dịu dàng", "chân thành"],
    passages: [
      {
        ref: "Thi-thiên 66:16",
        note: "Bạn không cần thuộc mọi lập luận thần học mới chia sẻ được đức tin; chỉ cần mời bằng tấm lòng mở rộng và thuật lại chân thật điều Chúa đã làm cho chính tâm hồn bạn.",
      },
      {
        ref: "Ê-sai 52:7",
        note: "Tin Lành vốn là tin tốt về sự bình an và cứu chuộc — khi cách nói của bạn mang hơi ấm của bình an thay vì phán xét, bước chân bạn trở nên nhẹ nhàng và đáng đón nhận.",
      },
      {
        ref: "2 Các Vua 5:2–4",
        note: "Một cô bé nhỏ bé trong nhà Na-a-man chỉ nói một câu ngắn gọn đầy quan tâm về nơi có hy vọng chữa lành — không rao giảng dài dòng, nhưng Chúa dùng lời chân thành ấy để thay đổi cả một cuộc đời.",
      },
      {
        ref: "Giăng 1:45–46",
        note: "Trước câu hỏi hoài nghi của Na-tha-na-ên, Phi-líp không tranh luận thắng thua mà chỉ dịu dàng mời: “Hãy đến xem” — cho người nghe không gian tự do để tự mình trải nghiệm Chúa Jêsus.",
      },
      {
        ref: "Mác 5:19–20",
        note: "Chúa Jêsus sai người vừa được chữa lành trở về ngay với gia đình và bạn hữu để kể giản dị về lòng thương xót Ngài — chính đời sống thay đổi của bạn là lời chứng rõ ràng nhất.",
      },
      {
        ref: "1 Tê-sa-lô-ni-ca 2:8",
        note: "Lời nói về Chúa chỉ thật sự có sức nặng khi người nghe cảm nhận bạn sẵn lòng chia sẻ cả “chính sự sống chúng tôi nữa” — thời gian, sự lắng nghe và tình bạn không vụ lợi.",
      },
    ],
    prayer:
      "Lạy Chúa Jêsus yêu dấu, con khao khát những người xung quanh con cũng được nếm trải tình yêu và sự bình an của Ngài. Xin chữa lành nỗi e ngại trong con, dạy con biết lắng nghe chân thành, sống nhất quán và chia sẻ câu chuyện về Chúa bằng tất cả sự dịu dàng, tôn trọng. A-men.",
  },
  {
    slug: "phuc-vu-tham-lang",
    title: "Phục vụ thầm lặng khi không ai nhìn thấy hay ghi nhận",
    groupId: "dinh-huong",
    prompt: "Khi bạn lặng lẽ gánh việc sau hậu trường mà chẳng ai cảm ơn hay để ý đến công sức.",
    intro:
      "Rất nhiều việc quan trọng nhất trong gia đình, công sở hay Hội Thánh diễn ra sau ánh đèn sân khấu, nơi chẳng có tiếng vỗ tay hay tên bạn trên bảng vinh danh. Khi lòng thoáng chút tủi thân vì thấy mình vô hình, Lời Chúa nhắc bạn rằng có một Đấng chưa từng bỏ sót bất kỳ cử chỉ trung tín nào.",
    keywords: ["phục vụ thầm lặng", "không được ghi nhận", "hậu trường", "tủi thân", "trung tín", "âm thầm"],
    passages: [
      {
        ref: "Ru-tơ 2:11–12",
        note: "Ru-tơ chỉ lặng lẽ mót lúa nuôi mẹ chồng mà không mong ai biết, nhưng lòng thủy chung ấy vẫn đến tai Bô-ô và được chúc phước rằng chính Đức Giê-hô-va sẽ báo đáp trọn vẹn.",
      },
      {
        ref: "Nê-hê-mi 5:18–19",
        note: "Nê-hê-mi tự nguyện gánh chi phí để giảm nhẹ gánh nặng cho dân mà không đòi công trạng; ông chỉ thầm thưa cùng Chúa xin Ngài nhớ đến mình — sự tự do lớn khi thôi tìm lời khen của người.",
      },
      {
        ref: "Ê-sai 49:4",
        note: "Kinh Thánh rất thành thật với giây phút mỏi lòng tưởng mình làm việc luống công, rồi nhẹ nhàng neo lại niềm tin: “sự ban thưởng cho ta ở nơi Đức Chúa Trời ta”.",
      },
      {
        ref: "Ma-thi-ơ 6:3–4",
        note: "Phục vụ mà không cần phô trương giải phóng bạn khỏi sự mệt mỏi của việc lấy lòng người khác, bởi Cha thiên thượng là Đấng “thấy trong chỗ kín nhiệm” và trân trọng tấm lòng ngay thật.",
      },
      {
        ref: "Mác 9:41",
        note: "Trong mắt Chúa Jêsus, ngay cả việc nhỏ bé như trao “một chén nước” bằng tình yêu cũng có giá trị bền lâu — không một việc thầm lặng nào vì danh Ngài bị rơi vào quên lãng.",
      },
      {
        ref: "1 Phi-e-rơ 4:10–11",
        note: "Phục vụ bằng sức Chúa ban giúp bạn bớt cạn kiệt và giữ đúng trọng tâm: mọi ân tứ dù nổi bật hay ẩn mình đều chung một niềm vui là làm sáng danh Đức Chúa Trời.",
      },
    ],
    prayer:
      "Lạy Cha thấu suốt mọi nơi kín nhiệm, có những lúc con thấy chạnh lòng vì công sức âm thầm của mình chẳng ai nhắc tới. Xin thanh tẩy động cơ của con để con không phục vụ vì lời khen, nhưng tìm thấy niềm vui sâu xa khi biết mỗi việc nhỏ con làm đều nằm gọn trong ánh mắt trân quý của Chúa. A-men.",
  },
  {
    slug: "song-toi-gian-va-tinh-gian",
    title: "Sống tối giản, chậm lại giữa nhịp đời hối hả",
    groupId: "dinh-huong",
    prompt: "Khi lịch trình chật cứng, lòng bị cuốn theo mua sắm và muốn sống gọn nhẹ, chậm rãi hơn.",
    intro:
      "Nhịp sống hiện đại luôn thúc giục ta sở hữu nhiều hơn, làm nhanh hơn và lấp kín mọi khoảng trống bằng thông báo và lịch hẹn. Sống tối giản theo tinh thần Kinh Thánh không phải là khắc khổ, mà là dọn bớt những điều thừa thãi để tâm hồn có chỗ thở, nghỉ ngơi và tận hưởng sự hiện diện của Chúa.",
    keywords: ["tối giản", "sống chậm", "nghỉ ngơi", "buông bớt", "thỏa lòng", "Sa-bát"],
    passages: [
      {
        ref: "Xuất Ê-díp-tô Ký 20:8–10",
        note: "Chúa đặt hẳn một ngày nghỉ vào nhịp sống mỗi tuần để giải phóng bạn khỏi ảo tưởng rằng mọi thứ sẽ sụp đổ nếu mình dừng lại — biết dừng đúng lúc là hành động của đức tin.",
      },
      {
        ref: "Truyền-đạo 5:12",
        note: "Giấc ngủ sâu và nhẹ nhõm thường đến với đời sống giản dị, biết đủ; còn việc tích trữ quá mức và ôm đồm lắm thứ lại dễ lấy mất sự bình yên mỗi đêm.",
      },
      {
        ref: "Giê-rê-mi 6:16",
        note: "Giữa ngã tư ồn ào của trăm ngàn lựa chọn, Chúa mời bạn dừng chân quan sát, chọn lại lối sống lành mạnh bền vững để tìm thấy “sự an nghỉ cho linh hồn mình”.",
      },
      {
        ref: "Mác 2:27",
        note: "Chúa Jêsus khẳng định “Vì loài người mà lập ngày Sa-bát” — sự nghỉ ngơi không phải gánh nặng luật lệ hay dấu hiệu lười biếng, mà là món quà yêu thương Chúa tạo nên cho chính bạn.",
      },
      {
        ref: "Lu-ca 12:22–24",
        note: "Lời nhắc giải tỏa cơn sốt tiêu dùng và lo toan: “Sự sống trọng hơn đồ ăn, thân thể trọng hơn đồ mặc” — giá trị đời bạn lớn hơn rất nhiều những món đồ mình tích góp.",
      },
      {
        ref: "Hê-bơ-rơ 4:9–11",
        note: "Sống chậm không chỉ là tắt điện thoại một buổi chiều, mà là bước vào sự yên nghỉ sâu hơn trong Chúa — thôi gắng sức chứng tỏ giá trị bản thân bằng sự bận rộn không ngừng.",
      },
    ],
    prayer:
      "Lạy Cha bình an, giữa vòng xoáy hối hả và bao lời mời gọi phải có nhiều hơn, làm nhanh hơn, tâm trí con thường rối bời và mệt mỏi. Xin dạy con biết buông bớt những điều thừa thãi, học lòng thỏa nguyện và giữ nhịp nghỉ ngơi lành mạnh để linh hồn con được an tĩnh bên Chúa mỗi ngày. A-men.",
  },
  {
    slug: "chon-nghe-va-on-goi",
    title: "Chọn ngành nghề và nhận biết ơn gọi đời mình",
    groupId: "dinh-huong",
    prompt: "Khi phân vân chọn ngành học, chuyển hướng sự nghiệp hoặc muốn hiểu rõ ơn gọi của mình.",
    intro:
      "Chọn một ngành nghề hay đứng trước bước ngoặt chuyển hướng sự nghiệp dễ khiến ta sợ chọn sai mà lỡ mất cả chặng đường dài. Kinh Thánh mở rộng góc nhìn về ơn gọi: không chỉ những việc trong nhà thờ mới thiêng liêng, mà mọi tài năng và nghề nghiệp lương thiện đều có thể trở thành nơi bạn phục vụ Chúa và ích lợi cho đời.",
    keywords: ["chọn nghề", "ơn gọi", "sự nghiệp", "chọn ngành", "chuyển nghề", "tài năng"],
    passages: [
      {
        ref: "Xuất Ê-díp-tô Ký 31:2–5",
        note: "Chúa đổ đầy Thánh Linh trên Bết-sa-lê-ên để thiết kế và chế tác thủ công — khẳng định rõ ràng rằng kỹ năng chuyên môn, sáng tạo và tay nghề đời thường cũng là ơn gọi Chúa ban.",
      },
      {
        ref: "Giê-rê-mi 1:5–7",
        note: "Khi thấy mình còn non trẻ hay thiếu kinh nghiệm trước hướng đi mới, lời Chúa “Chớ nói: Tôi là con trẻ” nhắc bạn rằng Ngài trang bị năng lực theo từng bước bạn vâng lời bước tới.",
      },
      {
        ref: "Truyền-đạo 5:18–19",
        note: "Tìm thấy niềm vui lành mạnh trong công lao hằng ngày và nhận lãnh phần thưởng xứng đáng từ sức mình là một món quà tốt đẹp của Đức Chúa Trời, không hề tầm thường.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 16:6–10",
        note: "Ngay cả Phao-lô cũng từng gặp những cánh cửa đóng kín trước khi thấy rõ hướng đi đến Ma-xê-đoan — đôi khi một cơ hội không thành lại là cách Chúa chỉnh hướng nhẹ nhàng cho bạn.",
      },
      {
        ref: "Rô-ma 12:4–8",
        note: "Mỗi người mang một tổ hợp khả năng khác nhau như các chi thể trong một thân; hiểu rõ ơn gọi bắt đầu từ việc trân trọng điểm mạnh Chúa đặt nơi mình thay vì chạy theo khuôn mẫu của người khác.",
      },
      {
        ref: "1 Cô-rinh-tô 12:4–7",
        note: "Mọi tài năng và chức vụ khác nhau đều được ban để phục vụ cho “sự ích chung” — ơn gọi thường hiện rõ nhất tại giao điểm giữa khả năng của bạn và nhu cầu thật của người xung quanh.",
      },
    ],
    prayer:
      "Lạy Cha tạo dựng nên con, con đứng trước câu hỏi về ngành nghề và hướng đi lâu dài mà lòng còn nhiều băn khoăn. Xin giúp con nhìn rõ những khả năng Chúa đặt trong con, bình an đón nhận cả những cánh cửa mở lẫn đóng, và chọn con đường đem lại ích lợi thật cho người khác trong ý muốn Ngài. A-men.",
  },
  {
    slug: "quyet-dinh-tai-chinh-lon",
    title: "Đứng trước quyết định tài chính và đầu tư lớn",
    groupId: "dinh-huong",
    prompt: "Khi cân nhắc mua nhà, khởi nghiệp, vay vốn hay bỏ tiền vào một khoản đầu tư quan trọng.",
    intro:
      "Một quyết định tài chính lớn có thể ảnh hưởng đến sự bình an của cả gia đình suốt nhiều năm, nên cảm giác cân nhắc căng thẳng là điều rất dễ hiểu. Kinh Thánh kết hợp hài hòa giữa sự tỉnh táo tính toán con số, tinh thần quản lý trung tín và tự do của một trái tim không bị tiền bạc điều khiển.",
    keywords: ["quyết định tài chính", "đầu tư", "mua nhà", "vay nợ", "khởi nghiệp", "quản gia"],
    passages: [
      {
        ref: "Phục-truyền Luật-lệ Ký 8:17–18",
        note: "Trước mọi kế hoạch mở rộng tài sản, hãy giữ lòng khiêm nhường nhớ rằng chính Chúa ban sức khỏe, trí tuệ và cơ hội để làm ra của cải — nhờ đó bạn tránh được sự tự mãn nguy hiểm.",
      },
      {
        ref: "Châm-ngôn 27:23–24",
        note: "Lời khuyên cốt lõi cho người quản lý tiền bạc: phải nắm chắc tình trạng thật của nguồn lực mình đang có thay vì quyết định theo cảm tính, vì của cải luôn biến động và không bền mãi.",
      },
      {
        ref: "Truyền-đạo 11:1–2",
        note: "Giữa thị trường không thể đoán hết rủi ro, Kinh Thánh gợi ý sự khôn ngoan biết phân bổ nguồn lực hợp lý vào nhiều phần thay vì đánh cược tất cả vào một cơ hội duy nhất.",
      },
      {
        ref: "Lu-ca 14:28–30",
        note: "Chúa Jêsus khen ngợi thói quen bình tĩnh “ngồi tính phí tổn” kỹ càng trước khi khởi công — đừng để nỗi sợ bỏ lỡ thúc ép bạn ký kết khi chưa lường hết dòng tiền và rủi ro.",
      },
      {
        ref: "1 Cô-rinh-tô 4:2",
        note: "Điều quan trọng nhất của người quản trị không phải giàu lên thật nhanh, mà là sự trung thành và minh bạch — hãy xem tài sản mình cầm giữ như nguồn lực Chúa giao phó để dùng cho phải lẽ.",
      },
      {
        ref: "Ma-thi-ơ 6:24",
        note: "Câu kiểm tra tấm lòng trước khi xuống tiền: “Chẳng ai được làm tôi hai chủ” — nếu một thương vụ khiến bạn mất bình an, đánh đổi lương tâm hay tôn thờ lợi nhuận, hãy đủ can đảm dừng lại.",
      },
    ],
    prayer:
      "Lạy Cha là chủ mọi nguồn lực, trước quyết định tài chính quan trọng này con xin sự tỉnh táo để tính toán rõ ràng từng con số và rủi ro. Xin giữ lòng con khỏi tham lam hay vội vàng, dạy con biết quản lý trung tín điều Chúa giao và đặt sự bình an của gia đình dưới sự dẫn dắt của Ngài. A-men.",
  },
  {
    slug: "truyen-lai-gia-tri-cho-the-he-sau",
    title: "Dìu dắt người đi sau và sống để lại di sản tốt đẹp",
    groupId: "dinh-huong",
    prompt: "Khi muốn nâng đỡ lớp trẻ, truyền lại kinh nghiệm sống và gieo điều bền vững cho mai sau.",
    intro:
      "Đến một giai đoạn trưởng thành, niềm vui sâu nhất không còn là tự mình chinh phục thêm đỉnh cao mới, mà là thấy người đi sau đứng vững và đi xa hơn mình. Di sản đẹp nhất bạn có thể để lại không nằm ở danh tiếng, mà ở đức tin sống động, nhân cách ngay thẳng và những con người từng được bạn tận tâm dìu dắt.",
    keywords: ["dìu dắt", "di sản", "thế hệ sau", "cố vấn", "truyền lửa", "nêu gương"],
    passages: [
      {
        ref: "Phục-truyền Luật-lệ Ký 4:9",
        note: "Truyền lại giá trị cho con cháu bắt đầu từ việc canh giữ chính linh hồn mình để không quên ơn Chúa — bạn chỉ có thể trao đi điều đang thật sự sống động trong đời sống bạn.",
      },
      {
        ref: "Thi-thiên 78:4–7",
        note: "Kể lại cho thế hệ sau những việc lớn lao và sự thành tín của Chúa không phải để hoài niệm quá khứ, mà để lớp trẻ có điểm tựa đặt lòng trông cậy nơi Đức Chúa Trời cho hành trình riêng của họ.",
      },
      {
        ref: "Châm-ngôn 13:22",
        note: "Người sống tử tế và nhìn xa không chỉ nghĩ cho hiện tại, mà biết vun đắp một gia sản bền vững về cả nền nếp, khôn ngoan lẫn nguồn lực cho nhiều thế hệ tiếp nối.",
      },
      {
        ref: "2 Ti-mô-thê 2:2",
        note: "Nguyên tắc nhân rộng của sự dìu dắt: “giao phó cho mấy người trung thành, cũng có tài dạy dỗ kẻ khác” — đầu tư sâu vào vài người tin cậy tạo nên sức lan tỏa vượt xa một đời người.",
      },
      {
        ref: "Công-vụ các Sứ-đồ 18:24–26",
        note: "Vợ chồng Bê-rít-sin và A-qui-la không chê bai chàng thanh niên tài năng A-bô-lô trước đám đông, mà đón về nhà ân cần giải thích thêm — một hình mẫu cố vấn vừa khiêm nhường vừa ấm áp.",
      },
      {
        ref: "Tít 2:6–8",
        note: "Người trẻ học từ cách ta sống nhiều hơn từ bài giảng ta nói; làm gương qua việc lành, lời nói thanh sạch và nếp sống ngay thẳng là cách dìu dắt có sức thuyết phục bền bỉ nhất.",
      },
    ],
    prayer:
      "Lạy Cha của mọi thế hệ, con tạ ơn Chúa vì những người đi trước đã từng nâng đỡ con, và xin dùng đời sống con hôm nay để gieo điều tốt đẹp cho lớp người đi sau. Xin giữ nếp sống con trung tín, khiêm nhường và rộng mở để di sản con để lại luôn hướng lòng người khác về với Ngài. A-men.",
  },
];
