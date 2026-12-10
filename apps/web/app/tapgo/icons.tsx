// Custom SVG icon set cho TapGo landing page
// Style: rounded-square, flat color bg, white icon — vui nhộn, trẻ em

export function IconLevels() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#FF9F43"/>
      {/* 3 cột bar chart tăng dần */}
      <rect x="9" y="38" width="11" height="14" rx="4" fill="white" opacity="0.65"/>
      <rect x="24.5" y="27" width="11" height="25" rx="4" fill="white" opacity="0.82"/>
      <rect x="40" y="14" width="11" height="38" rx="4" fill="white"/>
      {/* Ngôi sao trên cột cao nhất */}
      <polygon
        points="45.5,5 47.3,10.5 53.2,10.5 48.5,14.0 50.3,19.5 45.5,16.0 40.7,19.5 42.5,14.0 37.8,10.5 43.7,10.5"
        fill="#FFE594"
      />
    </svg>
  );
}

export function IconWPM() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#54A0FF"/>
      {/* Thân đồng hồ bấm giờ */}
      <circle cx="30" cy="35" r="16" stroke="white" strokeWidth="4" fill="none"/>
      {/* Cần bấm */}
      <rect x="26" y="14" width="8" height="6" rx="2" fill="white"/>
      {/* Vành trên */}
      <rect x="20" y="10" width="20" height="5" rx="2.5" fill="white"/>
      {/* Kim phút (thẳng lên) */}
      <line x1="30" y1="35" x2="30" y2="23" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
      {/* Kim giây (nghiêng phải = đang chạy) */}
      <line x1="30" y1="35" x2="40" y2="31" stroke="#FFE594" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Chấm trung tâm */}
      <circle cx="30" cy="35" r="3" fill="white"/>
    </svg>
  );
}

export function IconTrophy() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#FECA57"/>
      {/* Thân cúp */}
      <path d="M17 12 Q17 36 30 38 Q43 36 43 12 Z" fill="white"/>
      {/* Tai trái */}
      <path d="M17 16 Q8 18 9 26 Q10 32 17 32" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none"/>
      {/* Tai phải */}
      <path d="M43 16 Q52 18 51 26 Q50 32 43 32" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none"/>
      {/* Cổ cúp */}
      <rect x="25" y="37" width="10" height="9" rx="2" fill="white" opacity="0.85"/>
      {/* Đế cúp */}
      <rect x="17" y="46" width="26" height="6" rx="3" fill="white" opacity="0.9"/>
      {/* Ngôi sao trong cúp */}
      <polygon
        points="30,18 31.6,23.1 37,23.1 32.7,26.2 34.3,31.3 30,28.2 25.7,31.3 27.3,26.2 23,23.1 28.4,23.1"
        fill="#FECA57"
      />
    </svg>
  );
}

export function IconVietnamese() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#EE5A24"/>
      {/* Phím bàn phím */}
      <rect x="8" y="30" width="44" height="24" rx="7" fill="white" opacity="0.18"/>
      {/* Hàng phím trên */}
      <rect x="12" y="33" width="7" height="7" rx="2.5" fill="white" opacity="0.85"/>
      <rect x="23" y="33" width="7" height="7" rx="2.5" fill="white"/>
      <rect x="34" y="33" width="7" height="7" rx="2.5" fill="white" opacity="0.85"/>
      {/* Phím cách */}
      <rect x="12" y="44" width="36" height="7" rx="3" fill="white" opacity="0.7"/>
      {/* Ngôi sao vàng — đặc trưng cờ Việt Nam */}
      <polygon
        points="30,5 32.4,12.2 40,12.2 33.8,16.8 36.2,24 30,19.4 23.8,24 26.2,16.8 20,12.2 27.6,12.2"
        fill="#FFE594"
      />
    </svg>
  );
}

export function IconGame() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#A29BFE"/>
      {/* Thân tay cầm */}
      <path
        d="M10 28 Q8 20 16 20 L44 20 Q52 20 50 28 L47 42 Q45 50 38 48 L34 44 L26 44 L22 48 Q15 50 13 42 Z"
        fill="white"
      />
      {/* D-pad trái — thanh ngang */}
      <rect x="14" y="30" width="14" height="5" rx="2.5" fill="#A29BFE" opacity="0.7"/>
      {/* D-pad trái — thanh dọc */}
      <rect x="19" y="25" width="4" height="14" rx="2" fill="#A29BFE" opacity="0.7"/>
      {/* Nút tròn phải (A đỏ) */}
      <circle cx="42" cy="27" r="4" fill="#FF6B6B"/>
      {/* Nút tròn phải (B vàng) */}
      <circle cx="34" cy="33" r="4" fill="#FECA57"/>
      {/* Nút phải thêm (X xanh) */}
      <circle cx="42" cy="33" r="4" fill="#54A0FF"/>
      {/* Nút nhỏ giữa */}
      <rect x="27" y="28" width="6" height="4" rx="2" fill="#A29BFE" opacity="0.6"/>
    </svg>
  );
}

