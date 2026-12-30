// Survivor Archetypes (Real Humans) & Horror Anomaly Definitions

export const SURVIVOR_ARCHETYPES = [
  {
    id: 'office',
    name: { vi: 'Nhân viên Văn phòng', en: 'Office Worker' },
    shortTag: { vi: 'Văn phòng (Vest xám)', en: 'Office (Grey Suit)' },
    perkIcon: '💼',
    perkLabel: { vi: '+15% Điểm thưởng', en: '+15% Score Bonus' },
    coatColor: 0x2f3540,
    pantsColor: 0x1e2229,
    accentColor: 0x8b2635, // tie
    skinTone: '#d9b89c',
    hairColor: 0x1d1815,
    accessory: 'briefcase',
    weightKg: 72,
    faceSeed: 0,
    intercom: {
      vi: [
        'Làm ơn giữ cửa! Tôi ở văn phòng tầng {floor}, đèn ngoài này tắt hết rồi!',
        'Đợi tôi với! Tôi chạy từ dãy {floor}A ra, phía sau có tiếng gì đó lạ lắm!'
      ],
      en: [
        'Hold the door please! I work on floor {floor}, the lights went out!',
        'Wait for me! I ran from suite {floor}A, something is moving back there!'
      ]
    },
    cabinIntel: {
      vi: [
        'Cảm ơn nhiều... Nghe bảo tầng dưới có thứ trông hệt người, nhưng soi gương sẽ lộ nguyên hình.',
        'Đừng tin cái loa nếu giọng nó cứ lặp đi lặp lại hay đọc sai số tầng nhé!'
      ],
      en: [
        'Thank you... Rumor says something downstairs looks human, until you check the mirror.',
        'Never trust the intercom if the voice repeats itself or gets the floor number wrong!'
      ]
    }
  },
  {
    id: 'nurse',
    name: { vi: 'Y tá Trực đêm', en: 'Night-Shift Nurse' },
    shortTag: { vi: 'Y tá (Áo xanh y tế)', en: 'Nurse (Teal Scrubs)' },
    perkIcon: '🩺',
    perkLabel: { vi: 'Giảm 50% mất Tinh Thần', en: '-50% Morale Loss' },
    coatColor: 0x2e6f73,
    pantsColor: 0x245559,
    accentColor: 0xe8ecec, // cap
    skinTone: '#e2c2aa',
    hairColor: 0x2c1d16,
    accessory: 'nurse_cap',
    weightKg: 58,
    faceSeed: 1,
    intercom: {
      vi: [
        'Tôi là y tá trực tầng {floor}! Làm ơn mở cửa, tôi không bị nhiễm đâu!',
        'Chờ tôi với! Phòng y tế tầng {floor} mất điện rồi, tôi cần xuống tầng trệt!'
      ],
      en: [
        'I am the night nurse on floor {floor}! Please let me in, I am clean!',
        'Wait! The clinic on floor {floor} lost power, I need to reach the lobby!'
      ]
    },
    cabinIntel: {
      vi: [
        'Dùng đèn UV soi kỹ vào... Ký sinh trùng phát sáng tím dưới tia cực tím đấy.',
        'Coi chừng con hay làm đèn nhấp nháy — chiếu tia UV vào nó sẽ khiến nó nổi điên lao tới!'
      ],
      en: [
        'Use the UV light carefully... The parasites glow purple under ultraviolet beams.',
        'Watch out for the thing that makes lights strobe — shining UV at it enrages it!'
      ]
    }
  },
  {
    id: 'guard',
    name: { vi: 'Bảo vệ Tòa nhà', en: 'Building Security' },
    shortTag: { vi: 'Bảo vệ (Đồng phục xanh)', en: 'Guard (Navy Uniform)' },
    perkIcon: '🛡️',
    perkLabel: { vi: 'Cứu thua 1 lần khi quái lọt cửa!', en: 'Blocks 1 Fatal Breach!' },
    coatColor: 0x1d2b44,
    pantsColor: 0x141c2c,
    accentColor: 0xd4af37, // badge
    skinTone: '#c9a184',
    hairColor: 0x171717,
    accessory: 'cap',
    weightKg: 84,
    faceSeed: 2,
    intercom: {
      vi: [
        'Bảo vệ ca đêm tầng {floor} đây! Tôi vừa khóa cầu thang bộ, cho tôi lên thang máy!',
        'Này cậu vận hành! Tôi ở chốt tầng {floor}, mấy con quái đã tràn xuống hành lang rồi!'
      ],
      en: [
        'Night security on floor {floor}! Stairwells are overrun, let me aboard!',
        'Hey operator! Post {floor} here, the anomalies broke into the corridor!'
      ]
    },
    cabinIntel: {
      vi: [
        'Có con cao chạm trần không phát ra tiếng bước chân nào đâu. Im lặng bất thường là đóng ngay!',
        'Nếu thấy ai chạy bán sống bán chết, đợi họ vào rồi đóng liền — thường có thứ bám sát sau lưng!'
      ],
      en: [
        'One of them scrapes the ceiling and makes zero footsteps. Dead silence means slam the doors!',
        'If someone sprints for their life, let them cross and slam shut — something chases right behind!'
      ]
    }
  },
  {
    id: 'student',
    name: { vi: 'Sinh viên Nội trú', en: 'Dorm Student' },
    shortTag: { vi: 'Sinh viên (Áo đỏ + Balo)', en: 'Student (Red Hoodie)' },
    perkIcon: '🎒',
    perkLabel: { vi: 'Cảnh báo Bản Sao sớm', en: 'Early Doppelgänger Alert' },
    coatColor: 0x732934,
    pantsColor: 0x262d38,
    accentColor: 0x3b3532, // backpack
    skinTone: '#debda4',
    hairColor: 0x241914,
    accessory: 'backpack',
    weightKg: 60,
    faceSeed: 3,
    intercom: {
      vi: [
        'Anh ơi đợi em với! Em ở phòng {floor}B, em nghe loa báo sơ tán nên chạy ra liền!',
        'Đừng đóng cửa! Em là người thật mà, em đang cầm thẻ sinh viên tầng {floor} đây!'
      ],
      en: [
        'Wait for me! I live in room {floor}B, I ran out right after the evacuation alarm!',
        'Please do not close! I am real, I have my floor {floor} dorm key right here!'
      ]
    },
    cabinIntel: {
      vi: [
        'Nhớ để ý danh sách người trong thang nhé... Lỡ thấy ai mặc đồ y hệt người đã lên thang thì là đồ giả đấy!',
        'Mấy tầng trung chuyển đèn sáng ấm là khu an toàn, mọi người sẽ thoát qua cầu nối ở đó.'
      ],
      en: [
        'Keep an eye on who is already inside... If someone outside wears our exact outfit, it is a fake!',
        'The warmly lit transfer floors are safe zones — we can evacuate across the skybridge there.'
      ]
    }
  },
  {
    id: 'tech',
    name: { vi: 'Kỹ sư Bảo trì', en: 'Maintenance Tech' },
    shortTag: { vi: 'Kỹ sư (Mũ bảo hộ vàng)', en: 'Tech (Yellow Hard Hat)' },
    perkIcon: '🔧',
    perkLabel: { vi: 'Sửa điện x2 & +25% Sạc lưới', en: '2x Breaker & +25% Grid Regen' },
    coatColor: 0x45523b,
    pantsColor: 0x272c24,
    accentColor: 0xe0b226, // hardhat
    skinTone: '#cfa98c',
    hairColor: 0x2b241d,
    accessory: 'hardhat',
    weightKg: 78,
    faceSeed: 4,
    intercom: {
      vi: [
        'Kỹ sư điện tầng {floor} đây! Hệ thống cầu dao đang quá tải, cho tôi vào thang mau!',
        'Khoan đóng! Tôi vừa sửa tạm tủ điện tầng {floor}, dưới này không trụ nổi nữa đâu!'
      ],
      en: [
        'Maintenance tech on floor {floor}! The breakers are frying, let me in quick!',
        'Hold on! I just patched the panel on floor {floor}, it is not safe out here!'
      ]
    },
    cabinIntel: {
      vi: [
        'Nếu cúp điện, giữ nút Cầu Dao [R] để khởi động lại đèn! Còn cửa bị kẹt thì bấm [SPACE] liên tục!',
        'Thang này chở tối đa 6 người thôi — chở nặng quá cửa sẽ đóng chậm đi rõ rệt đấy!'
      ],
      en: [
        'If power dies, hold Reset Breaker [R] to restore lights! If doors jam, mash [SPACE] fast!',
        'This lift maxes out at 6 people — heavy load slows down door closing significantly!'
      ]
    }
  },
  {
    id: 'elder',
    name: { vi: 'Cư dân Cao tuổi', en: 'Elderly Resident' },
    shortTag: { vi: 'Cụ ông (Áo len kem)', en: 'Elder (Beige Cardigan)' },
    perkIcon: '🕯️',
    perkLabel: { vi: 'Giữ bình tĩnh cabin', en: 'Calms Cabin Stress' },
    coatColor: 0x8a7d68,
    pantsColor: 0x33302c,
    accentColor: 0xc9c6be,
    skinTone: '#d5b7a1',
    hairColor: 0xc8c8c4,
    accessory: 'none',
    weightKg: 64,
    faceSeed: 5,
    intercom: {
      vi: [
        'Cháu ơi... chờ ông với, ông đi chậm lắm, nhà ông ngay tầng {floor} này thôi...',
        'Làm ơn đừng bỏ ông lại... tầng {floor} tối quá, ông không thấy đường...'
      ],
      en: [
        'Please wait for me... I walk slowly, my apartment is right here on floor {floor}...',
        'Do not leave me behind... floor {floor} is too dark, I cannot see...'
      ]
    },
    cabinIntel: {
      vi: [
        'Tòa nhà này không bình thường từ hồi đào tầng hầm B1... Nếu cứu đủ người, có lẽ cháu sẽ thấy sự thật.',
        'Có kẻ đi giật lùi mà đầu quay ngược ra sau... Ghê rợn không chịu nổi!'
      ],
      en: [
        'This tower has been cursed since they dug Basement B1... Save enough folks and you might see the truth.',
        'There is a creature walking backward with its head spun around... Horrifying!'
      ]
    }
  },
  {
    id: 'courier',
    name: { vi: 'Nhân viên Giao hàng', en: 'Delivery Courier' },
    shortTag: { vi: 'Shipper (Áo cam đất)', en: 'Courier (Orange Vest)' },
    perkIcon: '📦',
    perkLabel: { vi: 'Tặng +15% Điện mỗi tầng', en: '+15% Bonus Grid Power' },
    coatColor: 0xa64e24,
    pantsColor: 0x22262b,
    accentColor: 0xd9a05b,
    skinTone: '#d2a889',
    hairColor: 0x1a1512,
    accessory: 'cap',
    weightKg: 70,
    faceSeed: 6,
    intercom: {
      vi: [
        'Alo! Em chỉ giao đơn lên tầng {floor} thôi mà tự nhiên báo động kêu ầm lên! Mở cửa giúp em!',
        'Cứu em với! Em giao hàng ở tầng {floor}, giờ mất sóng điện thoại luôn rồi!'
      ],
      en: [
        'Hey! I was just dropping off a package on floor {floor} when the alarms went off! Let me in!',
        'Help! I am a courier trapped on floor {floor}, my phone has zero signal!'
      ]
    },
    cabinIntel: {
      vi: [
        'Pin đèn UV tự sạc lại lúc thang chạy xuống, nên đừng ngại nháy nhẹ 1 giây để kiểm tra.',
        'Nghe tiếng bước chân kỹ vào — bọn giả giọng thường bước lệch nhịp nghe rất kỳ!'
      ],
      en: [
        'Your UV battery recharges while descending, so a quick 1-second scan is always smart.',
        'Listen closely to footsteps — echo mimics have weirdly off-beat, wet-sounding steps!'
      ]
    }
  },
  {
    id: 'journalist',
    name: { vi: 'Phóng viên Điều tra', en: 'Investigative Reporter' },
    shortTag: { vi: 'Phóng viên (Áo măng-tô)', en: 'Reporter (Trench Coat)' },
    perkIcon: '🔍',
    perkLabel: { vi: 'Gợi ý dấu hiệu dị thường!', en: 'Whispers Anomaly Clues!' },
    coatColor: 0x5c4c3b,
    pantsColor: 0x211e1b,
    accentColor: 0x8f7d65,
    skinTone: '#dfc0a8',
    hairColor: 0x3b2619,
    accessory: 'briefcase',
    weightKg: 66,
    faceSeed: 7,
    intercom: {
      vi: [
        'Tôi là phóng viên đang điều tra sự cố tầng {floor}! Cho tôi vào, tôi có hồ sơ về tòa nhà này!',
        'Giữ cửa lại! Tôi đang ghi âm ở tầng {floor}, thứ ngoài kia không phải người đâu!'
      ],
      en: [
        'I am a reporter investigating the floor {floor} incident! Let me in, I have files on this tower!',
        'Hold the doors! I was recording on floor {floor}, those things out there are not human!'
      ]
    },
    cabinIntel: {
      vi: [
        'Nếu cứu được nhiều người và soi kỹ cả Gương, Đèn UV lẫn Loa, thang máy có thể mở khóa tầng bí mật B1!',
        'Cẩn thận với những gương mặt trắng bệch không có mắt mũi — chúng chỉ lộ rõ khi đến gần ánh đèn!'
      ],
      en: [
        'Save plenty of residents and thoroughly use Mirror, UV, and Intercom — the lift may unlock secret floor B1!',
        'Watch out for smooth blank faces — they look normal in the shadows until they hit the near light!'
      ]
    }
  }
];

