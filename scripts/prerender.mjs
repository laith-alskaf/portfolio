// Build step 3 of 3 (after the client build and the SSR build).
// Turns the single-page app into real static pages so that search engines AND AI crawlers
// (which do not run JavaScript) can read it, in both languages:
//
//   dist/index.html                    home (English)
//   dist/ar/index.html                 home (Arabic)
//   dist/p/<project>/index.html        one page per project, English
//   dist/ar/p/<project>/index.html     one page per project, Arabic
//   dist/404.html                      same shell, marked noindex
//   dist/sitemap.xml, dist/llms.txt    generated from the content files, so they never drift
//
// Every page carries hreflang links to its other-language twin (+ x-default = English).

import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const dist = path.join(root, "dist");
const load = (rel) => import(pathToFileURL(path.join(root, rel)).href);

const { SITE_URL, SEO, pageTitle } = await load("src/content/site.js");
const { projects } = await load("src/content/projects.js");
const { person } = await load("src/content/profile.js");
const { render } = await load("dist-ssr/entry-server.js");
const { cld } = await load("src/lib/img.js");

const LANGS = ["en", "ar"];
const base = new URL(SITE_URL).pathname; // "/portfolio/" on github.io, "/" on a custom domain
const prefix = (lang) => (lang === "ar" ? "ar/" : "");
const homeUrl = (lang) => `${SITE_URL}${prefix(lang)}`;
const projectUrl = (slug, lang = "en") => `${SITE_URL}${prefix(lang)}p/${encodeURIComponent(slug)}/`;
const template = await fs.readFile(path.join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function clip(text, max = 158) {
  const t = String(text).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:،\s]+$/, "") + "…";
}

const personNode = (lang) => ({
  "@type": "Person",
  "@id": `${SITE_URL}#person`,
  name: person.name,
  alternateName: SEO.siteNameAr,
  jobTitle: lang === "ar" ? "مهندس برمجيات" : "Software Engineer",
  description: lang === "ar" ? SEO.ar.summary : SEO.summary,
  url: homeUrl(lang),
  image: person.photo,
  email: `mailto:${person.email}`,
  sameAs: [person.github, person.linkedin],
  address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
  knowsAbout: SEO.knowsAbout,
  alumniOf: { "@type": "EducationalOrganization", name: "University of Homs" },
});

// Social preview per project: its own og image if it has one, else its cover cropped to 1200x630
// (Cloudinary covers only), else the site-wide image. Local paths become absolute URLs.
const siteOrigin = new URL(SITE_URL).origin;
function projectOgImage(p) {
  const abs = (u) => (u.startsWith("/") ? siteOrigin + u : u);
  if (p.ogImage) return abs(p.ogImage);
  const cropped = p.cover ? cld(p.cover, 1200, "") : null;
  if (cropped && cropped !== p.cover) return cropped.replace("c_limit,w_1200", "c_fill,g_auto,w_1200,h_630").replace("f_auto", "f_jpg");
  return SEO.ogImage;
}

// Live apps and systems are software; everything else stays a generic creative work.
function workType(p) {
  if (p.kind === "apps") return { "@type": "SoftwareApplication", applicationCategory: "MobileApplication" };
  if (p.kind === "systems") return { "@type": "SoftwareApplication", applicationCategory: "BusinessApplication" };
  if (p.kind === "web") return { "@type": "WebSite" };
  return { "@type": "CreativeWork" };
}

// ---- pages -----------------------------------------------------------------------------------

const homePages = LANGS.map((lang) => {
  const s = lang === "ar" ? SEO.ar : SEO;
  return {
    lang,
    route: `${base}${prefix(lang)}`,
    out: path.join(prefix(lang), "index.html"),
    title: pageTitle(lang, null),
    description: s.homeDescription,
    ogTitle: s.homeOgTitle,
    ogDescription: s.homeOgDescription,
    url: homeUrl(lang),
    alternates: { en: homeUrl("en"), ar: homeUrl("ar") },
    ld: {
      "@context": "https://schema.org",
      "@graph": [
        personNode(lang),
        { "@type": "WebSite", name: SEO.siteName, alternateName: SEO.siteNameAr, url: homeUrl(lang), inLanguage: lang },
      ],
    },
  };
});

