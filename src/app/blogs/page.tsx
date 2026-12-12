import { publicData } from "@/lib/publicData";
import Link from 'next/link';
import { resolveImageUrl } from '@/lib/imageUrl';
import type { Metadata } from 'next';
import BlogsClient from './BlogsClient';
import FeaturedImage from './FeaturedImage';
import { FALLBACK_BLOGS } from '@/data/fallbackBlogs';
import { EXCLUDED_BLOG_SLUGS } from '@/data/excludedSlugs';
import '@/styles/blogs-index.css';

export const revalidate = 3600;

export const metadata: Metadata = {
    title: 'Beauty, Nail, Hair & Bridal Blog | San Marcos, CA | Glitz',
    description:
        'Explore 2026 nail trends, Gel-X vs. acrylics, BIAB, balayage costs & bridal hair guides from Glitz & Glamour Studio in San Marcos, CA.',
    keywords: 'beauty blog San Marcos CA, nail trends San Marcos, Gel-X vs acrylics, balayage price San Marcos, bridal hair makeup San Diego, Jojo',
    alternates: {
        canonical: 'https://www.glitzandglamours.com/blogs',
    },
    openGraph: {
        title: 'Beauty, Nail, Hair & Bridal Blog | San Marcos, CA | Glitz',
        description:
            'Explore 2026 nail trends, Gel-X vs. acrylics, BIAB, balayage costs & bridal hair guides from Glitz & Glamour Studio in San Marcos, CA.',
        type: 'website',
        url: 'https://www.glitzandglamours.com/blogs',
        images: [{ url: '/herobg.jpeg', width: 1200, height: 630, alt: 'Glitz & Glamour Beauty Blog — San Marcos, CA' }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Beauty, Nail, Hair & Bridal Blog | San Marcos, CA | Glitz',
        description:
            'Explore 2026 nail trends, Gel-X vs. acrylics, BIAB, balayage costs & bridal hair guides from Glitz & Glamour Studio in San Marcos, CA.',
        images: ['/herobg.jpeg'],
    },
};

function estimateReadTime(excerpt: string | null, content?: string | null): number {
    const text = excerpt || content || '';
    const words = text.trim().split(/\s+/).length;
    return Math.max(4, Math.ceil(words / 20));
}

export default async function BlogsIndexPage() {
    const blogs = await publicData.blogPost.findMany({
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            coverImage: true,
            author: true,
            createdAt: true,
            views: true,
            tags: true,
        },
    }).catch(() => []);

    const allBlogs = blogs
        .filter((b) => !EXCLUDED_BLOG_SLUGS.has(b.slug))
        .map((b) => {
            const fb = FALLBACK_BLOGS[b.slug];
            return fb
                ? {
                      ...b,
                      title: fb.title,
                      excerpt: fb.excerpt,
                      coverImage: fb.coverImage || b.coverImage,
                      tags: b.tags || fb.tags,
                  }
                : b;
        });

    for (const fb of Object.values(FALLBACK_BLOGS)) {
        if (EXCLUDED_BLOG_SLUGS.has(fb.slug)) continue;
        if (!allBlogs.some((b) => b.slug === fb.slug)) {
            allBlogs.push({
                id: fb.id,
                slug: fb.slug,
                title: fb.title,
                excerpt: fb.excerpt,
                coverImage: fb.coverImage,
                author: fb.author,
                createdAt: fb.createdAt,
                views: fb.views,
                tags: fb.tags,
                content: fb.content,
                published: true,
                seoConfig: null,
                updatedAt: fb.updatedAt,
            });
        }
    }

    allBlogs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const featured = allBlogs[0] ?? null;
    const featuredCoverUrl = featured?.coverImage
        ? resolveImageUrl(featured.coverImage)
        : null;

    const blogJsonLdGraph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'ItemList',
                name: 'Glitz & Glamour Beauty Blog',
                description: 'Expert beauty tutorials, nail trends, hair color guides, and bridal tips in San Marcos & Vista, CA.',
                url: 'https://www.glitzandglamours.com/blogs',
                numberOfItems: allBlogs.length,
                itemListElement: allBlogs.map((b: any, i: number) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    url: `https://www.glitzandglamours.com/blogs/${b.slug}`,
                    name: b.title,
                })),
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
                    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.glitzandglamours.com/blogs' },
                ],
            },
        ],
    };

    const clientBlogs = allBlogs.map((b: any) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        excerpt: b.excerpt ?? null,
        coverImage: b.coverImage ? (resolveImageUrl(b.coverImage) ?? null) : null,
        author: b.author,
        createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
        viewCount: b.views ?? 0,
        tags: b.tags ?? null,
    }));

    const featuredClientBlog = featured
        ? {
            id: featured.id,
            slug: featured.slug,
            title: featured.title,
            excerpt: featured.excerpt ?? null,
            coverImage: featuredCoverUrl ?? null,
            author: featured.author,
            createdAt: featured.createdAt instanceof Date ? featured.createdAt.toISOString() : featured.createdAt,
            viewCount: featured.views ?? 0,
            tags: featured.tags ?? null,
        }
        : null;

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLdGraph) }} />

            <div className="blogs-page">
                <nav className="blogs-breadcrumb" aria-label="Breadcrumb">
                    <Link href="/">Home</Link>
                    <span className="blogs-breadcrumb-sep">›</span>
                    <span className="blogs-breadcrumb-current">Blog</span>
                </nav>

                <div className={`blogs-hero${featured ? '' : ' blogs-hero-empty'}`}>
                    <div className="blogs-hero-header-panel">
                        <span className="blogs-hero-badge">Beauty Journal</span>
                        <h1 className="blogs-hero-heading">
                            San Marcos <span className="grad">Beauty, Nail &amp; Hair</span> Guides
                        </h1>
                        <p className="blogs-hero-sub">
                            Transparent pricing guides, Apres Gel-X &amp; BIAB comparisons, dimensional balayage care, and North County bridal timelines written by Jojo at Glitz &amp; Glamour Studio in San Marcos, CA.
                        </p>
                    </div>

                    {featuredClientBlog && (
                        <Link href={`/blogs/${featuredClientBlog.slug}`} className="featured-card">
                            {featuredClientBlog.coverImage ? (
                                <FeaturedImage src={featuredClientBlog.coverImage} alt={featuredClientBlog.title} />
                            ) : (
                                <div className="featured-card-fallback" />
                            )}
                            <div className="featured-card-gradient" />
                            <div className="featured-card-content">
                                <div className="featured-chip">Latest Article</div>
                                <h2 className="featured-title">{featuredClientBlog.title}</h2>
                                {featuredClientBlog.excerpt && (
                                    <p className="featured-excerpt">{featuredClientBlog.excerpt}</p>
                                )}
                                <div className="featured-meta">
                                    <span className="featured-meta-item">{featuredClientBlog.author}</span>
                                    <span className="featured-meta-item">
                                        {new Date(featuredClientBlog.createdAt).toLocaleDateString('en-US', {
                                            month: 'long', day: 'numeric', year: 'numeric'
                                        })}
                                    </span>
                                    <span className="featured-meta-item">
                                        {estimateReadTime(featuredClientBlog.excerpt)} min read
                                    </span>
                                    <span className="featured-cta">Read Now →</span>
                                </div>
                            </div>
                        </Link>
                    )}
                </div>

                {allBlogs.length > 0 && (
                    <section className="blogs-section" aria-label="All blog posts">
                        <div className="blogs-section-header">
                            <h2 className="blogs-section-title">
                                All Articles
                                <div className="blogs-section-line" />
                            </h2>
                            <span className="blogs-count-badge">{allBlogs.length} posts</span>
                        </div>

                        <BlogsClient blogs={clientBlogs} />
                    </section>
                )}

                {allBlogs.length === 0 && (
                    <div className="blogs-index-empty">
                        <p>Our first article is coming soon — check back shortly!</p>
                    </div>
                )}
            </div>
        </>
    );
}