// 10 Anomaly Entities + 1 Secret Floor B1 Entity
export const ANOMALY_TYPES = {
  elongated: {
    id: 'elongated',
    code: 'ENT-01',
    name: { vi: 'Kẻ Dài Cổ', en: 'The Elongated' },
    threat: 2,
    detectMethod: { vi: 'Quan sát trực tiếp', en: 'Visual Inspection' },
    summary: {
      vi: 'Trông như cư dân bình thường ở cuối hành lang, nhưng khi tiến vào vùng sáng, cổ nó kéo dài bất thường, đầu ngoẹo gần 90° và cánh tay rũ dài xuống gối.',
      en: 'Appears human at the far end of the hall, but under closer light its neck stretches unnaturally, head snaps nearly 90°, and arms droop past its knees.'
    },
    tip: {
      vi: 'Đợi 1–2 giây để quan sát cổ và tay khi vào vùng sáng giữa hành lang, thấy biến dạng là đóng cửa ngay.',
      en: 'Observe its neck and arms as it enters mid-hall light; slam the doors the moment it distorts.'
    },
    minFloor: 50,
    speed: 1.55,
    footstepStyle: 'heavy',
    intercom: {
      vi: ['Cổ... tôi... đau quá... mở cửa đi...', 'Nhìn... lên... tôi... nè...'],
      en: ['My... neck... hurts... let me in...', 'Look... up... at... me...']
    }
  },
  faceless: {
    id: 'faceless',
    code: 'ENT-02',
    name: { vi: 'Kẻ Không Mặt', en: 'The Faceless' },
    threat: 2,
    detectMethod: { vi: 'Quan sát khuôn mặt', en: 'Face Inspection' },
    summary: {
      vi: 'Mặc quần áo giống hệt cư dân, nhưng khuôn mặt hoàn toàn nhẵn nhụi không có mắt, mũi hay miệng — chỉ còn hai hốc mờ tối.',
      en: 'Wears ordinary resident clothing, yet its face is completely smooth blank flesh with only hollow shadow indentations.'
    },
    tip: {
      vi: 'Đừng vội kết luận từ xa; nhìn kỹ mặt khi nó bước qua đèn giữa hành lang hoặc soi đèn UV để thấy rõ.',
      en: 'Inspect its face closely as it passes the mid-hall fluorescent light or flick UV for clarity.'
    },
    minFloor: 48,
    speed: 1.62,
    footstepStyle: 'normal',
    intercom: {
      vi: ['... (chỉ có tiếng thở khò khè kéo dài) ...', 'Mở... ra... cho tôi mượn... khuôn mặt...'],
      en: ['... (long wet muffled breathing) ...', 'Open... let me borrow... your face...']
    }
  },
  mirror_mimic: {
    id: 'mirror_mimic',
    code: 'ENT-03',
    name: { vi: 'Bóng Gương Lệch', en: 'Mirror Mimic' },
    threat: 3,
    detectMethod: { vi: 'Gương Thang Máy [G]', en: 'Cabin Mirror [G]' },
    summary: {
      vi: 'Giả dạng hoàn hảo 100% trước mắt thường và cả qua loa đàm thoại. Chỉ khi nhìn vào Gương an ninh bên phải thang máy, bạn mới thấy nó biến mất hoặc hóa thành khuôn mặt quỷ mắt đỏ đang cười ngoác miệng.',
      en: 'Completely indistinguishable to the naked eye and intercom. Only the angled 3D cabin mirror exposes its missing reflection or crimson-eyed demonic grin.'
    },
    tip: {
      vi: 'Tạo thói quen liếc hoặc bấm [G] soi gương với mọi vị khách trông quá "bình thường"!',
      en: 'Make a habit of glancing or pressing [G] to inspect the mirror for every "normal" passenger!'
    },
    minFloor: 44,
    speed: 1.48,
    footstepStyle: 'normal',
    intercom: {
      vi: [
        'Làm ơn giữ cửa! Tôi ở tầng {floor}, ngoài này đáng sợ lắm!',
        'Đợi tôi với, tôi là hàng xóm tầng {floor} đây, đừng đóng nhé!'
      ],
      en: [
        'Please hold the door! I am from floor {floor}, it is terrifying out here!',
        'Wait for me, I am your neighbor from floor {floor}, do not close!'
      ]
    }
  },
  uv_parasite: {
    id: 'uv_parasite',
    code: 'ENT-04',
    name: { vi: 'Vật Chủ Ký Sinh UV', en: 'UV Parasite' },
    threat: 3,
    detectMethod: { vi: 'Đèn Soi UV [F]', en: 'UV Lamp [F]' },
    summary: {
      vi: 'Ký sinh trùng khâu da người làm vỏ bọc. Cả mắt thường lẫn gương phản chiếu đều không thấy dấu hiệu lạ — chỉ tia cực tím UV mới làm lộ đường chỉ khâu, mạch máu tím và những con mắt ẩn trên cơ thể.',
      en: 'A parasite stitched inside a human shell. Invisible to naked eyes and mirrors alike — only the UV spotlight ignites its glowing purple veins, stitch seams, and hidden eyes.'
    },
    tip: {
      vi: 'Nháy nhanh đèn UV [F] trong 0.5–1 giây để kiểm tra mà vẫn tiết kiệm pin.',
      en: 'Pulse your UV lamp [F] for 0.5–1 second to scan hosts while conserving battery.'
    },
    minFloor: 42,
    speed: 1.5,
    footstepStyle: 'normal',
    intercom: {
      vi: [
        'Xin chào, tôi hoàn toàn khỏe mạnh, cho tôi xuống tầng trệt cùng nhé!',
        'Tôi ở tầng {floor}, làm ơn mở rộng cửa ra, trong áo tôi hơi ngứa thôi...'
      ],
      en: [
        'Hello, I am completely healthy, let me ride down to the lobby with you!',
        'I live on floor {floor}, please hold the door, my skin just feels a bit tight...'
      ]
    }
  },
  echo_mimic: {
    id: 'echo_mimic',
    code: 'ENT-05',
    name: { vi: 'Kẻ Nhại Giọng', en: 'Echo Mimic' },
    threat: 3,
    detectMethod: { vi: 'Loa Intercom [E] & Tiếng bước chân', en: 'Intercom [E] & Footstep Audio' },
    summary: {
      vi: 'Vượt qua cả kiểm tra gương lẫn đèn UV. Tuy nhiên nó không hiểu ngôn ngữ người: khi gọi qua Loa Intercom, giọng nó méo mó, lặp câu máy móc hoặc đọc sai số tầng. Tiếng bước chân cũng nặng và lệch nhịp.',
      en: 'Passes both mirror and UV checks. However it cannot mimic true human speech: over Intercom its voice warps, loops mechanically, or gives impossible floor numbers, paired with off-beat wet footsteps.'
    },
    tip: {
      vi: 'Bấm Loa Intercom [E] khi thấy hành khách bước đi nghe tiếng lẹp xẹp lệch nhịp hoặc hành xử cứng nhắc.',
      en: 'Use Intercom [E] whenever footsteps sound strangely off-beat or posture feels rigid.'
    },
    minFloor: 38,
    speed: 1.46,
    footstepStyle: 'desync',
    intercom: {
      vi: [
        'Mở cửa... mở cửa... TÔI Ở TẦNG 404... mở cửa... mở cửa...',
        'Tôi là người thật. Người thật. Tầng {wrongFloor}. Xin hãy cho người thật vào.'
      ],
      en: [
        'Open door... open door... I LIVE ON FLOOR 404... open door...',
        'I am human person. Human person. Floor {wrongFloor}. Insert human person now.'
      ]
    }
  },
  tall_man: {
    id: 'tall_man',
    code: 'ENT-06',
    name: { vi: 'Bóng Cao Kều', en: 'The Tall Man' },
    threat: 2,
    detectMethod: { vi: 'Chiều cao bất thường & Im lặng tuyệt đối', en: 'Extreme Height & Total Silence' },
    summary: {
      vi: 'Thân hình mảnh khảnh cao gần 2.5m phải khom lưng để không chạm trần hành lang. Di chuyển lướt tới trong sự im lặng rợn người — hoàn toàn không có tiếng bước chân.',
      en: 'A gaunt 2.5m silhouette forced to hunch beneath the ceiling tiles. Glides closer in utter, suffocating silence without a single footstep.'
    },
    tip: {
      vi: 'Thấy đầu chạm sát đèn trần hoặc tiến lại mà không nghe tiếng bước chân — đóng cửa ngay!',
      en: 'If its head nearly scrapes the ceiling fixtures or it glides silently — close immediately!'
    },
    minFloor: 46,
    speed: 1.65,
    footstepStyle: 'silent',
    intercom: {
      vi: ['... (tĩnh lặng tuyệt đối, chỉ có tiếng rè điện) ...', 'Cửa thang... hơi thấp... nhưng tôi chui vừa...'],
      en: ['... (dead silence, only faint static hum) ...', 'Doorframe... is low... but I can bend...']
    }
  },
  inverted: {
    id: 'inverted',
    code: 'ENT-07',
    name: { vi: 'Kẻ Ngược Hướng', en: 'The Inverted' },
    threat: 2,
    detectMethod: { vi: 'Dáng đi ngược & Đầu quay 180°', en: 'Backward Walk & 180° Head' },
    summary: {
      vi: 'Thân quay lưng về phía thang máy và đi giật lùi lại gần, nhưng đầu nó xoay ngược 180° qua vai để trừng trừng nhìn thẳng vào bạn.',
      en: 'Its body faces away while stepping backward toward the elevator, yet its head twists 180° over its shoulder to stare directly at you.'
    },
    tip: {
      vi: 'Quan sát hướng vai, balo/áo và chuyển động chân — thấy đi lùi là đóng cửa ngay lập tức.',
      en: 'Watch its shoulders and leg stride — backward locomotion means slam the doors immediately.'
    },
    minFloor: 40,
    speed: 1.6,
    footstepStyle: 'heavy',
    intercom: {
      vi: ['...uàv iôt ohc ,aửc ởm...', '...đừng nhìn phía sau lưng tôi...'],
      en: ['...ni em tel ,rood nepo...', '...do not look at my back...']
    }
  },
  strobe_stalker: {
    id: 'strobe_stalker',
    code: 'ENT-08',
    name: { vi: 'Kẻ Sợ Sáng', en: 'Strobe Stalker' },
    threat: 4,
    detectMethod: { vi: 'Đèn chớp loạn & Giật hình — CẤM CHIẾU UV!', en: 'Violent Light Strobe — DO NOT USE UV!' },
    summary: {
      vi: 'Thực thể bóng tối làm đèn huỳnh quang hành lang nhấp nháy điên cuồng và di chuyển giật cục. NGUY HIỂM: Chiếu đèn UV vào nó sẽ kích động nó gào thét và lao tới với tốc độ gấp ba!',
      en: 'A glitching shadow entity that causes hallway fluorescents to strobe violently. DANGER: Shining your UV lamp at it enrages it into a blistering high-speed lunge!'
    },
    tip: {
      vi: 'Thấy đèn hành lang chớp tắt dữ dội và bóng người giật khựng — TUYỆT ĐỐI TẮT ĐÈN UV và đóng cửa thật nhanh!',
      en: 'When hallway lights strobe violently and the silhouette jitters — KEEP UV OFF and slam the doors fast!'
    },
    minFloor: 34,
    speed: 1.42,
    enragedSpeed: 4.4,
    footstepStyle: 'desync',
    intercom: {
      vi: ['TẮT ĐÈN ĐI! TẮT ÁNH SÁNG ĐI!!', 'BZZZT—ĐỪNG CHIẾU VÀO MẮT TÔI—BZZZT!'],
      en: ['TURN OFF THE LIGHT! KILL THE BEAM!!', 'BZZZT—DO NOT SHINE IT AT ME—BZZZT!']
    }
  },
  pursuer: {
    id: 'pursuer',
    code: 'ENT-09',
    name: { vi: 'Kẻ Rượt Đuổi', en: 'The Pursuer' },
    threat: 4,
    detectMethod: { vi: 'Phản xạ đúng thời điểm (Cứu người + Chặn quái)', en: 'Split-Second Timing (Save Human + Block Stalker)' },
    summary: {
      vi: 'Một cư dân thật đang chạy thục mạng về phía thang máy, nhưng ngay phía sau họ chỉ vài mét là con Quái Bóng 4 tay mắt vàng đang lao tới!',
      en: 'A real terrified survivor sprints toward your lift, with a four-armed, four-eyed Shadow Stalker charging just meters behind them!'
    },
    tip: {
      vi: 'Chờ đúng khoảnh khắc NGƯỜI THẬT bước qua ngưỡng cửa rồi ĐÓNG CỬA NGAY TRONG 0.8 GIÂY trước khi quái vật vồ vào! (Có thể đóng sớm hơn nếu cửa kẹt/quá tải nhưng sẽ bỏ rơi người sống.)',
      en: 'Wait until the HUMAN crosses the threshold, then SLAM CLOSE within 0.8s before the Stalker dives in!'
    },
    minFloor: 32,
    speed: 2.85,
    footstepStyle: 'sprint',
    intercom: {
      vi: ['CỨU TÔI! MỞ CỬA RA! CÓ CON GÌ ĐÓ ĐANG ĐUỔI NGAY SAU LƯNG TÔI!!', 'ĐỪNG ĐÓNG VỘI! ĐỢI TÔI VÀO RỒI ĐÓNG LIỀN!!'],
      en: ['HELP ME! KEEP IT OPEN! SOMETHING IS RIGHT BEHIND ME!!', 'WAIT UNTIL I JUMP IN THEN SLAM IT SHUT!!']
    }
  },
  doppelganger: {
    id: 'doppelganger',
    code: 'ENT-10',
    name: { vi: 'Bản Sao Trà Trộn', en: 'Cabin Doppelgänger' },
    threat: 4,
    detectMethod: { vi: 'Đối chiếu Danh Sách Trong Thang & Lời cảnh báo', en: 'Cabin Manifest Check & Passenger Warning' },
    summary: {
      vi: 'Biến hình thành bản sao y hệt về quần áo, ngoại hình của một người sống sót ĐÃ CÓ MẶT TRONG THANG MÁY của bạn. Hành khách thật bên cạnh bạn sẽ hoảng loạn vạch trần nó.',
      en: 'Assumes the exact appearance and uniform of a survivor ALREADY riding inside your elevator. Your real passenger will panic and warn you.'
    },
    tip: {
      vi: 'Chú ý danh sách hành khách hiện tại trong cabin và nghe cảnh báo từ họ. Đừng để "bản sao thứ hai" bước vào!',
      en: 'Cross-check your current Cabin Manifest and listen to passenger warnings. Never let a duplicate aboard!'
    },
    minFloor: 36,
    speed: 1.52,
    footstepStyle: 'normal',
    intercom: {
      vi: [
        'Mở cửa đi! Đừng nghe kẻ trong thang — TÔI mới là người thật!',
        'Nó đang giả dạng tôi đấy! Cho tôi vào đi!'
      ],
      en: [
        'Open up! Do not listen to whoever is in there — I am the real one!',
        'That thing in your elevator copied me! Let me inside!'
      ]
    }
  },
  manager_b1: {
    id: 'manager_b1',
    code: 'SEC-00',
    name: { vi: 'Quản Lý Tầng Hầm B1', en: 'Director of Floor B1' },
    threat: 5,
    detectMethod: { vi: 'Hồ sơ bí mật — Kết thúc Tầng B1', en: 'Classified — Secret Floor B1 Ending' },
    summary: {
      vi: 'Thực thể cổ xưa vận hành tòa tháp từ tầng hầm B1. Chỉ xuất hiện khi bạn cứu được nhiều cư dân và sử dụng thành thạo mọi công cụ kiểm tra dị thường.',
      en: 'The ancient entity overseeing the tower from Sub-Basement B1. Only reveals itself to thorough operators who rescued many survivors using every inspection tool.'
    },
    tip: {
      vi: 'Mở khóa bằng cách đạt tầng 1 với ≥ 11 người được cứu và đã dùng cả Gương, UV, Loa Intercom.',
      en: 'Unlocked by reaching Floor 1 with ≥ 11 rescued survivors after utilizing Mirror, UV, and Intercom.'
    },
    minFloor: 0,
    speed: 0.9,
    footstepStyle: 'silent',
    intercom: {
      vi: ['Làm tốt lắm, người vận hành... Chào mừng xuống tầng B1.'],
      en: ['Well done, Operator... Welcome down to Floor B1.']
    }
  },
  paper_forger: {
    id: 'paper_forger',
    code: 'ENT-11',
    name: { vi: 'Kẻ Giả Mạo Hồ Sơ', en: 'Identity Forger' },
    threat: 3,
    detectMethod: { vi: 'Đối chiếu Thẻ Cư Dân, Sổ Tòa Nhà & Mật Khẩu', en: 'Cross-Check ID Card, Registry & Codeword' },
    summary: {
      vi: 'Kẻ mạo danh tinh vi xuất hiện tại trạm kiểm duyệt. Ngoại hình, gương và thậm chí nhịp tim đều giống hệt người — nhưng Thẻ Cư Dân của nó bị sai tên, hết hạn, sai trang phục đăng ký, thiếu dấu chìm UV hoặc khai sai Mật Khẩu Sơ Tán.',
      en: 'A cunning checkpoint impostor. Its body, reflection, and even vitals can pass — yet its ID Card contains typos, expired dates, mismatched uniform records, missing UV watermarks, or a wrong Evacuation Codeword.'
    },
    tip: {
      vi: 'So từng dòng giữa Thẻ Cư Dân và Sổ Tòa Nhà, chiếu Đèn UV [F] xem dấu chìm trên thẻ và hỏi Mật Khẩu [2]!',
      en: 'Compare every field between the ID Card and Floor Registry, shine UV [F] for the card watermark, and ask the Codeword [2]!'
    },
    minFloor: 30,
    speed: 1.45,
    footstepStyle: 'normal',
    intercom: {
      vi: ['Thẻ tôi hợp lệ mà! Xem nhanh rồi cho tôi vào thang đi!'],
      en: ['My ID is totally valid! Hurry up and let me inside!']
    }
  },
  flatline_mimic: {
    id: 'flatline_mimic',
    code: 'ENT-12',
    name: { vi: 'Xác Lạnh Sinh Học', en: 'Flatline Mimic' },
    threat: 4,
    detectMethod: { vi: 'Máy Quét Sinh Trắc Học [3] (Nhịp tim / Thân nhiệt)', en: 'Bio-Scan Pulse [3] (BPM / Body Temp)' },
    summary: {
      vi: 'Chiếm xác cư dân đã mất và mang theo Thẻ Cư Dân thật 100%, thậm chí thuộc cả mật khẩu. Chỉ Máy Quét Sinh Trắc Học [3] mới vạch trần thân nhiệt lạnh băng dưới 18°C hoặc nhịp tim 0 BPM (ngừng đập) / trên 220 BPM.',
      en: 'Inhabits a deceased resident carrying 100% genuine papers and even knows the codeword. Only the Bio-Scan [3] exposes its corpse-cold temperature (<18°C) or 0 BPM flatline / 220+ BPM anomaly.'
    },
    tip: {
      vi: 'Ở chế độ Kiểm Duyệt, đừng quên bấm Quét Sinh Trắc [3] ngay cả khi giấy tờ khớp hoàn toàn!',
      en: 'In Inspection Mode, always run Bio-Scan [3] even when all paperwork matches perfectly!'
    },
    minFloor: 30,
    speed: 1.45,
    footstepStyle: 'normal',
    intercom: {
      vi: ['Tôi hơi lạnh chút thôi... ngoài hành lang gió lùa lắm, cho tôi vào đi.'],
      en: ['I just feel a little cold... hallway is drafty, please admit me.']
    }
  },
  ceiling_crawler: {
    id: 'ceiling_crawler',
    code: 'ENT-13',
    name: { vi: 'Kẻ Bò Trần', en: 'Ceiling Crawler' },
    threat: 4,
    detectMethod: { vi: 'Quét Đèn Pin LÊN TRẦN NHÀ + Tiếng cào phía trên', en: 'Sweep Flashlight UP at Ceiling + Overhead Scratches' },
    summary: {
      vi: 'Không hề đi trên sàn! Hành lang phía trước trông như TRỐNG RỖNG, nhưng nó đang bò ngược bốn chi bám trên trần nhà tối đen và sẽ bổ nhào thẳng xuống trước cửa thang máy!',
      en: 'Never walks on the floor! The hallway looks EMPTY at eye level, while it crawls upside-down along the dark ceiling tiles before dropping straight into the doorway!'
    },
    tip: {
      vi: 'Thấy hành lang trống nhưng nghe tiếng cào lẹt xẹt — ĐƯA CHUỘT SOI ĐÈN PIN LÊN TRẦN NGAY và đóng cửa!',
      en: 'If the hall looks empty yet you hear overhead scratching — AIM YOUR FLASHLIGHT UP AT THE CEILING and slam the doors!'
    },
    minFloor: 44,
    speed: 2.35,
    footstepStyle: 'desync',
    intercom: {
      vi: ['... (tiếng móng vuốt cào rột roạt ngay trên đầu bạn) ...'],
      en: ['... (frantic clawing right above your head) ...']
    }
  },
  peeker: {
    id: 'peeker',
    code: 'ENT-14',
    name: { vi: 'Kẻ Rình Rập (Chớp Mắt)', en: 'The Weeping Peeker' },
    threat: 4,
    detectMethod: { vi: 'Dịch chuyển tức thời mỗi khi đèn chớp hoặc bạn quay mặt đi!', en: 'Teleports closer whenever lights flicker or you look away!' },
    summary: {
      vi: 'Đứng bất động như tượng khi bạn nhìn thẳng vào nó. Nhưng hễ đèn hành lang nhấp nháy hoặc bạn quay sang Soi Gương [G], nó sẽ BIẾN MẤT VÀ DỊCH CHUYỂN SÁT CỬA TRONG TÍCH TẮC!',
      en: 'Freezes like a statue while stared at directly. Every time hallway lights blink or you glance at the Mirror [G], it instantly teleports meters closer!'
    },
    tip: {
      vi: 'Thấy một bóng người đứng im không bước đi nhưng cứ dịch chuyển giật cục sau mỗi lần đèn nháy — đóng cửa ngay hoặc dùng Xung Điện [Q]!',
      en: 'If a statue-still figure teleports closer between light blinks — slam doors immediately or fire EMP [Q]!'
    },
    minFloor: 38,
    speed: 0.0,
    footstepStyle: 'silent',
    intercom: {
      vi: ['Đừng chớp mắt... Đừng nhìn đi chỗ khác...'],
      en: ['Do not blink... Do not look away...']
    }
  },
  sound_hunter: {
    id: 'sound_hunter',
    code: 'ENT-15',
    name: { vi: 'Kẻ Săn Âm Thanh', en: 'Sound Hunter' },
    threat: 5,
    detectMethod: { vi: 'CẤM DÙNG LOA INTERCOM [E] / ĐIỆN THOẠI [4] — Nghe tiếng rè thở dốc!', en: 'DO NOT USE INTERCOM [E] / PHONE [4] — Listen for heavy static breathing!' },
    summary: {
      vi: 'Thực thể mù cực kỳ nhạy với âm thanh. Khi cửa mở nó lần mò chậm rãi giữa tiếng rè mic đặc trưng. NGUY HIỂM: Bấm Loa Intercom [E] hoặc Gọi Điện [4] sẽ khiến nó định vị bạn và lao thẳng với tốc độ kinh hoàng!',
      en: 'A blind predator hypersensitive to noise. Creeps slowly accompanied by heavy mic static. DANGER: Triggering Intercom [E] or Phone [4] locks it onto you in a terrifying supersonic lunge!'
    },
    tip: {
      vi: 'Nghe tiếng nhiễu thở dốc bất thường & thấy dáng đi mò mẫm đầu giật — TUYỆT ĐỐI IM LẶNG và đóng cửa ngay!',
      en: 'Hear abnormal heavy mic static and twitching blind gait — STAY SILENT and slam the doors!'
    },
    minFloor: 32,
    speed: 1.55,
    enragedSpeed: 4.85,
    footstepStyle: 'heavy',
    intercom: {
      vi: ['TA NGHE THẤY NGƯƠI RỒI!!'],
      en: ['I HEARD YOU!!']
    }
  },
  shadow_puppet: {
    id: 'shadow_puppet',
    code: 'ENT-16',
    name: { vi: 'Bóng Rối Trẻ Em', en: 'Shadow Puppet' },
    threat: 4,
    detectMethod: { vi: 'Gương 3D [G] / Đèn UV [F] + Tiếng hộp nhạc', en: '3D Mirror [G] / UV [F] + Eerie Music Box' },
    summary: {
      vi: 'Cái bẫy đánh vào lòng thương hại: một hình hài trẻ em ôm gấu bông nức nở xin vào thang. Nhưng khi soi Gương 3D [G] hoặc chiếu Đèn UV [F], một thực thể bóng tối khổng lồ mắt đỏ tím hiện lên ngay phía sau đang giật dây điều khiển!',
      en: 'An emotional bait: a small sobbing child clutching a teddy bear begs to be let inside. Checking the 3D Mirror [G] or UV Lamp [F] reveals a towering crimson-eyed shadow puppeteer pulling strings right behind it!'
    },
    tip: {
      vi: 'Nghe tiếng hộp nhạc rợn người hoặc thấy vóc dáng nhỏ bất thường — soi ngay Gương [G] hoặc Đèn UV [F] trước khi mủi lòng!',
      en: 'Hear a haunting music box or spot a tiny figure — check Mirror [G] or UV [F] before feeling sympathetic!'
    },
    minFloor: 42,
    speed: 1.55,
    footstepStyle: 'normal',
    intercom: {
      vi: ['Mẹ ơi... mở cửa cho bé với... bé lạnh quá...', 'Anh ơi cho bé vào... đừng nhìn phía sau bé nhé...'],
      en: ['Mommy... please open the door... I am so cold...', 'Let me in please... do not look behind me...']
    }
  },
  back_face: {
    id: 'back_face',
    code: 'ENT-17',
    name: { vi: 'Kẻ Hai Mặt', en: 'The Back-Face' },
    threat: 5,
    detectMethod: { vi: 'Camera CCTV Phía Sau [C] (Góc trên bên trái!)', en: 'Rear Night-Vision CCTV [C] (Upper-Left Monitor!)' },
    summary: {
      vi: 'Mặt trước, Gương 3D, Đèn UV, Thẻ Cư Dân và thậm chí Sinh Trắc Học đều HOÀN HẢO NHƯ NGƯỜI THẬT. Chỉ khi nhìn lên Màn hình CCTV Nhìn Đêm [C] ở góc trên bên trái (chiếu từ cuối hành lang nhìn sau lưng khách), bạn mới thấy KHUÔN MẶT THỨ HAI ĐANG CƯỜI NGOÁC MIỆNG VÀ GAI XƯƠNG SAU GÁY NÓ!',
      en: 'Front face, 3D Mirror, UV Lamp, ID Card, and even Bio-Scan pass 100% as human. ONLY the Upper-Left Rear Night-Vision CCTV Monitor [C] (viewing behind the visitor) reveals a SECOND GRINNING MAW AND SPINAL SPIKES ON THE BACK OF ITS HEAD!'
    },
    tip: {
      vi: 'Bấm [C] hoặc click thẳng vào Màn hình CCTV góc trên bên trái để kiểm tra sau gáy những vị khách "quá hoàn hảo"!',
      en: 'Press [C] or click the Upper-Left CCTV Monitor to inspect the back of any suspiciously "perfect" visitor!'
    },
    minFloor: 36,
    speed: 1.48,
    footstepStyle: 'normal',
    intercom: {
      vi: ['Tôi ở tầng {floor}, giấy tờ đầy đủ lắm — đừng xoay lưng tôi lại nhé...', 'Nhìn thẳng vào mắt tôi đi, tôi hoàn toàn bình thường mà!'],
      en: ['I am from floor {floor}, my papers are spotless — no need to look behind me...', 'Look straight into my eyes, I am completely normal!']
    }
  },
  spore_carrier: {
    id: 'spore_carrier',
    code: 'ENT-18',
    name: { vi: 'Bào Tử Biến Dị', en: 'Spore Carrier' },
    threat: 4,
    detectMethod: { vi: 'Đèn UV [F] / Soi Gần [V] + Tụt O₂ cực nhanh', en: 'UV Lamp [F] / Zoom [V] + Rapid O₂ Drain' },
    summary: {
      vi: 'Vật chủ nhiễm bào tử sinh học từ Bệnh Viện Khu C: nhìn từ xa như cư dân bình thường, nhưng các bọc bào tử xanh đang phồng rộp trên vai và phát sáng rực rỡ dưới Đèn UV [F], đồng thời thải khí độc rút cạn O₂ cực nhanh!',
      en: 'A bio-infected host from Hospital Ward C: looks nearly human at range, but pulsing emerald spore sacs sprout along its shoulders — flaring bright green under UV [F] while draining O₂ at triple speed!'
    },
    tip: {
      vi: 'Chiếu Đèn UV [F] hoặc Soi Gần [V] để thấy làn bào tử xanh bốc lên từ vai nó — đóng cửa ngay và bấm Xả Khí [X] nếu đang ở Bệnh Viện C!',
      en: 'Sweep UV [F] or Zoom [V] to spot emerald spores rising off its shoulders — slam shut and hit Bio-Purge [X] in Ward C!'
    },
    minFloor: 42,
    speed: 1.56,
    footstepStyle: 'heavy',
    intercom: {
      vi: ['Khụ... khụ... không khí tầng {floor} khó thở quá... mở cửa cho tôi hít thở với...', 'Tôi chỉ bị cảm nhẹ thôi... đừng bật quạt xả khí nhé...'],
      en: ['*Cough*... the air on floor {floor} is thick... let me breathe inside...', 'It is just a mild cold... please do not vent the cabin...']
    }
  },
  thermal_phantom: {
    id: 'thermal_phantom',
    code: 'ENT-19',
    name: { vi: 'Thực Thể Nhiệt Hạch', en: 'Thermal Phantom' },
    threat: 5,
    detectMethod: { vi: 'Camera Nhiệt FLIR [T] (49.8°C) / Gương 3D [G] / Đèn UV [F]', en: 'FLIR Thermal [T] (49.8°C) / 3D Mirror [G] / UV [F]' },
    summary: {
      vi: 'Thực thể bán tàng hình sinh ra từ lõi Hầm Lò B3: thân thể mờ đục như khói tro gần như biến mất trong bóng tối và hơi nước, nhưng lại cháy rực ở ngưỡng 49.8°C dưới Camera Nhiệt FLIR [T] và lộ rõ vết nứt dung nham trong Gương 3D!',
      en: 'A semi-transparent ash phantom born in Reactor B3: nearly invisible in darkness and steam, yet blazes at a scorching 49.8°C under FLIR Thermal [T] and reveals molten cracks in the 3D Mirror!'
    },
    tip: {
      vi: 'Thấy bóng mờ chập chờn hoặc nghe tiếng bước chân mà hành lang trống? Bật ngay Camera Nhiệt [T] hoặc soi Gương [G] rồi đóng cửa trước khi nó chạm ngưỡng!',
      en: 'Spot a faint shimmer or hear footsteps in an empty hall? Toggle FLIR Thermal [T] or check the Mirror [G] and slam the doors!'
    },
    minFloor: 36,
    speed: 1.72,
    footstepStyle: 'desync',
    intercom: {
      vi: ['Nóng quá... bên trong thang mát lắm phải không... tầng {floor} đang tan chảy rồi...', '...tiếng lửa cháy lách tách...'],
      en: ['So hot... it feels cool inside your lift... floor {floor} is melting...', '...crackling ember static...']
    }
  }
};

