// K Games Platform & Flagship Release Changelog (Bilingual VI / EN)

export const CHANGELOG_ENTRIES = [
  {
    id: 'b1-alpha-v0.1',
    version: 'Alpha v0.1',
    date: '2027-01-02',
    scope: 'game',
    tone: 'amber',
    badge: { vi: 'HÀNH LANG TẦNG B1 • 65%', en: 'SUB-BASEMENT B1 • 65%' },
    title: {
      vi: 'Ra mắt chơi thử Hành Lang Tầng B1 (Alpha v0.1) ngay trên K Games!',
      en: 'Sub-Basement B1 (Alpha v0.1) Playable Now on K Games!'
    },
    highlights: {
      vi: [
        'Khởi tạo bản chơi thử 3D đồng bộ phong cách với Thang Máy Số 04 tại public/games/sector-b1/ (tiến độ 35% → 65%).',
        'Hoàn thiện vòng lặp 8 hành lang hầm ngầm (B1-8 → B1-0): đi thẳng qua cửa cuối nếu an toàn, quay lại Thang Máy #04 nếu thấy dị thường!',
        'Hỗ trợ di chuyển góc nhìn thứ nhất WASD, xoay chuột FPS / Q-E / cảm ứng Mobile, Đèn Pin [L] và Đèn Pin UV [F] soi dấu vết ẩn.',
        'Tích hợp 10 dị thường môi trường đầu tiên (biển tầng ngược B1-666, chữ máu UV, dấu chân UV, đèn đỏ máu, Kẻ Đứng Cuối Hành Lang, CCTV theo dõi, bàn tay đập kính, rò rỉ bào tử xanh...) kèm Hồ sơ 0/10 & lưu kỷ lục thoát hiểm.'
      ],
      en: [
        'Launched the playable 3D Alpha v0.1 spin-off matching Lift No. 04 visuals at public/games/sector-b1/ (progress 35% → 65%).',
        'Completed the 8-corridor containment loop (B1-8 → B1-0): proceed through the far bulkhead when clean, or turn back to Lift #04 if any anomaly appears.',
        'Added first-person WASD movement, FPS mouse look / Q-E / Mobile touch controls, Flashlight [L], and rechargeable UV Lamp [F].',
        'Includes 10 distinct 3D environmental anomalies (inverted B1-666 sign, UV graffiti & footprints, crimson flood, Hallway Watcher, stalking CCTV, window hands, bio-spore leak, flickering shadow) with a 0/10 Anomaly Log & escape timer.'
      ]
    }
  },
  {
    id: 'web-v2.0',
    version: 'Web v2.0',
    date: '2027-01-02',
    scope: 'platform',
    tone: 'cyan',
    badge: { vi: 'NỀN TẢNG • MỚI NHẤT', en: 'PLATFORM • LATEST' },
    title: {
      vi: 'K Games Web v2.0 — Nhật Ký, Thống Kê Bản Đồ & Tương Phản Cao',
      en: 'K Games Web v2.0 — Changelog, Per-Map Stats & High Contrast'
    },
    highlights: {
      vi: [
        'Ra mắt mục Nhật ký cập nhật (Changelog) trực tiếp trên cổng K Games có bộ lọc theo Nền tảng & Game.',
        'Mở rộng Hồ sơ Thành tích: theo dõi Kỷ lục điểm, Hạng cao nhất và Tỷ lệ qua màn (%) riêng cho từng bản đồ của Thang Máy Số 04 (Tháp #04, Bệnh Viện C, Hầm Lò B3).',
        'Thêm nút chuyển nhanh Giao diện Tối / Tương phản cao (High Contrast WCAG) lưu tự động trên trình duyệt.',
        'Chuẩn hóa toàn diện SEO thương hiệu K Games (WebSite + Organization + VideoGame JSON-LD, Web Manifest, Open Graph & Sitemap).'
      ],
      en: [
        'Added a live Changelog timeline directly on K Games with Platform & Game category filters.',
        'Expanded Player Profile with per-map Best Score, Top Rank, and Clear Rate (%) tracking for Lift No. 04 (Tower #04, Hospital Ward C, Reactor Core B3).',
        'Added a Dark / High-Contrast accessibility theme switcher persisted automatically in localStorage.',
        'Standardized K Games SEO with WebSite + Organization + VideoGame JSON-LD, Web Manifest, Open Graph, and updated Sitemap.'
      ]
    }
  },
  {
    id: 'lift-v4.1',
    version: 'v4.1 • 3D',
    date: '2026-12-31',
    scope: 'game',
    tone: 'red',
    badge: { vi: 'THANG MÁY SỐ 04', en: 'LIFT NO. 04' },
    title: {
      vi: 'Đồ Họa 3D Đánh Bóng, HUD 720p/Mobile & Phát Hành itch.io',
      en: 'Polished True 3D, 720p/Mobile Clean HUD & itch.io Launch'
    },
    highlights: {
      vi: [
        'Khôi phục & đánh bóng mô hình 3D khớp động: lớp khuôn mặt 3D cong ôm sát hộp sọ, biểu cảm hoảng loạn, 3 dáng bước đi và đèn viền 3D hành lang.',
        'Tối giản HUD cho màn hình 720p & cảm ứng Mobile: ẩn Nhiệm Vụ Ca Trực vào nút 🎯 [O], gấp bảng kiểm duyệt bằng [TAB], điều khiển chạm 2 hàng.',
        'Phát hành chính thức bản HTML5 công khai trên itch.io (quylqce181625.itch.io/lift-no-04).'
      ],
      en: [
        'Restored & polished true 3D articulated rigs with curved 3D face shells, live panic expressions, 3 walking gaits, and corridor rim lighting.',
        'Decluttered HUD for 720p PC & Mobile touch: on-demand Shift Contracts popover [O], collapsible Inspection Clipboard [TAB], and thumb-friendly mobile deck.',
        'Published official public HTML5 release on itch.io (quylqce181625.itch.io/lift-no-04).'
      ]
    }
  },
  {
    id: 'lift-v3.5',
    version: 'v3.5',
    date: '2026-12-30',
    scope: 'game',
    tone: 'amber',
    badge: { vi: 'THANG MÁY SỐ 04', en: 'LIFT NO. 04' },
    title: {
      vi: 'Đột Kích Tầng 10, Nhiệm Vụ Ca Trực & Pin Dự Phòng [H]',
      en: 'Floor 10 Apex Breach, Shift Contracts & Reserve Battery [H]'
    },
    highlights: {
      vi: [
        'Bổ sung Sự kiện Đột Kích Tầng 10 kịch tính, 3 Nhiệm Vụ Ca Trực mỗi lượt và Pin Dự Phòng [H] cứu nguy khi cạn điện.',
        'Thêm hơi thở sương sống, đôi mắt phát sáng khi mất điện và khả năng bấm trực tiếp 4 nút vách thang 3D.'
      ],
      en: [
        'Introduced the Floor 10 Apex Breach climax, 3 live Shift Contracts per run, and the emergency Reserve Battery [H].',
        'Added living breath mist, blackout predator eyes, and directly clickable 3D elevator wall buttons.'
      ]
    }
  },
  {
    id: 'lift-v3.0',
    version: 'v3.0',
    date: '2026-12-29',
    scope: 'game',
    tone: 'green',
    badge: { vi: 'THANG MÁY SỐ 04', en: 'LIFT NO. 04' },
    title: {
      vi: 'Mở Rộng 3 Bản Đồ 3D & 20 Thực Thể Dị Thường',
      en: '3 Playable 3D Maps & 20 Unique Anomalies'
    },
    highlights: {
      vi: [
        'Thêm Bệnh Viện Cách Ly Khu C (cơ chế ☣ O₂ & Quạt Xả Khí [X], ENT-18 Bào Tử Biến Dị) và Hầm Lò B3 (hơi nóng & Camera Nhiệt FLIR [T], ENT-19).',
        'Hoàn thiện chế độ Kiểm Duyệt An Ninh 30 Tầng không đếm giờ với ECG [3], Gọi Xác Nhận Phòng [4], dấu nghi vấn [!] và 5 Kết thúc.'
      ],
      en: [
        'Added Quarantine Hospital Ward C (☣ O₂ & Bio-Purge Fan [X], ENT-18) and Reactor Core B3 (dense steam & FLIR Thermal [T], ENT-19).',
        'Completed timer-free 30-Floor Security Inspection Mode featuring ECG [3], Room Call [4], clickable [!] markers, and 5 Endings.'
      ]
    }
  }
];
