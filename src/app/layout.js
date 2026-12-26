import "./globals.css";
import "@/components/inn/inn.css";

// 在 React hydrate 前同步设置主题和语言，避免闪烁
const initScript = `
  (function() {
    try {
      var theme = localStorage.getItem('theme');
      var until = Number(localStorage.getItem('themeUntil'));
    } catch(e) {}
    var hour = new Date().getHours();
    var dark = theme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches
      : until > Date.now() ? theme === 'dark' : hour >= 20 || hour < 7;
    document.documentElement.classList.toggle('dark', dark);
    try {
      var lang = localStorage.getItem('lang');
      if (!lang) {
        var browserLang = navigator.language || (navigator.languages && navigator.languages[0]) || 'zh';
        lang = browserLang.indexOf('zh') === 0 ? 'zh' : 'en';
      }
      document.documentElement.lang = lang;
    } catch(e) {}
  })();
`;

const SITE_URL = 'https://tbtparent.me'
const SITE_DESCRIPTION = '甜宝塔的技术客栈。独立技术解决方案工程师，提供软件开发、网络工程、系统运维、信息安全、数据治理与建模、人工智能与大模型、嵌入式技术服务。也欢迎体验应用、阅读原创小说和玩小游戏。'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: '甜宝塔家长 | tbtparent',
    template: '%s | 甜宝塔家长',
  },
  description: SITE_DESCRIPTION,
  keywords: ['tbtparent', '甜宝塔家长', '个人作品', '运维', '开发', 'AI', '在线工具', '小游戏'],
  authors: [{ name: 'tbtparent', url: SITE_URL }],
  creator: 'tbtparent',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: SITE_URL,
    types: { 'application/rss+xml': `${SITE_URL}/api/rss` },
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: SITE_URL,
    siteName: '甜宝塔家长',
    title: '甜宝塔家长 | tbtparent',
    description: SITE_DESCRIPTION,
    images: [{ url: '/assets/logo.jpg', width: 512, height: 512, alt: '甜宝塔家长' }],
  },
  twitter: {
    card: 'summary',
    title: '甜宝塔家长 | tbtparent',
    description: SITE_DESCRIPTION,
    images: ['/assets/logo.jpg'],
  },
  icons: {
    icon: '/assets/logo.jpg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fff6eb' },
    { media: '(prefers-color-scheme: dark)', color: '#211610' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="zh"
      className="antialiased"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: '甜宝塔家长',
              alternateName: 'tbtparent',
              url: SITE_URL,
              description: SITE_DESCRIPTION,
              author: { '@type': 'Person', name: 'tbtparent', url: SITE_URL },
              potentialAction: {
                '@type': 'SearchAction',
                target: `${SITE_URL}/?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
