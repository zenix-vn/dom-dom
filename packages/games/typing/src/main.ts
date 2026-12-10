import { getPlayerId, getNickname, hasSession, loginOrRegister, submitScore, fetchLeaderboard } from "./sb";

/**
 * Game "Luyện gõ phím" — Đồi Đom Đóm.
 *
 * Chế độ: bấm giờ 60 giây, gõ càng nhiều càng tốt. Giữ chuỗi streak (combo)
 * để nhân điểm. Có WPM, độ chính xác, bảng xếp hạng (localStorage) và streak.
 *
 * Cấp 1–2: chữ cái / từ tiếng Anh.  Cấp 3: câu tiếng Anh.
 * Cấp 4: từ tiếng Việt.  Cấp 5: câu / tục ngữ tiếng Việt.
 *
 * Dùng <input> (an toàn với bộ gõ IME tiếng Việt). Chạy độc lập, đồng thời
 * báo kết quả về host qua @domdom/game-sdk khi được nhúng trong app.
 */
import { connectToHost, type HostConnection } from "@domdom/game-sdk/client";

// ---------- Dữ liệu cấp độ ----------
interface Level {
  id: number;
  name: string;
  desc: string;
  icon: string;
  tint: [string, string]; // gradient nền cho ô icon (kiểu app-icon iOS)
  tag: string;
  bank: string[];
  lang: "en" | "vi"; // en: tắt bộ gõ; vi: bật bộ gõ
}
type SessionMode = "practice" | "game" | "challenge";
interface ModeOption {
  key: SessionMode;
  title: string;
  desc: string;
  icon: string;
  tint: [string, string];
}
const MODE_OPTIONS: ModeOption[] = [
  { key: "practice", title: "Tập gõ", desc: "Không cần bấm giờ, hãy gõ thật nhiều và đúng cách.", icon: "✍️", tint: ["#6EE7A8", "#30D158"] },
  { key: "game", title: "Game", desc: "6 trò gõ phím vui: bắt đom đóm, sao băng, trí nhớ phím…", icon: "✨", tint: ["#FFB23E", "#FF7A00"] },
  { key: "challenge", title: "Thử thách", desc: "Đua tốc độ trong 60 giây để chạm kỷ lục mới.", icon: "⏱️", tint: ["#7C5CFF", "#5E5CE6"] },
];

