import Product from '../models/Product.js';
import Blog from '../models/Blog.js';
import Location from '../models/Location.js';
import CustomPage from '../models/CustomPage.js';

export const generateSitemap = async (req, res) => {
  try {
    const baseUrl = 'https://imagetechindustries.com';

    // Static Routes
    const staticRoutes = [
      '/',
      '/about',
      '/products',
      '/industries',
      '/blog',
      '/pricing',
      '/contact'
    ];

    // Fetch dynamic content
    const products = await Product.find({}, 'slug updatedAt');
    const blogs = await Blog.find({ status: 'Published' }, 'slug updatedAt');
    const locations = await Location.find({ status: 'Active' }, 'slug');
    const customPages = await CustomPage.find({}, 'slug updatedAt');

    // Generate XML
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    // Add static routes
    staticRoutes.forEach((route) => {
      sitemap += `
  <url>
    <loc>${baseUrl}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`;
    });

    // 1. Add Direct Product URLs first
    products.forEach((product) => {
      sitemap += `
  <url>
    <loc>${baseUrl}/products/${product.slug}</loc>
    <lastmod>${product.updatedAt.toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`;
    });

    // 2. Add Direct Blog URLs
    blogs.forEach((blog) => {
      sitemap += `
  <url>
    <loc>${baseUrl}/blog/${blog.slug}</loc>
    <lastmod>${blog.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    // 3. Add Direct Custom Page URLs
    customPages.forEach((page) => {
      sitemap += `
  <url>
    <loc>${baseUrl}/${page.slug}</loc>
    ${page.updatedAt ? `<lastmod>${page.updatedAt.toISOString()}</lastmod>\n    ` : ''}<changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    // 4. Add City / Location URLs (pSEO) after all direct pages
    locations.forEach((location) => {
      // Location Home
      sitemap += `
  <url>
    <loc>${baseUrl}/${location.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`;
      // Location About
      sitemap += `
  <url>
    <loc>${baseUrl}/${location.slug}/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
      // Location Contact
      sitemap += `
  <url>
    <loc>${baseUrl}/${location.slug}/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
      // Location Custom Pages (e.g. /{city}/{custom-slug})
      customPages.forEach((page) => {
        sitemap += `
  <url>
    <loc>${baseUrl}/${location.slug}/${page.slug}</loc>
    ${page.updatedAt ? `<lastmod>${page.updatedAt.toISOString()}</lastmod>\n    ` : ''}<changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      });
    });

    // 5. Add Product-in-Location URLs (pSEO)
    products.forEach((product) => {
      locations.forEach((location) => {
        sitemap += `
  <url>
    <loc>${baseUrl}/products/${product.slug}-in-${location.slug}</loc>
    <lastmod>${product.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      });
    });

    sitemap += `\n</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap');
  }
};
