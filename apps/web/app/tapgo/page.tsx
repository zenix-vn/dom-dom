import type { Metadata } from "next";
import Image from "next/image";
import s from "./page.module.css";
import {
  IconLevels, IconWPM, IconTrophy, IconVietnamese, IconGame, IconDevices,
  IconSpeed, IconComfort, IconStudent, IconWork,
} from "./icons";

export const metadata: Metadata = {
  title: "Tập Gõ Phím Miễn Phí – Luyện Gõ 10 Ngón Tiếng Việt | TapGo",
  description:
    "Luyện gõ phím 10 ngón tiếng Việt và tiếng Anh hoàn toàn miễn phí. 22 cấp độ từ cơ bản đến nâng cao, đo WPM chính xác, bảng xếp hạng toàn server. Học sinh, sinh viên, người đi làm đều phù hợp.",
  keywords: [
    "tập gõ phím",
    "học gõ phím",
    "gõ phím 10 ngón",
    "luyện gõ phím nhanh",
    "tập gõ phím tiếng Việt",
    "typing tiếng Việt",
    "tập gõ phím miễn phí",
    "học gõ phím cho học sinh",
    "luyện gõ phím online",
    "tập gõ 10 ngón miễn phí",
  ],
  openGraph: {
    title: "TapGo – Tập Gõ Phím Miễn Phí",
    description:
      "Luyện gõ 10 ngón, đo WPM thật, đua bảng xếp hạng. Tiếng Việt & Anh. Miễn phí 100%.",
    url: "https://tapgo.io.vn",
    siteName: "TapGo",
    images: [
      {
        url: "https://tapgo.io.vn/icon-512.png",
        width: 512,
        height: 512,
        alt: "TapGo – Tập Gõ Phím",
      },
    ],
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "TapGo – Tập Gõ Phím Miễn Phí",
    description: "Luyện gõ 10 ngón, đo WPM, đua bảng xếp hạng. Miễn phí 100%.",
  },
  alternates: {
    canonical: "https://tapgo.io.vn",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1 },
  },
};

const GAME_URL = "/games/typing";

const WEB_APP_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "TapGo – Tập Gõ Phím",
  url: "https://tapgo.io.vn",
  description:
    "Ứng dụng luyện gõ phím miễn phí với 22 cấp độ, hỗ trợ tiếng Việt và tiếng Anh, đo WPM chính xác, bảng xếp hạng toàn server.",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  inLanguage: ["vi", "en"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
  featureList: [
    "22 cấp độ từ cơ bản đến nâng cao",
    "Hỗ trợ gõ tiếng Việt Unicode đầy đủ",
    "Đo tốc độ WPM và độ chính xác",
    "Bảng xếp hạng toàn server thời gian thực",
    "Chế độ thử thách 60 giây",
    "Chế độ game mini cho học sinh",
    "Miễn phí hoàn toàn, không cần đăng ký",
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Tập gõ phím bao lâu thì thành thạo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Thông thường sau 2–4 tuần luyện tập mỗi ngày 15–20 phút, tốc độ gõ sẽ tăng rõ rệt. Sau 2–3 tháng kiên trì, bạn có thể đạt 50–80 WPM với 10 ngón chuẩn xác.",
      },
    },
    {
      "@type": "Question",
      name: "TapGo có hỗ trợ gõ tiếng Việt không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Có. TapGo hỗ trợ đầy đủ tiếng Việt Unicode với tất cả các dấu sắc, huyền, hỏi, ngã, nặng. Bạn dùng bộ gõ Unikey hoặc EVKey đều được.",
      },
    },
    {
      "@type": "Question",
      name: "WPM là gì và được tính như thế nào?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "WPM (Words Per Minute) là số từ gõ được trong một phút. TapGo tính tự động: số ký tự đúng ÷ 5 × 60 ÷ thời gian (giây). Người bình thường đạt 30–40 WPM, người thành thạo đạt 60–80 WPM.",
      },
    },
    {
      "@type": "Question",
      name: "TapGo có hoàn toàn miễn phí không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Hoàn toàn miễn phí. Không cần đăng ký email, không có quảng cáo làm phiền, không có phí ẩn. Chỉ cần trình duyệt và bàn phím là luyện tập được ngay.",
      },
    },
    {
      "@type": "Question",
      name: "Điểm số có được lưu lại không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Có. Sau bài đầu tiên, bạn đặt biệt danh và PIN 4 số. Các lần chơi tiếp theo nhập lại PIN là điểm tích lũy và hiển thị trên bảng xếp hạng toàn server.",
      },
    },
    {
      "@type": "Question",
      name: "TapGo có phù hợp với học sinh tiểu học không?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Có. TapGo có chế độ game mini (bắt bướm, gõ từ rơi) rất phù hợp với học sinh tiểu học và THCS. Cấp độ 1–5 phù hợp hoàn toàn cho người mới bắt đầu.",
      },
    },
  ],
};

