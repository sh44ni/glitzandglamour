import { publicData } from "@/lib/publicData";
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Clock, ChevronLeft, Eye, ArrowRight, Sparkles, Award } from 'lucide-react';
import ViewTracker from './ViewTracker';
import CommentsSection from './CommentsSection';
import { resolveImageUrl } from '@/lib/imageUrl';
import { FALLBACK_BLOGS } from '@/data/fallbackBlogs';
import { EXCLUDED_BLOG_SLUGS } from '@/data/excludedSlugs';
import '@/styles/blog.css';

export const revalidate = 3600;

const ASSET_SLUG_RE = /\.(jpe?g|png|webp|gif|svg|ico|css|js|map|woff2?)$/i;

function stripBlogBrandSuffix(rawTitle: string): string {
    return rawTitle
        .replace(/\s*(\||—|-)\s*Glitz & Glamour(\s+Studio)?$/i, '')
        .replace(/\s*(\||—|-)\s*Glitz(\s+CA)?$/i, '')
        .trim();
}

function buildCleanBlogTitle(rawTitle: string): string {
    const clean = stripBlogBrandSuffix(rawTitle);
    if (`${clean} | Glitz`.length <= 60) return `${clean} | Glitz`;

    const clause = clean.split(/\s*[:|—–]\s*/)[0]?.trim() || '';
    if (clause.length >= 22 && `${clause} | Glitz`.length <= 60) {
        return `${clause} | Glitz`;
    }

    const words = clean.split(/\s+/);
    let acc = '';
    for (const w of words) {
        const next = acc ? `${acc} ${w}` : w;
        if (next.length > 52) break;
        acc = next;
    }
    acc = acc.replace(/\s+(in|for|and|&|with|to|of|at|from|vs\.?|on|-|:)$/i, '').trim();
    const base = acc || clean.slice(0, 52).trim();
    return `${base} | Glitz`.slice(0, 60).trim();
}

function buildCleanBlogDesc(excerpt: string | null | undefined, cleanTitle: string): string {
    const raw = (
        excerpt ||
        `${cleanTitle} — beauty, nail, hair & bridal tips from Glitz & Glamour Studio in San Marcos, CA.`
    )
        .replace(/\s+/g, ' ')
        .trim();
    if (raw.length <= 150) return raw;
    const cut = raw.slice(0, 149).replace(/\s+\S*$/, '').replace(/[,;:\-–—]+$/, '').trim();
    return cut.endsWith('.') || cut.endsWith('!') || cut.endsWith('?') ? cut : `${cut}.`;
}

export async function generateStaticParams() {
    const dbPosts = await publicData.blogPost
        .findMany({ where: { published: true }, select: { slug: true } })
        .catch(() => []);
    const slugs = new Set<string>([
        ...Object.keys(FALLBACK_BLOGS).filter((s) => !EXCLUDED_BLOG_SLUGS.has(s)),
        ...dbPosts.map((p) => p.slug).filter((s) => !ASSET_SLUG_RE.test(s) && !EXCLUDED_BLOG_SLUGS.has(s)),
    ]);
    return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    if (ASSET_SLUG_RE.test(slug)) {
        notFound();
    }
    const fbBlog = FALLBACK_BLOGS[slug];
    const dbBlog = fbBlog
        ? null
        : await publicData.blogPost.findFirst({ where: { slug, published: true } });
    const blog = dbBlog && fbBlog
        ? {
              ...dbBlog,
              title: fbBlog.title,
              excerpt: fbBlog.excerpt,
              content: fbBlog.content,
              coverImage: fbBlog.coverImage || dbBlog.coverImage,
              tags: dbBlog.tags || fbBlog.tags,
          }
        : (fbBlog || dbBlog || null);
    // Keep this route free of early loading.tsx boundaries so missing posts fail
    // before headers are committed. Database outages must throw, not become 404s.
    if (!blog) notFound();

    const coverUrl = (blog.coverImage ? resolveImageUrl(blog.coverImage) : null) || '/herobg.jpeg';
    const title = buildCleanBlogTitle(blog.title);
    const description = buildCleanBlogDesc(blog.excerpt, title.replace(/\s*\|\s*Glitz$/i, ''));

    return {
        title,
        description,
        keywords: `${blog.title}, beauty tips, nail salon San Marcos CA, hair salon San Marcos, Glitz & Glamour Studio, Jojo`,
        alternates: {
            canonical: `https://www.glitzandglamours.com/blogs/${slug}`,
        },
        openGraph: {
            title,
            description,
            type: 'article',
            publishedTime: blog.createdAt.toISOString(),
            modifiedTime: blog.updatedAt.toISOString(),
            authors: [blog.author],
            images: [{ url: coverUrl, alt: blog.title }],
            url: `https://www.glitzandglamours.com/blogs/${slug}`,
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [coverUrl],
        },
    };
}