export const ALL_DOSSIER_IDS = [
  'elongated',
  'faceless',
  'mirror_mimic',
  'uv_parasite',
  'echo_mimic',
  'tall_man',
  'inverted',
  'strobe_stalker',
  'pursuer',
  'doppelganger',
  'paper_forger',
  'flatline_mimic',
  'ceiling_crawler',
  'peeker',
  'sound_hunter',
  'shadow_puppet',
  'back_face',
  'spore_carrier',
  'thermal_phantom',
  'manager_b1'
];

export const RESIDENT_NAMES = {
  vi: [
    'Nguyễn Minh Anh',
    'Trần Quốc Bảo',
    'Lê Hoàng Nam',
    'Phạm Thu Hà',
    'Đặng Gia Huy',
    'Vũ Thanh Trúc',
    'Bùi Đức Mạnh',
    'Hoàng Ngọc Linh',
    'Đỗ Tuấn Kiệt',
    'Ngô Khánh Vy',
    'Phan Trọng Tín',
    'Dương Hải Yến'
  ],
  en: [
    'Daniel Mercer',
    'Elena Rostova',
    'Marcus Vance',
    'Hannah Sato',
    'Claire Bennett',
    'Victor Morales',
    'Nadia Kowalski',
    'Owen Pritchard',
    'Maya Lin',
    'Arthur Pendelton',
    'Rachel Kim',
    'Lucas Hayes'
  ]
};