const FEATURES = [
  {
    icon: <IconLevels />,
    title: "22 bài luyện từ dễ đến khó",
    desc: "Từ hàng phím cơ bản (asdf jkl;) đến đoạn văn tiếng Việt có dấu phức tạp. Mỗi cấp thiết kế riêng cho từng nhóm phím.",
  },
  {
    icon: <IconWPM />,
    title: "Đo WPM & độ chính xác",
    desc: "Sau mỗi bài bạn thấy ngay tốc độ (WPM), độ chính xác (%), và streak gõ liên tục không sai.",
  },
  {
    icon: <IconTrophy />,
    title: "Bảng xếp hạng toàn server",
    desc: "Đua với người chơi khắp nơi theo thời gian thực. Lưu điểm bằng biệt danh + PIN 4 số, không cần email.",
  },
  {
    icon: <IconVietnamese />,
    title: "Tiếng Việt Unicode đầy đủ",
    desc: "Hỗ trợ tất cả dấu tiếng Việt. Tương thích Unikey, EVKey. Kết hợp luyện cả tiếng Việt lẫn tiếng Anh.",
  },
  {
    icon: <IconGame />,
    title: "Chế độ game mini",
    desc: "Bắt bướm, gõ từ rơi — học mà chơi, không nhàm chán. Phù hợp cho học sinh tiểu học và THCS.",
  },
  {
    icon: <IconDevices />,
    title: "Mọi thiết bị, mọi nơi",
    desc: "Chạy tốt trên Windows, Mac, iPad có bàn phím, Chromebook. Không cần cài đặt, chỉ cần trình duyệt.",
  },
];

const WHY = [
  {
    icon: <IconSpeed />,
    title: "Nhanh hơn 3–5 lần",
    desc: "Người gõ 10 ngón thành thạo đạt 60–100 WPM so với 20–30 WPM khi gõ 2 ngón. Lợi thế rất lớn trong học tập và công việc.",
  },
  {
    icon: <IconComfort />,
    title: "Giảm mỏi mắt & cổ tay",
    desc: "Gõ đúng tư thế 10 ngón giúp mắt nhìn màn hình, không phải cúi xuống bàn phím. Giảm căng thẳng cổ và vai đáng kể.",
  },
  {
    icon: <IconStudent />,
    title: "Cần thiết cho học sinh",
    desc: "Soạn bài, làm bài tập, viết luận — gõ nhanh tiết kiệm hàng giờ mỗi tuần. Đây là kỹ năng dùng suốt cả cuộc đời.",
  },
  {
    icon: <IconWork />,
    title: "Lợi thế trong công việc",
    desc: "Từ lập trình viên đến kế toán, nhà báo đến giáo viên — gõ phím nhanh là kỹ năng mà gần như mọi nghề đều cần.",
  },
];