// ---------- Bộ icon kiểu iOS 26 ----------
// Glyph nét trắng (kiểu SF Symbols) đặt trên ô gradient bóng kính.
const stroke = (p: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS = {
  // Ngón trỏ chỉ lên (đặt tay lên gờ F & J)
  finger: stroke(
    `<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M12 11.5V9a1.5 1.5 0 0 1 3 0v2.5"/><path d="M15 11.5v-.5a1.5 1.5 0 0 1 3 0V15a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-3.9-1.9l-2.2-2.8a1.6 1.6 0 0 1 2.4-2.1L9 14"/>`
  ),
  // Bàn phím
  keyboard: stroke(
    `<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="M6 8h.01"/><path d="M10 8h.01"/><path d="M14 8h.01"/><path d="M18 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M7 16h10"/>`
  ),
  // Mảnh ghép (jigsaw)
  puzzle:
    `<svg viewBox="0 0 24 24" fill="#fff"><path d="M20.5 11H19V7a2 2 0 0 0-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4a2 2 0 0 0-2 2v3.8h1.5a2.2 2.2 0 1 1 0 4.4H2V19a2 2 0 0 0 2 2h3.8v-1.5a2.2 2.2 0 1 1 4.4 0V21H17a2 2 0 0 0 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z"/></svg>`,
  // Chữ A (mở rộng bàn phím / chữ cái)
  letterA: stroke(`<path d="M5 19 12 4l7 15"/><path d="M7.6 14h8.8"/>`),
  // Bong bóng chat (cụm từ & câu)
  bubble: stroke(
    `<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4 4V6.5A2.5 2.5 0 0 1 6.5 4h12A2.5 2.5 0 0 1 21 6.5Z"/><path d="M8 9.5h8"/><path d="M8 13h5"/>`
  ),
  // Ngôi sao (cờ Việt Nam)
  star:
    `<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2.6l2.74 5.55 6.13.89-4.43 4.32 1.05 6.1L12 16.7l-5.49 2.88 1.05-6.1-4.43-4.32 6.13-.89z"/></svg>`,
  // Cuộn giấy (câu & tục ngữ)
  scroll: stroke(
    `<path d="M8 4h9a2 2 0 0 1 2 2v11"/><path d="M10 8h6"/><path d="M10 12h4"/><path d="M6 4a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1h3"/><path d="M8 4v13a2.5 2.5 0 0 0 2.5 2.5H18a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1h-8.5"/>`
  ),
  // Tia chớp (mức nâng cao, tốc độ)
  bolt: `<svg viewBox="0 0 24 24" fill="#fff"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>`,
};

// Icon "phím" cho thẻ cấp luyện ngón (hiện chính các phím sắp học, kiểu TypingClub).
const keyCap = (label: string) => {
  const fs = label.length > 3 ? 13 : label.length > 2 ? 15 : 17;
  return `<span style="font-family:'Baloo 2',system-ui;font-weight:800;font-size:${fs}px;color:#fff;letter-spacing:.8px;text-shadow:0 1px 2px rgba(0,0,0,.35)">${label}</span>`;
};

// ===== Lộ trình "Tập gõ" kiểu Typing Master / TypingClub =====
// Mỗi cấp THÊM một cặp/nhóm phím mới: luyện riêng → trộn → ghép với phím đã học.
// --- Hàng cơ sở: thêm từng cặp ngón ---
const L_FJ = ["f", "j", "ff", "jj", "fj", "jf", "fjf", "jfj", "ffjj", "jjff", "fj fj", "jf jf", "fjfj", "jfjf"];
const L_DK = ["d", "k", "dd", "kk", "dk", "kd", "dkd", "kdk", "fjdk", "dkfj", "dk dk", "kd kd", "ddkk", "kddk"];
const L_SL = ["s", "l", "sl", "ls", "ss", "ll", "sls", "lsl", "sldk", "fjsl", "sl sl", "ls ls", "slls", "lkjs"];
const L_AS = ["a", ";", "a;", ";a", "aa", "asdf", "jkl;", "a;sl", "sla;", "asdf jkl;", "fa j;", "a; a;", "sad", "ask"];
const L_GH = ["g", "h", "gh", "hg", "gg", "hh", "fgh", "jhg", "asdfg", "hjkl;", "gh fj", "gh gh", "hash", "gash"];
const L_HOME = ["as", "df", "jk", "l;", "gh", "sa", "fd", "kj", ";l", "hg", "asdf", "jkl;", "asdfg", "hjkl;", "fjfj", "ghgh"];
const L_HWORDS = ["dad", "sad", "ask", "add", "all", "fall", "gas", "lad", "hall", "lass", "salad", "glad", "flask", "dash", "hash", "shall", "flag", "gaff"];
// --- Hàng trên ---
const L_EI = ["e", "i", "ei", "ie", "ded", "kik", "die", "kid", "did", "desk", "like", "side", "kids", "field", "life", "idea"];
const L_RU = ["r", "u", "ru", "ur", "fjru", "fur", "rug", "rude", "user", "fire", "sure", "ruler", "drug", "hair", "dear", "fruit"];
const L_TY = ["t", "y", "ty", "yt", "try", "stay", "they", "duty", "yield", "yes", "get", "that", "easy", "gift", "tidy", "dirty"];
const L_WO = ["w", "o", "wo", "ow", "who", "how", "low", "slow", "wood", "word", "work", "world", "yellow", "follow", "grow", "show"];
const L_QP = ["q", "p", "qp", "pq", "play", "paper", "apple", "happy", "quiet", "quote", "equip", "party", "pretty", "puppy", "stop", "type"];
const L_TOP = ["water", "power", "quiet", "quote", "paper", "happy", "report", "prefer", "poetry", "figure", "yogurt", "upgrade", "airport", "type fast", "great work"];
// --- Hàng dưới ---
const L_VN = ["v", "n", "vn", "nv", "van", "never", "seven", "given", "river", "liver", "invent", "drive", "event", "oven", "vain", "none"];
const L_CM = ["c", "m", "cm", "mc", "cat", "come", "make", "cream", "mice", "music", "comic", "camp", "much", "name", "game", "time"];
const L_XB = ["x", "b", "xb", "bx", "box", "fix", "six", "exam", "big", "table", "baby", "brave", "object", "club", "jumbo", "number"];
const L_ZP = ["z", "zoo", "zip", "size", "zero", "lazy", "pizza", "dozen", "yes, no.", "a. b. c.", "stop.", "up/down", "cats, dogs.", "ok, go."];
const L_BOTTOM = ["the big box", "my name is", "come and play", "never give up", "music is fun", "a busy bee", "quick brown fox", "we can do it", "time to read", "seven zebras", "jump over it", "city park"];

const EN_WORDS = [
  "cat", "dog", "sun", "moon", "star", "book", "tree", "fish", "bird", "milk",
  "play", "jump", "run", "read", "blue", "red", "green", "happy", "smile", "light",
  "apple", "water", "house", "school", "friend", "music", "color", "dream", "cloud", "river",
];
const EN_PHRASES = [
  "good morning", "thank you", "how are you", "i love books", "have a nice day",
  "see you soon", "let us play", "practice every day", "never give up", "keep learning",
  "the quick brown fox", "a little light", "time to study", "well done", "you can do it",
];
const VI_WORDS = [
  "đom đóm", "ánh sáng", "bầu trời", "ngôi sao", "mặt trời", "buổi tối", "con mèo",
  "quả táo", "học tập", "vui vẻ", "chăm chỉ", "tiếng việt", "trường học", "bạn bè",
  "gia đình", "yêu thương", "núi rừng", "biển cả", "mùa xuân", "nắng vàng",
  "cây xanh", "dòng sông", "đường phố", "ước mơ", "siêng năng", "lễ phép",
];
const VI_PHRASES = [
  "Học, học nữa, học mãi.",
  "Có công mài sắt, có ngày nên kim.",
  "Đom đóm bay trong đêm tối.",
  "Mỗi ngày học một điều hay.",
  "Gõ phím nhanh, học thật giỏi.",
  "Ánh sáng nhỏ soi đường tương lai.",
  "Chăm chỉ hôm nay, giỏi giang mai sau.",
  "Bầu trời đêm đầy những vì sao.",
  "Đi một ngày đàng, học một sàng khôn.",
  "Tốt gỗ hơn tốt nước sơn.",
  "Yêu trường, yêu lớp, yêu thầy cô.",
  "Một con ngựa đau, cả tàu bỏ cỏ.",
];

// ===== Nội dung khó cho mode "Thử thách" (đua tốc độ) =====
const EN_SENTENCES = [
  "the sun is bright and warm today",
  "i like to read good books at night",
  "we play fun games after school",
  "my friends are very kind to me",
  "reading every day makes us smarter",
  "practice a little and you will improve",
  "never stop learning brand new things",
  "a curious mind always loves to learn",
  "every morning is a brand new chance",
  "be kind to others and work very hard",
];
const EN_ADVANCED = [
  "The quick brown fox jumps over the lazy dog.",
  "Pack my box with five dozen liquor jugs.",
  "She sells 7 seashells by the sunny seashore.",
  "Hello, World! Let's type as fast as we can.",
  "Practice 20 minutes every single day, okay?",
  "Knowledge is power; reading is the key.",
  "Type 100 words per minute one day!",
  "Mr. Fox ran 3 miles around the green park.",
];
const VI_SENTENCES = [
  "Mỗi ngày đến trường là một ngày vui.",
  "Em yêu quê hương đất nước Việt Nam.",
  "Chăm chỉ học hành sẽ gặt hái thành công.",
  "Bạn bè cùng nhau chia sẻ niềm vui nỗi buồn.",
  "Đọc sách mỗi ngày giúp ta hiểu biết hơn.",
  "Hãy luôn lễ phép với ông bà cha mẹ thầy cô.",
  "Mùa thu lá vàng rơi đầy sân trường em.",
  "Con chăm ngoan thì cha mẹ luôn vui lòng.",
];
const VI_ADVANCED = [
  "Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.",
  "Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.",
  "Ăn quả nhớ kẻ trồng cây, ăn khoai nhớ kẻ cho dây mà trồng.",
  "Lá lành đùm lá rách, thương người như thể thương thân.",
  "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.",
  "Đi khắp thế gian không ai tốt bằng mẹ, gánh nặng cuộc đời không ai khổ bằng cha.",
  "Học là hạt giống của kiến thức, kiến thức là hạt giống của hạnh phúc.",
];

const LEVELS: Level[] = [
  // Hàng cơ sở — thêm từng cặp ngón
  { id: 1, name: "Phím F & J", desc: "Hai ngón trỏ — gờ nổi", icon: keyCap("F J"), tint: ["#FFB23E", "#FF7A00"], tag: "Cấp 1", bank: L_FJ, lang: "en" },
  { id: 2, name: "Phím D & K", desc: "Hai ngón giữa", icon: keyCap("D K"), tint: ["#FFC24D", "#FF8A0A"], tag: "Cấp 2", bank: L_DK, lang: "en" },
  { id: 3, name: "Phím S & L", desc: "Hai ngón áp út", icon: keyCap("S L"), tint: ["#FFCB5C", "#FF9A1F"], tag: "Cấp 3", bank: L_SL, lang: "en" },
  { id: 4, name: "Phím A & ;", desc: "Hai ngón út", icon: keyCap("A ;"), tint: ["#FFA53E", "#FF6A00"], tag: "Cấp 4", bank: L_AS, lang: "en" },
  { id: 5, name: "Phím G & H", desc: "Ngón trỏ với vào trong", icon: keyCap("G H"), tint: ["#FFB84D", "#FF820A"], tag: "Cấp 5", bank: L_GH, lang: "en" },
  { id: 6, name: "Hàng cơ sở", desc: "Ôn 10 phím a s d f g h j k l ;", icon: keyCap("ASDF"), tint: ["#FFD23D", "#F59E0B"], tag: "Cấp 6", bank: L_HOME, lang: "en" },
  { id: 7, name: "Từ hàng cơ sở", desc: "Ghép chữ ở hàng cơ sở", icon: ICONS.puzzle, tint: ["#6EE7A8", "#30D158"], tag: "Cấp 7", bank: L_HWORDS, lang: "en" },
  // Hàng trên
  { id: 8, name: "Phím E & I", desc: "Hàng trên — ngón giữa", icon: keyCap("E I"), tint: ["#5AC8FA", "#0A84FF"], tag: "Cấp 8", bank: L_EI, lang: "en" },
  { id: 9, name: "Phím R & U", desc: "Hàng trên — ngón trỏ", icon: keyCap("R U"), tint: ["#64C8FF", "#1E8FFF"], tag: "Cấp 9", bank: L_RU, lang: "en" },
  { id: 10, name: "Phím T & Y", desc: "Hàng trên — ngón trỏ với", icon: keyCap("T Y"), tint: ["#74B4FF", "#2E6CFF"], tag: "Cấp 10", bank: L_TY, lang: "en" },
  { id: 11, name: "Phím W & O", desc: "Hàng trên — ngón áp út", icon: keyCap("W O"), tint: ["#5AB0FA", "#0A6CFF"], tag: "Cấp 11", bank: L_WO, lang: "en" },
  { id: 12, name: "Phím Q & P", desc: "Hàng trên — ngón út", icon: keyCap("Q P"), tint: ["#7AA8FF", "#3A6CFF"], tag: "Cấp 12", bank: L_QP, lang: "en" },
  { id: 13, name: "Hàng trên", desc: "Ôn hàng trên + từ", icon: keyCap("QWER"), tint: ["#5E9CFF", "#2A5CF0"], tag: "Cấp 13", bank: L_TOP, lang: "en" },
  // Hàng dưới
  { id: 14, name: "Phím V & N", desc: "Hàng dưới — ngón trỏ", icon: keyCap("V N"), tint: ["#6EE7A8", "#30D158"], tag: "Cấp 14", bank: L_VN, lang: "en" },
  { id: 15, name: "Phím C & M", desc: "Hàng dưới — giữa & trỏ", icon: keyCap("C M"), tint: ["#7CE6A0", "#2EC95A"], tag: "Cấp 15", bank: L_CM, lang: "en" },
  { id: 16, name: "Phím X & B", desc: "Hàng dưới — áp út & trỏ", icon: keyCap("X B"), tint: ["#8AE89C", "#34D158"], tag: "Cấp 16", bank: L_XB, lang: "en" },
  { id: 17, name: "Phím Z và dấu , . /", desc: "Hàng dưới — ngón út & dấu", icon: keyCap("Z ."), tint: ["#6EE0B0", "#28C76F"], tag: "Cấp 17", bank: L_ZP, lang: "en" },
  { id: 18, name: "Hàng dưới", desc: "Ôn cả bàn phím", icon: keyCap("ZXCV"), tint: ["#5CD89A", "#22B85E"], tag: "Cấp 18", bank: L_BOTTOM, lang: "en" },
  // Ứng dụng
  { id: 19, name: "Từ tiếng Anh", desc: "Từ thông dụng, cả bàn phím", icon: ICONS.letterA, tint: ["#FF6B6B", "#FF3B30"], tag: "Cấp 19", bank: EN_WORDS, lang: "en" },
  { id: 20, name: "Câu tiếng Anh", desc: "Cụm từ & câu ngắn", icon: ICONS.bubble, tint: ["#BF7CFF", "#5E5CE6"], tag: "Cấp 20", bank: EN_PHRASES, lang: "en" },
  { id: 21, name: "Từ tiếng Việt", desc: "Có dấu — bật bộ gõ", icon: ICONS.star, tint: ["#FF453A", "#D70015"], tag: "Cấp 21", bank: VI_WORDS, lang: "vi" },
  { id: 22, name: "Câu & tục ngữ", desc: "Tiếng Việt nâng cao", icon: ICONS.scroll, tint: ["#E7C68A", "#C9962F"], tag: "Cấp 22", bank: VI_PHRASES, lang: "vi" },
];

// Mode "Thử thách": KHÔNG có bài luyện ngón — chỉ đua gõ chữ thật, khó tăng dần.
const CHALLENGE_LEVELS: Level[] = [
  // Tiếng Anh
  { id: 101, name: "Từ tiếng Anh", desc: "Từ thông dụng — khởi động", icon: ICONS.letterA, tint: ["#5AC8FA", "#0A84FF"], tag: "Anh · Từ", bank: EN_WORDS, lang: "en" },
  { id: 102, name: "Câu tiếng Anh", desc: "Cụm từ & câu ngắn", icon: ICONS.bubble, tint: ["#64B5FF", "#1E6CFF"], tag: "Anh · Câu", bank: EN_PHRASES, lang: "en" },
  { id: 103, name: "Câu dài tiếng Anh", desc: "Câu trọn vẹn, dài hơn", icon: ICONS.bubble, tint: ["#7C8CFF", "#4338F0"], tag: "Anh · Dài", bank: EN_SENTENCES, lang: "en" },
  { id: 104, name: "Tiếng Anh nâng cao", desc: "Chữ hoa, dấu câu & số", icon: ICONS.bolt, tint: ["#9B7CFF", "#5E2CE6"], tag: "Anh · Khó", bank: EN_ADVANCED, lang: "en" },
  // Tiếng Việt
  { id: 105, name: "Từ tiếng Việt", desc: "Có dấu — bật bộ gõ", icon: ICONS.star, tint: ["#FFB23E", "#FF7A00"], tag: "Việt · Từ", bank: VI_WORDS, lang: "vi" },
  { id: 106, name: "Câu tiếng Việt", desc: "Câu ngắn quen thuộc", icon: ICONS.scroll, tint: ["#FF9F5A", "#FF5E2C"], tag: "Việt · Câu", bank: VI_SENTENCES, lang: "vi" },
  { id: 107, name: "Tục ngữ & ca dao", desc: "Câu nhiều vế, có dấu phẩy", icon: ICONS.scroll, tint: ["#FF7A6B", "#E0322B"], tag: "Việt · Dài", bank: VI_PHRASES, lang: "vi" },
  { id: 108, name: "Tiếng Việt nâng cao", desc: "Câu dài & ca dao khó", icon: ICONS.bolt, tint: ["#FF5DA2", "#C9106A"], tag: "Việt · Khó", bank: VI_ADVANCED, lang: "vi" },
];

const SEEN_GUIDE_KEY = "domdom_typing_seen_guide";
const SEEN_TIPS_KEY = "domdom_typing_seen_tips"; // popup mẹo gõ chỉ hiện lần đầu
const COMPLETED_KEY = "domdom_typing_completed_v1";

function getCompletedLevels(): Set<number> {
  try { return new Set(JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]") as number[]); }
  catch { return new Set(); }
}
function markLevelCompleted(id: number) {
  const s = getCompletedLevels();
  if (s.has(id)) return;
  s.add(id);
  localStorage.setItem(COMPLETED_KEY, JSON.stringify([...s]));
}
function isLevelUnlocked(id: number): boolean {
  if (id <= 5) return true;
  return getCompletedLevels().has(id - 1);
}
function imeText(lang: "en" | "vi") {
  return lang === "vi"
    ? "<b>BẬT</b> bộ gõ tiếng Việt (Telex/VNI) để gõ dấu."
    : "<b>TẮT</b> bộ gõ tiếng Việt — chỉ gõ chữ cái Latin.";
}
const IME_STAR =
  `<svg class="ime-star" viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.5l-5.8 3.0 1.1-6.47L2.6 9.45l6.5-.95z" fill="#FFD23D" stroke="#E8A100" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

const ROUND_SECONDS = 60;
const LB_KEY = "domdom_typing_lb_v1";
const NAME_KEY = "domdom_typing_name";

// ---------- Tiện ích DOM ----------
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const screens = ["start", "levels", "game", "lb", "guide"] as const;
function show(name: (typeof screens)[number]) {
  for (const s of screens) $(`screen-${s}`).classList.toggle("hide", s !== name);
}
function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]!; }

// ---------- Âm thanh (WebAudio nhỏ gọn) ----------
let muted = false;
let actx: AudioContext | null = null;
function beep(freq: number, dur = 0.06, type: OscillatorType = "sine", vol = 0.05) {
  if (muted) return;
  try {
    actx ??= new AudioContext();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g).connect(actx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.stop(actx.currentTime + dur);
  } catch { /* ignore */ }
}

// ---------- Bảng xếp hạng ----------
type LbMode = "total" | "best" | "acc";
const LB2_KEY = "domdom_typing_lb_v2";
let lbMode: LbMode = "total";
interface Player {
  name: string; plays: number; total: number;
  best: number; bestWpm: number; bestAcc: number; bestStreak: number; date: number;
}
const nkey = (s: string) => s.trim().toLowerCase();

function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(LB2_KEY);
    if (raw) return JSON.parse(raw) as Player[];
  } catch { /* ignore */ }
  // Di trú dữ liệu cũ (v1: mỗi lượt 1 dòng) → gộp theo tên.
  try {
    const old = JSON.parse(localStorage.getItem(LB_KEY) || "[]") as Array<{ name?: string; score?: number; wpm?: number; acc?: number; date?: number }>;
    const map = new Map<string, Player>();
    for (const e of old) {
      const k = nkey(e.name || "Bé Đom");
      const p = map.get(k) || { name: e.name || "Bé Đom", plays: 0, total: 0, best: 0, bestWpm: 0, bestAcc: 0, bestStreak: 0, date: 0 };
      p.plays++; p.total += e.score || 0; p.best = Math.max(p.best, e.score || 0);
      p.bestWpm = Math.max(p.bestWpm, e.wpm || 0); p.bestAcc = Math.max(p.bestAcc, e.acc || 0);
      p.date = Math.max(p.date, e.date || 0);
      map.set(k, p);
    }
    const players = [...map.values()];
    if (players.length) savePlayers(players);
    return players;
  } catch { return []; }
}
function savePlayers(list: Player[]) { localStorage.setItem(LB2_KEY, JSON.stringify(list.slice(0, 100))); }

function recordPlay(r: { name: string; score: number; wpm: number; acc: number; streak: number }): Player {
  const players = loadPlayers();
  const k = nkey(r.name);
  let p = players.find((x) => nkey(x.name) === k);
  if (!p) { p = { name: r.name, plays: 0, total: 0, best: 0, bestWpm: 0, bestAcc: 0, bestStreak: 0, date: 0 }; players.push(p); }
  p.name = r.name; // cập nhật cách viết mới nhất
  p.plays++; p.total += r.score;
  p.best = Math.max(p.best, r.score);
  p.bestWpm = Math.max(p.bestWpm, r.wpm);
  p.bestAcc = Math.max(p.bestAcc, r.acc);
  p.bestStreak = Math.max(p.bestStreak, r.streak);
  p.date = Date.now();
  savePlayers(players);
  return p;
}

function sortVal(p: Player, m: LbMode) { return m === "total" ? p.total : m === "best" ? p.best : p.bestAcc; }
async function renderLb(container: HTMLElement) {
  container.innerHTML = `<div class="loading">⏳ Đang tải bảng xếp hạng…</div>`;
  const rows = await fetchLeaderboard();
  const myNick = getNickname();
  if (!rows.length) {
    container.innerHTML = `<div class="empty">Chưa có ai. Hãy là người đầu tiên! 🚀</div>`;
    return;
  }
  const rowsHtml = rows.slice(0, 20).map((r, i) => {
    const me = r.nickname === myNick ? ` class="me"` : "";
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`;
    return `<tr${me}><td class="rank">${medal}</td><td>${escapeHtml(r.nickname)}</td>`
      + `<td class="num hi">${r.best_wpm}</td><td class="num">${r.best_acc}%</td>`
      + `<td class="num">${r.plays}</td></tr>`;
  }).join("");
  container.innerHTML = `<table class="lb"><thead><tr>`
    + `<th class="rank">#</th><th>Người chơi</th>`
    + `<th class="num hi">WPM</th><th class="num">Chính xác</th><th class="num">Lượt</th>`
    + `</tr></thead><tbody>${rowsHtml}</tbody></table>`;
}
function escapeHtml(s: string) { return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)); }