// Subtle 1-character deceptive typos so players MUST actually read carefully!
export const SUBTLE_TYPO_NAMES = {
  vi: [
    'Nguyễn Minh Ánh',
    'Trần Quốc Bão',
    'Lê Hoàng Năm',
    'Phạm Thu Hạ',
    'Đặng Gia Huỵ',
    'Vũ Thành Trúc',
    'Bùi Đức Mảnh',
    'Hoàng Ngọc Lĩnh',
    'Đỗ Tuấn Kiết',
    'Ngô Khánh Vỹ',
    'Phan Trọng Tìn',
    'Dương Hải Yền'
  ],
  en: [
    'Daniel Mercar',
    'Elena Rostava',
    'Marcus Vanse',
    'Hannah Satto',
    'Claire Benett',
    'Victor Moralez',
    'Nadia Kowalsky',
    'Owen Pritcherd',
    'Mya Lin',
    'Arthur Pendeltom',
    'Rachael Kim',
    'Lukas Hayes'
  ]
};

export const EVAC_CODEWORDS = [
  { vi: 'BÌNH MINH 04', en: 'DAWN 04' },
  { vi: 'THÁP ĐÔNG 9', en: 'EAST TOWER 9' },
  { vi: 'ĐÈN XANH 12', en: 'GREEN LAMP 12' },
  { vi: 'CẦU NỐI BẮC', en: 'NORTH BRIDGE' }
];