const FAQ_ITEMS = [
  [
    "Tập gõ phím bao lâu thì thành thạo?",
    "Sau 2–4 tuần luyện mỗi ngày 15–20 phút, tốc độ tăng rõ rệt. Sau 2–3 tháng kiên trì, bạn đạt 50–80 WPM với 10 ngón chuẩn xác.",
  ],
  [
    "TapGo có hỗ trợ gõ tiếng Việt không?",
    "Có. TapGo hỗ trợ đầy đủ tiếng Việt Unicode với các dấu sắc, huyền, hỏi, ngã, nặng. Tương thích Unikey và EVKey.",
  ],
  [
    "WPM là gì và được tính như thế nào?",
    "WPM (Words Per Minute) là số từ gõ được trong 1 phút. TapGo tính tự động sau mỗi bài. Người bình thường: 30–40 WPM. Thành thạo: 60–80 WPM.",
  ],
  [
    "TapGo có hoàn toàn miễn phí không?",
    "Hoàn toàn miễn phí. Không cần đăng ký email, không quảng cáo, không phí ẩn. Chỉ cần trình duyệt và bàn phím.",
  ],
  [
    "Điểm số có được lưu lại không?",
    "Có. Sau bài đầu, bạn đặt biệt danh + PIN 4 số. Lần sau nhập lại PIN là điểm tích lũy và xuất hiện trên bảng xếp hạng toàn server.",
  ],
  [
    "Phù hợp với học sinh tiểu học không?",
    "Rất phù hợp. Chế độ game mini (bắt bướm, gõ từ rơi) thiết kế riêng cho học sinh tiểu học. Cấp 1–5 dành cho người mới bắt đầu hoàn toàn.",
  ],
];

