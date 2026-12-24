import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const siteUrl = (process.env.VITE_SITE_URL || 'https://crpf.cit.edu.in').replace(/\/$/, '');

const publicRoutes = [
  { path: '/', title: 'Cambrian Research Park Foundation (CRPF) | Where Research Meets Real-World Impact', description: 'Cambrian Research Park Foundation drives innovation, commercialises IP, nurtures startups, and bridges academia with industry at Cambridge Institute of Technology.' },
  { path: '/about', title: 'About Us | Cambrian Research Park Foundation', description: 'Institutional overview, vision, mission, governance, Industry Advisory Board, roadmap, and Cambridge Institute of Technology association.' },
  { path: '/verticals', title: 'Innovation Verticals | Cambrian Research Park Foundation', description: 'Explore CRPF six innovation verticals spanning consultancy, startup incubation, capacity building, industrial research, tech transfer, and CSR outreach.' },
  { path: '/people', title: 'People & Expertise | Cambrian Research Park Foundation', description: 'Directory of CRPF leadership, faculty heads, researchers, Industry Advisory Board members, and startup mentors.' },
  { path: '/research', title: 'Research Outcomes & Impact | Cambrian Research Park Foundation', description: 'Patents, deployed industrial solutions, peer-reviewed publications, incubated startups, and technology transfer initiatives.' },
  { path: '/training', title: 'Training Programmes | Cambrian Research Park Foundation', description: 'Industry-aligned capacity building programmes in AI & ML, Cloud & DevOps, Cybersecurity, Embedded IoT, Sustainable Tech, and Research Methodology.' },
  { path: '/incubation', title: 'Startup Incubation | Cambrian Research Park Foundation', description: 'Pre-incubation, mentorship, laboratory access, IP support, and venture application portal for deep-tech founders.' },
  { path: '/partnerships', title: 'Partnerships & Collaboration | Cambrian Research Park Foundation', description: 'Partner with CRPF for sponsored research, joint laboratories, corporate training, and CSR initiatives.' },
  { path: '/news-events', title: 'News, Events & Gallery | Cambrian Research Park Foundation', description: 'Latest institutional announcements, workshops, conferences, upcoming events, and media gallery.' },
  { path: '/contact', title: 'Contact Us | Cambrian Research Park Foundation', description: 'Official address at Cambridge Institute of Technology Bangalore, department contacts, and general enquiry form.' },
];

if (fs.existsSync(distDir)) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  const baseHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : '';

  // Generate XML sitemap
  const today = new Date().toISOString().split('T')[0];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (r) => `  <url>
    <loc>${siteUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${r.path === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // Prerender route-specific HTML entrypoints with tailored <title>, meta description, and canonical URL
  if (baseHtml) {
    for (const route of publicRoutes) {
      if (route.path === '/') continue;
      const routeDir = path.join(distDir, route.path.slice(1));
      fs.mkdirSync(routeDir, { recursive: true });
      const html = baseHtml
        .replace(/<title>.*?<\/title>/, `<title>${route.title}</title>`)
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="description" content="${route.description}" />\n    <link rel="canonical" href="${siteUrl}${route.path}" />`
        );
      fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
    }
  }
  console.log(`Generated sitemap.xml and prerendered ${publicRoutes.length} SEO routes in dist/.`);
}