export const FAKE_CODEWORDS = [
  { vi: 'BÓNG TỐI 04', en: 'DARKNESS 04' },
  { vi: 'TẦNG HẦM 9', en: 'BASEMENT 9' },
  { vi: 'ĐÈN ĐỎ 12', en: 'RED LAMP 12' },
  { vi: 'KHÔNG NHỚ RÕ...', en: 'I FORGOT...' }
];

export const MEDALS = [
  {
    id: 'hawk_eye',
    icon: '👁',
    name: { vi: 'Mắt Diều Hâu', en: 'Hawk Eye' },
    desc: { vi: 'Đạt chuỗi 5 quyết định chuẩn xác liên tiếp.', en: 'Reach a 5x consecutive accurate verdict streak.' }
  },
  {
    id: 'phone_ghost',
    icon: '☎',
    name: { vi: 'Bóng Ma Điện Thoại', en: 'Ghost on the Line' },
    desc: { vi: 'Vạch trần kẻ giả mạo bằng cách gọi điện xác nhận căn hộ [4].', en: 'Catch an impostor via Apartment Phone verification [4].' }
  },
  {
    id: 'hero_save',
    icon: '⚡',
    name: { vi: 'Giây Cuối Định Mệnh', en: 'Split-Second Hero' },
    desc: { vi: 'Cứu thành công cư dân trước mũi Quái Bóng (Kẻ Rượt Đuổi).', en: 'Perform a Heroic Save right before the Pursuer Stalker.' }
  },
  {
    id: 'rank_s_inspect',
    icon: '★',
    name: { vi: 'Thẩm Định Viên Cấp S', en: 'S-Rank Inspector' },
    desc: { vi: 'Đạt Xếp hạng S trong Chế độ Kiểm Duyệt An Ninh.', en: 'Achieve Rank S in Security Inspection Mode.' }
  },
  {
    id: 'true_dawn',
    icon: '☀',
    name: { vi: 'Ánh Sáng Tầng 1', en: 'Dawn of Floor 1' },
    desc: { vi: 'Mở khóa True Ending trong Chế độ Cốt truyện.', en: 'Unlock the True Ending in Story Mode.' }
  },
  {
    id: 'floor_b1',
    icon: '🗝',
    name: { vi: 'Bí Mật Tầng Hầm B1', en: 'Floor B1 Truth' },
    desc: { vi: 'Mở khóa Kết thúc Bí mật tại Tầng Hầm B1.', en: 'Unlock the Secret Floor B1 Ending.' }
  },
  {
    id: 'cold_heart',
    icon: '❄',
    name: { vi: 'Trái Tim Thép', en: 'Cold Operator' },
    desc: { vi: 'Mở khóa Kết thúc Kẻ Vô Cảm.', en: 'Unlock the Cold Operator Ending.' }
  },
  {
    id: 'master_archivist',
    icon: '📖',
    name: { vi: 'Thợ Săn Dị Thường', en: 'Master Archivist' },
    desc: { vi: 'Thu thập đủ toàn bộ 20 hồ sơ trong Sổ Tay Thực Thể.', en: 'Log all 20 anomaly profiles in the Entity Dossier.' }
  },
  {
    id: 'hospital_clear',
    icon: '☣',
    name: { vi: 'Bác Sĩ Khu Cách Ly', en: 'Quarantine Medic' },
    desc: { vi: 'Sống sót hoàn tất hành trình tại bản đồ Bệnh Viện Cách Ly Khu C.', en: 'Survive and complete a run in Quarantine Hospital Ward C.' }
  },
  {
    id: 'reactor_clear',
    icon: '☢',
    name: { vi: 'Kỹ Sư Lõi Phản Ứng', en: 'Core B3 Engineer' },
    desc: { vi: 'Vượt qua Hầm Lò Phản Ứng B3 với Camera Nhiệt FLIR.', en: 'Survive Sub-Basement Reactor B3 using the FLIR Thermal Visor.' }
  },
  {
    id: 'apex_breaker',
    icon: '⚔',
    name: { vi: 'Sống Sót Tầng 10', en: 'Floor 10 Survivor' },
    desc: { vi: 'Chặn đứng Sự Kiện Đột Kích Tầng 10 (Apex Breach) mà không bị hạ gục.', en: 'Survive the Floor 10 Apex Breach lockdown climax alive.' }
  }
];