// ---------- Hiệu ứng đom đóm nền + pháo giấy ----------
function startFireflies() {
  const cv = $("fireflies") as HTMLCanvasElement;
  const ctx = cv.getContext("2d")!;
  let w = 0, h = 0;
  const dots = Array.from({ length: 95 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.6, p: Math.random() * Math.PI * 2, s: Math.random() * 0.4 + 0.1, white: Math.random() < 0.68 }));
  function resize() { w = cv.width = innerWidth; h = cv.height = innerHeight; }
  resize(); addEventListener("resize", resize);
  function frame(t: number) {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const a = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t / 600 + d.p));
      const x = (d.x + Math.sin(t / 3000 + d.p) * 0.02) * w;
      const y = ((d.y + (t / 1000) * d.s * 0.006) % 1) * h;
      ctx.beginPath(); ctx.arc(x, y, d.r, 0, 7);
      if (d.white) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.shadowColor = "rgba(255,255,255,.75)"; ctx.shadowBlur = 4; }
      else { ctx.fillStyle = `rgba(255,224,120,${a})`; ctx.shadowColor = "rgba(255,210,90,.9)"; ctx.shadowBlur = 9; }
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function confetti() {
  const cv = $("fireflies") as HTMLCanvasElement;
  const ctx = cv.getContext("2d")!;
  const colors = ["#ffd23d", "#34e07f", "#ff5d6c", "#6aa3ff", "#fff"];
  const parts = Array.from({ length: 80 }, () => ({ x: innerWidth / 2, y: innerHeight / 2, vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.9) * 12, c: rand(colors), life: 60 }));
  let n = 90;
  (function runFx() {
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.life--; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 5, 5); }
    if (n-- > 0) requestAnimationFrame(runFx);
  })();
}

// ---------- Bàn phím ảo + hướng dẫn ngón tay ----------
// f = nhóm ngón (màu): p=út, r=áp út, m=giữa, i=trỏ, t=cái. Hai bàn tay dùng chung màu.
type Finger = "p" | "r" | "m" | "i" | "t";
const FCLASS: Record<Finger, string> = { p: "f-pink", r: "f-amber", m: "f-green", i: "f-blue", t: "f-grey" };
const FCOLOR: Record<Finger, string> = { p: "#f3a6c4", r: "#f6c66a", m: "#86d99a", i: "#8fbcff", t: "#b6c0dc" };