export function IconDevices() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#00CEC9"/>
      {/* Màn hình máy tính */}
      <rect x="7" y="10" width="38" height="28" rx="5" fill="white"/>
      {/* Màn hình bên trong */}
      <rect x="11" y="14" width="30" height="20" rx="3" fill="#00CEC9" opacity="0.25"/>
      {/* Chân màn hình */}
      <rect x="22" y="38" width="8" height="5" rx="2" fill="white" opacity="0.85"/>
      <rect x="18" y="43" width="16" height="4" rx="2" fill="white" opacity="0.75"/>
      {/* Điện thoại bên phải */}
      <rect x="44" y="22" width="12" height="20" rx="4" fill="white"/>
      <rect x="46" y="25" width="8" height="13" rx="2" fill="#00CEC9" opacity="0.3"/>
      {/* Ngôi sao trong màn hình lớn */}
      <polygon
        points="26,20 27.3,24 31.5,24 28.1,26.4 29.4,30.4 26,28 22.6,30.4 23.9,26.4 20.5,24 24.7,24"
        fill="white"
      />
    </svg>
  );
}

// ── WHY section (4 icons) ──────────────────────────────────────────────────

export function IconSpeed() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#FF6B6B"/>
      {/* Tên lửa */}
      {/* Thân */}
      <ellipse cx="30" cy="28" rx="8" ry="15" fill="white"/>
      {/* Mũi */}
      <path d="M22 24 Q30 8 38 24" fill="white" opacity="0.85"/>
      {/* Cánh trái */}
      <path d="M22 34 L12 46 L22 42 Z" fill="white" opacity="0.75"/>
      {/* Cánh phải */}
      <path d="M38 34 L48 46 L38 42 Z" fill="white" opacity="0.75"/>
      {/* Ngọn lửa */}
      <ellipse cx="30" cy="47" rx="5.5" ry="8" fill="#FFE594"/>
      <ellipse cx="30" cy="49" rx="3" ry="5" fill="#FF9F43"/>
      {/* Cửa sổ tên lửa */}
      <circle cx="30" cy="28" r="5" fill="#FF6B6B" opacity="0.6"/>
      <circle cx="30" cy="28" r="3" stroke="white" strokeWidth="1.5" fill="none"/>
    </svg>
  );
}

export function IconComfort() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#FD79A8"/>
      {/* Khuôn mặt */}
      <circle cx="30" cy="31" r="19" fill="white"/>
      {/* Mắt trái nhắm (thư giãn) */}
      <path d="M20 27 Q23 23 26 27" stroke="#FD79A8" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      {/* Mắt phải nhắm */}
      <path d="M34 27 Q37 23 40 27" stroke="#FD79A8" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      {/* Nụ cười lớn */}
      <path d="M20 35 Q30 46 40 35" stroke="#FD79A8" strokeWidth="3" strokeLinecap="round" fill="none"/>
      {/* Má hồng trái */}
      <ellipse cx="19" cy="37" rx="5" ry="3.5" fill="#FF6B6B" opacity="0.25"/>
      {/* Má hồng phải */}
      <ellipse cx="41" cy="37" rx="5" ry="3.5" fill="#FF6B6B" opacity="0.25"/>
      {/* Ngôi sao nhỏ */}
      <polygon points="10,14 11.2,17.6 15,17.6 12,19.8 13.2,23.4 10,21.2 6.8,23.4 8,19.8 5,17.6 8.8,17.6" fill="#FFE594"/>
      <polygon points="50,10 51,13 54,13 51.5,14.8 52.5,17.8 50,16 47.5,17.8 48.5,14.8 46,13 49,13" fill="#FFE594" opacity="0.8"/>
    </svg>
  );
}

export function IconStudent() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#5F27CD"/>
      {/* Mũ cử nhân — mặt trên (hình thoi) */}
      <polygon points="30,12 50,22 30,32 10,22" fill="white"/>
      {/* Dây tua rua phải */}
      <line x1="50" y1="22" x2="50" y2="34" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.8"/>
      <circle cx="50" cy="36" r="4" fill="#FFE594"/>
      {/* Vành mũ phía trước */}
      <rect x="20" y="30" width="20" height="7" rx="3.5" fill="white" opacity="0.75"/>
      {/* Đầu (hình tròn) */}
      <circle cx="30" cy="48" r="9" fill="white" opacity="0.85"/>
      {/* Mặt nhỏ dễ thương */}
      <circle cx="27" cy="47" r="1.5" fill="#5F27CD" opacity="0.6"/>
      <circle cx="33" cy="47" r="1.5" fill="#5F27CD" opacity="0.6"/>
      <path d="M26 51 Q30 54 34 51" stroke="#5F27CD" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5"/>
    </svg>
  );
}

export function IconWork() {
  return (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="60" rx="16" fill="#1DD1A1"/>
      {/* Tay xách — quai */}
      <path d="M21 20 Q21 13 30 13 Q39 13 39 20" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none"/>
      {/* Thân cặp */}
      <rect x="9" y="20" width="42" height="30" rx="7" fill="white"/>
      {/* Dải ngang giữa */}
      <rect x="9" y="32" width="42" height="5" fill="#1DD1A1" opacity="0.18"/>
      {/* Khóa cặp */}
      <rect x="24" y="28" width="12" height="10" rx="3" fill="#1DD1A1" opacity="0.7"/>
      {/* Ngôi sao trên cặp (thành tích) */}
      <polygon
        points="30,30 31.2,33.7 35.1,33.7 32,36 33.2,39.7 30,37.4 26.8,39.7 28,36 24.9,33.7 28.8,33.7"
        fill="white"
      />
    </svg>
  );
}