export default function TapGoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEB_APP_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }}
      />

      <div className={s.page}>
        {/* ── Header ── */}
        <header className={s.header}>
          <a href="/" className={s.logo}>
            <Image src="/tapgo-logo.png" alt="TapGo – Tập Gõ Phím" width={140} height={56} priority />
          </a>
          <nav className={s.nav}>
            <a href="#tinh-nang">Tính năng</a>
            <a href="#cach-dung">Cách dùng</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href={GAME_URL} className={s.headerBtn}>Chơi ngay →</a>
        </header>

        {/* ── Hero ── */}
        <section className={s.hero}>
          <div className={s.heroBadge}>Miễn phí · Không cài đặt · Ngay trên trình duyệt</div>
          <h1 className={s.heroTitle}>
            Tập Gõ Phím<br />
            <span className={s.yellow}>Nhanh Hơn Mỗi Ngày</span>
          </h1>
          <p className={s.heroSub}>
            Luyện gõ <strong>10 ngón</strong> với tiếng Việt &amp; tiếng Anh. Đo <strong>WPM</strong> thật,
            đua <strong>bảng xếp hạng</strong> toàn server. Dành cho học sinh, sinh viên và người đi làm.
          </p>
          <div className={s.heroActions}>
            <a href={GAME_URL} className={s.ctaPrimary}>🎯 Bắt Đầu Luyện Tập Ngay</a>
          </div>
          <p className={s.heroNote}>✓ Miễn phí hoàn toàn &nbsp;·&nbsp; ✓ Không cần đăng ký &nbsp;·&nbsp; ✓ Tiếng Việt &amp; Anh</p>
        </section>

        {/* ── Stats bar ── */}
        <div className={s.statsBar}>
          <div className={s.statItem}><strong>22</strong><span>Cấp độ</span></div>
          <div className={s.statItem}><strong>60s</strong><span>Đua tốc độ</span></div>
          <div className={s.statItem}><strong>🇻🇳 🇬🇧</strong><span>Tiếng Việt &amp; Anh</span></div>
          <div className={s.statItem}><strong>0đ</strong><span>Hoàn toàn miễn phí</span></div>
        </div>

        {/* ── Tại sao học gõ phím ── */}
        <section className={s.section}>
          <div className={s.inner}>
            <h2 className={s.sectionH2}>Tại Sao Cần Học Gõ Phím 10 Ngón?</h2>
            <p className={s.sectionLead}>
              Gõ phím là kỹ năng dùng hàng ngày nhưng ít người được dạy bài bản. Chênh lệch
              giữa gõ 2 ngón và 10 ngón có thể là <strong>hàng trăm giờ</strong> mỗi năm.
            </p>
            <div className={s.grid2}>
              {WHY.map(({ icon, title, desc }) => (
                <div key={title} className={s.card}>
                  <div className={s.cardIcon}>{icon}</div>
                  <h3 className={s.cardTitle}>{title}</h3>
                  <p className={s.cardDesc}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Tính năng ── */}
        <section className={s.sectionAlt} id="tinh-nang">
          <div className={s.inner}>
            <h2 className={s.sectionH2}>Tính Năng Nổi Bật</h2>
            <div className={s.grid3}>
              {FEATURES.map(({ icon, title, desc }) => (
                <div key={title} className={s.featureCard}>
                  <span className={s.featureIcon}>{icon}</span>
                  <h3 className={s.featureTitle}>{title}</h3>
                  <p className={s.featureDesc}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Cách dùng ── */}
        <section className={s.section} id="cach-dung">
          <div className={s.inner}>
            <h2 className={s.sectionH2}>Cách Sử Dụng</h2>
            <p className={s.sectionLead}>Bắt đầu luyện gõ phím chỉ với 4 bước đơn giản</p>
            <ol className={s.steps}>
              <li>
                <div className={s.stepNum}>1</div>
                <div>
                  <strong>Truy cập tapgo.io.vn</strong> trên trình duyệt máy tính hoặc iPad có bàn phím rời.
                </div>
              </li>
              <li>
                <div className={s.stepNum}>2</div>
                <div>
                  <strong>Chọn chế độ</strong>: <em>Tập gõ</em> (không áp lực),{" "}
                  <em>Thử thách</em> (60 giây đua tốc độ), hoặc <em>Game mini</em> vui nhộn.
                </div>
              </li>
              <li>
                <div className={s.stepNum}>3</div>
                <div>
                  <strong>Chọn cấp độ</strong> phù hợp — từ Cấp 1 (hàng phím giữa) đến Cấp 22 (văn bản tiếng Việt phức tạp).
                </div>
              </li>
              <li>
                <div className={s.stepNum}>4</div>
                <div>
                  <strong>Gõ và nhận điểm</strong>. Đặt biệt danh + PIN 4 số để lưu điểm lên bảng xếp hạng toàn server.
                </div>
              </li>
            </ol>
            <div className={s.ctaCenter}>
              <a href={GAME_URL} className={s.ctaPrimary}>🚀 Thử Ngay – Miễn Phí</a>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className={s.sectionAlt} id="faq">
          <div className={s.inner}>
            <h2 className={s.sectionH2}>Câu Hỏi Thường Gặp</h2>
            <div className={s.faqList}>
              {FAQ_ITEMS.map(([q, a]) => (
                <details key={q} className={s.faqItem}>
                  <summary className={s.faqQ}>{q}</summary>
                  <p className={s.faqA}>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Footer CTA ── */}
        <section className={s.footerCta}>
          <h2>Bắt Đầu Ngay Hôm Nay</h2>
          <p>Không cần cài đặt. Không cần đăng ký. Chỉ cần gõ.</p>
          <a href={GAME_URL} className={s.ctaBig}>⌨️ Luyện Gõ Phím Ngay</a>
        </section>

        {/* ── Footer ── */}
        <footer className={s.footer}>
          <p>© 2025 TapGo &nbsp;·&nbsp; Một sản phẩm của <a href="https://doidomdom.com" target="_blank" rel="noopener noreferrer">Đồi Đom Đóm</a> &nbsp;·&nbsp; Học mà chơi</p>
          <nav className={s.footerNav}>
            <a href={GAME_URL}>Chơi ngay</a>
            <a href="https://doidomdom.com" target="_blank" rel="noopener noreferrer">Trang chủ</a>
          </nav>
        </footer>
      </div>
    </>
  );
}