const projectPages = projects.flatMap((p) =>
  LANGS.map((lang) => {
    const tx = p.text[lang];
    const other = p.text[lang === "ar" ? "en" : "ar"];
    const url = projectUrl(p.id, lang);
    const description = clip(`${tx.tagline} ${tx.built}`);
    const site = lang === "ar" ? SEO.siteNameAr : SEO.siteName;
    const same = [p.links?.live, p.links?.facebook, p.links?.youtube].filter(Boolean);
    return {
      lang,
      slug: p.id,
      name: tx.name,
      route: `${base}${prefix(lang)}p/${encodeURIComponent(p.id)}/`,
      out: path.join(prefix(lang), "p", p.id, "index.html"),
      title: pageTitle(lang, p),
      description,
      ogTitle: lang === "ar" ? `${tx.name} — مشروع من ${site}` : `${tx.name} — a project by ${site}`,
      ogDescription: description,
      ogImage: projectOgImage(p),
      url,
      alternates: { en: projectUrl(p.id, "en"), ar: projectUrl(p.id, "ar") },
      ld: {
        "@context": "https://schema.org",
        "@graph": [
          {
            ...workType(p),
            name: tx.name,
            alternateName: other.name !== tx.name ? other.name : undefined,
            description: `${tx.tagline} ${tx.built}`,
            url,
            inLanguage: lang,
            image: projectOgImage(p),
            author: { "@id": `${SITE_URL}#person`, "@type": "Person", name: person.name, url: SITE_URL },
            ...(same.length ? { sameAs: same } : {}),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: site, item: homeUrl(lang) },
              { "@type": "ListItem", position: 2, name: tx.name, item: url },
            ],
          },
        ],
      },
    };
  })
);

function headBlock(page, { noindex = false } = {}) {
  const ar = page.lang === "ar";
  const lines = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${esc(page.url)}" />`,
    ...(noindex
      ? []
      : [
          `<link rel="alternate" hreflang="en" href="${esc(page.alternates.en)}" />`,
          `<link rel="alternate" hreflang="ar" href="${esc(page.alternates.ar)}" />`,
          `<link rel="alternate" hreflang="x-default" href="${esc(page.alternates.en)}" />`,
        ]),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SEO.siteName)}" />`,
    `<meta property="og:title" content="${esc(page.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(page.ogDescription)}" />`,
    `<meta property="og:url" content="${esc(page.url)}" />`,
    `<meta property="og:image" content="${esc(page.ogImage || SEO.ogImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${ar ? "ar_AR" : "en_US"}" />`,
    `<meta property="og:locale:alternate" content="${ar ? "en_US" : "ar_AR"}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(page.ogDescription)}" />`,
    `<meta name="twitter:image" content="${esc(page.ogImage || SEO.ogImage)}" />`,
    jsonLd(page.ld),
  ];
  return lines.map((l) => `    ${l}`).join("\n") + "\n";
}

// Remove the generic head tags written in index.html, then add this page's own.
function stripGenericHead(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/, "")
    .replace(/<link\s+rel="canonical"[^>]*>\s*/, "")
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/g, "")
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/, "");
}

function buildHtml(page, opts) {
  const body = render(page.route);
  if (!body || !body.includes("<h1")) throw new Error(`Pre-render produced no <h1> for ${page.route}`);
  let html = stripGenericHead(template);
  if (!html.includes('<div id="root"></div>')) throw new Error("Could not find the empty #root in dist/index.html");
  if (!/<html lang="en" dir="ltr"/.test(html)) throw new Error('Expected <html lang="en" dir="ltr" ...> in index.html');
  if (page.lang === "ar") html = html.replace('<html lang="en" dir="ltr"', '<html lang="ar" dir="rtl"');
  html = html.replace("</head>", `${headBlock(page, opts)}  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

async function write(rel, content) {
  const file = path.join(dist, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content, "utf8");
}

// ---- write pages ---------------------------------------------------------------------------

const allPages = [...homePages, ...projectPages];
for (const page of allPages) await write(page.out, buildHtml(page));
await write("404.html", buildHtml(homePages[0], { noindex: true }));

// ---- sitemap.xml (with hreflang alternates) ----------------------------------------------------

const today = new Date().toISOString().slice(0, 10);
const sitemapEntry = (page) =>
  `  <url>\n    <loc>${esc(page.url)}</loc>\n    <lastmod>${today}</lastmod>\n` +
  `    <xhtml:link rel="alternate" hreflang="en" href="${esc(page.alternates.en)}" />\n` +
  `    <xhtml:link rel="alternate" hreflang="ar" href="${esc(page.alternates.ar)}" />\n` +
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(page.alternates.en)}" />\n  </url>`;
await write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    allPages.map(sitemapEntry).join("\n") +
    `\n</urlset>\n`
);

// ---- llms.txt (plain-language map of the site for AI assistants) -----------------------------

const llms = [
  `# ${person.name} (${SEO.siteNameAr})`,
  ``,
  `> ${SEO.summary}`,
  ``,
  `## Contact`,
  `- Email: ${person.email}`,
  `- GitHub: ${person.github}`,
  `- LinkedIn: ${person.linkedin}`,
  `- Site: ${SITE_URL} (Arabic: ${homeUrl("ar")})`,
  ``,
  `## Projects`,
  ...projects.map((p) => {
    const { en, ar } = p.text;
    const live = p.links?.live ? ` Live: ${p.links.live}` : "";
    return `- [${en.name} / ${ar.name}](${projectUrl(p.id)}): ${en.tagline}${live} (Arabic: ${projectUrl(p.id, "ar")})`;
  }),
  ``,
].join("\n");
await write("llms.txt", llms);

console.log(
  `prerender: wrote ${allPages.length} pages (${homePages.length} home + ${projectPages.length} project, EN + AR) + 404.html, sitemap.xml, llms.txt`
);
