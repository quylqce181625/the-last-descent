export const STRINGS = {
  vi: {
    gameTitle: 'CHUYẾN THANG CUỐI',
    gameSubtitle: 'TẦNG 50 → TẦNG TRỆT • GIAO THỨC KHẨN CẤP',
    tagline: 'Đón người sống sót. Ngăn dị thường. Sống sót xuống tầng trệt.',
    startStory: 'CỐT TRUYỆN — PHẢN XẠ (TẦNG 50)',
    startInspection: 'CHẾ ĐỘ KIỂM DUYỆT AN NINH (XEM XÉT & XÁC MINH)',
    startEndless: 'CHẾ ĐỘ VÔ TẬN (TẦNG 99)',
    modeInspectionBadge: 'MỚI',
    openDossier: 'SỔ TAY THỰC THỂ',
    howToPlay: 'HƯỚNG DẪN NHANH',
    settings: 'CÀI ĐẶT',
    continueBtn: 'TIẾP TỤC',
    backMenu: 'VỀ MÀN HÌNH CHÍNH',
    playAgain: 'CHƠI LẠI',
    close: 'ĐÓNG',
    floorLabel: 'TẦNG',
    rescuedLabel: 'ĐÃ CỨU',
    cabinLabel: 'TRONG THANG',
    moraleLabel: 'TINH THẦN',
    batteryLabel: 'PIN UV',
    scoreLabel: 'ĐIỂM',
    bestEndless: 'KỶ LỤC VÔ TẬN',
    bestInspection: 'HẠNG KIỂM DUYỆT',
    endingsUnlocked: 'KẾT THÚC ĐÃ MỞ',
    dossierUnlocked: 'HỒ SƠ ĐÃ GHI',

    // Controls / HUD buttons
    btnClose: 'ĐÓNG CỬA',
    btnCloseJam: 'BẤM LIÊN TỤC!',
    btnAdmit: 'CHO VÀO THANG',
    btnDeny: 'TỪ CHỐI (ĐÓNG)',
    btnZoom: 'SOI GẦN',
    btnEMP: 'XUNG ĐIỆN',
    btnUV: 'ĐÈN UV',
    btnCCTV: 'CAM SAU',
    btnIntercom: 'LOA INTERCOM',
    btnMirror: 'SOI GƯƠNG',
    btnBreaker: 'GIỮ SỬA NGUỒN',
    btnDossier: 'SỔ TAY',
    btnPause: 'TẠM DỪNG',
    tabLogs: 'NHẬT KÝ SỰ CỐ',
    loreLocked: 'CHƯA GIẢI MÃ — Sống sót sâu hơn xuống tầng {floor} để mở khóa băng ghi âm này.',
    toastLoreUnlocked: 'THU THẬP BĂNG GHI ÂM MỚI: {title}!',
    toastGuardSaved: '🛡️ BẢO VỆ TRONG THANG ĐÃ BẮN PHÁO SÁNG ĐẨY LÙI QUÁI VẬT CỨU BẠN!',
    journalistHint: '🔍 PHÓNG VIÊN THÌ THẦM: "{hint}"',
    hintCheckCctv: 'Tôi thấy có gì đó kỳ dị sau gáy người này... xem CAM SAU [C] ngay!',
    hintCheckMirror: 'Đừng tin mắt thường — hãy liếc nhanh Gương 3D [G]!',
    hintCheckUV: 'Soi nhẹ Đèn UV [F] xem áo hoặc dấu chìm trên thẻ có bất thường không!',
    hintCheckBio: 'Mặt người này tái lắm... thử Quét Sinh Trắc [3] hoặc Gọi Phòng [4] xem!',
    hintCheckPaper: 'Đọc kỹ lại từng chữ cái trên Thẻ Cư Dân, Ảnh Thẻ và Số Phòng nhé!',

    // Difficulty & High-Tension Events
    diffLabel: 'ĐỘ KHÓ',
    diffNormal: 'THƯỜNG',
    diffHard: 'KHÓ (ĐỀ XUẤT)',
    diffNightmare: 'ÁC MỘNG (x2 ĐIỂM)',
    powerGridLabel: 'ĐIỆN LƯỚI',
    toastLowPower: 'KHÔNG ĐỦ ĐIỆN LƯỚI! HÃY QUAN SÁT BẰNG MẮT HOẶC SỬA NGUỒN [R]!',
    toastEmpFired: 'PHÓNG XUNG ĐIỆN CỬA! Đẩy lùi & làm choáng thực thể!',
    toastEmpEmpty: 'Hết điện tích Xung Điện — Sạc lại ở Tầng An Toàn!',
    statusBustedAmbush: 'LỘ TẨY!! KẺ GIẢ DẠNG ĐANG LAO TỚI — ĐÓNG CỬA [SPACE] HOẶC XUNG ĐIỆN [Q] NGAY!!',
    statusCableSnap: 'KHẨN CẤP: ĐỨT CÁP RƠI TỰ DO!! BẤM [SPACE] KÉO PHANH NGAY!!',
    toastBrakeSaved: 'KÉO PHANH KHẨN CẤP THÀNH CÔNG!',
    toastBrakeFailed: 'PHANH TRƯỢT! Thang rơi tự do — mất điện lưới & tinh thần!',
    statusDoorPry: 'QUÁI VẬT ĐANG CẠY CỬA THÉP!! BẤM [SPACE] LIÊN TỤC HOẶC BẮN [Q]!!',
    toastDoorPryRepelled: 'ĐÃ CHẶN ĐỨT BÀN TAY CẠY CỬA!',
    statusSoundHunterWarn: 'CẢNH BÁO: NGHE TIẾNG THỞ RÈ — ĐỪNG GÂY TIẾNG ĐỘNG!',
    statusSoundHunterEnraged: 'KẺ SĂN ÂM THANH ĐÃ NGHE THẤY BẠN!! ĐÓNG CỬA NGAY!!',
    statusDoubleEncounter: 'CẢNH BÁO: CÓ 2 BÓNG NGƯỜI NGOÀI HÀNH LANG — QUAN SÁT PHÍA SAU!',
    toastHumanTrap: 'CẨN THẬN! Kẻ đứng phía sau không phải người!',

    // Inspection Mode UI
    inspPanelTitle: 'TRẠM KIỂM DUYỆT CƯ DÂN',
    inspCodewordLabel: 'MẬT KHẨU HÔM NAY',
    inspRegistryTitle: 'SỔ ĐĂNG KÝ TÒA NHÀ',
    inspIdCardTitle: 'THẺ CƯ DÂN XUẤT TRÌNH',
    inspFieldName: 'Họ tên',
    inspFieldRoom: 'Phòng',
    inspFieldRole: 'Trang phục / Vai trò',
    inspFieldCode: 'Mã cư dân',
    inspFieldExpiry: 'Hạn thẻ',
    inspFieldSeal: 'Dấu chìm UV',
    inspSealHidden: 'Bật Đèn UV [F] để soi',
    inspSealValid: 'HỢP LỆ — CON DẤU PHÁT SÁNG',
    inspSealFake: 'KHÔNG CÓ DẤU CHÌM / GIẢ MẠO!',
    inspCaseLabel: 'HỒ SƠ #{num}/{total}',
    inspStampApproved: 'ĐÃ DUYỆT',
    inspStampDenied: 'TỪ CHỐI',
    inspIdleHumanPlea: 'KHÁCH NGOÀI CỬA: "Anh ơi nhanh lên chút, hành lang ngoài này tối và lạnh quá..."',
    inspIdleMonsterHint: 'KHÁCH NGOÀI CỬA: "... (đứng bất động, không chớp mắt, khẽ nghiêng đầu nhìn bạn) ..."',
    inspInjuredIntro: 'KHÁCH BỊ THƯƠNG: "Tôi vừa thoát khỏi con quái ở cầu thang! Vết máu trên áo là lúc tôi bị trầy — tôi là người thật mà, kiểm tra kỹ đi!"',
    inspVipOffer: 'KHÁCH VIP (HUY HIỆU VÀNG): "Tôi mang theo Pin dự phòng! Cho tôi vào sẽ tặng +40% Điện Lưới, +1 Xung Điện & +500 điểm — nhưng hãy kiểm tra kỹ trước khi tin nhé!"',
    toastVipBonus: 'PHẦN THƯỞNG VIP THẬT: +40% Điện Lưới, +1 Xung Điện & +500 điểm!',
    radioCodewordRotated: 'TRUNG TÂM CẬP NHẬT GIAO THỨC: Mật khẩu sơ tán mới cho các tầng dưới là "{code}"!',
    safeModalTitle: 'TẦNG TRUNG CHUYỂN AN TOÀN {floor} — CHỌN NÂNG CẤP',
    safeModalSub: 'Cư dân trong thang đã sơ tán an toàn & Điện Lưới đã hồi 100%. Chọn 1 nâng cấp từ đội kỹ thuật để tiếp tục:',
    upgBatteryTitle: 'PIN LƯỚI SIÊU TỤ',
    upgBatteryDesc: 'Giảm 28% điện tiêu thụ của mọi công cụ soi & tăng tốc độ sạc giữa các tầng.',
    upgEmpTitle: 'TỤ XUNG ĐIỆN +1',
    upgEmpDesc: 'Hồi đầy Xung Điện [Q] và tăng giới hạn tối đa thêm +1 lần bắn!',
    upgDoorsTitle: 'CỬA THỦY LỰC TĂNG ÁP',
    upgDoorsDesc: 'Tăng +35% tốc độ đóng cửa (bỏ qua chậm do quá tải) & giảm 50% tỷ lệ kẹt cửa.',
    toastUpgradePicked: 'Đã lắp đặt nâng cấp: {name}!',
    inspBtnAskId: 'Hỏi Tên & Phòng',
    inspBtnAskCode: 'Hỏi Mật Khẩu',
    inspBtnBioScan: 'Quét Sinh Trắc',
    inspBtnCallRoom: 'Gọi Xác Nhận Phòng',
    inspPhoneEmpty: 'ĐIỆN THOẠI {room}: Tút... tút... Không ai nghe máy (căn hộ đang trống).',
    inspPhoneRoommate: 'ĐIỆN THOẠI {room}: "Alo? À, {name} vừa chạy ra phía thang máy rồi, cho vào giúp nhé!"',
    inspPhoneImpostor: 'ĐIỆN THOẠI {room}: "ALO?! TÔI LÀ {name} ĐÂY! Tôi đang khóa trái cửa trong phòng {room} mà! ĐỪNG MỞ CHO KẺ NGOÀI ĐÓ!!"',
    inspPhoneStatic: 'ĐIỆN THOẠI {room}: ... (tiếng nhiễu sóng lạnh sống lưng — không thể xác nhận) ...',
    inspBioIdle: 'Chưa quét sinh trắc',
    inspBioNormal: 'BÌNH THƯỜNG',
    inspBioDanger: 'DỊ THƯỜNG SINH HỌC!',
    inspPatienceLow: 'Khách đang mất kiên nhẫn — hãy quyết định CHO VÀO [A] hoặc TỪ CHỐI [D]!',
    inspImpostorLunge: 'QUÁ HẠN CHỜ! THỰC THỂ ĐANG XÔNG VÀO!',
    inspHumanWalkedAway: 'Quá hạn chờ — cư dân đã hoảng loạn bỏ chạy vào bóng tối...',
    inspRadioIntro: 'TRẠM KIỂM DUYỆT AN NINH: Khách dừng tại vạch vàng chờ bạn thẩm tra. Kiểm tra Ảnh Thẻ, Sổ Tòa Nhà, Gương [G], Đèn UV [F], Soi Gần [V], Mật Khẩu [2], Sinh Trắc [3] & Gọi Phòng [4] rồi chọn CHO VÀO [A] hoặc TỪ CHỐI [D]!',
    inspCaughtReason: 'Phát hiện chính xác: {reason}',
    inspVerdictAdmitWait: 'Đang mở vạch cho cư dân vào thang...',
    inspReasonForgedName: 'Sai họ tên trên thẻ',
    inspReasonForgedRoom: 'Sai số phòng so với Sổ Tòa Nhà',
    inspReasonExpired: 'Thẻ cư dân đã hết hạn',
    inspReasonFakeSeal: 'Thẻ giả không có dấu chìm UV',
    inspReasonWrongOutfit: 'Trang phục thực tế không khớp Sổ đăng ký',
    inspReasonForgedPhoto: 'Ảnh chân dung trên thẻ không khớp người thật!',
    inspReasonPhoneImpostor: 'Cư dân thật vẫn đang ở trong phòng (Xác nhận qua điện thoại!)',
    inspReasonWrongCode: 'Trả lời sai Mật Khẩu Sơ Tán',
    inspReasonBioAnomaly: 'Nhịp tim / Thân nhiệt dị thường (Xác Lạnh)',
    inspReasonSpokenLie: 'Khai báo sai tên / số phòng',
    endingTagInspection: 'HOÀN THÀNH CA KIỂM DUYỆT',
    rankLabel: 'XẾP HẠNG VẬN HÀNH',
    streakLabel: 'CHUỖI',
    medalUnlockedToast: 'MỞ KHÓA DANH HIỆU: {name}!',
    tabDossier: 'HỒ SƠ THỰC THỂ',
    tabMedals: 'DANH HIỆU',
    muteOn: 'TẮT TIẾNG',
    muteOff: 'ÂM THANH',

    // Status & Alerts
    statusDescending: 'ĐANG ĐI XUỐNG...',
    statusArriving: 'DỪNG TẦNG {floor} — MỞ CỬA',
    statusSafeFloor: 'TẦNG TRUNG CHUYỂN AN TOÀN {floor}',
    statusSafeDesc: 'Cư dân trong thang đã sơ tán qua cầu nối an toàn! Đã sạc đầy Pin UV & bảo trì cửa.',
    statusDoorJam: 'CẢNH BÁO: KẸT CỬA THỦY LỰC! BẤM [SPACE] / ĐÓNG CỬA LIÊN TỤC!',
    statusPowerOut: 'MẤT ĐIỆN KHẨN CẤP! GIỮ [R] ĐỂ BẬT LẠI CẦU DAO HOẶC DÙNG ĐÈN UV!',
    statusOverload: 'QUÁ TẢI CABIN (Cửa đóng chậm hơn!)',
    statusFullCabin: 'CABIN ĐÃ ĐẦY (6/6) — KHÔNG THỂ ĐÓN THÊM!',
    statusEnraged: 'CẢNH BÁO: TIA UV ĐÃ KÍCH ĐỘNG THỰC THỂ!!',
    statusBreakerRestored: 'ĐÃ KHÔI PHỤC NGUỒN ĐIỆN!',
    statusIntercomBusy: 'Loa đang hồi...',

    // Encounter feedback toasts
    toastSaved: 'Đã cứu {name}!',
    toastHeroSave: 'CỨU NGƯỜI NGOẠN MỤC! Đóng cửa ngay trước mũi Quái Bóng!',
    toastBlocked: 'Đã chặn thành công: {name}!',
    toastAbandoned: 'Bạn đã bỏ rơi một cư dân thật ({name})...',
    toastRefusedFull: 'Cabin đã đầy 6/6 — Đành hẹn cư dân tầng sau...',
    toastOverloadSlip: 'CẢNH BÁO QUÁ TẢI! Dây cáp trượt mạnh!',

    // Radio / Cabin Feed headers
    radioHeader: 'KÊNH BỘ ĐÀM / HÀNH KHÁCH',
    intercomHeader: 'LOA HÀNH LANG',
    manifestHeader: 'HÀNH KHÁCH TRONG THANG',
    manifestEmpty: 'Chưa có hành khách nào.',
    youCalled: 'BẠN: "Ai ngoài đó? Hãy báo số tầng!"',
    passengerWarnDoppel: '{name} (TRONG THANG): "KHOAN ĐÃ! Người đó mặc đồ Y HỆT TÔI! TÔI đang ở trong này mà! ĐÓNG CỬA NGAY!"',
    passengerWarnPursuer: '{name} (TRONG THANG): "CÓ CON QUÁI ĐUỔI NGAY SAU LƯNG HỌ KÌA! CANH ĐÚNG LÚC MÀ ĐÓNG!"',
    passengerPanicAbandon: '{name} (TRONG THANG): "Trời ơi... bạn vừa đóng cửa bỏ mặc người sống ngoài kia sao?!"',
    passengerRelief: '{name} (TRONG THANG): "Phù... Suýt nữa thì nó chui vào được rồi!"',

    // Story Radio Lore
    radioIntro: 'TRUNG TÂM ĐIỀU HÀNH: Tòa nhà đã phong tỏa. Bạn đang điều khiển thang máy cuối cùng từ Tầng 50. Chỉ đón NGƯỜI THẬT. Kiểm tra kỹ bằng Gương [G], Đèn UV [F], và Loa [E]!',
    radioSafeComing: 'TRUNG TÂM: Sắp tới Tầng Trung Chuyển An Toàn {floor}. Đưa cư dân tới đó để sơ tán và sạc lại pin.',
    radioMidWarning: 'TRUNG TÂM: Nguồn điện tòa nhà đang bất ổn. Đề phòng cúp điện [R] và kẹt cửa thủy lực!',
    radioFinalStretch: 'TRUNG TÂM: Chỉ còn dưới 10 tầng nữa là tới Tầng Trệt! Dị thường tập trung cực dày ở khu vực này — giữ vững tinh thần!',
    radioEndlessIntro: 'CHẾ ĐỘ VÔ TẬN — TẦNG 99: Sống sót càng sâu càng tốt. Các sự cố cúp điện, kẹt cửa và thực thể cấp cao sẽ kết hợp liên tục!',
    radioSecretTrigger: 'HỆ THỐNG THANG MÁY: [PHÁT HIỆN QUYỀN VẬN HÀNH CẤP S] — Cửa Tầng 1 đã khóa... Chuyển hướng xuống TẦNG HẦM B1...',

    // Tutorial / Guide Modal
    guideTitle: 'QUY TRÌNH VẬN HÀNH THANG MÁY KHẨN CẤP',
    guideItems: [
      {
        title: '1. QUY TẮC SỐNG CÒN — [SPACE] ĐÓNG CỬA',
        desc: 'Đợi NGƯỜI THẬT bước qua ngưỡng cửa vào thang. Nếu phát hiện QUÁI VẬT hoặc KẺ GIẢ DẠNG, bấm [SPACE] hoặc nút ĐÓNG CỬA trước khi nó chạm ngưỡng cửa!'
      },
      {
        title: '2. BỘ 3 CÔNG CỤ SOI DỊ THƯỜNG',
        desc: '• Gương 3D [G]: Phát hiện "Bóng Gương Lệch" (không có bóng hoặc mặt quỷ trong gương).\n• Đèn UV [F]: Phát hiện "Ký Sinh UV" phát sáng tím. CẨN THẬN: Chiếu UV vào "Kẻ Sợ Sáng" (khi đèn nháy loạn) sẽ khiến nó nổi điên lao cực nhanh!\n• Loa Intercom [E]: Hỏi chuyện để lộ "Kẻ Nhại Giọng" nói lắp, méo tiếng hoặc đọc sai số tầng.'
      },
      {
        title: '3. CÁC TÌNH HUỐNG NGUY HIỂM & SỰ CỐ',
        desc: '• Kẻ Rượt Đuổi: Chờ người thật chạy vào thang rồi ĐÓNG CỬA NGAY trước con Quái 4 tay phía sau!\n• Bản Sao: Đối chiếu Danh Sách Trong Thang — nếu trùng ngoại hình với hành khách đang đi cùng, đóng ngay!\n• Cúp Điện: Giữ [R] để bật lại cầu dao.\n• Kẹt Cửa: Bấm [SPACE] liên tục để ép cửa đóng lại!\n• Sức Chứa (6 người): Gần đầy thang sẽ làm cửa đóng chậm hơn; đưa cư dân đến Tầng Trung Chuyển An Toàn (Tầng 35, 20) để sơ tán.'
      },
      {
        title: '4. CHẾ ĐỘ KIỂM DUYỆT AN NINH, XUNG ĐIỆN [Q] & SỰ CỐ KHẨN CẤP',
        desc: '• Khách dừng trước vạch vàng CHECKPOINT — mỗi thao tác soi (UV, Sinh Trắc -20%, Gọi Phòng -20%) đều tốn ĐIỆN LƯỚI! Hãy quét Đèn Pin bằng chuột, đối chiếu ảnh thẻ, lỗi chính tả 1 chữ cái và số phòng bằng mắt trước.\n• CẢNH BÁO LỘ TẨY: Khi bạn vạch trần kẻ giả mạo bằng Điện Thoại [4], Sinh Trắc [3] hay UV [F], nó sẽ LỘ MẶT QUỶ VÀ LAO THẲNG VÀO CỬA — hãy đóng ngay [SPACE] hoặc bắn XUNG ĐIỆN CỬA [Q] để đẩy lùi!\n• ĐỂ Ý TRẦN NHÀ & SỰ CỐ: Quét chuột soi đèn lên trần để phát hiện Kẻ Bò Trần; gặp Kẻ Săn Âm Thanh (nghe tiếng thở rè) tuyệt đối không dùng Loa/Điện thoại; bấm [SPACE] gấp khi Đứt Cáp Rơi Tự Do hoặc khi Quái Cạy Cửa!'
      }
    ],

    // Settings
    settingsTitle: 'CÀI ĐẶT HỆ THỐNG',
    volumeLabel: 'Âm lượng tổng',
    crtLabel: 'Hiệu ứng nhiễu màn hình VHS / Scanline',
    langLabel: 'Ngôn ngữ (Language)',
    resetSave: 'XÓA DỮ LIỆU LƯU',
    resetConfirm: 'Đã xóa dữ liệu sổ tay & kỷ lục!',

    // Dossier
    dossierTitle: 'SỔ TAY HỒ SƠ THỰC THỂ',
    dossierUnknown: 'CHƯA GHI NHẬN',
    dossierUnknownDesc: 'Gặp hoặc sống sót qua thực thể này trong game để mở khóa dữ liệu phân tích.',
    dossierDetect: 'Cách nhận diện',
    dossierTip: 'Mẹo đối phó',
    dossierStats: 'Đã gặp: {seen} • Đã chặn: {blocked}',
    threatLevel: 'Mức độ nguy hiểm',

    // Death / Endings
    deathMissedClue: 'Dấu hiệu bạn đã bỏ lỡ',
    deathKilledBy: 'BỊ HẠ GỤC BỞI',
    endingTagTrue: 'KẾT THÚC CHÍNH THỨC (TRUE ENDING)',
    endingTagSurvivor: 'KẾT THÚC SỐNG SÓT',
    endingTagCold: 'KẾT THÚC KẺ VÔ CẢM',
    endingTagSecret: 'KẾT THÚC BÍ MẬT — HỒ SƠ B1',
    endingTagBad: 'CHUYẾN THANG THẤT BẠI',
    endingTagEndless: 'KẾT THÚC CHẾ ĐỘ VÔ TẬN',

    endings: {
      true: {
        title: 'ÁNH SÁNG TẦNG TRỆT',
        desc: 'Cánh cửa thép mở toang ra ánh bình minh rực rỡ tại đại sảnh Tầng 1. Lực lượng cứu hộ ùa vào đón những cư dân sống sót mà bạn đã bảo vệ bằng sự bình tĩnh phi thường. Tòa tháp phía sau chìm vào tĩnh lặng — nhưng bạn vẫn sẽ không bao giờ quên những ánh mắt sau tấm gương thang máy.'
      },
      survivor: {
        title: 'THOÁT CHẾT TRONG GANG TẤC',
        desc: 'Thang máy dừng khựng ở Tầng 1 với tiếng dây cáp rít lên như sắp đứt. Bạn bước ra ngoài hít thở không khí tự do, cứu được một số cư dân nhưng vẫn còn nhiều người mắc kẹt lại trên các tầng tối. Ít nhất, bạn đã sống sót qua đêm nay.'
      },
      cold: {
        title: 'NGƯỜI VẬN HÀNH VÔ CẢM',
        desc: 'Bạn xuống tới Tầng 1 hoàn toàn nguyên vẹn — nhưng bàn tay bạn run rẩy trên nút Đóng Cửa. Bạn đã đóng sầm cánh cửa thép trước mặt quá nhiều con người thật đang van xin cứu giúp. Đại sảnh tầng trệt vắng tanh, chỉ còn vang vọng tiếng gõ cửa từ phía trên trục thang máy...'
      },
      secret: {
        title: 'TẦNG HẦM B1 — SỰ THẬT TÒA THÁP',
        desc: 'Thang máy không dừng ở Tầng 1 mà lao thẳng xuống tầng hầm B1 bí mật. Cửa mở ra căn phòng giám sát với hàng trăm màn hình gương phản chiếu chính tòa nhà này. Người Quản Lý đứng đó mỉm cười: "Cảm ơn vì đã sàng lọc giúp chúng tôi những cá thể hoàn hảo nhất." Giờ đây, bạn mới hiểu ai thực sự là vật thí nghiệm.'
      },
      bad: {
        title: 'BỊ NUỐT CHỬNG TRONG BÓNG TỐI',
        desc: 'Cánh cửa đã không kịp khép lại. Trong khoảnh khắc đèn cabin vụt tắt, bạn nhận ra thứ bước vào cùng mình chưa từng là con người. Hồ sơ về thực thể này đã được tự động lưu vào Sổ Tay cho lần vận hành tiếp theo.'
      },
      endless: {
        title: 'KỶ LỤC HÀNH TRÌNH VÔ TẬN',
        desc: 'Chuyến thang 99 tầng của bạn đã khép lại giữa bóng tối vô tận. Điểm số và hồ sơ thực thể đã được lưu lại.'
      },
      inspection: {
        title: 'HOÀN TẤT CA KIỂM DUYỆT AN NINH',
        desc: 'Bạn đã hoàn thành toàn bộ lượt sàng lọc cư dân từ tầng 30 xuống tầng trệt. Mọi quyết định CHO VÀO hay TỪ CHỐI của bạn đã định đoạt số phận của cả tòa tháp.'
      }
    },

    summaryRescued: 'Cư dân đã cứu',
    summaryBlocked: 'Thực thể đã chặn',
    summaryAbandoned: 'Người thật bị bỏ rơi',
    summaryFloorReached: 'Tầng sâu nhất đạt tới',
    summaryAccuracy: 'Độ chính xác',
    summaryBestStreak: 'Chuỗi chuẩn nhất',
    summaryFinalScore: 'Tổng điểm',
    distLabel: 'CẢM BIẾN',
    inspTodayLabel: 'HÔM NAY',
    inspCodewordShort: 'MẬT KHẨU',
    inspMarkHint: 'Bấm để đánh dấu [!]',
    inspAlreadyChecked: 'Đã kiểm tra mục này — không tốn thêm điện!',
    crewGuardUsed: 'Khiên đã dùng',
    toastMuted: '🔇 Đã tắt âm thanh [M]',
    toastUnmuted: '🔊 Đã bật lại âm thanh [M]',
    mapSelectLabel: 'CHỌN BẢN ĐỒ & CƠ CHẾ:',
    o2Label: 'OXY LỌC',
    btnVent: 'XẢ KHÍ',
    btnThermal: 'NHIỆT FLIR',
    statusToxicLow: '☣ CẢNH BÁO O₂ THẤP! BẤM [X] XẢ KHÍ LỌC KHẨN CẤP!',
    toastVentPurged: '☣ ĐÃ XẢ KHÍ LỌC THÀNH CÔNG! (+45% O₂)',
    statusSteamBurst: '☢ XÌ HƠI NÓNG LÒ PHẢN ỨNG! BẬT CAMERA NHIỆT [T] ĐỂ NHÌN XUYÊN HƠI!',
    thermalWarm: '36.8°C • THÂN NHIỆT ỔN ĐỊNH',
    thermalCold: '13.9°C • LẠNH BẤT THƯỜNG!',
    thermalOverheat: '44.6°C • QUÁ NHIỆT DỊ THƯỜNG!',
    thermalMolten: '49.8°C • NHIỆT HẠCH CỰC HẠN!!',
    thermalNoTarget: 'CHỜ MỤC TIÊU...',
    btnBattery: 'PIN DỰ PHÒNG',
    toastBatteryBoost: '🔋 ĐÃ KÍCH PIN DỰ PHÒNG KHẨN CẤP! (+50% ĐIỆN LƯỚI)',
    toastBatterySpent: 'Pin dự phòng đã dùng — sẽ sạc lại ở Tầng Trung Chuyển An Toàn!',
    objectivesHeader: 'NHIỆM VỤ CA TRỰC',
    toastObjectiveDone: '🏆 HOÀN THÀNH NHIỆM VỤ: {label} (+{reward} ĐIỂM)!',
    statusApexBreach: '🚨 BÁO ĐỘNG ĐỎ TẦNG 10: THỰC THỂ CẤP CAO ĐỘT KÍCH CỬA THANG!!',
    toastApexCleared: '⚔ CHẶN ĐỨNG ĐỘT KÍCH TẦNG 10! (+1,000 ĐIỂM THƯỞNG)'
  },

  en: {
    gameTitle: 'THE LAST DESCENT',
    gameSubtitle: 'FLOOR 50 → GROUND • EMERGENCY PROTOCOL',
    tagline: 'Save real survivors. Keep anomalies out. Survive to Ground Floor.',
    startStory: 'STORY MODE — REFLEX (FLOOR 50)',
    startInspection: 'SECURITY INSPECTION MODE (DELIBERATE & VERIFY)',
    startEndless: 'ENDLESS MODE (FLOOR 99)',
    modeInspectionBadge: 'NEW',
    openDossier: 'ENTITY DOSSIER',
    howToPlay: 'QUICK GUIDE',
    settings: 'SETTINGS',
    continueBtn: 'RESUME',
    backMenu: 'MAIN MENU',
    playAgain: 'PLAY AGAIN',
    close: 'CLOSE',
    floorLabel: 'FLOOR',
    rescuedLabel: 'SAVED',
    cabinLabel: 'IN CABIN',
    moraleLabel: 'MORALE',
    batteryLabel: 'UV POWER',
    scoreLabel: 'SCORE',
    bestEndless: 'ENDLESS BEST',
    bestInspection: 'INSPECT RANK',
    endingsUnlocked: 'ENDINGS FOUND',
    dossierUnlocked: 'DOSSIER LOGGED',

    btnClose: 'CLOSE DOORS',
    btnCloseJam: 'MASH TO SHUT!',
    btnAdmit: 'ADMIT ABOARD',
    btnDeny: 'DENY (CLOSE)',
    btnZoom: 'ZOOM IN',
    btnEMP: 'EMP SHOCK',
    btnUV: 'UV LAMP',
    btnCCTV: 'REAR CAM',
    btnIntercom: 'INTERCOM',
    btnMirror: 'MIRROR',
    btnBreaker: 'HOLD BREAKER',
    btnDossier: 'DOSSIER',
    btnPause: 'PAUSE',
    tabLogs: 'INCIDENT LOGS',
    loreLocked: 'ENCRYPTED — Survive deeper down to Floor {floor} to decrypt this audio log.',
    toastLoreUnlocked: 'NEW INCIDENT TAPE RECOVERED: {title}!',
    toastGuardSaved: '🛡️ SECURITY GUARD FIRED A STUN FLARE — FATAL BREACH REPELLED!',
    journalistHint: '🔍 REPORTER WHISPERS: "{hint}"',
    hintCheckCctv: 'Something looks wrong behind their head... check REAR CAM [C] now!',
    hintCheckMirror: 'Do not trust your eyes alone — glance at the 3D Mirror [G]!',
    hintCheckUV: 'Pulse the UV Lamp [F] on their clothes and card watermark!',
    hintCheckBio: 'They look deathly pale... run Bio-Scan [3] or Call Room [4]!',
    hintCheckPaper: 'Check every single letter of their Name, Room digits, and ID Photo!',

    // Difficulty & High-Tension Events
    diffLabel: 'DIFFICULTY',
    diffNormal: 'NORMAL',
    diffHard: 'HARD (RECOMMENDED)',
    diffNightmare: 'NIGHTMARE (x2 SCORE)',
    powerGridLabel: 'GRID PWR',
    toastLowPower: 'LOW GRID POWER! Inspect visually or reset breaker [R]!',
    toastEmpFired: 'DOOR EMP FIRED! Entity knocked back & stunned!',
    toastEmpEmpty: 'EMP depleted — recharges at Safe Transfer Floors!',
    statusBustedAmbush: 'COVER BLOWN!! IMPOSTOR LUNGING — SLAM [SPACE] OR FIRE EMP [Q] NOW!!',
    statusCableSnap: 'EMERGENCY: CABLE SNAP FREEFALL!! HIT [SPACE] FOR BRAKES NOW!!',
    toastBrakeSaved: 'EMERGENCY BRAKES ENGAGED!',
    toastBrakeFailed: 'BRAKES FAILED! Violent drop — power & morale lost!',
    statusDoorPry: 'ENTITY PRYING DOORS OPEN!! MASH [SPACE] OR FIRE EMP [Q]!!',
    toastDoorPryRepelled: 'PRYING CLAWS SEVERED!',
    statusSoundHunterWarn: 'WARNING: HEAVY STATIC BREATHING — STAY SILENT!',
    statusSoundHunterEnraged: 'THE SOUND HUNTER HEARD YOU!! SLAM DOORS NOW!!',
    statusDoubleEncounter: 'ALERT: TWO FIGURES IN HALLWAY — WATCH WHO IS BEHIND!',
    toastHumanTrap: 'WATCH OUT! The second figure behind them is not human!',

    // Inspection Mode UI
    inspPanelTitle: 'SECURITY CHECKPOINT',
    inspCodewordLabel: 'TODAY\'S CODEWORD',
    inspRegistryTitle: 'BUILDING REGISTRY',
    inspIdCardTitle: 'PRESENTED ID CARD',
    inspFieldName: 'Full Name',
    inspFieldRoom: 'Room',
    inspFieldRole: 'Registered Outfit',
    inspFieldCode: 'Resident ID',
    inspFieldExpiry: 'Expires',
    inspFieldSeal: 'UV Watermark',
    inspSealHidden: 'Use UV Lamp [F] to reveal',
    inspSealValid: 'VERIFIED — UV SEAL ACTIVE',
    inspSealFake: 'MISSING UV SEAL / FORGED!',
    inspCaseLabel: 'CASE #{num}/{total}',
    inspStampApproved: 'APPROVED',
    inspStampDenied: 'DENIED',
    inspIdleHumanPlea: 'VISITOR: "Please hurry... it is freezing and dark out here in the hallway..."',
    inspIdleMonsterHint: 'VISITOR: "... (stands completely motionless, unblinking, slowly tilting its head) ..."',
    inspInjuredIntro: 'INJURED RESIDENT: "I barely escaped a monster in the stairwell! The blood on my coat is from a scrape — I am human, check my papers!"',
    inspVipOffer: 'TOWER VIP (GOLD PIN): "I have a spare Power Pack! Admit me for +40% Grid Power, +1 EMP & +500 pts — verify me carefully first!"',
    toastVipBonus: 'VERIFIED VIP REWARD: +40% Grid Power, +1 EMP & +500 pts!',
    radioCodewordRotated: 'COMMAND PROTOCOL UPDATE: New evacuation codeword for lower floors is "{code}"!',
    safeModalTitle: 'SAFE TRANSFER FLOOR {floor} — SELECT UPGRADE',
    safeModalSub: 'Passengers evacuated safely & Grid Power restored to 100%. Pick 1 field upgrade to continue:',
    upgBatteryTitle: 'OVERCLOCKED GRID CELL',
    upgBatteryDesc: '-28% Grid Power drain on all inspection tools & faster recharge between floors.',
    upgEmpTitle: 'EMP CAPACITOR +1',
    upgEmpDesc: 'Refills Door EMP [Q] to full and increases max EMP capacity by +1 charge!',
    upgDoorsTitle: 'TURBO HYDRAULIC DOORS',
    upgDoorsDesc: '+35% faster steel door closing (ignores overload drag) & -50% door jam chance.',
    toastUpgradePicked: 'Upgrade installed: {name}!',
    inspBtnAskId: 'Ask Name & Room',
    inspBtnAskCode: 'Ask Codeword',
    inspBtnBioScan: 'Bio-Scan Vitals',
    inspBtnCallRoom: 'Call Apartment',
    inspPhoneEmpty: 'PHONE {room}: Ring... ring... No answer (apartment appears empty).',
    inspPhoneRoommate: 'PHONE {room}: "Hello? Yes, {name} just ran out to the lift — please let them aboard!"',
    inspPhoneImpostor: 'PHONE {room}: "HELLO?! I AM {name}! I am locked safely inside {room} right now! DO NOT LET THAT THING IN!!"',
    inspPhoneStatic: 'PHONE {room}: ... (chilling dead static — line unconfirmed) ...',
    inspBioIdle: 'Vitals not scanned yet',
    inspBioNormal: 'NORMAL HUMAN VITALS',
    inspBioDanger: 'BIOLOGICAL ANOMALY!',
    inspPatienceLow: 'Visitor growing restless — decide ADMIT [A] or DENY [D]!',
    inspImpostorLunge: 'TIME EXPIRED! ENTITY LUNGING AT DOORS!',
    inspHumanWalkedAway: 'Time expired — the terrified resident fled into the dark...',
    inspRadioIntro: 'SECURITY CHECKPOINT: Visitors halt at the yellow line. Check ID Photo, Registry, Mirror [G], UV [F], Zoom [V], Codeword [2], Bio-Scan [3] & Call Room [4], then ADMIT [A] or DENY [D]!',
    inspCaughtReason: 'Verified catch: {reason}',
    inspVerdictAdmitWait: 'Clearing quarantine line — boarding passenger...',
    inspReasonForgedName: 'Mismatched name on ID',
    inspReasonForgedRoom: 'Room number contradicts Registry',
    inspReasonExpired: 'Expired Resident ID Card',
    inspReasonFakeSeal: 'Forged ID — missing UV security seal',
    inspReasonWrongOutfit: 'Physical outfit does not match Registry',
    inspReasonForgedPhoto: 'ID Card photo portrait does not match visitor!',
    inspReasonPhoneImpostor: 'Real resident answered from inside their apartment!',
    inspReasonWrongCode: 'Failed Evacuation Codeword check',
    inspReasonBioAnomaly: 'Abnormal BPM / corpse temperature (Flatline Mimic)',
    inspReasonSpokenLie: 'Spoken name/room contradicted ID Card',
    endingTagInspection: 'INSPECTION SHIFT COMPLETE',
    rankLabel: 'OPERATOR RANK',
    streakLabel: 'STREAK',
    medalUnlockedToast: 'MEDAL UNLOCKED: {name}!',
    tabDossier: 'ENTITY DOSSIER',
    tabMedals: 'MEDALS',
    muteOn: 'MUTED',
    muteOff: 'AUDIO',

    statusDescending: 'DESCENDING...',
    statusArriving: 'STOPPING AT FLOOR {floor}',
    statusSafeFloor: 'SAFE TRANSFER FLOOR {floor}',
    statusSafeDesc: 'Cabin passengers evacuated across the rescue skybridge! UV Battery recharged & doors serviced.',
    statusDoorJam: 'WARNING: HYDRAULIC DOOR JAM! MASH [SPACE] / CLOSE RAPIDLY!',
    statusPowerOut: 'POWER OUTAGE! HOLD [R] TO RESET BREAKER OR USE UV LAMP!',
    statusOverload: 'HEAVY CABIN LOAD (Doors close slower!)',
    statusFullCabin: 'CABIN FULL (6/6) — MAX CAPACITY REACHED!',
    statusEnraged: 'DANGER: UV BEAM ENRAGED THE ENTITY!!',
    statusBreakerRestored: 'CABIN & HALLWAY POWER RESTORED!',
    statusIntercomBusy: 'Intercom recharging...',

    toastSaved: 'Rescued {name}!',
    toastHeroSave: 'HEROIC SAVE! Doors slammed right in the Stalker\'s jaws!',
    toastBlocked: 'Anomaly blocked: {name}!',
    toastAbandoned: 'You abandoned a real resident ({name})...',
    toastRefusedFull: 'Cabin full (6/6) — Had to turn resident away...',
    toastOverloadSlip: 'OVERLOAD WARNING! Cables slipped violently!',

    radioHeader: 'RADIO / CABIN FEED',
    intercomHeader: 'HALLWAY INTERCOM',
    manifestHeader: 'CABIN PASSENGERS',
    manifestEmpty: 'No passengers aboard.',
    youCalled: 'YOU: "Who is out there? State your floor!"',
    passengerWarnDoppel: '{name} (INSIDE): "WAIT! That person is wearing MY EXACT OUTFIT! I AM RIGHT HERE! SLAM THE DOORS!"',
    passengerWarnPursuer: '{name} (INSIDE): "SOMETHING IS CHASING RIGHT BEHIND THEM! TIME THE DOORS!"',
    passengerPanicAbandon: '{name} (INSIDE): "Oh god... did you just lock a real person out there?!"',
    passengerRelief: '{name} (INSIDE): "Close call... That thing almost got inside!"',

    radioIntro: 'COMMAND: Building is locked down. You operate the last working lift from Floor 50. Only admit REAL HUMANS. Verify via Mirror [G], UV Lamp [F], and Intercom [E]!',
    radioSafeComing: 'COMMAND: Approaching Safe Transfer Floor {floor}. Passengers will disembark safely and your UV battery will recharge.',
    radioMidWarning: 'COMMAND: Tower grid is destabilizing. Brace for Power Outages [R] and Hydraulic Door Jams!',
    radioFinalStretch: 'COMMAND: Under 10 floors left to Ground! Anomaly density is critical — stay sharp!',
    radioEndlessIntro: 'ENDLESS MODE — FLOOR 99: Descend as deep as you can. Power outages, jammed doors, and apex entities will overlap!',
    radioSecretTrigger: 'LIFT OS: [S-RANK OPERATOR DETECTED] — Floor 1 overridden... Rerouting to SUB-BASEMENT B1...',

    guideTitle: 'EMERGENCY LIFT OPERATING MANUAL',
    guideItems: [
      {
        title: '1. CORE RULE — [SPACE] CLOSE DOORS',
        desc: 'Let REAL HUMANS cross the threshold into your lift. Whenever you spot a MONSTER or MIMIC, hit [SPACE] or CLOSE DOORS before it enters!'
      },
      {
        title: '2. THREE ANOMALY INSPECTION TOOLS',
        desc: '• 3D Mirror [G]: Exposes "Mirror Mimics" (invisible or demonic reflection).\n• UV Lamp [F]: Exposes glowing purple "UV Parasites". WARNING: Shining UV at a "Strobe Stalker" (violent light flicker) ENRAGES it into a sprint!\n• Intercom [E]: Question visitors to expose "Echo Mimics" (glitched loops or impossible floor numbers).'
      },
      {
        title: '3. HAZARDS & CABIN PRESSURE',
        desc: '• The Pursuer: Wait for the sprinting human to step in, then SLAM CLOSE before the 4-armed Stalker dives in!\n• Doppelgänger: Check your Cabin Manifest — if the visitor duplicates a current passenger, close immediately!\n• Power Outage: Hold [R] to reset breaker.\n• Door Jam: Mash [SPACE] rapidly to force jammed doors shut!\n• Capacity (6 max): Near-full weight slows door closing; offload safely at Safe Transfer Floors (35 & 20).'
      },
      {
        title: '4. INSPECTION MODE, DOOR EMP [Q] & CRISIS EVENTS',
        desc: '• Visitors halt at the yellow CHECKPOINT line — every scan (UV, Bio-Scan -20%, Call Room -20%) spends GRID POWER! Inspect visually first with your mouse flashlight, ID Photo, 1-letter name typos, and swapped room digits.\n• BUSTED AMBUSH: Exposing an impostor via Phone [4], Bio-Scan [3], or UV [F] makes it DROP ITS DISGUISE AND CHARGE — slam [SPACE] or blast DOOR EMP [Q] to stun & knock it back!\n• WATCH THE CEILING & CRISES: Sweep your mouse flashlight UP to spot Ceiling Crawlers; stay silent around Sound Hunters (heavy static breathing); hit [SPACE] fast during Cable Snap Freefalls and Door Pry counter-attacks!'
      }
    ],

    settingsTitle: 'SYSTEM SETTINGS',
    volumeLabel: 'Master Volume',
    crtLabel: 'VHS / Scanline Overlay Effect',
    langLabel: 'Language (Ngôn ngữ)',
    resetSave: 'RESET SAVED DATA',
    resetConfirm: 'Dossier & records cleared!',

    dossierTitle: 'ENTITY ANOMALY DOSSIER',
    dossierUnknown: 'UNIDENTIFIED',
    dossierUnknownDesc: 'Encounter or survive this entity during a run to unlock its field profile.',
    dossierDetect: 'Detection',
    dossierTip: 'Countermeasure',
    dossierStats: 'Encountered: {seen} • Blocked: {blocked}',
    threatLevel: 'Threat Rating',

    deathMissedClue: 'Missed Clue',
    deathKilledBy: 'ELIMINATED BY',
    endingTagTrue: 'TRUE ENDING',
    endingTagSurvivor: 'SURVIVOR ENDING',
    endingTagCold: 'COLD OPERATOR ENDING',
    endingTagSecret: 'SECRET ENDING — FLOOR B1',
    endingTagBad: 'DESCENT TERMINATED',
    endingTagEndless: 'ENDLESS RUN COMPLETE',

    endings: {
      true: {
        title: 'DAWN OF FLOOR 1',
        desc: 'The heavy steel doors part to reveal morning sunlight flooding the Floor 1 lobby. Rescue teams rush forward to embrace the survivors you kept alive under impossible pressure. The dark tower behind you falls quiet — though you will never stop checking mirrors.'
      },
      survivor: {
        title: 'BARELY ALIVE',
        desc: 'The lift shudders to a halt at Floor 1 on frayed cables. You stumble into the fresh air having saved several residents, though others remained trapped in the dark floors above. At least you made it out alive.'
      },
      cold: {
        title: 'THE COLD OPERATOR',
        desc: 'You reached Floor 1 without a scratch — yet your hand trembles over the Close button. You slammed the steel doors on too many pleading humans. The lobby stretches completely empty, while faint frantic knocking echoes down the elevator shaft...'
      },
      secret: {
        title: 'SUB-BASEMENT B1 — THE TRUTH',
        desc: 'The elevator bypasses Floor 1 and plunges into classified Sub-Basement B1. The doors open onto a vast observation chamber lined with mirrored feeds of the entire tower. The Director smiles warmly: "Thank you for sorting our finest specimens." Only now do you realize who the real test subject was.'
      },
      bad: {
        title: 'CONSUMED IN THE DARK',
        desc: 'The doors did not close in time. As the cabin lights died, you realized what stepped inside with you was never human. Its profile has been automatically logged to your Entity Dossier for the next run.'
      },
      endless: {
        title: 'ENDLESS DESCENT RECORDED',
        desc: 'Your 99-floor descent ended in the abyss. Your high score and discovered anomalies have been archived.'
      },
      inspection: {
        title: 'CHECKPOINT SHIFT COMPLETE',
        desc: 'You screened every single floor from Level 30 down to the lobby. Your judgment to ADMIT or DENY decided the fate of everyone inside the tower.'
      }
    },

    summaryRescued: 'Survivors Rescued',
    summaryBlocked: 'Anomalies Blocked',
    summaryAbandoned: 'Humans Abandoned',
    summaryFloorReached: 'Deepest Floor Reached',
    summaryAccuracy: 'Accuracy',
    summaryBestStreak: 'Best Streak',
    summaryFinalScore: 'Final Score',
    distLabel: 'RADAR',
    inspTodayLabel: 'TODAY',
    inspCodewordShort: 'CODE',
    inspMarkHint: 'Click row to flag [!]',
    inspAlreadyChecked: 'Already checked — zero power spent!',
    crewGuardUsed: 'Flare Used',
    toastMuted: '🔇 Audio Muted [M]',
    toastUnmuted: '🔊 Audio Unmuted [M]',
    mapSelectLabel: 'SELECT MAP & MECHANIC:',
    o2Label: 'OXYGEN',
    btnVent: 'BIO PURGE',
    btnThermal: 'FLIR SCAN',
    statusToxicLow: '☣ LOW OXYGEN! PRESS [X] TO PURGE TOXIC SPORES!',
    toastVentPurged: '☣ CABIN BIO-VENT PURGED! (+45% O₂)',
    statusSteamBurst: '☢ REACTOR STEAM BURST! TOGGLE FLIR THERMAL [T] TO SEE THROUGH!',
    thermalWarm: '36.8°C • NORMAL HUMAN HEAT',
    thermalCold: '13.9°C • DEAD-COLD ANOMALY!',
    thermalOverheat: '44.6°C • FEVER SPIKE ANOMALY!',
    thermalMolten: '49.8°C • MOLTEN PHANTOM CORE!!',
    thermalNoTarget: 'SCANNING CORRIDOR...',
    btnBattery: 'RESERVE CELL',
    toastBatteryBoost: '🔋 EMERGENCY RESERVE BATTERY INJECTED! (+50% POWER)',
    toastBatterySpent: 'Reserve Cell spent — recharges at the next Safe Floor!',
    objectivesHeader: 'SHIFT CONTRACTS',
    toastObjectiveDone: '🏆 CONTRACT COMPLETE: {label} (+{reward} PTS)!',
    statusApexBreach: '🚨 FLOOR 10 RED ALERT: APEX ANOMALY BREACHING LIFT DOORS!!',
    toastApexCleared: '⚔ FLOOR 10 APEX BREACH REPELLED! (+1,000 BONUS)'
  }
};

export function createI18n(initialLang = 'vi') {
  let lang = initialLang === 'en' ? 'en' : 'vi';

  function getLang() {
    return lang;
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'vi';
  }

  function t(key, params = {}) {
    const dict = STRINGS[lang] || STRINGS.vi;
    const parts = key.split('.');
    let val = dict;
    for (const p of parts) {
      val = val?.[p];
    }
    if (typeof val !== 'string') return val ?? key;
    return val.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
  }

  function pick(obj) {
    if (!obj) return '';
    return obj[lang] ?? obj.vi ?? obj.en ?? '';
  }

  return { getLang, setLang, t, pick };
}