// Phím vật lý → (bàn tay, ngón) để làm sáng đúng ngón trên hình bàn tay.
const KEY_INFO: Record<string, [("l" | "r"), Finger]> = {
  "`": ["l", "p"], "1": ["l", "p"], "2": ["l", "r"], "3": ["l", "m"], "4": ["l", "i"], "5": ["l", "i"],
  "6": ["r", "i"], "7": ["r", "i"], "8": ["r", "m"], "9": ["r", "r"], "0": ["r", "p"], "-": ["r", "p"], "=": ["r", "p"],
  q: ["l", "p"], w: ["l", "r"], e: ["l", "m"], r: ["l", "i"], t: ["l", "i"],
  y: ["r", "i"], u: ["r", "i"], i: ["r", "m"], o: ["r", "r"], p: ["r", "p"], "[": ["r", "p"], "]": ["r", "p"],
  a: ["l", "p"], s: ["l", "r"], d: ["l", "m"], f: ["l", "i"], g: ["l", "i"],
  h: ["r", "i"], j: ["r", "i"], k: ["r", "m"], l: ["r", "r"], ";": ["r", "p"], "'": ["r", "p"],
  z: ["l", "p"], x: ["l", "r"], c: ["l", "m"], v: ["l", "i"], b: ["l", "i"],
  n: ["r", "i"], m: ["r", "i"], ",": ["r", "m"], ".": ["r", "r"], "/": ["r", "p"],
  space: ["l", "t"],
};

// Vị trí đầu mỗi ngón trên ảnh bàn tay (theo % của ảnh) — đo từ ban-tay.png.
const FINGER_POS: Record<string, [number, number]> = {
  lp: [5.0, 28.5], rp: [95.0, 28.3],
  lr: [14.5, 10.8], rr: [85.2, 11.0],
  lm: [26.7, 4.8], rm: [72.8, 5.1],
  li: [39.1, 14.3], ri: [60.4, 13.9],
  lt: [40.9, 46.3], rt: [59.0, 46.1],
};

// Đốm sáng lớn di chuyển tới đầu ngón tay cần gõ tiếp theo.
function highlightFinger(key: string) {
  const glow = document.getElementById("fingerGlow");
  if (!glow) return;
  let pos: [number, number] | undefined;
  if (key === "space") pos = [50, 46.2];               // ngón cái → giữa hai ngón cái
  else { const info = KEY_INFO[key]; if (info) pos = FINGER_POS[`${info[0]}${info[1]}`]; }
  if (!pos) { glow.classList.remove("on"); return; }
  glow.style.left = `${pos[0]}%`;
  glow.style.top = `${pos[1]}%`;
  glow.classList.add("on");
}
interface Key { k: string; label?: string; f: Finger; wide?: boolean; home?: boolean; }
const KB_ROWS: Key[][] = [
  [["`","p"],["1","p"],["2","r"],["3","m"],["4","i"],["5","i"],["6","i"],["7","i"],["8","m"],["9","r"],["0","p"],["-","p"],["=","p"]].map(([k, f]) => ({ k: k as string, f: f as Finger })),
  [["q","p"],["w","r"],["e","m"],["r","i"],["t","i"],["y","i"],["u","i"],["i","m"],["o","r"],["p","p"],["[","p"],["]","p"]].map(([k, f]) => ({ k: k as string, f: f as Finger })),
  [["a","p"],["s","r"],["d","m"],["f","i"],["g","i"],["h","i"],["j","i"],["k","m"],["l","r"],[";","p"],["'","p"]].map(([k, f]) => ({ k: k as string, f: f as Finger, home: k === "f" || k === "j" })),
  [["z","p"],["x","r"],["c","m"],["v","i"],["b","i"],["n","i"],["m","i"],[",","m"],[".","r"],["/","p"]].map(([k, f]) => ({ k: k as string, f: f as Finger })),
  [{ k: " ", label: "space", f: "t", wide: true }],
];

function buildKeyboard() {
  const root = $("keyboard");
  root.innerHTML = KB_ROWS.map((row) =>
    `<div class="krow">${row.map((key) => {
      const cls = ["key", FCLASS[key.f]];
      if (key.k === " ") cls.push("space");
      if (key.home) cls.push("home");
      return `<div class="${cls.join(" ")}" data-k="${key.k === " " ? "space" : escapeHtml(key.k)}">${key.label ?? escapeHtml(key.k)}</div>`;
    }).join("")}</div>`
  ).join("");
}

/** Quy về phím vật lý: thường hoá, bỏ dấu, đ→d (để gợi ý phím bắt đầu cho Telex). */
function baseKey(ch: string): string {
  if (ch === " ") return "space";
  let c = ch.toLowerCase();
  if (c === "đ") return "d";
  c = c.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return c;
}

function highlightNextKey() {
  const root = $("keyboard");
  root.querySelectorAll(".key.next").forEach((el) => el.classList.remove("next"));
  if (!run) return;
  const typed = ($("typebox") as HTMLInputElement).value;
  const next = run.target[typed.length];
  if (next === undefined) return;
  const key = baseKey(next);
  root.querySelector(`.key[data-k="${key === '"' ? "" : key}"]`)?.classList.add("next");
  highlightFinger(key);
}

// ---------- Trạng thái ván chơi ----------
interface Run {
  level: Level;
  score: number;
  combo: number;
  bestCombo: number;
  correctChars: number;
  errorChars: number;
  target: string;
  hadError: boolean;
  prevMismatch: boolean;
  timeLeft: number;
  timer: number;
  active: boolean;
  completedWords: number;
  caughtFlies: number;
  lives: number;
  startedAt: number;
}
let run: Run | null = null;
let currentMode: SessionMode = "challenge";
let activeLevels: Level[] = LEVELS; // danh sách cấp của lần chơi hiện tại (Tập gõ vs Thử thách)
const GAME_LIVES = 3;
let gameTimer = 0;              // interval sinh vật thể bay
const gameLetters = new Set<string>(); // các chữ đang bay (đảm bảo không trùng)
const usedWords = new Set<string>();   // các từ đang rơi (trò Mưa từ)
type GameId = "firefly" | "meteor" | "bubble" | "words" | "reaction" | "memory";
let currentGame: GameId = "firefly";
let gxShowTimer = 0;            // timer nhấp nháy chuỗi (trò Trí nhớ)
interface Gx { seq: string[]; idx: number; round: number; phase: "show" | "input"; reactKey: string; reactStart: number; lastReact: number; }
let gx: Gx = { seq: [], idx: 0, round: 0, phase: "input", reactKey: "", reactStart: 0, lastReact: 0 };
function resetGx() { gx = { seq: [], idx: 0, round: 0, phase: "input", reactKey: "", reactStart: 0, lastReact: 0 }; }
let host: HostConnection | null = null;
let pendingResult: { score: number; wpm: number; acc: number; level: number; levelName: string; streak: number } | null = null;

function multiplier(combo: number) { return Math.min(1 + Math.floor(combo / 5) * 0.25, 4); }

// ====== Mode "Game": 6 trò gõ phím ======
interface GameDef { id: GameId; name: string; desc: string; emoji: string; tint: [string, string]; tag: string; }
const GAMES: GameDef[] = [
  { id: "firefly",  name: "Bắt đom đóm",   desc: "Chữ bay lên — gõ đúng để bắt",          emoji: "✨", tint: ["#FFB23E", "#FF7A00"], tag: "3 mạng" },
  { id: "meteor",   name: "Sao băng",       desc: "Chữ rơi xuống — gõ trước khi chạm đất", emoji: "☄️", tint: ["#FF6B6B", "#FF3B30"], tag: "3 mạng" },
  { id: "bubble",   name: "Bong bóng",      desc: "Thong thả chọc nổ bong bóng chữ",       emoji: "🫧", tint: ["#5AC8FA", "#0A84FF"], tag: "Thư giãn" },
  { id: "words",    name: "Mưa từ",         desc: "Gõ trọn từ đang rơi thấp nhất",         emoji: "🌧️", tint: ["#7C5CFF", "#5E5CE6"], tag: "3 mạng" },
  { id: "reaction", name: "Gõ chớp nhoáng", desc: "Phím nào sáng, gõ thật nhanh",          emoji: "⚡", tint: ["#FFD23D", "#F59E0B"], tag: "Phản xạ" },
  { id: "memory",   name: "Trí nhớ phím",   desc: "Nhớ rồi gõ lại chuỗi phím",             emoji: "🧠", tint: ["#34E07F", "#16A34A"], tag: "3 mạng" },
];
const isMover = (g: GameId) => g === "firefly" || g === "meteor" || g === "bubble" || g === "words";

interface MoverCfg { dir: "up" | "down"; cls: string; baseDur: number; minDur: number; durScale: number; spawnMs: number; maxOnField: number; lives: number | null; drift: boolean; words: boolean; }
const MOVER: Record<string, MoverCfg> = {
  firefly: { dir: "up",   cls: "mover--fly",    baseDur: 8,  minDur: 4.5, durScale: 0.04, spawnMs: 1300, maxOnField: 5, lives: 3,    drift: false, words: false },
  meteor:  { dir: "down", cls: "mover--meteor", baseDur: 7,  minDur: 3.5, durScale: 0.05, spawnMs: 1150, maxOnField: 5, lives: 3,    drift: false, words: false },
  bubble:  { dir: "up",   cls: "mover--bubble", baseDur: 11, minDur: 7,   durScale: 0.03, spawnMs: 1500, maxOnField: 6, lives: null, drift: true,  words: false },
  words:   { dir: "down", cls: "mover--word",   baseDur: 9,  minDur: 5,   durScale: 0.05, spawnMs: 2000, maxOnField: 4, lives: 3,    drift: false, words: true  },
};
const GAME_WORDS = ["cat", "dog", "sun", "run", "fox", "sky", "fun", "top", "big", "red", "map", "key", "cup", "box", "owl", "bee", "jam", "star", "moon", "fish", "jump", "play", "kind", "gold", "wind", "ship", "frog", "duck", "rain", "leaf", "milk", "tree"];

const GAME_POOL_BASE = "asdfghjkl".split("");   // hàng cơ sở — dễ, đúng chủ đề học
const GAME_POOL_MORE = "qwertyuiop".split("");  // mở thêm khi đã quen
const GAME_POOL_REST = "zxcvbnm".split("");
function gamePool(score: number): string[] {
  let pool = GAME_POOL_BASE.slice();
  if (score >= 20) pool = pool.concat(GAME_POOL_MORE);
  if (score >= 40) pool = pool.concat(GAME_POOL_REST);
  return pool;
}

