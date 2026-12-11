import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileArchive,
  HelpCircle,
  Pause,
  Play,
  Sparkles,
  Upload,
} from 'lucide-react';
import { generateWrappedFromHandle, normalizeLinkedInInput } from '../shared/wrappedEngine.ts';
import { CustomizeDialog } from './components/CustomizeDialog.tsx';
import { HowItWorksDialog } from './components/HowItWorksDialog.tsx';
import {
  BangersCard,
  LetterCard,
  RoastCard,
  RpgPersonaCard,
  TimelineCard,
  WritingAgeCard,
} from './components/WrappedCards.tsx';
import { WrappedDeck } from './components/WrappedDeck.tsx';
import { parseLinkedInExportFiles } from './lib/csvExportParser.ts';
import { buildWrappedFromPastedPosts } from './lib/pastedPostsParser.ts';
import { parseLinkedInProfilePdf } from './lib/pdfProfileParser.ts';
import type { CustomWrappedOverrides, LinkedInWrappedData } from './types/wrapped.ts';

const SAMPLE_IDS = ['satyanadella', 'sundarpichai', 'ayush-shukla'];

export function App() {
  const inputId = useId();
  const errorId = useId();
  const linkedinInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'id' | 'upload' | 'paste'>('id');
  const [linkedinInput, setLinkedinInput] = useState('');
  const [pasteName, setPasteName] = useState('');
  const [pasteHeadline, setPasteHeadline] = useState('');
  const [pastePosts, setPastePosts] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [marqueeRunning, setMarqueeRunning] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );

  const [wrappedData, setWrappedData] = useState<LinkedInWrappedData | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showcaseSample = useMemo(
    () =>
      generateWrappedFromHandle('satyanadella', {
        year: 2026,
        sourceMode: 'preview',
      }),
    []
  );

  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.title = wrappedData
      ? `@${wrappedData.handle} ${wrappedData.year} LinkedIn Wrapped | Yearfluence`
      : 'Yearfluence — Get Your 2026 LinkedIn Wrapped';
  }, [wrappedData]);

  const transitionToView = useCallback((updateFn: () => void, targetFocusId: string) => {
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (!docWithVT.startViewTransition) {
      updateFn();
      requestAnimationFrame(() => document.getElementById(targetFocusId)?.focus());
      return;
    }
    const transition = docWithVT.startViewTransition(() => updateFn());
    transition.finished.finally(() => {
      document.getElementById(targetFocusId)?.focus();
    });
  }, []);

  const generateForHandle = useCallback(
    async (rawValue: string) => {
      const check = normalizeLinkedInInput(rawValue);
      if (!check.valid) {
        setFieldError(check.error ?? 'Please enter a valid LinkedIn ID or profile URL.');
        linkedinInputRef.current?.focus();
        return;
      }

      setFieldError('');
      setLoading(true);

      try {
        const res = await fetch('/api/wrapped', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ linkedinInput: rawValue, year: 2026 }),
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error || 'Could not generate Wrapped.');
        }

        const { wrapped } = (await res.json()) as { wrapped: LinkedInWrappedData };
        window.history.replaceState(null, '', `/?id=${encodeURIComponent(wrapped.handle)}`);
        transitionToView(() => setWrappedData(wrapped), 'deck-heading');
      } catch {
        const fallback = generateWrappedFromHandle(check.handle, { year: 2026 });
        window.history.replaceState(null, '', `/?id=${encodeURIComponent(fallback.handle)}`);
        transitionToView(() => setWrappedData(fallback), 'deck-heading');
      } finally {
        setLoading(false);
      }
    },
    [transitionToView]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
      setLinkedinInput(idParam);
      void generateForHandle(idParam);
    }
  }, [generateForHandle]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void generateForHandle(linkedinInput);
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError('');
    try {
      const result = buildWrappedFromPastedPosts({
        handleInput: linkedinInput || pasteName || 'linkedin-member',
        displayName: pasteName,
        headline: pasteHeadline,
        postsRawText: pastePosts,
        year: 2026,
      });
      transitionToView(() => setWrappedData(result), 'deck-heading');
      showToast('Analyzed your real LinkedIn posts!');
    } catch (err) {
      setFieldError(err instanceof Error ? err.message : 'Unable to analyze pasted posts.');
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setLoading(true);
    setFieldError('');
    try {
      const firstFile = files[0];
      const parsed =
        files.length === 1 && firstFile.name.toLowerCase().endsWith('.pdf')
          ? await parseLinkedInProfilePdf(firstFile, linkedinInput, 2026)
          : await parseLinkedInExportFiles(files, linkedinInput, 2026);

      transitionToView(() => setWrappedData(parsed), 'deck-heading');
      showToast('Real LinkedIn file parsed locally!');
    } catch (err) {
      setFieldError(err instanceof Error ? err.message : 'Unable to parse uploaded file.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyOverrides = (overrides: CustomWrappedOverrides) => {
    if (!wrappedData) return;
    const updated = generateWrappedFromHandle(wrappedData.handle, {
      year: wrappedData.year,
      sourceMode: wrappedData.sourceMode,
      sourceNote: 'Updated with your personal LinkedIn stats — ready to download or share.',
      liveProfile: {
        displayName: wrappedData.displayName,
        headline: wrappedData.headline,
        location: wrappedData.location,
        avatarUrl: wrappedData.avatarUrl,
        totalConnections: wrappedData.network.totalConnections,
        postsPublished: wrappedData.content.postsPublished,
        topPostExcerpt: wrappedData.content.topPost.excerpt,
      },
      overrides,
    });
    setWrappedData(updated);
    showToast('Wrapped stats updated!');
  };

  const handleBackHome = () => {
    window.history.replaceState(null, '', '/');
    transitionToView(() => setWrappedData(null), 'landing-heading');
  };

  const marqueeCards = [
    <BangersCard key="m1" data={showcaseSample} />,
    <RoastCard key="m2" data={showcaseSample} />,
    <RpgPersonaCard key="m3" data={showcaseSample} />,
    <LetterCard key="m4" data={showcaseSample} />,
    <WritingAgeCard key="m5" data={showcaseSample} />,
    <TimelineCard key="m6" data={showcaseSample} />,
  ];

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <a
            href="/"
            className="brand-mark"
            onClick={(e) => {
              e.preventDefault();
              if (wrappedData) handleBackHome();
            }}
          >
            <span className="brand-pill" aria-hidden="true">
              in
            </span>
            <span>Yearfluence</span>
          </a>

          <div className="header-actions">
            <button type="button" className="ghost-btn" onClick={() => setHowOpen(true)}>
              <HelpCircle size={15} aria-hidden="true" />
              Real Data Guide
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {wrappedData ? (
          <WrappedDeck
            data={wrappedData}
            onBackHome={handleBackHome}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onOpenImport={() => {
              setMode('upload');
              handleBackHome();
            }}
            onNotify={showToast}
          />
        ) : (
          <div className="landing-wrap">
            <section className="hero-center" aria-labelledby="landing-heading">
              <div className="pill-row">
                <span className="status-pill yellow">
                  <Sparkles size={13} aria-hidden="true" /> Interactive LinkedIn Wrapped
                </span>
                <span className="status-pill amber">100% Free &amp; Private</span>
              </div>

              <h1 id="landing-heading" tabIndex={-1} className="hero-h1 pixel-title pixel-gradient">
                GET YOUR 2026 LINKEDIN WRAPPED
              </h1>

              <p className="hero-sub">
                Discover your top bangers, posting heatmap, writing age, and LinkedIn RPG persona.
                Paste your ID, drop your Profile PDF / ZIP export, or paste your real posts.
              </p>

              <div className="mode-tabs" role="tablist" aria-label="Choose LinkedIn data source">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'id'}
                  className="mode-tab"
                  onClick={() => {
                    setMode('id');
                    setFieldError('');
                  }}
                >
                  LinkedIn ID
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'upload'}
                  className="mode-tab"
                  onClick={() => {
                    setMode('upload');
                    setFieldError('');
                  }}
                >
                  Profile PDF / ZIP Export
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'paste'}
                  className="mode-tab"
                  onClick={() => {
                    setMode('paste');
                    setFieldError('');
                  }}
                >
                  Paste Real Posts
                </button>
              </div>

              {mode === 'id' && (
                <form
                  onSubmit={handleFormSubmit}
                  className={`input-shell ${fieldError ? 'has-error' : ''}`}
                  noValidate
                >
                  <label htmlFor={inputId} className="visually-hidden">
                    LinkedIn profile link or ID
                  </label>
                  <div className="input-bar-row">
                    <input
                      ref={linkedinInputRef}
                      id={inputId}
                      name="linkedinId"
                      type="text"
                      className="hero-text-input"
                      placeholder="linkedin.com/in/yourname or your-id"
                      value={linkedinInput}
                      onChange={(e) => {
                        setLinkedinInput(e.target.value);
                        if (fieldError) setFieldError('');
                      }}
                      aria-describedby={fieldError ? errorId : undefined}
                      aria-invalid={fieldError ? 'true' : undefined}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="go"
                      required
                    />
                    <button type="submit" className="primary-cta" disabled={loading}>
                      {loading ? 'Unwrapping...' : 'Get yours (Free)'}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {mode === 'upload' && (
                <div className="input-shell">
                  <input
                    id="real-data-upload"
                    type="file"
                    accept=".pdf,.zip,.csv"
                    multiple
                    className="visually-hidden"
                    onChange={(e) => void handleFilesSelected(e.target.files)}
                  />
                  <label
                    htmlFor="real-data-upload"
                    className={`dropzone ${isDragging ? 'dragging' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      void handleFilesSelected(e.dataTransfer.files);
                    }}
                  >
                    <Upload size={24} color="#f4f423" aria-hidden="true" />
                    <strong style={{ fontSize: '0.95rem' }}>
                      {loading
                        ? 'Parsing your LinkedIn file...'
                        : 'Drop LinkedIn Profile PDF ("Save to PDF") or Data Export (.zip / .csv)'}
                    </strong>
                    <span className="field-hint">
                      Parsed 100% locally in your browser — extracts real name, headline, skills,
                      connections, and posts.
                    </span>
                  </label>
                </div>
              )}

              {mode === 'paste' && (
                <form onSubmit={handlePasteSubmit} className="input-shell" style={{ textAlign: 'left' }}>
                  <div className="dialog-grid">
                    <div className="field-stack">
                      <label htmlFor="paste-name" className="field-label">
                        Your Name
                      </label>
                      <input
                        id="paste-name"
                        className="text-input"
                        type="text"
                        placeholder="e.g. Ayush Shukla"
                        value={pasteName}
                        onChange={(e) => setPasteName(e.target.value)}
                      />
                    </div>
                    <div className="field-stack">
                      <label htmlFor="paste-headline" className="field-label">
                        LinkedIn Headline
                      </label>
                      <input
                        id="paste-headline"
                        className="text-input"
                        type="text"
                        placeholder="e.g. Full-Stack Engineer"
                        value={pasteHeadline}
                        onChange={(e) => setPasteHeadline(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="field-stack">
                    <label htmlFor="paste-posts-box" className="field-label">
                      Paste 2–10 of Your Real LinkedIn Posts (separate each post with a blank line)
                    </label>
                    <textarea
                      id="paste-posts-box"
                      className="paste-area"
                      placeholder="Paste your actual LinkedIn posts here to compute your real Top Bangers, Writing Age, Themes, and Letter..."
                      value={pastePosts}
                      onChange={(e) => setPastePosts(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="primary-cta">
                      Analyze Real Posts
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              {fieldError && (
                <p id={errorId} className="field-error" role="alert">
                  {fieldError}
                </p>
              )}

              <div className="trust-line">
                <span>Try quick IDs:</span>
                {SAMPLE_IDS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    className="sample-chip"
                    onClick={() => {
                      setLinkedinInput(sample);
                      void generateForHandle(sample);
                    }}
                  >
                    in/{sample}
                  </button>
                ))}
              </div>
            </section>

            {/* Cleve-Inspired Auto-Scrolling Card Marquee */}
            <section className="marquee-section" aria-label="Wrapped card previews">
              <div className="marquee-controls">
                <button
                  type="button"
                  className="ghost-btn"
                  style={{ minHeight: 34, padding: '0.25rem 0.75rem', fontSize: '0.76rem' }}
                  onClick={() => setMarqueeRunning((r) => !r)}
                >
                  {marqueeRunning ? (
                    <>
                      <Pause size={13} aria-hidden="true" /> Pause cards
                    </>
                  ) : (
                    <>
                      <Play size={13} aria-hidden="true" /> Play cards
                    </>
                  )}
                </button>
              </div>

              <div className="marquee-viewport">
                <div className={`marquee-track ${marqueeRunning ? 'running' : ''}`}>
                  {marqueeCards}
                  <div style={{ display: 'contents' }} aria-hidden="true">
                    {marqueeCards}
                  </div>
                </div>
              </div>
            </section>

            {/* 3-Step Explainer */}
            <section className="section-glass" aria-labelledby="how-title">
              <div style={{ textAlign: 'center', maxWidth: 680, marginInline: 'auto' }}>
                <span className="status-pill amber">&lt; 2 MINUTES</span>
                <h2 id="how-title" className="pixel-title pixel-gradient" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', margin: '0.75rem 0 0.5rem' }}>
                  YOUR PERSONALISED LINKEDIN YEAR WRAPPED
                </h2>
                <p className="hero-sub" style={{ marginBottom: 0 }}>
                  Turn your profile, official PDF/ZIP export, or real posts into 7 shareable
                  LinkedIn Wrapped cards.
                </p>
              </div>

              <div className="steps-grid">
                <article className="step-card">
                  <span className="status-pill yellow">01</span>
                  <h3>LINK</h3>
                  <p>
                    Paste any LinkedIn profile ID or URL, or upload your official &quot;Save to
                    PDF&quot; profile or LinkedIn ZIP archive.
                  </p>
                </article>

                <article className="step-card">
                  <span className="status-pill yellow">02</span>
                  <h3>ANALYZE</h3>
                  <p>
                    Yearfluence builds your posting heatmap, top 3 bangers, RPG stats, writing age,
                    and 12-month timeline.
                  </p>
                </article>

                <article className="step-card">
                  <span className="status-pill yellow">03</span>
                  <h3>SHARE</h3>
                  <p>
                    Browse in Story Mode or All-Cards Grid, export a 1080×1620 PNG poster, and post
                    your Wrapped straight to LinkedIn.
                  </p>
                </article>
              </div>
            </section>

            {/* FAQ */}
            <section className="section-glass" aria-labelledby="faq-title">
              <h2 id="faq-title" className="pixel-title" style={{ fontSize: '2.2rem', margin: 0 }}>
                MORE DETAILS &amp; FAQ&apos;S
              </h2>

              <div className="faq-list">
                <details className="faq-item" open>
                  <summary>How do I get 100% real data instead of a preview?</summary>
                  <p className="faq-answer">
                    Use the <strong>Profile PDF / ZIP Export</strong> tab (upload your LinkedIn
                    Profile &quot;More → Save to PDF&quot; or your official LinkedIn data export
                    ZIP), use the <strong>Paste Real Posts</strong> tab, or configure{' '}
                    <code>RAPIDAPI_KEY</code> / <code>PROXYCURL_API_KEY</code> in <code>.env</code>.
                  </p>
                </details>

                <details className="faq-item">
                  <summary>Do I need to give my LinkedIn password?</summary>
                  <p className="faq-answer">
                    Never. Everything in Yearfluence works without your LinkedIn login credentials,
                    and uploaded PDFs/CSVs are parsed locally inside your browser.
                  </p>
                </details>

                <details className="faq-item">
                  <summary>What cards are included in Yearfluence?</summary>
                  <p className="faq-answer">
                    Every Wrapped generates 7 distinct cards: RPG Trading-Card Persona, Top 3
                    Bangers + Heatmap, Archetype Roast, Writing Age, 12-Month Timeline, Network
                    Gravity, and a personalized Year-End Letter.
                  </p>
                </details>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <span>
          <FileArchive size={14} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
          Yearfluence — Dedicated LinkedIn Wrapped
        </span>
        <span>Not affiliated with LinkedIn Corporation.</span>
      </footer>

      {wrappedData && (
        <CustomizeDialog
          open={customizeOpen}
          data={wrappedData}
          onClose={() => setCustomizeOpen(false)}
          onApply={handleApplyOverrides}
        />
      )}

      <HowItWorksDialog open={howOpen} onClose={() => setHowOpen(false)} />

      <div role="status" aria-live="polite" className="visually-hidden">
        {toast}
      </div>
      {toast && (
        <div className="status-toast" aria-hidden="true">
          {toast}
        </div>
      )}
    </>
  );
}