export const SHIFT_OBJECTIVES_POOL = [
  {
    id: 'rescue_5',
    mapOnly: null,
    target: 5,
    reward: 500,
    label: { vi: 'Cứu ít nhất 5 cư dân thật', en: 'Rescue at least 5 real survivors' }
  },
  {
    id: 'block_4',
    mapOnly: null,
    target: 4,
    reward: 450,
    label: { vi: 'Chặn thành công 4 thực thể', en: 'Block 4 anomalies cleanly' }
  },
  {
    id: 'streak_4',
    mapOnly: null,
    target: 4,
    reward: 400,
    label: { vi: 'Đạt chuỗi 4 lần xử lý chuẩn liên tiếp', en: 'Reach a 4x accurate decision streak' }
  },
  {
    id: 'use_tools_3',
    mapOnly: null,
    target: 3,
    reward: 350,
    label: { vi: 'Dùng đủ Gương [G], Cam Sau [C] & UV [F]', en: 'Use Mirror [G], Rear Cam [C] & UV [F]' }
  },
  {
    id: 'hospital_vent_2',
    mapOnly: 'hospital',
    target: 2,
    reward: 550,
    label: { vi: 'Bệnh Viện C: Xả Khí Lọc [X] 2 lần', en: 'Ward C: Trigger Bio-Purge [X] twice' }
  },
  {
    id: 'reactor_flir_2',
    mapOnly: 'reactor',
    target: 2,
    reward: 600,
    label: { vi: 'Hầm Lò B3: Soi Nhiệt FLIR [T] phát hiện 2 quái', en: 'Reactor B3: Spot 2 anomalies via FLIR [T]' }
  }
];