function ensureGameField() {
  let field = $("catchField") as HTMLElement | null;
  if (!field) {
    field = document.createElement("div");
    field.id = "catchField";
    field.className = "catch-field";
    const root = $("screen-game");
    root.insertBefore(field, $("prompt")); // nằm trên ô gõ & bàn phím
  }
  return field;
}
function clearGameField() {
  gameLetters.clear();
  usedWords.clear();
  ($("catchField") as HTMLElement | null)?.replaceChildren();
}

function renderWordMover(el: HTMLElement) {
  const w = el.dataset.word || "";
  const p = Number(el.dataset.progress || 0);
  let html = "";
  for (let i = 0; i < w.length; i++) {
    const cls = i < p ? "wok" : i === p ? "wcur" : "";
    html += `<span class="${cls}">${escapeHtml(w[i]!.toUpperCase())}</span>`;
  }
  el.innerHTML = html;
}

// Sinh một vật thể mang chữ/từ, bay theo hướng của trò đang chơi.
function spawnMover() {
  if (!run || !run.active || currentMode !== "game") return;
  const cfg = MOVER[currentGame];
  if (!cfg) return;
  const field = ensureGameField();
  if (field.querySelectorAll(".mover").length >= cfg.maxOnField) return;
  const el = document.createElement("div");
  el.className = `mover ${cfg.cls} ${cfg.dir}${cfg.drift ? " drift" : ""}`;
  const dur = Math.max(cfg.minDur, cfg.baseDur - run.score * cfg.durScale);
  el.style.setProperty("--dur", `${dur}s`);
  el.style.left = `${12 + Math.random() * 76}%`;
  if (cfg.words) {
    const avail = GAME_WORDS.filter((w) => !usedWords.has(w));
    if (!avail.length) return;
    const word = rand(avail);
    usedWords.add(word);
    el.dataset.word = word;
    el.dataset.progress = "0";
    renderWordMover(el);
  } else {
    const avail = gamePool(run.score).filter((c) => !gameLetters.has(c));
    if (!avail.length) return;
    const letter = rand(avail);
    gameLetters.add(letter);
    el.dataset.char = letter;
    el.textContent = letter;
  }
  el.addEventListener("animationend", () => { if (!el.dataset.caught) escapeMover(el); });
  field.appendChild(el);
  refreshGameKeys();
}

// Bắt vật thể gần "đích" nhất mang đúng chữ vừa gõ (trò chữ đơn).
function catchLetterMover(letter: string): boolean {
  const field = $("catchField") as HTMLElement | null;
  if (!field) return false;
  const cfg = MOVER[currentGame];
  const list = Array.from(field.querySelectorAll<HTMLElement>(".mover"))
    .filter((el) => el.dataset.char === letter && !el.dataset.caught)
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  const el = cfg && cfg.dir === "down" ? list[list.length - 1] : list[0];
  if (!el) return false;
  el.dataset.caught = "1";
  el.classList.add("caught");
  if (el.dataset.char) gameLetters.delete(el.dataset.char);
  setTimeout(() => el.remove(), 200);
  return true;
}

// Tìm từ "đang gõ dở" hoặc từ thấp nhất (trò Mưa từ).
function activeWordMover(): HTMLElement | undefined {
  const field = $("catchField") as HTMLElement | null;
  if (!field) return undefined;
  const movers = Array.from(field.querySelectorAll<HTMLElement>(".mover")).filter((el) => !el.dataset.caught);
  let active = movers.find((el) => Number(el.dataset.progress) > 0);
  if (!active && movers.length) {
    movers.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
    active = movers[0];
  }
  return active;
}

function typeWordGame(ch: string) {
  if (!run) return;
  const active = activeWordMover();
  if (!active) return;
  const w = active.dataset.word || "";
  const p = Number(active.dataset.progress || 0);
  if (w[p]?.toLowerCase() === ch) {
    const np = p + 1;
    active.dataset.progress = String(np);
    renderWordMover(active);
    beep(540 + np * 30, 0.05, "triangle", 0.04);
    if (np >= w.length) {
      active.dataset.caught = "1";
      active.classList.add("caught");
      usedWords.delete(w);
      const el = active;
      setTimeout(() => el.remove(), 180);
      run.score += w.length;
      run.combo += 1;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      run.correctChars += w.length;
      run.caughtFlies += 1;
      host?.haptic("success");
      if (run.combo % 5 === 0) confetti();
    }
    refreshGameKeys();
    updateHud();
  } else {
    run.errorChars += 1;
    beep(200, 0.05, "square", 0.03);
  }
}

// Vật thể bay qua mép nguy hiểm → thoát/chạm đất.
function escapeMover(el: HTMLElement) {
  if (!run || !run.active || currentMode !== "game") return;
  const cfg = MOVER[currentGame];
  if (el.dataset.char) gameLetters.delete(el.dataset.char);
  if (el.dataset.word) usedWords.delete(el.dataset.word);
  el.remove();
  refreshGameKeys();
  if (!cfg || cfg.lives == null) return; // bong bóng: trôi qua thì thôi, không phạt
  run.lives -= 1;
  run.combo = 0;
  const field = $("catchField") as HTMLElement | null;
  if (field) { field.classList.remove("miss"); void field.offsetWidth; field.classList.add("miss"); }
  beep(150, 0.12, "sawtooth", 0.05);
  host?.haptic("light");
  updateHud();
  if (run.lives <= 0) endRun();
}

// Tô sáng phím gợi ý theo trò đang chơi.
function refreshGameKeys() {
  const root = $("keyboard");
  root.querySelectorAll(".key.next").forEach((el) => el.classList.remove("next"));
  $("fingerGlow").classList.remove("on");
  if (!run || currentMode !== "game") return;
  if (currentGame === "words") {
    const field = $("catchField") as HTMLElement | null;
    field?.querySelectorAll(".mover--word.active").forEach((m) => m.classList.remove("active"));
    const active = activeWordMover();
    if (active) {
      active.classList.add("active");
      const w = active.dataset.word || "";
      const c = w[Number(active.dataset.progress || 0)]?.toLowerCase();
      if (c) root.querySelector(`.key[data-k="${c}"]`)?.classList.add("next");
    }
  } else if (isMover(currentGame)) {
    for (const c of gameLetters) root.querySelector(`.key[data-k="${c}"]`)?.classList.add("next");
  } else if (currentGame === "reaction") {
    if (gx.reactKey) { root.querySelector(`.key[data-k="${gx.reactKey}"]`)?.classList.add("next"); highlightFinger(gx.reactKey); }
  }
}

function startSpawner() {
  if (gameTimer) return;
  spawnMover();
  gameTimer = window.setInterval(() => { if (run?.active) spawnMover(); }, MOVER[currentGame]?.spawnMs ?? 1300);
}
function stopGame() {
  if (gameTimer) { clearInterval(gameTimer); gameTimer = 0; }
  if (gxShowTimer) { clearTimeout(gxShowTimer); gxShowTimer = 0; }
}

// ----- Trò "Gõ chớp nhoáng" (phản xạ) -----
function startReaction() { nextReactKey(); }
function nextReactKey() {
  if (!run || !run.active) return;
  gx.reactKey = rand(gamePool(Math.min(run.score, 40)));
  gx.reactStart = Date.now();
  $("prompt").innerHTML = `<div class="prompt-copy">Gõ phím đang sáng thật nhanh!</div><div class="prompt-letter">${gx.reactKey.toUpperCase()}</div>`;
  refreshGameKeys();
}
function handleReaction(ch: string) {
  if (!run) return;
  if (ch === gx.reactKey) {
    gx.lastReact = Date.now() - gx.reactStart;
    run.score += 1;
    run.combo += 1;
    run.bestCombo = Math.max(run.bestCombo, run.combo);
    run.correctChars += 1;
    run.caughtFlies += 1;
    beep(720, 0.05, "triangle", 0.05);
    host?.haptic("success");
    if (run.combo % 10 === 0) confetti();
    updateHud();
    nextReactKey();
  } else {
    run.errorChars += 1;
    run.combo = 0;
    const box = $("typebox") as HTMLInputElement;
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
    beep(180, 0.06, "square", 0.04);
    updateHud();
  }
}

// ----- Trò "Trí nhớ phím" (Simon) -----
function startMemory() {
  gx.seq = []; gx.round = 0;
  if (run) run.lives = GAME_LIVES;
  nextMemoryRound();
}
function nextMemoryRound() {
  if (!run || !run.active) return;
  gx.round += 1;
  gx.seq.push(rand(gamePool(Math.min(run.score, 30))));
  gx.idx = 0;
  showMemorySequence();
}
function showMemorySequence() {
  if (!run || !run.active) return;
  gx.phase = "show";
  const root = $("keyboard");
  $("prompt").innerHTML = `<div class="prompt-copy">Vòng ${gx.round} — Nhìn kỹ nhé!</div><div class="prompt-letter">👀</div>`;
  let i = 0;
  const flash = () => {
    if (!run || !run.active) return;
    root.querySelectorAll(".key.next").forEach((el) => el.classList.remove("next"));
    $("fingerGlow").classList.remove("on");
    if (i >= gx.seq.length) {
      gx.phase = "input"; gx.idx = 0;
      $("prompt").innerHTML = `<div class="prompt-copy">Vòng ${gx.round} — Gõ lại chuỗi!</div><div class="prompt-letter">⌨️</div>`;
      return;
    }
    const c = gx.seq[i]!;
    const key = root.querySelector(`.key[data-k="${c}"]`);
    key?.classList.add("next");
    highlightFinger(c);
    beep(500 + i * 40, 0.12, "sine", 0.05);
    i++;
    gxShowTimer = window.setTimeout(() => { key?.classList.remove("next"); gxShowTimer = window.setTimeout(flash, 180); }, 480);
  };
  flash();
}
function handleMemory(ch: string) {
  if (!run || gx.phase !== "input") return;
  if (ch === gx.seq[gx.idx]) {
    const root = $("keyboard");
    const key = root.querySelector(`.key[data-k="${ch}"]`);
    key?.classList.add("next");
    setTimeout(() => key?.classList.remove("next"), 140);
    beep(600, 0.05, "triangle", 0.04);
    gx.idx++;
    if (gx.idx >= gx.seq.length) {
      run.score += gx.seq.length;
      run.combo += 1;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      run.correctChars += gx.seq.length;
      confetti();
      host?.haptic("success");
      updateHud();
      gx.phase = "show";
      gxShowTimer = window.setTimeout(nextMemoryRound, 750);
    }
  } else {
    run.lives -= 1;
    run.combo = 0;
    run.errorChars += 1;
    const box = $("typebox") as HTMLInputElement;
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
    beep(160, 0.12, "sawtooth", 0.05);
    host?.haptic("light");
    updateHud();
    if (run.lives <= 0) { endRun(); return; }
    gx.phase = "show";
    gxShowTimer = window.setTimeout(showMemorySequence, 650);
  }
}

