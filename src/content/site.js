// Single source of truth for where the site lives and how it describes itself to search engines.
//
// When a custom domain is added later, change SITE_URL here and nothing else:
//   vite.config.js reads the base path from it, and the build script generates canonical URLs,
//   the sitemap, social-preview tags and structured data from it.

export const SITE_URL = "https://laith-alskaf.github.io/portfolio/";

export const SEO = {
  siteName: "Laith Alskaf",
  siteNameAr: "ليث السكاف",
  homeTitle: "Laith Alskaf — Software Engineer | مهندس برمجيات",
  homeDescription:
    "Laith Alskaf builds mobile apps, business systems and AI tools — from first idea to live product. Read it in plain language or in engineer mode. Arabic & English. | Laith Alskaf يبني تطبيقات وأنظمة وأدوات ذكاء اصطناعي، من الفكرة إلى المنتج الحي.",
  homeOgTitle: "Laith Alskaf — I turn ideas into apps and systems people actually use",
  homeOgDescription:
    "Mobile apps, business systems and AI tools, from first idea to live product. Plain language for everyone, technical depth for engineers.",
  ogImage: `${SITE_URL}og.png`,
  ar: {
    homeTitle: "ليث السكاف — مهندس برمجيات | Laith Alskaf",
    homeDescription:
      "ليث السكاف مهندس برمجيات في دمشق يبني تطبيقات جوال وأنظمة أعمال وسطح مكتب وأدوات ذكاء اصطناعي، من الفكرة الأولى حتى المنتج الحي. اقرأ كل مشروع بكلمات بسيطة أو بالتفاصيل الهندسية.",
    homeOgTitle: "ليث السكاف — أحوّل الأفكار إلى تطبيقات وأنظمة يستخدمها الناس فعلاً",
    homeOgDescription:
      "تطبيقات جوال وأنظمة أعمال وأدوات ذكاء اصطناعي، من الفكرة الأولى حتى المنتج الحي. بكلمات بسيطة للجميع، وبالتفاصيل الهندسية للمهندسين.",
    summary:
      "مهندس برمجيات في دمشق، سوريا. يبني تطبيقات جوال (Flutter) وأنظمة أعمال وسطح مكتب وأدوات ذكاء اصطناعي، من الفكرة الأولى حتى المنتج الحي. يعمل بالعربية والإنجليزية.",
  },
  summary:
    "Software engineer in Damascus, Syria. Builds mobile apps (Flutter), desktop and business systems, and AI tools, from first idea to live product. Works in English and Arabic.",
  knowsAbout: ["Flutter", "Dart", "React", "Tauri", "Rust", "Node.js", "TypeScript", "SQLite", "Clean Architecture", "Firebase", "Supabase", "REST APIs"],
};

// One title format for every page, used by the pre-renderer and by the app when the route changes.
export function pageTitle(lang, project) {
  if (!project) return lang === "ar" ? SEO.ar.homeTitle : SEO.homeTitle;
  const tx = project.text[lang] || project.text.en;
  const site = lang === "ar" ? SEO.siteNameAr : SEO.siteName;
  return `${tx.name} — ${tx.tagline.replace(/[.。]$/, "")} | ${site}`;
}