export const MAPS_CONFIG = {
  tower: {
    id: 'tower',
    icon: '🏢',
    scoreMult: 1.0,
    name: { vi: 'Tháp Chung Cư #04', en: 'Tower Block #04' },
    shortTag: { vi: 'Cổ điển • x1.0', en: 'Classic • x1.0' },
    mechanicTag: { vi: 'Tiêu chuẩn', en: 'Standard Protocol' },
    radioIntro: {
      vi: 'TRUNG TÂM ĐIỀU HÀNH — THÁP #04: Tòa nhà đã phong tỏa. Kiểm tra kỹ cư dân bằng Gương [G], Camera Sau [C], Đèn UV [F] & Loa [E]!',
      en: 'DISPATCH — TOWER #04: Lockdown active. Verify every visitor with 3D Mirror [G], Rear Cam [C], UV Lamp [F] & Intercom [E]!'
    }
  },
  hospital: {
    id: 'hospital',
    icon: '🏥',
    scoreMult: 1.25,
    name: { vi: 'Bệnh Viện Khu C', en: 'Hospital Ward C' },
    shortTag: { vi: '☣ Xả Khí [X] • x1.25', en: '☣ Bio-Purge [X] • x1.25' },
    mechanicTag: { vi: 'Độc tố O₂ & Quạt Xả Khí [X]', en: 'Bio-Spore O₂ & Vent Purge [X]' },
    radioIntro: {
      vi: 'KHU CÁCH LY Y TẾ C: Bào tử độc rò rỉ mỗi khi mở cửa! Theo dõi thanh O₂ và bấm [X] Xả Khí Lọc kịp lúc (cẩn thận tiếng gió lớn sẽ kích động Kẻ Săn Âm Thanh)!',
      en: 'HOSPITAL WARD C: Toxic spores leak whenever doors open! Watch your O₂ meter and trigger Vent Purge [X] (warning: loud fan suction enrages Sound Hunters)!'
    }
  },
  reactor: {
    id: 'reactor',
    icon: '☢',
    scoreMult: 1.4,
    name: { vi: 'Hầm Lò Phản Ứng B3', en: 'Reactor Core B3' },
    shortTag: { vi: '🌡 Nhiệt FLIR [T] • x1.40', en: '🌡 FLIR Thermal [T] • x1.40' },
    mechanicTag: { vi: 'Hơi Nóng & Camera Nhiệt [T]', en: 'Steam Bursts & FLIR Thermal [T]' },
    radioIntro: {
      vi: 'HẦM LÒ PHẢN ỨNG B3: Ống làm mát rò hơi nóng dày đặc che khuất hành lang! Bật Camera Nhiệt FLIR [T] để nhìn xuyên hơi nước — Người thật 36.8°C vàng ấm, Quái lạnh băng tím xanh hoặc sốt đỏ rực!',
      en: 'REACTOR CORE B3: Pressurized steam clouds visibility! Toggle FLIR Thermal Visor [T] to pierce steam — Real humans glow warm 36.8°C, anomalies read dead-cold violet or blazing 44°C!'
    }
  }
};