function newTarget() {
  if (!run || currentMode === "game") return; // game dùng spawner, không có "target" đơn lẻ
  run.target = rand(run.level.bank);
  run.hadError = false;
  run.prevMismatch = false;
  ($("typebox") as HTMLInputElement).value = "";
  renderPrompt();
}

function renderPrompt() {
  if (!run) return;
  if (currentMode === "game") {
    $("prompt").innerHTML = `<div class="prompt-copy">Gõ đúng chữ để bắt đom đóm</div><div class="prompt-letter">${escapeHtml(run.target.toUpperCase())}</div>`;
    return;
  }
  const target = run.target;
  const typed = ($("typebox") as HTMLInputElement).value;
  const PROMPT_COLORS = ["#FF5D8F", "#FF9F2E", "#FFD23D", "#3FD86B", "#37C6FF", "#7C5CFF", "#FF6EC7"];
  let html = "";
  let li = 0;
  for (let i = 0; i < target.length; i++) {
    const isSpace = target[i] === " ";
    const ch = isSpace ? "&nbsp;" : escapeHtml(target[i]!);
    const color = PROMPT_COLORS[li % PROMPT_COLORS.length];
    if (!isSpace) li++;
    let cls = "ch todo";
    if (i < typed.length) cls = typed[i] === target[i] ? "ch ok" : "ch bad";
    else if (i === typed.length) cls = "ch cur";
    html += `<span class="${cls}" style="--cc:${color}">${ch}</span>`;
  }
  $("prompt").innerHTML = html;
  highlightNextKey();
}

function onType() {
  if (!run || !run.active) return;
  const box = $("typebox") as HTMLInputElement;
  if (currentMode === "game") {
    const ch = box.value.replace(/\s+/g, "").slice(-1).toLowerCase();
    box.value = "";
    if (!ch) return;
    if (currentGame === "reaction") return handleReaction(ch);
    if (currentGame === "memory") return handleMemory(ch);
    if (currentGame === "words") return typeWordGame(ch);
    // firefly / meteor / bubble — gõ đúng chữ để bắt
    if (catchLetterMover(ch)) {
      run.score += 1;
      run.combo += 1;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      run.correctChars += 1;
      run.caughtFlies += 1;
      beep(660 + Math.min(run.combo, 12) * 30, 0.06, "triangle", 0.05);
      host?.haptic("success");
      if (run.combo === 5 || run.combo === 10 || run.combo % 20 === 0) confetti();
      refreshGameKeys();
      updateHud();
      return;
    }
    // Gõ trượt — nhắc nhẹ, KHÔNG mất mạng.
    run.errorChars += 1;
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
    beep(200, 0.05, "square", 0.03);
    updateHud();
    return;
  }

  const typed = box.value;
  const target = run.target;

  let mismatch = false;
  for (let i = 0; i < typed.length && i < target.length; i++) {
    if (typed[i] !== target[i]) { mismatch = true; break; }
  }
  if (typed.length > target.length) mismatch = true;
  if (mismatch && !run.prevMismatch) {
    run.errorChars++;
    run.hadError = true;
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
    beep(180, 0.07, "square", 0.04);
    host?.haptic("light");
  }
  run.prevMismatch = mismatch;
  renderPrompt();

  if (typed === target) completeWord();
}

function completeWord() {
  if (!run) return;
  const target = run.target;
  run.correctChars += target.replace(/\s/g, "").length;
  run.completedWords += 1;

  if (run.hadError) run.combo = 0;
  else { run.combo++; run.bestCombo = Math.max(run.bestCombo, run.combo); }

  if (currentMode === "practice") {
    run.score += 1;
  } else {
    const mult = multiplier(run.combo);
    const base = Math.max(target.replace(/\s/g, "").length, 1) * 10 + (run.hadError ? 0 : 25);
    run.score += Math.round(base * mult);
  }
  beep(run.hadError ? 420 : 660 + Math.min(run.combo, 12) * 30, 0.08, "triangle", 0.05);
  host?.haptic("success");
  flashCombo();
  newTarget();
  updateHud();

  // Blade hướng dẫn: gap tăng dần (20 → 35 → 50 → 65…) trong practice mode.
  if (currentMode === "practice" && run.completedWords === bladeNextAt) {
    showTipBlade();
    bladeShownCount++;
    bladeNextAt += 20 + (bladeShownCount - 1) * 15; // gap: 20, 35, 50, 65…
  }
}

function flashCombo() {
  if (!run) return;
  const el = $("comboMsg");
  if (run.combo >= 3) {
    el.textContent = `🔥 Streak ${run.combo}!  ×${multiplier(run.combo).toFixed(2)}`;
    el.classList.toggle("big", run.combo >= 8);
    if (run.combo === 10 || run.combo === 20 || run.combo === 30) confetti();
  } else {
    el.textContent = "";
    el.classList.remove("big");
  }
}

function updateHud() {
  if (!run) return;
  $("hScore").textContent = String(run.score);
  $("hStreak").innerHTML = `${run.combo}<small>×<span>${multiplier(run.combo).toFixed(1)}</span></small>`;
  if (currentMode === "game") {
    if (currentGame === "reaction") {
      $("hLivesK").textContent = "Phản xạ";
      $("hLives").textContent = gx.lastReact ? `${gx.lastReact}ms` : "—";
    } else if (currentGame === "bubble") {
      $("hLivesK").textContent = "Đã bắt";
      $("hLives").textContent = String(run.caughtFlies);
    } else {
      $("hLivesK").textContent = "Mạng";
      const l = Math.max(run.lives, 0);
      $("hLives").textContent = "❤️".repeat(l) + "🤍".repeat(Math.max(GAME_LIVES - l, 0));
    }
    return;
  }
  // Tập gõ: WPM theo thời gian thực; Thử thách: theo đồng hồ đếm ngược.
  const mins = currentMode === "challenge"
    ? Math.max((ROUND_SECONDS - run.timeLeft) / 60, 1 / 60)
    : Math.max((Date.now() - run.startedAt) / 60000, 1 / 60);
  $("hWpm").textContent = String(Math.round((run.correctChars / 5) / mins));
}

// Bố trí màn chơi theo mode: ẩn/hiện đồng hồ, ô mạng, sân đom đóm, gợi ý bộ gõ…
function configureScreen(mode: SessionMode, level: Level) {
  const hud = $("hud");
  const setStat = (name: string, on: boolean) =>
    hud.querySelector(`[data-stat="${name}"]`)?.classList.toggle("hide", !on);
  const isGame = mode === "game";
  const isChallenge = mode === "challenge";

  setStat("wpm", !isGame);
  setStat("time", isChallenge);
  setStat("lives", isGame);
  hud.dataset.cols = isChallenge ? "4" : "3";

  // Thanh thời gian: chỉ Thử thách.
  $("timeBar").classList.toggle("hide", !isChallenge);
  if (isChallenge) {
    $("hTime").innerHTML = `${ROUND_SECONDS}<small>s</small>`;
    $("timeFill").style.width = "100%";
    $("timeStar").style.left = "100%";
  }

  const imeHint = $("imeHint");
  if (isGame) {
    const mover = isMover(currentGame);
    const cfg = MOVER[currentGame];
    // Sân chơi: chỉ các trò có vật thể bay; đặt vạch nguy hiểm đúng phía.
    const field = mover ? ensureGameField() : ($("catchField") as HTMLElement | null);
    field?.classList.toggle("hide", !mover);
    field?.classList.toggle("play", mover);
    field?.classList.toggle("dtop", !!cfg && cfg.dir === "up");
    field?.classList.toggle("dbottom", !!cfg && cfg.dir === "down");
    // Prompt: ẩn ở firefly/meteor/bubble (chữ ở trên sân); hiện ở words/reaction/memory.
    const showPrompt = currentGame === "words" || currentGame === "reaction" || currentGame === "memory";
    $("prompt").classList.toggle("hide", !showPrompt);
    if (currentGame === "words") $("prompt").innerHTML = `<div class="prompt-copy">Gõ trọn từ đang rơi thấp nhất nhé!</div>`;
    imeHint.classList.add("hide");
    $("quitBtn").textContent = "⏸ Dừng";
    return;
  }

  // Tập gõ & Thử thách: ô từ cần gõ + gợi ý bộ gõ, ẩn sân chơi.
  $("prompt").classList.remove("hide");
  imeHint.classList.remove("hide");
  imeHint.innerHTML = `${IME_STAR}<span>${imeText(level.lang)}</span>${IME_STAR}`;
  const field = $("catchField") as HTMLElement | null;
  field?.classList.add("hide");
  field?.classList.remove("play");
  $("quitBtn").textContent = mode === "practice" ? "✓ Xong" : "⏸ Dừng";
}

