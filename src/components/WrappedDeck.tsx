import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  FileUp,
  LayoutGrid,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { downloadWrappedPosterPng } from '../lib/posterCanvas.ts';
import type { LinkedInWrappedData } from '../types/wrapped.ts';
import {
  BangersCard,
  LetterCard,
  NetworkCard,
  RoastCard,
  RpgPersonaCard,
  TimelineCard,
  WritingAgeCard,
} from './WrappedCards.tsx';

interface WrappedDeckProps {
  data: LinkedInWrappedData;
  onBackHome: () => void;
  onOpenCustomize: () => void;
  onOpenImport: () => void;
  onNotify: (msg: string) => void;
}

const SLIDE_NAMES = [
  'Persona Summary',
  'Top Posts & Heatmap',
  'Writing Age',
  'Posting Rhythm',
  '2026 Timeline',
  'Network Orbit',
  'Year-End Note',
];
const AUTO_ADVANCE_MS = 6500;

export function WrappedDeck({
  data,
  onBackHome,
  onOpenCustomize,
  onOpenImport,
  onNotify,
}: WrappedDeckProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'story'>('grid');
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    if (viewMode !== 'story' || isPaused || slideIndex >= SLIDE_NAMES.length - 1) return;

    setProgressPct(0);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / AUTO_ADVANCE_MS) * 100);
      setProgressPct(pct);
      if (elapsed >= AUTO_ADVANCE_MS) {
        setSlideIndex((prev) => Math.min(SLIDE_NAMES.length - 1, prev + 1));
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, slideIndex, isPaused]);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/?id=${encodeURIComponent(data.handle)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      onNotify(`Copied share link for @${data.handle}`);
    } catch {
      onNotify(`Share link: ?id=${data.handle}`);
    }
  };

  const handleShareToLinkedIn = () => {
    const summary = encodeURIComponent(
      `My ${data.year} LinkedIn Wrapped by Yearfluence: ${data.archetype.title} · ${data.content.postsPublished} posts · Writing Age ${data.writingAge.age}.`
    );
    const url = encodeURIComponent(`${window.location.origin}/?id=${data.handle}`);
    window.open(
      `https://www.linkedin.com/feed/?shareActive=true&text=${summary}%20${url}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const slides = [
    <RpgPersonaCard key="persona" data={data} />,
    <BangersCard key="bangers" data={data} />,
    <WritingAgeCard key="age" data={data} />,
    <RoastCard key="rhythm" data={data} />,
    <TimelineCard key="timeline" data={data} />,
    <NetworkCard key="network" data={data} />,
    <LetterCard key="letter" data={data} />,
  ];

  return (
    <section className="results-shell" aria-label="Your 2026 LinkedIn Wrapped">
      <div className="results-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="ghost-btn" onClick={onBackHome}>
            <ArrowLeft size={16} aria-hidden="true" />
            New LinkedIn ID
          </button>
          <h1 id="deck-heading" tabIndex={-1} className="results-h1">
            @{data.handle} · {data.year} Wrapped
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setViewMode((m) => (m === 'grid' ? 'story' : 'grid'))}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            {viewMode === 'grid' ? 'Story Mode' : 'All Cards Grid'}
          </button>

          <button type="button" className="ghost-btn" onClick={onOpenImport}>
            <FileUp size={15} aria-hidden="true" />
            Load Real PDF / CSV
          </button>

          <button type="button" className="ghost-btn" onClick={onOpenCustomize}>
            <SlidersHorizontal size={15} aria-hidden="true" />
            Customize Stats
          </button>

          <button
            type="button"
            className="primary-cta"
            style={{ minHeight: 40, padding: '0.45rem 1rem' }}
            onClick={() => {
              downloadWrappedPosterPng(data);
              onNotify('Downloaded 1080×1620 Wrapped PNG!');
            }}
          >
            <Download size={16} aria-hidden="true" />
            Download PNG
          </button>
        </div>
      </div>

      <div className="source-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <span className={`source-pill ${data.isVerifiedRealData ? 'real' : 'preview'}`}>
            {data.sourceMode === 'pdf-profile'
              ? 'PDF Verified'
              : data.sourceMode === 'csv-export'
                ? 'CSV Verified'
                : data.sourceMode === 'pasted-posts'
                  ? 'Real Posts Analyzed'
                  : data.sourceMode === 'live-api'
                    ? 'Live API Data'
                    : 'Preview Mode'}
          </span>
          <span>{data.sourceNote}</span>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button type="button" className="sample-chip" onClick={handleCopyShareLink}>
            <Share2 size={13} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
            Copy Link
          </button>
          <button type="button" className="sample-chip" onClick={handleShareToLinkedIn}>
            <ExternalLink size={13} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
            Share on LinkedIn
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="all-cards-grid">{slides}</div>
      ) : (
        <div className="story-stage">
          <div className="story-frame">
            <div>
              <div className="story-progress-grid" role="tablist" aria-label="Wrapped cards">
                {SLIDE_NAMES.map((name, idx) => {
                  const width =
                    idx < slideIndex
                      ? '100%'
                      : idx === slideIndex
                        ? `${slideIndex === SLIDE_NAMES.length - 1 ? 100 : progressPct}%`
                        : '0%';
                  return (
                    <button
                      key={name}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      aria-label={`${name} (${idx + 1} of ${SLIDE_NAMES.length})`}
                      className="progress-segment"
                      onClick={() => {
                        setSlideIndex(idx);
                        setProgressPct(0);
                      }}
                    >
                      <span className="progress-fill" style={{ width }} />
                    </button>
                  );
                })}
              </div>

              <div className="story-controls-row" style={{ marginTop: '0.65rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0a66c2' }}>
                  {SLIDE_NAMES[slideIndex]}
                </span>
                <button
                  type="button"
                  className="ghost-btn"
                  style={{ minHeight: 34, padding: '0.25rem 0.65rem', fontSize: '0.76rem' }}
                  onClick={() => setIsPaused((p) => !p)}
                >
                  {isPaused ? (
                    <>
                      <Play size={13} aria-hidden="true" /> Play
                    </>
                  ) : (
                    <>
                      <Pause size={13} aria-hidden="true" /> Pause
                    </>
                  )}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>{slides[slideIndex]}</div>

            <div className="story-controls-row">
              <button
                type="button"
                className="ghost-btn"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={15} aria-hidden="true" /> Prev
              </button>
              <button
                type="button"
                className="primary-cta"
                style={{ minHeight: 40, padding: '0.4rem 1rem', fontSize: '0.84rem' }}
                onClick={() =>
                  setSlideIndex((i) => (i >= SLIDE_NAMES.length - 1 ? 0 : i + 1))
                }
              >
                {slideIndex >= SLIDE_NAMES.length - 1 ? 'Replay' : 'Next'}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
