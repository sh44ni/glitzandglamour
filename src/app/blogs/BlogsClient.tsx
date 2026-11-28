'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

export interface BlogCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  author: string;
  createdAt: string;
  tags: string | null;
  viewCount?: number;
  readTime?: number;
}

interface Props {
  blogs: BlogCardData[];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function estimateReadTime(excerpt: string | null): number {
  if (!excerpt) return 4;
  const words = excerpt.trim().split(/\s+/).length;
  return Math.max(4, Math.ceil(words / 20));
}

function getAllTags(blogs: BlogCardData[]): string[] {
  const set = new Set<string>();
  blogs.forEach(b => {
    if (b.tags) {
      b.tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => set.add(t));
    }
  });
  return Array.from(set).slice(0, 8);
}

function BlogCard({ blog, coverUrl }: { blog: BlogCardData; coverUrl: string | null }) {
  const readTime = estimateReadTime(blog.excerpt);
  const firstTag = blog.tags ? blog.tags.split(',')[0]?.trim() : '';
  const [imgFailed, setImgFailed] = useState(false);
  const initials = blog.author.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Link href={`/blogs/${blog.slug}`} className="blog-card-link">
      <article className="blog-card">
        <div className="blog-card-img-wrap">
          {coverUrl && !imgFailed ? (
            <img
              src={coverUrl}
              alt={blog.title}
              width={800}
              height={450}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="blog-card-img"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="blog-card-img-placeholder">
              <span className="blog-card-placeholder-text">G&amp;G</span>
            </div>
          )}
          <div className="blog-card-img-overlay" />
          {firstTag && <span className="blog-card-tag-badge">{firstTag}</span>}
        </div>

        <div className="blog-card-body">
          <div className="blog-card-meta">
            <span className="blog-card-meta-item">{formatDate(blog.createdAt)}</span>
            <span className="blog-card-meta-divider">·</span>
            <span className="blog-card-meta-item">{readTime} min read</span>
            {(blog.viewCount ?? 0) > 0 && (
              <>
                <span className="blog-card-meta-divider">·</span>
                <span className="blog-card-meta-item">{blog.viewCount} views</span>
              </>
            )}
          </div>

          <h2 className="blog-card-title">{blog.title}</h2>
          {blog.excerpt && <p className="blog-card-excerpt">{blog.excerpt}</p>}

          <div className="blog-card-footer">
            <div className="blog-card-author">
              <div className="blog-card-avatar">{initials}</div>
              <span className="blog-card-author-name">{blog.author}</span>
            </div>
            <span className="blog-card-read-cta">Read →</span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export default function BlogsClient({ blogs }: Props) {
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => getAllTags(blogs), [blogs]);

  const filtered = useMemo(() => {
    let result = blogs;
    if (activeTag) {
      result = result.filter(b =>
        b.tags && b.tags.split(',').map(t => t.trim()).includes(activeTag)
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(b =>
        b.title.toLowerCase().includes(q) ||
        (b.excerpt?.toLowerCase().includes(q)) ||
        b.author.toLowerCase().includes(q)
      );
    }
    return result;
  }, [blogs, search, activeTag]);

  return (
    <>
      <div className="blogs-search-wrap">
        <span className="blogs-search-icon" aria-hidden="true">⌕</span>
        <input
          className="blogs-search"
          type="search"
          placeholder="Search articles…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search blog articles"
        />
      </div>

      {allTags.length > 0 && (
        <div className="blogs-tags" role="group" aria-label="Filter by topic">
          <button
            className={`blogs-tag-btn${!activeTag ? ' active' : ''}`}
            onClick={() => setActiveTag(null)}
          >
            All Posts
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              className={`blogs-tag-btn${activeTag === tag ? ' active' : ''}`}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {!search && !activeTag && blogs.length > 0 && (
        <div className="trending-strip">
          <span className="trending-label">Trending:</span>
          {blogs.slice(0, 4).map(b => (
            <Link key={b.id} href={`/blogs/${b.slug}`} className="trending-pill">
              {b.title.length > 36 ? b.title.slice(0, 36) + '…' : b.title}
            </Link>
          ))}
        </div>
      )}

      <div className="blogs-grid">
        {filtered.length === 0 ? (
          <div className="blogs-empty">
            <p className="blogs-empty-title">No Articles Found</p>
            <p className="blogs-empty-sub">Try a different search or clear the filter.</p>
          </div>
        ) : (
          filtered.map(blog => (
            <BlogCard key={blog.id} blog={blog} coverUrl={blog.coverImage ?? null} />
          ))
        )}
      </div>

      <section className="blogs-pillars" aria-label="Beauty & Salon Guide Topics">
        <div className="blogs-pillars-card">
          <h2>What You Will Learn in the Glitz &amp; Glamour Studio Journal</h2>
          <p className="blogs-pillars-lead">
            Every guide is written from hands-on studio experience at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 — helping North County clients across San Marcos, Vista, Carlsbad, Oceanside, and Escondido compare nail systems, estimate hair color budgets, and plan stress-free wedding and quinceañera timelines.
          </p>
          <div className="blogs-pillars-grid">
            <div className="blogs-pillar-box">
              <h3>Nail Salon &amp; Gel-X Guides</h3>
              <p>Compare Apres Gel-X extensions ($60+), structured BIAB builder gel manicures ($40+), and hard acrylic full sets ($65+) plus seasonal chrome nail art trends.</p>
              <Link href="/services/nails" className="blogs-pillar-link">Explore Nail Services →</Link>
            </div>
            <div className="blogs-pillar-box">
              <h3>Balayage, Gloss &amp; Blowout Care</h3>
              <p>Real pricing breakdowns for custom lived-in balayage ($380+), dimensional foil highlights, acidic gloss toners ($65+), and humidity-proof blowout maintenance.</p>
              <Link href="/services/hair" className="blogs-pillar-link">Explore Hair Services →</Link>
            </div>
            <div className="blogs-pillar-box">
              <h3>Facials &amp; Waxing Aftercare</h3>
              <p>Prep and post-care checklists for bump-free Brazilian waxing ($60+), brow shaping, and pore-clearing extraction facials ($85+).</p>
              <Link href="/services/waxing" className="blogs-pillar-link">Explore Waxing &amp; Facials →</Link>
            </div>
            <div className="blogs-pillar-box">
              <h3>Bridal &amp; Quinceañera Planning</h3>
              <p>Venue-tested schedules for Twin Oaks, The Lakehouse, and The Vistonian plus tiara anchoring, bridal party sizing, and Marine Corps Ball glam.</p>
              <Link href="/special-events" className="blogs-pillar-link">Explore Special Events →</Link>
            </div>
          </div>

          <div className="blogs-quick-faq">
            <h3>Quick Salon Guide Answers</h3>
            <div className="blogs-faq-grid">
              <div className="blogs-pillar-box">
                <h4>How long do Gel-X vs. BIAB nails last?</h4>
                <p>Apres Gel-X extensions last 3 to 4 weeks with soak-off removal, while structured rubber-base BIAB overlays strengthen natural nails cleanly between 2-to-3-week fills.</p>
              </div>
              <div className="blogs-pillar-box">
                <h4>How far ahead should I book event glam?</h4>
                <p>Reserve bridal trials 2 to 3 months in advance and quinceañera or Marine Corps Ball hair and makeup slots 4 to 6 weeks prior for weekend venue availability.</p>
              </div>
              <div className="blogs-pillar-box">
                <h4>Where is the San Marcos studio located?</h4>
                <p>Visit 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 with complimentary parking — roughly 7 minutes from Vista and 15 minutes from Carlsbad or Escondido.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="blog-newsletter">
        <div className="blog-newsletter-card">
          <h2 className="blog-newsletter-title">Never Miss a Trend</h2>
          <p className="blog-newsletter-sub">
            Book an appointment at our San Marcos studio and experience personalized nails, hair color, facials, and event glam in person.
          </p>
          <Link href="/book" className="btn-primary blog-newsletter-cta">
            Book Your Appointment →
          </Link>
        </div>
      </div>
    </>
  );
}