function startRun(level: Level) {
  stopGame();
  resetGx();
  clearGameField();
  bladeShownCount = 0;
  bladeNextAt = 5;
  run = {
    level, score: 0, combo: 0, bestCombo: 0, correctChars: 0, errorChars: 0,
    target: "", hadError: false, prevMismatch: false,
    timeLeft: ROUND_SECONDS, timer: 0, active: true,
    completedWords: 0, caughtFlies: 0, lives: GAME_LIVES, startedAt: Date.now(),
  };
  configureScreen(currentMode, level);
  show("game");
  $("comboMsg").textContent = "";
  if (currentMode !== "game") newTarget();
  updateHud();
  ($("typebox") as HTMLInputElement).value = "";

  // Lần đầu vào chơi: hiện popup mẹo gõ; chỉ "bắt đầu" khi đóng popup.
  if (!localStorage.getItem(SEEN_TIPS_KEY)) {
    ($("typebox") as HTMLInputElement).disabled = true;
    $("startModal").classList.remove("hide");
  } else {
    beginPlay();
  }
}

// Bắt đầu "chạy" theo mode: đếm giờ (Thử thách) / thả đom đóm (Game) / tự do (Tập gõ).
function beginPlay() {
  if (!run) return;
  const box = $("typebox") as HTMLInputElement;
  box.disabled = false; box.focus();
  run.startedAt = Date.now();
  if (currentMode === "challenge") startTimer();
  else if (currentMode === "game") {
    if (isMover(currentGame)) startSpawner();
    else if (currentGame === "reaction") startReaction();
    else if (currentGame === "memory") startMemory();
  }
}

// Bắt đầu đếm ngược (tách riêng để có thể chờ sau khi đóng popup mẹo gõ).
function startTimer() {
  if (!run || run.timer) return;
  run.timer = window.setInterval(() => {
    if (!run) return;
    run.timeLeft--;
    $("hTime").innerHTML = `${run.timeLeft}<small>s</small>`;
    const pct = (run.timeLeft / ROUND_SECONDS) * 100;
    $("timeFill").style.width = `${pct}%`;
    $("timeStar").style.left = `${pct}%`;
    updateHud();
    if (run.timeLeft <= 0) endRun();
  }, 1000);
}

function endRun() {
  if (!run) return;
  run.active = false;
  clearInterval(run.timer);
  stopGame();
  clearGameField();
  hideTipBlade();

  const acc = run.correctChars + run.errorChars > 0
    ? Math.round((run.correctChars / (run.correctChars + run.errorChars)) * 100) : 100;
  const elapsedMin = Math.max((Date.now() - run.startedAt) / 60000, 1 / 60);
  const wpm = currentMode === "challenge"
    ? Math.round((run.correctChars / 5) / (ROUND_SECONDS / 60))
    : Math.round((run.correctChars / 5) / elapsedMin);

  // Đánh dấu hoàn thành level (practice): mở khóa level tiếp theo.
  if (currentMode === "practice" && run.completedWords > 0) {
    markLevelCompleted(run.level.id);
  }

  $("overScore").textContent = String(run.score);

  const g = GAMES.find((x) => x.id === currentGame);
  const hasLives = currentMode === "game" && currentGame !== "reaction" && currentGame !== "bubble";
  const gameOver = hasLives && run.lives <= 0;

  // Ô đầu của bảng kết quả đổi theo mode/trò.
  const firstK = $("rWpmK");
  if (currentMode === "challenge") { firstK.textContent = "WPM"; $("rWpm").textContent = String(wpm); }
  else if (currentMode === "game") {
    if (currentGame === "memory") { firstK.textContent = "Vòng"; $("rWpm").textContent = String(gx.round); }
    else if (currentGame === "reaction") { firstK.textContent = "Phím"; $("rWpm").textContent = String(run.caughtFlies); }
    else { firstK.textContent = "Bắt được"; $("rWpm").textContent = String(run.caughtFlies); }
  }
  else { firstK.textContent = "Số từ"; $("rWpm").textContent = String(run.completedWords); }
  $("rAcc").innerHTML = `${acc}<small>%</small>`;
  $("rStreak").textContent = String(run.bestCombo);

  let emoji = "🎉", title = "Hoàn thành buổi tập gõ!";
  if (currentMode === "challenge") {
    emoji = run.bestCombo >= 15 ? "🌟" : "🎉";
    title = run.bestCombo >= 15 ? `Tuyệt vời — ${run.level.tag}!` : `Hoàn thành ${run.level.tag}!`;
  } else if (currentMode === "game") {
    emoji = gameOver ? "💛" : (g?.emoji || "✨");
    if (gameOver) title = "Hết mạng rồi!";
    else if (currentGame === "memory") title = `Trí nhớ ${gx.round} vòng!`;
    else if (currentGame === "reaction") title = `Trúng ${run.caughtFlies} phím!`;
    else if (currentGame === "words") title = `Gõ được ${run.caughtFlies} từ!`;
    else if (currentGame === "meteor") title = `Phá ${run.caughtFlies} sao băng!`;
    else if (currentGame === "bubble") title = `Nổ ${run.caughtFlies} bong bóng!`;
    else title = `Bắt được ${run.caughtFlies} đom đóm!`;
  }
  $("endEmoji").textContent = emoji;
  $("endTitle").textContent = title;

  // Cấu hình nút — luôn cho nhập tên để lưu điểm toàn server.
  const nextBtn = $("nextLevelBtn") as HTMLButtonElement;
  const finishBtn = $("finishBtn") as HTMLButtonElement;
  $("nameRow").classList.remove("hide");
  const savedNick = getNickname();
  ($("nameInput") as HTMLInputElement).value = savedNick || host?.user.displayName || "";
  ($("pinInput") as HTMLInputElement).value = "";
  // Ẩn PIN nếu đang có session khớp nickname, hiện nếu chưa đăng nhập.
  const sessionActive = hasSession();
  $("pinRow").classList.toggle("hide", sessionActive);
  $("nameHint").textContent = sessionActive
    ? `✅ Đang đăng nhập là ${savedNick}`
    : "Lần đầu chơi? Hãy đặt một PIN để lưu điểm nhé!";
  endSaved = false;
  pendingResult = { score: run.score, wpm, acc, level: run.level.id, levelName: run.level.name, streak: run.bestCombo };

  if (currentMode === "challenge") {
    const next = activeLevels.find((l) => l.id === run!.level.id + 1);
    if (next) { nextBtn.textContent = `🚀 Lên ${next.tag}`; nextBtn.dataset.next = String(next.id); }
    else { nextBtn.textContent = "🔁 Chơi lại"; delete nextBtn.dataset.next; }
    finishBtn.textContent = "🏁 Xem bảng XH";
  } else {
    nextBtn.textContent = currentMode === "game" ? "🔁 Chơi lại" : "🔁 Tập tiếp";
    delete nextBtn.dataset.next;
    finishBtn.textContent = "🏁 Menu";
  }

  $("endModal").classList.remove("hide");
  confetti();

  if (currentMode === "challenge") {
    host?.reportResult({ gameId: "typing-basic", score: run.score, maxScore: Math.max(run.score, 1), durationMs: ROUND_SECONDS * 1000 });
    host?.fireflyEvent({ kind: run.bestCombo >= 15 ? "perfect" : "study", amount: run.bestCombo >= 15 ? 0.4 : 0.2 });
  } else if (currentMode === "game" && run.caughtFlies > 0) {
    host?.fireflyEvent({ kind: "study", amount: 0.2 });
  }
}

// ---------- Blade hướng dẫn ----------
let bladeTimer = 0;
let bladeShownCount = 0; // số lần đã hiện blade trong run này
let bladeNextAt = 5;     // completedWords cần đạt để hiện lần tiếp theo

function showTipBlade() {
  const blade = $("tipBlade");
  blade.classList.add("visible");
  blade.setAttribute("aria-hidden", "false");
  if (bladeTimer) clearTimeout(bladeTimer);
  bladeTimer = window.setTimeout(hideTipBlade, 5000);
}
function hideTipBlade() {
  if (bladeTimer) { clearTimeout(bladeTimer); bladeTimer = 0; }
  const blade = $("tipBlade");
  blade.classList.remove("visible");
  blade.setAttribute("aria-hidden", "true");
}

// Lưu điểm cục bộ + gửi lên Supabase (chỉ một lần cho mỗi lượt chơi).
let endSaved = false;

// Lưu điểm — async vì cần xác thực PIN khi chưa có session.
// Trả về true nếu thành công hoặc bỏ qua (tên trống); false nếu có lỗi cần sửa.
async function saveEndScore(): Promise<boolean> {
  if (endSaved) return true;

  const nameInput = $("nameInput") as HTMLInputElement;
  const pinInput  = $("pinInput")  as HTMLInputElement;
  const hint      = $("nameHint")  as HTMLElement;
  const name = nameInput.value.trim().slice(0, 20);

  // Tên trống → bỏ qua lưu điểm, tiếp tục bình thường.
  if (!name) return true;

  const isSameSession = hasSession() && name === getNickname();

  if (!isSameSession) {
    const pin = pinInput.value.trim();
    if (!/^\d{4}$/.test(pin)) {
      hint.textContent = "❌ PIN phải đúng 4 chữ số.";
      hint.style.color = "#ff6b6b";
      pinInput.focus();
      return false;
    }
    hint.textContent = "⏳ Đang xác thực…";
    hint.style.color = "var(--muted)";
    const res = await loginOrRegister(name, pin);
    if (!res.ok) {
      if (res.error === "wrong_pin") {
        hint.textContent = "❌ Sai PIN. Thử lại hoặc dùng biệt danh khác.";
      } else {
        hint.textContent = "⚠️ Lỗi mạng, thử lại nhé.";
      }
      hint.style.color = "#ff6b6b";
      pinInput.value = "";
      pinInput.focus();
      return false;
    }
    hint.textContent = res.isNew ? "🎉 Tài khoản mới đã tạo!" : "✅ Đăng nhập thành công!";
    hint.style.color = "#6bffb8";
  }

  if (pendingResult) {
    localStorage.setItem(NAME_KEY, name);
    recordPlay({ name, score: pendingResult.score, wpm: pendingResult.wpm, acc: pendingResult.acc, streak: pendingResult.streak });
    await submitScore({
      level_id:   pendingResult.level,
      level_name: pendingResult.levelName,
      mode:       currentMode as "practice" | "challenge" | "game",
      wpm:        pendingResult.wpm,
      score:      pendingResult.score,
      accuracy:   pendingResult.acc,
      streak:     pendingResult.streak,
    });
    if (isSameSession) {
      hint.textContent = "✅ Điểm đã lưu!";
      hint.style.color = "#6bffb8";
    }
  }

  endSaved = true;
  return true;
}