/** Remove the first <img> from content HTML if it matches the cover image (avoids duplicate hero). */
function stripLeadingCoverImage(content: string, coverImage: string | null): string {
    if (!coverImage || !content) return content;
    const escaped = coverImage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return content
        .replace(new RegExp(`<figure[^>]*>\\s*<img[^>]*src=["'][^"']*${escaped}[^"']*["'][^>]*>\\s*(<figcaption[^>]*>.*?</figcaption>\\s*)?</figure>`, 'i'), '')
        .replace(new RegExp(`<p[^>]*>\\s*<img[^>]*src=["'][^"']*${escaped}[^"']*["'][^>]*>\\s*</p>`, 'i'), '')
        .replace(new RegExp(`<img[^>]*src=["'][^"']*${escaped}[^"']*["'][^>]*>`, 'i'), '')
        .trimStart();
}

/** Sanitizes blog content HTML: strips outer doctype/html/head/body wrappers while preserving styles, demoting body <h1> to <h2>, rewriting stale CMS URLs/images, and enforcing WCAG AA contrast and lazy image attributes */
function sanitizeBlogBody(content: string, coverImage: string | null, blogTitle?: string): string {
    if (!content) return '';
    let html = content;

    // Preserve any custom <style> tags from <head>
    const styles: string[] = [];
    const styleRegex = /<style[\s\S]*?<\/style>/gi;
    let styleMatch: RegExpExecArray | null;
    while ((styleMatch = styleRegex.exec(html)) !== null) {
        styles.push(styleMatch[0]);
    }

    // Extract inner <body> content if a full HTML document was pasted into the DB
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyMatch) {
        html = bodyMatch[1];
    } else {
        html = html
            .replace(/<!DOCTYPE[^>]*>/gi, '')
            .replace(/<html[^>]*>/gi, '')
            .replace(/<\/html>/gi, '')
            .replace(/<head[\s\S]*?<\/head>/gi, '')
            .replace(/<meta[^>]*>/gi, '')
            .replace(/<title[\s\S]*?<\/title>/gi, '');
    }

    // Strip any remaining structural, meta, title, doctype tags
    html = html
        .replace(/<!DOCTYPE[^>]*>/gi, '')
        .replace(/<\/?(html|head|body)[^>]*>/gi, '')
        .replace(/<meta[^>]*>/gi, '')
        .replace(/<title[\s\S]*?<\/title>/gi, '');

    // Strip leading cover image if duplicate
    html = stripLeadingCoverImage(html, coverImage);

    // Demote any body <h1> to <h2> so there's only one main <h1> on page
    html = html
        .replace(/<h1(\b[^>]*)>/gi, '<h2$1>')
        .replace(/<\/h1>/gi, '</h2>');

    // Remove leading duplicate heading if its plain text matches the post H1
    if (blogTitle) {
        const normTitle = blogTitle.replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase();
        html = html.replace(/^\s*<h2[^>]*>([\s\S]*?)<\/h2>\s*/i, (full, inner) => {
            const normInner = inner.replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase();
            return normInner === normTitle ? '' : full;
        });
    }

    // Rewrite bare apex URLs, legacy Setmore booking URLs, stale address/links, and broken/Unsplash images
    const localFallbacks = [
        '/services/catalog/gelx.webp',
        '/services/catalog/balayage.webp',
        '/special-events/ev-weddings.webp',
    ];
    let unsplashIdx = 0;
    html = html
        .replace(/https?:\/\/glitzandglamours\.com(?=[/"'\s<]|$)/gi, 'https://www.glitzandglamours.com')
        .replace(/https?:\/\/glitzandglamourstudio\.setmore\.com[^"'\s<]*/gi, '/book')
        .replace(/812\s+Frances\s+Dr(?:,\s*Vista,\s*CA\s*92083)?/gi, '935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078')
        .replace(/href=(["'])(?:https?:\/\/(?:www\.)?glitzandglamours\.com)?\/service-areas\/san-marcos-ca\1/gi, 'href=$1/$1')
        .replace(/https?:\/\/images\.unsplash\.com\/[^"'\s<]+/gi, () => localFallbacks[unsplashIdx++ % localFallbacks.length])
        .replace(/src=(["'])(?:\/blogs\/)?blog-img-chrome-nails\.jpg\1/gi, 'src=$1/services/catalog/gelx.webp$1')
        .replace(/src=(["'])(?:\/blogs\/)?blog-img-cheetah-nails\.jpg\1/gi, 'src=$1/services/catalog/acrylic-set.webp$1')
        .replace(/src=(["'])(?:\/blogs\/)?blog-img-fall-hair\.jpg\1/gi, 'src=$1/services/catalog/balayage.webp$1')
        .replace(/src=(["'])(?:\/blogs\/)?blog-img-hair-repair\.jpg\1/gi, 'src=$1/services/catalog/gloss.webp$1')
        .replace(/src=(["'])(?:\/blogs\/)?blog-img-[^"']+\.(?:jpe?g|png|webp)\1/gi, 'src=$1/services/catalog/gelx.webp$1');

    // Fix skipped heading levels (e.g. <h4> directly after <h2> with no preceding <h3> -> <h3>)
    let lastHeadingLevel = 2;
    html = html.replace(/<(h([2-4]))(\b[^>]*)>([\s\S]*?)<\/\1>/gi, (_full, _tag, lvlStr, attrs, inner) => {
        let lvl = Number(lvlStr);
        if (lvl === 4 && lastHeadingLevel < 3) {
            lvl = 3;
        }
        lastHeadingLevel = lvl;
        return `<h${lvl}${attrs}>${inner}</h${lvl}>`;
    });

    // Prepend preserved <style> tags
    const uniqueStyles = Array.from(new Set(styles)).join('\n');
    if (uniqueStyles && !html.includes(uniqueStyles)) {
        html = `${uniqueStyles}\n${html}`;
    }

    // Upgrade any embedded low-contrast text colors in inline or <style> CSS to WCAG AA tokens
    html = html
        .replace(/(?<![-\w])color\s*:\s*#ff2d78\b/gi, 'color: #ff8ab8')
        .replace(/(?<![-\w])color\s*:\s*#(333|444|555|666|777|888|999|aaa)\b/gi, 'color: #e2d6dc');

    // Ensure inline <img> tags have lazy loading, async decoding, low fetchPriority, and explicit dimensions
    html = html.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
        let updated = attrs;
        if (!/\bloading\s*=/i.test(updated)) updated += ' loading="lazy"';
        if (!/\bdecoding\s*=/i.test(updated)) updated += ' decoding="async"';
        if (!/\bfetchpriority\s*=/i.test(updated)) updated += ' fetchpriority="low"';
        if (!/\bwidth\s*=/i.test(updated)) updated += ' width="800"';
        if (!/\bheight\s*=/i.test(updated)) updated += ' height="450"';
        return `<img${updated}>`;
    });

    return html.trim();
}

function estimateReadTime(content: string | null, excerpt: string | null): number {
    const text = content || excerpt || '';
    // Strip HTML tags for word count
    const plain = text.replace(/<[^>]+>/g, ' ').trim();
    const words = plain.split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(words / 200));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    if (ASSET_SLUG_RE.test(slug)) return notFound();
    const fbBlog = FALLBACK_BLOGS[slug];
    const dbBlog = fbBlog
        ? null
        : await publicData.blogPost.findFirst({ where: { slug, published: true } });
    const blog = dbBlog && fbBlog
        ? {
              ...dbBlog,
              title: fbBlog.title,
              excerpt: fbBlog.excerpt,
              content: fbBlog.content,
              coverImage: fbBlog.coverImage || dbBlog.coverImage,
              tags: dbBlog.tags || fbBlog.tags,
          }
        : (fbBlog || dbBlog || null);
    if (!blog) return notFound();
    const coverUrl = blog.coverImage ? resolveImageUrl(blog.coverImage) : null;
    const readTime = estimateReadTime(blog.content, blog.excerpt);
    const displayTitle = stripBlogBrandSuffix(blog.title);

    const survivingSlugs = Object.keys(FALLBACK_BLOGS)
        .filter((s) => !EXCLUDED_BLOG_SLUGS.has(s))
        .sort();
    const curIdx = survivingSlugs.indexOf(slug);
    const relatedGuides = [1, 2, 4]
        .map((offset) => {
            if (survivingSlugs.length <= 1) return null;
            const base = curIdx >= 0 ? curIdx : 0;
            const targetSlug = survivingSlugs[(base + offset) % survivingSlugs.length];
            return targetSlug && targetSlug !== slug ? FALLBACK_BLOGS[targetSlug] : null;
        })
        .filter((b): b is NonNullable<typeof b> => !!b);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: blog.title,
        image: coverUrl ? [coverUrl.startsWith('/') ? `https://www.glitzandglamours.com${coverUrl}` : coverUrl] : [], // schema.org needs absolute URLs
        datePublished: blog.createdAt.toISOString(),
        dateModified: blog.updatedAt.toISOString(),
        author: [{ '@type': 'Person', name: blog.author }],
        publisher: {
            '@type': 'Organization',
            name: 'Glitz & Glamour Studio',
            logo: {
                '@type': 'ImageObject',
                url: 'https://www.glitzandglamours.com/favicon-glitz.png',
            },
        },
        description: blog.excerpt,
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://www.glitzandglamours.com/blogs/${slug}`,
        },
    };

    const breadcrumbJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.glitzandglamours.com/blogs' },
            { '@type': 'ListItem', position: 3, name: blog.title, item: `https://www.glitzandglamours.com/blogs/${slug}` },
        ],
    };

    return (
        <>
            <ViewTracker slug={slug} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

            <div className="post-page">
                {/* ─── Hero ─── */}
                <header className="post-hero">
                    {coverUrl ? (
                        <img
                            src={coverUrl}
                            alt={blog.title}
                            width={140}
                            height={92}
                            loading="eager"
                            decoding="async"
                            fetchPriority="high"
                            className="post-hero-bg"
                        />
                    ) : (
                        <div className="post-hero-no-img" />
                    )}
                    <div className="post-hero-gradient" />
                    <div className="post-hero-content">
                        <div className="post-top-nav-row">
                            <Link href="/blogs" className="post-back-link no-press">
                                <ChevronLeft size={15} /> Back to Blog
                            </Link>
                            <nav className="post-breadcrumb" aria-label="Breadcrumb">
                                <Link href="/">Home</Link>
                                <span className="post-breadcrumb-sep">›</span>
                                <Link href="/blogs">Blog</Link>
                                <span className="post-breadcrumb-sep">›</span>
                                <span className="post-breadcrumb-current">{blog.title}</span>
                            </nav>
                        </div>

                        {blog.tags && (
                            <div className="post-tags-row">
                                {blog.tags.split(',').map((t: string) => t.trim()).filter(Boolean).map((tag: string) => (
                                    <span key={tag} className="post-tag-pill">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        <h1 className="post-hero-title">{displayTitle}</h1>

                        <div className="post-hero-meta">
                            <span className="post-hero-meta-item">
                                <div className="post-hero-author-avatar">
                                    {blog.author.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()}
                                </div>
                                {blog.author}
                            </span>
                            <span className="post-hero-meta-item">
                                <Calendar size={14} color="#ff8ab8" />
                                {new Date(blog.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric', month: 'long', day: 'numeric'
                                })}
                            </span>
                            <span className="post-read-time-pill">
                                <Clock size={11} /> {readTime} min read
                            </span>
                            {(blog.views ?? 0) > 0 && (
                                <span className="post-views-pill">
                                    <Eye size={11} /> {blog.views} views
                                </span>
                            )}
                        </div>
                    </div>
                </header>

                {/* ─── Article Body ─── */}
                <div className="post-body-wrap">
                    <article className="post-article-surface">
                        <div
                            className="blog-content"
                            dangerouslySetInnerHTML={{ __html: sanitizeBlogBody(blog.content, blog.coverImage, blog.title) }}
                        />
                    </article>

                    {/* ─── Author Bio Card ─── */}
                    <aside className="post-author-card" aria-label="About the author">
                        <div className="post-author-badge-avatar">
                            {blog.author.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>{blog.author}</span>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                                    fontSize: '11px', fontWeight: 700, color: '#E2C286',
                                    background: 'rgba(226, 194, 134, 0.12)',
                                    border: '1px solid rgba(226, 194, 134, 0.35)',
                                    padding: '2px 10px', borderRadius: '50px'
                                }}>
                                    <Award size={11} /> Master Stylist &amp; Founder
                                </span>
                            </div>
                            <p style={{ fontSize: '13.5px', color: '#e2d6dc', lineHeight: 1.65, margin: 0 }}>
                                Licensed cosmetologist, master colorist, and nail artist at Glitz &amp; Glamour Studio in San Marcos, CA — specializing in Apres Gel-X, dimensional balayage, and North County bridal glam.
                            </p>
                        </div>
                    </aside>

                    {/* ─── Flagship Salon Services Internal Links ─── */}
                    <section
                        className="post-services-card"
                        aria-label="Explore Our Flagship Salon Services in San Marcos & Vista"
                    >
                        <h2
                            style={{
                                fontSize: '18px',
                                fontWeight: 800,
                                color: '#fff',
                                margin: '0 0 8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <Sparkles size={16} color="#ff8ab8" />
                            Explore Our Flagship Salon Services in San Marcos &amp; Vista
                        </h2>
                        <p
                            style={{
                                fontSize: '13.5px',
                                color: '#e2d6dc',
                                margin: '0 0 18px',
                                lineHeight: 1.65,
                            }}
                        >
                            Visit Glitz &amp; Glamour Studio at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 — serving San Marcos, Vista, Carlsbad &amp; Escondido:
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {[
                                { href: '/services/nails', label: 'Nail Salon in San Marcos' },
                                { href: '/services/pedicures', label: 'Detox & Jelly Pedicures' },
                                { href: '/services/hair', label: 'Hair Color & Haircuts' },
                                { href: '/services/waxing', label: 'Brazilian & Brow Waxing' },
                                { href: '/services/facials', label: 'Custom Studio Facials' },
                                { href: '/services/gelx', label: 'Apres Gel-X Nails ($60+)' },
                                { href: '/services/acrylic-set', label: 'Acrylic Full Sets ($65+)' },
                                { href: '/services/manicure', label: 'Structured BIAB Manicure ($40+)' },
                                { href: '/services/classic-foot-soak-detox', label: 'Classic Detox Pedicure ($65+)' },
                                { href: '/services/balayage', label: 'Custom Balayage ($380+)' },
                                { href: '/services/highlights', label: 'Foil Highlights ($380+)' },
                                { href: '/services/womens-haircut', label: "Women's Haircut ($65+)" },
                                { href: '/services/waxing-services', label: 'Female Brazilian Wax ($60+)' },
                                { href: '/special-events/weddings-bridal', label: 'San Diego Bridal Hair & Makeup' },
                                { href: '/', label: 'San Marcos Flagship Salon' },
                                { href: '/service-areas/vista-ca', label: 'Vista, CA Salon Guide' },
                            ].map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="post-service-pill"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* ─── Book CTA ─── */}
                    <div className="post-cta-strip">
                        <div className="post-cta-text">
                            <p className="post-cta-title">Love what you&apos;re reading?</p>
                            <p className="post-cta-sub">Book an appointment and experience the Glitz &amp; Glamour difference in person.</p>
                        </div>
                        <Link href="/book" className="btn-primary" style={{ flexShrink: 0 }}>
                            Book Now <ArrowRight size={15} />
                        </Link>
                    </div>

                    {/* ─── Related Beauty Guides (Internal Link Graph) ─── */}
                    {relatedGuides.length > 0 && (
                        <section className="post-services-card" aria-label="Related Beauty Guides">
                            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff', margin: '0 0 14px' }}>
                                Related San Marcos Beauty Guides
                            </h2>
                            <div className="post-related-grid">
                                {relatedGuides.map((g) => (
                                    <Link key={g.slug} href={`/blogs/${g.slug}`} className="post-related-link">
                                        <span className="post-related-title">{stripBlogBrandSuffix(g.title)}</span>
                                        <span className="post-related-cta">Read Guide →</span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* ─── Comments ─── */}
                    <CommentsSection slug={slug} />
                </div>
            </div>
        </>
    );
}