export const LORE_LOGS = [
  {
    id: 'log_01',
    unlockFloor: 45,
    code: 'TAPE-01 // FLOOR 45',
    title: { vi: 'Cuộc Sơ Tán Nửa Đêm', en: 'The Midnight Evacuation' },
    body: {
      vi: '00:14 — Các thang máy #01, #02 và #03 đều ngừng phản hồi sau khi tiếng hú phát ra từ trục hầm B1. Chỉ còn Thang #04 hoạt động. Ban quản lý ra lệnh: "Bằng mọi giá, không được mở cửa cho những kẻ không có bóng trong gương."',
      en: '00:14 — Lifts #01, #02, and #03 all went silent after a low shriek echoed up from Sub-Basement B1. Only Lift #04 remains operational. Emergency directive: "Under no circumstances admit anyone missing a reflection."'
    }
  },
  {
    id: 'log_02',
    unlockFloor: 35,
    code: 'TAPE-02 // FLOOR 35',
    title: { vi: 'Lắp Đặt Camera Phía Sau', en: 'Why We Installed Rear CCTV' },
    body: {
      vi: '00:42 — Người vận hành trước đã cho một "nhân viên văn phòng" vượt qua mọi bài kiểm tra giấy tờ, gương và đèn UV. Khi cửa thang đóng lại, camera an ninh ghi nhận khuôn mặt thứ hai mở toang ngay sau gáy hắn. Chúng tôi đã lắp gấp màn hình CAM-REAR nhìn đêm ở góc trái cabin.',
      en: '00:42 — The previous operator admitted an "office worker" who passed papers, mirror, and UV. Once the doors shut, cabin cameras captured a second jaw splitting open on the back of its head. We mounted the night-vision CAM-REAR monitor in the upper-left corner immediately.'
    }
  },
  {
    id: 'log_03',
    unlockFloor: 25,
    code: 'TAPE-03 // FLOOR 25',
    title: { vi: 'Thứ Bò Trên Trần Nhà', en: 'Something on the Ceiling' },
    body: {
      vi: '01:09 — Đội bảo trì tầng 25 báo cáo hành lang hoàn toàn trống rỗng khi cửa thang mở, chỉ nghe tiếng móng tay cào trên tấm trần thạch cao. Hai giây sau, đường dây bộ đàm đứt hẳn. Đừng bao giờ quên lia đèn pin lên phía trên.',
      en: '01:09 — Floor 25 maintenance reported an empty hallway when the doors parted, save for frantic scratching across the ceiling tiles. Two seconds later their radio died. Never forget to sweep your flashlight upward.'
    }
  },
  {
    id: 'log_04',
    unlockFloor: 15,
    code: 'TAPE-04 // FLOOR 15',
    title: { vi: 'Giao Thức Tầng Hầm B1', en: 'Sub-Basement B1 Protocol' },
    body: {
      vi: '01:38 — Hồ sơ xây dựng gốc cho thấy Tòa Tháp 50 không phải chung cư — nó được xây dựng xung quanh một hố dị thường ở tầng B1. Toàn bộ quá trình "sơ tán" này được lập trình để tìm ra Người Vận Hành có khả năng phân loại chuẩn xác nhất.',
      en: '01:38 — Original blueprints confirm Tower 50 was never mere apartments — it was built atop a containment breach at Floor B1. This entire "evacuation" is a filter designed to identify the sharpest Operator.'
    }
  },
  {
    id: 'log_05',
    unlockFloor: 5,
    code: 'TAPE-05 // FLOOR 05',
    title: { vi: 'Lời Dặn Cuối Của Phóng Viên', en: 'Reporter\'s Final Tape' },
    body: {
      vi: '02:11 — Nếu bạn nghe được băng này ở gần tầng trệt: cứu đủ từ 11 người trở lên, không bỏ rơi cư dân thật, và chứng minh bạn sử dụng thành thạo cả Gương, Đèn UV lẫn Loa đàm thoại... Thang máy sẽ không dừng ở Tầng 1 đâu.',
      en: '02:11 — If you hear this near the lobby: rescue at least 11 humans, abandon virtually no one, and prove mastery of Mirror, UV, and Intercom... The lift will not stop at Floor 1.'
    }
  },
  {
    id: 'log_06',
    unlockFloor: 0,
    code: 'TAPE-06 // CLASSIFIED B1',
    title: { vi: 'Chào Mừng Đến Ca Trực Vĩnh Viễn', en: 'Welcome to the Eternal Shift' },
    body: {
      vi: '03:00 — "Cảm ơn vì sự tận tụy của bạn, Người Vận Hành #04. Cư dân thật đã được đưa đi an toàn — còn những kẻ giả dạng hoàn hảo nhất đã được chúng tôi giữ lại để nâng cấp cho đêm mai." — Ký tên: Quản Lý Tầng B1.',
      en: '03:00 — "Thank you for your precision, Operator #04. The humans are free — and the mimics clever enough to slip past your tools have been catalogued for tomorrow night." — Signed, Director of B1.'
    }
  }
];