// ---------- Sự kiện UI ----------
const PICKER_SUB: Record<"practice" | "challenge", { icon: string; sub: string }> = {
  practice: { icon: "✍️", sub: "Không bấm giờ — chọn một bài và gõ thật nhiều, thật đúng." },
  challenge: { icon: "⏱️", sub: "Đua tốc độ 60 giây bằng tiếng Anh & tiếng Việt — khó tăng dần." },
};

// Menu chính: 3 loại. Tập gõ / Thử thách → mở danh sách cấp; Game → vào thẳng.
function buildModeList() {
  $("levelList").innerHTML = MODE_OPTIONS.map((mode) =>
    `<button class="level mode-card" data-mode="${mode.key}"><span class="ic" style="--g1:${mode.tint[0]};--g2:${mode.tint[1]}">${mode.icon}</span><span><span class="t">${mode.title}</span><br><span class="d">${mode.desc}</span></span><span class="lv">${mode.key === "challenge" ? "Đua tốc độ" : mode.key === "game" ? "Vui chơi" : "Học thôi"}</span></button>`
  ).join("");
  $("levelList").querySelectorAll<HTMLElement>(".mode-card").forEach((el) =>
    el.addEventListener("click", () => {
      const mode = (el.dataset.mode as SessionMode) || "challenge";
      try { actx ??= new AudioContext(); } catch { /* ignore */ }
      if (mode === "game") showGamePicker();
      else { currentMode = mode; showLevelPicker(mode); }
    }));
}

// Danh sách 6 trò chơi gõ phím.
function showGamePicker() {
  $("levelsIcon").textContent = "✨";
  $("levelsTitle").textContent = "Game";
  $("levelsSub").textContent = "Chọn một trò chơi gõ phím — vừa chơi vừa luyện tay!";
  $("levelPick").innerHTML = GAMES.map((g) =>
    `<button class="level" data-game="${g.id}"><span class="ic" style="--g1:${g.tint[0]};--g2:${g.tint[1]};font-size:24px">${g.emoji}</span><span><span class="t">${g.name}</span><br><span class="d">${g.desc}</span></span><span class="lv">${g.tag}</span></button>`
  ).join("");
  $("levelPick").querySelectorAll<HTMLElement>(".level").forEach((el) =>
    el.addEventListener("click", () => {
      try { actx ??= new AudioContext(); } catch { /* ignore */ }
      startGame(el.dataset.game as GameId);
    }));
  show("levels");
}

function startGame(id: GameId) {
  currentMode = "game";
  currentGame = id;
  startRun(LEVELS[0]!);
}

// Danh sách cấp cho Tập gõ (lộ trình luyện ngón) / Thử thách (đua gõ chữ thật).
function showLevelPicker(mode: "practice" | "challenge") {
  const meta = PICKER_SUB[mode];
  const list = mode === "challenge" ? CHALLENGE_LEVELS : LEVELS;
  activeLevels = list;
  $("levelsIcon").textContent = meta.icon;
  $("levelsTitle").textContent = mode === "practice" ? "Tập gõ" : "Thử thách";
  $("levelsSub").textContent = meta.sub;

  const completed = mode === "practice" ? getCompletedLevels() : new Set<number>();

  $("levelPick").innerHTML = list.map((l) => {
    const locked = mode === "practice" && !isLevelUnlocked(l.id);
    const done   = completed.has(l.id);
    const cls    = ["level", locked ? "locked" : "", done ? "done" : ""].filter(Boolean).join(" ");
    const g1     = locked ? "#4a4a5a" : l.tint[0];
    const g2     = locked ? "#2e2e3e" : l.tint[1];
    const tag    = locked ? "🔒 Chưa mở" : l.tag;
    return `<button class="${cls}" data-id="${l.id}"${locked ? " disabled" : ""}>`
      + `<span class="ic" style="--g1:${g1};--g2:${g2}">${locked ? "🔒" : l.icon}</span>`
      + `<span><span class="t">${l.name}</span><br><span class="d">${locked ? "Hoàn thành cấp trước để mở khóa" : l.desc}</span></span>`
      + `<span class="lv">${tag}</span>`
      + (done ? `<span class="lv-done">✓</span>` : "")
      + `</button>`;
  }).join("");

  $("levelPick").querySelectorAll<HTMLElement>(".level:not(.locked)").forEach((el) =>
    el.addEventListener("click", () => {
      const lv = list.find((x) => x.id === Number(el.dataset.id))!;
      try { actx ??= new AudioContext(); } catch { /* ignore */ }
      startRun(lv);
    }));
  show("levels");
}

function wireEvents() {
  $("typebox").addEventListener("input", onType);
  $("typebox").addEventListener("paste", (e) => e.preventDefault());

  $("quitBtn").addEventListener("click", endRun);
  $("toLeaderboard").addEventListener("click", () => { show("lb"); renderLb($("lbBody")); });
  $("lbBack").addEventListener("click", () => show("start"));
  $("lbClear").addEventListener("click", () => {
    if (confirm("Xoá dữ liệu cục bộ?")) { localStorage.removeItem(LB2_KEY); localStorage.removeItem(LB_KEY); }
  });

  // Hiện/ẩn PIN động khi người chơi sửa tên.
  ($("nameInput") as HTMLInputElement).addEventListener("input", () => {
    const v    = ($("nameInput") as HTMLInputElement).value.trim();
    const same = hasSession() && v === getNickname();
    $("pinRow").classList.toggle("hide", same);
    const hint = $("nameHint") as HTMLElement;
    if (same) {
      hint.textContent = `✅ Đang đăng nhập là ${v}`;
      hint.style.color = "#6bffb8";
    } else {
      hint.textContent = v ? "Nhập PIN để lưu điểm lên bảng xếp hạng." : "";
      hint.style.color = "var(--muted)";
    }
  });

  // Nút trái: chơi lại / lên cấp.
  $("nextLevelBtn").addEventListener("click", async () => {
    const ok = await saveEndScore();
    if (!ok) return; // Lỗi xác thực — ở lại modal.
    $("endModal").classList.add("hide");
    const nextId = Number(($("nextLevelBtn") as HTMLButtonElement).dataset.next);
    const next = activeLevels.find((l) => l.id === nextId);
    startRun(next ?? run!.level);
  });
  // Nút phải: Challenge → bảng XH; Game → chọn trò; Tập gõ → menu.
  $("finishBtn").addEventListener("click", async () => {
    const ok = await saveEndScore();
    if (!ok) return;
    $("endModal").classList.add("hide");
    if (currentMode === "challenge") {
      show("lb"); renderLb($("lbBody"));
    } else if (currentMode === "game") {
      showGamePicker();
    } else {
      show("start");
    }
  });

  // Quay lại menu từ màn chọn cấp.
  $("levelsBack").addEventListener("click", () => show("start"));

  // Popup mẹo gõ lúc bắt đầu → đóng xong mới "bắt đầu chạy" theo mode.
  $("startPopBtn").addEventListener("click", () => {
    localStorage.setItem(SEEN_TIPS_KEY, "1");
    $("startModal").classList.add("hide");
    if (run?.active) beginPlay();
  });

  // Refresh bảng XH khi click tab (chỉ còn 1 tab WPM toàn server).
  $("lbTabs").querySelectorAll<HTMLElement>(".tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      $("lbTabs").querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
      renderLb($("lbBody"));
    }));

  $("muteBtn").addEventListener("click", () => {
    muted = !muted;
    $("muteBtn").textContent = muted ? "🔇" : "🔊";
  });

  $("tipBlade").addEventListener("click", hideTipBlade);

  $("guideBtn").addEventListener("click", () => show("guide"));
  $("guideBack").addEventListener("click", () => show("start"));
  $("guideDone").addEventListener("click", () => { localStorage.setItem(SEEN_GUIDE_KEY, "1"); show("start"); });

  document.addEventListener("keydown", (e) => {
    if (!run?.active) return;
    if (document.activeElement !== $("typebox") && e.key.length === 1) $("typebox").focus();
  });
}

// ---------- Khởi động ----------
async function main() {
  getPlayerId(); // Tạo UUID lần đầu nếu chưa có.
  startFireflies();
  buildModeList();
  buildKeyboard();
  wireEvents();
  const subtitle = document.querySelector<HTMLElement>("#screen-start .sub");
  if (subtitle) subtitle.textContent = "Chọn một cách học phù hợp: tập gõ, chơi game hay thử thách tốc độ.";

  const lv = Number(new URLSearchParams(location.search).get("lv"));
  const deep = LEVELS.find((l) => l.id === lv);
  const wantLb = new URLSearchParams(location.search).get("show") === "lb";
  if (deep) startRun(deep);
  else if (wantLb) { show("lb"); renderLb($("lbBody")); }
  else show("start");

  // Kết nối host nếu được nhúng; chạy độc lập thì bỏ qua sau 600ms.
  host = await Promise.race([
    connectToHost("typing-basic"),
    new Promise<null>((r) => setTimeout(() => r(null), 600)),
  ]);
}

void main();
