import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, Image as ImageIcon, MapPin, Newspaper, X } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { EventItem, GalleryItem, NewsItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { SectionHeader } from '../components/SectionHeader';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal, MotionReveal } from '../components/MotionReveal';

export function NewsEventsPage() {
  const [activeTab, setActiveTab] = useState<'news' | 'events' | 'gallery'>('news');
  const [eventFilter, setEventFilter] = useState<'ALL' | 'upcoming' | 'past'>('ALL');
  const [albumFilter, setAlbumFilter] = useState('ALL');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const prefersReduced = useReducedMotion();

  const { data: news = [] } = useQuery({
    queryKey: ['public-news'],
    queryFn: () => apiRequest<NewsItem[]>('/public/news'),
  });

  const { data: events = [] } = useQuery({
    queryKey: ['public-events', eventFilter],
    queryFn: () => apiRequest<EventItem[]>(`/public/events?filter=${eventFilter}`),
  });

  const { data: gallery = [] } = useQuery({
    queryKey: ['public-gallery'],
    queryFn: () => apiRequest<GalleryItem[]>('/public/gallery'),
  });

  const albums = useMemo(() => {
    const set = new Set(gallery.map((g) => g.albumName));
    return ['ALL', ...Array.from(set)];
  }, [gallery]);

  const filteredGallery = useMemo(
    () => (albumFilter === 'ALL' ? gallery : gallery.filter((g) => g.albumName === albumFilter)),
    [gallery, albumFilter]
  );

  const showcasePhotos = [
    {
      id: 'inst-1',
      title: 'CRPF Applied Research Laboratory',
      albumName: 'Campus Infrastructure',
      category: 'Facilities',
      caption: 'Precision instrumentation and collaborative engineering workstations.',
      src: '/images/hero-research-lab.webp',
    },
    {
      id: 'inst-2',
      title: 'Innovation Park Glass Atrium',
      albumName: 'Campus Infrastructure',
      category: 'Facilities',
      caption: 'Cambridge Institute of Technology — CRPF collaborative facility.',
      src: '/images/about-campus-atrium.webp',
    },
    {
      id: 'inst-3',
      title: 'Deep-Tech Incubation & Prototyping Studio',
      albumName: 'Startup Incubation',
      category: 'Incubation',
      caption: 'Founders building embedded IoT and robotics hardware prototypes.',
      src: '/images/incubation-hub.webp',
    },
    {
      id: 'inst-4',
      title: 'Executive Technical Training Seminar',
      albumName: 'Capacity Building',
      category: 'Workshops',
      caption: 'Hands-on laboratory training cohorts for engineers and faculty.',
      src: '/images/training-workshop.webp',
    },
  ];

  const openLightbox = (item: GalleryItem) => {
    setLightboxItem(item);
    lightboxRef.current?.showModal();
  };

  const closeLightbox = () => {
    lightboxRef.current?.close();
    setLightboxItem(null);
  };

  return (
    <>
      <SeoHead
        title="News, Events & Gallery | Cambrian Research Park Foundation"
        description="Latest announcements, research achievements, workshops, conferences, upcoming and past events, and institutional photo gallery."
        canonicalPath="/news-events"
      />

      <PageHeroBand
        indexCode="08"
        eyebrow="Updates & Media"
        title={
          <>
            News, <span className="crpf-text-electric-shimmer font-bold">Events</span> &amp;{' '}
            <span className="crpf-text-electric-shimmer font-bold">Media Gallery</span>
          </>
        }
        description="Institutional updates, research milestones, upcoming workshops and conferences, and campus innovation photography."
        bottomSlot={
          <div className="flex flex-wrap gap-3" role="tablist" aria-label="News, Events and Gallery sections">
            {[
              { id: 'news', label: 'News & Announcements', icon: Newspaper },
              { id: 'events', label: 'Events & Conferences', icon: Calendar },
              { id: 'gallery', label: 'Media Gallery', icon: ImageIcon },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as 'news' | 'events' | 'gallery')}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'crpf-cta-btn crpf-cta-electric'
                    : 'border border-platinum/25 bg-sapphire-card/85 text-ice hover:border-electric/60 hover:bg-sapphire'
                }`}
              >
                <tab.icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        }
      />

      <section className="bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeTab === 'news' && (
              <motion.div
                key="tab-news"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <SectionHeader indexCode="A" eyebrow="Announcements" title="Institutional News & Research Updates" />
                <div className="crpf-swiss-grid mt-10 overflow-hidden rounded-xl md:grid-cols-2 lg:grid-cols-3 shadow-editorial">
                  {news.map((item, idx) => (
                    <MotionReveal key={item.id} delay={idx * 0.04} className="crpf-swiss-cell group overflow-hidden">
                      <article className="flex h-full flex-col">
                      {item.coverImage?.url && (
                        <div className="overflow-hidden border-b border-sage-border">
                          <img
                            src={resolveMediaUrl(item.coverImage.url) || ''}
                            alt={item.coverImage.altText || item.title}
                            loading="lazy"
                            className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold uppercase tracking-wider text-champagne-dark">{item.category}</span>
                          {item.isDemo && <DemoBadge label="Sample" />}
                        </div>
                        <h2 className="mt-3 font-serif text-xl font-semibold text-forest">{item.title}</h2>
                        <p className="mt-2 flex-1 text-sm text-ink-muted">{item.summary}</p>
                        <div className="mt-4 flex items-center justify-between border-t border-sage-border/70 pt-4 text-xs">
                          {item.publishedAt && (
                            <time dateTime={item.publishedAt} className="text-ink-muted">
                              {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </time>
                          )}
                          <Link
                            to={`/news-events/news/${item.slug}`}
                            className="crpf-link-underline font-bold text-champagne-dark"
                          >
                            <span>Read Full Story</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                      </article>
                    </MotionReveal>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'events' && (
              <motion.div
                key="tab-events"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <SectionHeader
                  indexCode="B"
                  eyebrow="Calendar"
                  title="Workshops, Conferences & Symposia"
                  layout="split"
                  actionSlot={
                    <div className="flex gap-2">
                      {(['ALL', 'upcoming', 'past'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          aria-pressed={eventFilter === f}
                          onClick={() => setEventFilter(f)}
                          className={`rounded-md px-3.5 py-2 text-xs font-semibold capitalize transition-all ${
                            eventFilter === f
                              ? 'bg-forest text-ivory shadow-sm'
                              : 'border border-sage-border bg-ivory-card text-forest hover:bg-sage/60'
                          }`}
                        >
                          {f === 'ALL' ? 'All Events' : `${f} Events`}
                        </button>
                      ))}
                    </div>
                  }
                />

                <div className="crpf-swiss-grid mt-10 overflow-hidden rounded-xl md:grid-cols-2 shadow-editorial">
                  {events.map((evt, idx) => (
                    <MotionReveal key={evt.id} delay={idx * 0.04} className="crpf-swiss-cell group p-7">
                      <article className="flex h-full flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded border border-sage-border bg-sage/65 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-forest">
                          {evt.eventType} · {evt.isPast ? 'Past Event' : 'Upcoming'}
                        </span>
                        {evt.isDemo && <DemoBadge label="Sample" />}
                      </div>
                      <h2 className="mt-3 font-serif text-2xl font-semibold text-forest">{evt.title}</h2>
                      <p className="mt-2 flex-1 text-sm text-ink-muted">{evt.description}</p>
                      <div className="mt-4 space-y-1.5 border-t border-sage-border/70 pt-4 text-xs text-ink-muted">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-champagne-dark" aria-hidden="true" />
                          <span>
                            {new Date(evt.startDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-champagne-dark" aria-hidden="true" />
                          <span>{evt.venue}</span>
                        </p>
                      </div>
                      <div className="mt-4">
                        <Link
                          to={`/news-events/events/${evt.slug}`}
                          className="crpf-link-underline text-xs font-bold text-champagne-dark"
                        >
                          <span>View Event Details</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                        </Link>
                      </div>
                      </article>
                    </MotionReveal>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'gallery' && (
              <motion.div
                key="tab-gallery"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <SectionHeader
                  indexCode="C"
                  eyebrow="Visual Archive"
                  title="Media & Facility Gallery"
                  layout="split"
                  actionSlot={
                    albums.length > 1 ? (
                      <div className="flex flex-wrap gap-2">
                        {albums.map((alb) => (
                          <button
                            key={alb}
                            type="button"
                            onClick={() => setAlbumFilter(alb)}
                            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                              albumFilter === alb
                                ? 'bg-forest text-ivory shadow-sm'
                                : 'border border-sage-border bg-ivory-card text-forest hover:bg-sage/60'
                            }`}
                          >
                            {alb === 'ALL' ? 'All Albums' : alb}
                          </button>
                        ))}
                      </div>
                    ) : undefined
                  }
                />

                <div className="crpf-swiss-grid mt-10 overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-3 shadow-editorial">
                  {filteredGallery.map((item, idx) => (
                    <ImageReveal key={item.id} delay={idx * 0.04} className="crpf-swiss-cell group overflow-hidden">
                      <figure className="flex h-full flex-col">
                        <button
                          type="button"
                          data-cursor-view="View"
                          onClick={() => openLightbox(item)}
                          className="block w-full overflow-hidden border-b border-sage-border text-left"
                          aria-label={`Open full-screen photo: ${item.title}`}
                        >
                          <img
                            src={resolveMediaUrl(item.mediaAsset.url) || ''}
                            alt={item.mediaAsset.altText || item.title}
                            loading="lazy"
                            className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                        <figcaption className="p-5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-champagne-dark">
                            {item.albumName}
                          </span>
                          <h3 className="mt-1 text-sm font-bold text-forest">{item.title}</h3>
                          {item.caption && <p className="mt-1 text-xs text-ink-muted">{item.caption}</p>}
                        </figcaption>
                      </figure>
                    </ImageReveal>
                  ))}

                  {filteredGallery.length === 0 &&
                    showcasePhotos.map((photo, idx) => (
                      <ImageReveal key={photo.id} delay={idx * 0.04} className="crpf-swiss-cell group overflow-hidden">
                        <figure className="flex h-full flex-col">
                          <button
                            type="button"
                            data-cursor-view="View"
                            onClick={() =>
                              openLightbox({
                                id: photo.id,
                                slug: photo.id,
                                title: photo.title,
                                albumName: photo.albumName,
                                category: photo.category,
                                caption: photo.caption,
                                mediaAssetId: photo.id,
                                mediaAsset: {
                                  id: photo.id,
                                  originalName: photo.title,
                                  mimeType: 'image/webp',
                                  url: photo.src,
                                  altText: photo.title,
                                },
                                displayOrder: 0,
                                status: 'PUBLISHED',
                                isDemo: false,
                              })
                            }
                            className="block w-full overflow-hidden border-b border-sage-border text-left"
                            aria-label={`Open full-screen photo: ${photo.title}`}
                          >
                            <img
                              src={photo.src}
                              alt={photo.title}
                              loading="lazy"
                              className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </button>
                          <figcaption className="p-5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-champagne-dark">
                              {photo.albumName}
                            </span>
                            <h3 className="mt-1 text-sm font-bold text-forest">{photo.title}</h3>
                            <p className="mt-1 text-xs text-ink-muted">{photo.caption}</p>
                          </figcaption>
                        </figure>
                      </ImageReveal>
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Native <dialog> Full-Screen Lightbox */}
      <dialog
        ref={lightboxRef}
        aria-label={lightboxItem ? lightboxItem.title : 'Image preview'}
        onClick={(e) => {
          if (e.target === lightboxRef.current) closeLightbox();
        }}
        onCancel={closeLightbox}
        className="crpf-dialog w-full max-w-4xl rounded-xl border border-champagne/30 bg-forest-deep p-3 text-ivory shadow-2xl"
      >
        {lightboxItem && (
          <div className="crpf-validation-msg">
            <div className="flex items-center justify-between px-2 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-champagne">
                  {lightboxItem.albumName}
                </p>
                <h2 className="font-serif text-xl font-semibold text-ivory">{lightboxItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close image lightbox"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-champagne/30 text-ivory transition-colors hover:bg-forest-secondary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <img
              src={resolveMediaUrl(lightboxItem.mediaAsset.url) || ''}
              alt={lightboxItem.mediaAsset.altText || lightboxItem.title}
              className="max-h-[75vh] w-full rounded-lg bg-forest-deep/60 object-contain"
            />
            {lightboxItem.caption && (
              <p className="px-2 pt-3 text-sm text-ivory/80">{lightboxItem.caption}</p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
