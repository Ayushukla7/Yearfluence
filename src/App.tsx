import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileArchive,
  HelpCircle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { generateWrappedFromHandle, normalizeLinkedInInput } from '../shared/wrappedEngine.ts';
import { CustomizeDialog } from './components/CustomizeDialog.tsx';
import { HowItWorksDialog } from './components/HowItWorksDialog.tsx';
import {
  BangersCard,
  RpgPersonaCard,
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
      : 'Yearfluence — Your 2026 LinkedIn Wrapped';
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
              How real data works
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
                <span className="status-pill blue">
                  <Sparkles size={13} aria-hidden="true" /> 2026 LinkedIn Year in Review
                </span>
                <span className="status-pill neutral">Free &amp; Privacy-First</span>
              </div>

              <h1 id="landing-heading" tabIndex={-1} className="hero-h1">
                Your 2026 LinkedIn, <span className="accent-text">Wrapped.</span>
              </h1>

              <p className="hero-sub">
                Paste your LinkedIn ID, upload your Profile PDF or Data Export, or paste your
                recent posts to unpack your top highlights, activity heatmap, writing style, and
                shareable summary poster.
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
                      {loading ? 'Generating...' : 'Create Wrapped'}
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
                    <Upload size={22} color="#0a66c2" aria-hidden="true" />
                    <strong style={{ fontSize: '0.94rem', color: '#0f172a' }}>
                      {loading
                        ? 'Parsing your LinkedIn file...'
                        : 'Drop LinkedIn Profile PDF ("Save to PDF") or Data Export (.zip / .csv)'}
                    </strong>
                    <span className="field-hint">
                      Parsed locally in your browser — extracts real name, headline, skills,
                      connections, and posts.
                    </span>
                  </label>
                </div>
              )}

              {mode === 'paste' && (
                <form onSubmit={handlePasteSubmit} className="input-shell" style={{ textAlign: 'left', padding: '1rem' }}>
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
                      placeholder="Paste your actual LinkedIn posts here to compute your real Top Highlights, Writing Age, Themes, and Summary..."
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

            {/* Clean 3-Card Preview Showcase */}
            <section className="preview-showcase" aria-labelledby="preview-title">
              <div className="showcase-header">
                <h2 id="preview-title">Sample 2026 LinkedIn Wrapped Cards</h2>
                <span className="field-hint">7 cards generated · Download as 1080×1620 PNG</span>
              </div>

              <div className="cards-preview-grid" style={{ justifyItems: 'center' }}>
                <RpgPersonaCard data={showcaseSample} />
                <BangersCard data={showcaseSample} />
                <WritingAgeCard data={showcaseSample} />
              </div>
            </section>

            {/* Clean 3-Step Explainer */}
            <section className="section-panel" aria-labelledby="how-title">
              <span className="status-pill blue">Simple 3-Step Flow</span>
              <h2 id="how-title" style={{ margin: '0.65rem 0 0.25rem', fontSize: '1.5rem', fontWeight: 800 }}>
                How Yearfluence works
              </h2>
              <p className="field-hint" style={{ margin: 0 }}>
                Designed specifically for LinkedIn — no password or risky browser extension required.
              </p>

              <div className="steps-grid">
                <article className="step-card">
                  <span className="status-pill neutral">Step 1</span>
                  <h3>Link or Upload</h3>
                  <p>
                    Paste your LinkedIn ID/URL, drop your official Profile PDF (&quot;Save to
                    PDF&quot;), or upload your LinkedIn ZIP export.
                  </p>
                </article>

                <article className="step-card">
                  <span className="status-pill neutral">Step 2</span>
                  <h3>Analyze Your Year</h3>
                  <p>
                    We map your posting heatmap, top 3 standout posts, writing age, 12-month
                    timeline, and network orbit.
                  </p>
                </article>

                <article className="step-card">
                  <span className="status-pill neutral">Step 3</span>
                  <h3>Export &amp; Share</h3>
                  <p>
                    Browse in Grid or Story Mode, adjust any stat if needed, and download a crisp
                    PNG poster for your feed.
                  </p>
                </article>
              </div>
            </section>

            {/* Clean FAQ */}
            <section className="section-panel" aria-labelledby="faq-title">
              <h2 id="faq-title" style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>
                Frequently Asked Questions
              </h2>

              <div className="faq-list">
                <details className="faq-item" open>
                  <summary>How do I load 100% real data for my LinkedIn ID?</summary>
                  <p className="faq-answer">
                    Switch to <strong>Profile PDF / ZIP Export</strong> (upload your LinkedIn
                    &quot;More → Save to PDF&quot; or official LinkedIn data export ZIP), use{' '}
                    <strong>Paste Real Posts</strong>, or configure <code>RAPIDAPI_KEY</code> /{' '}
                    <code>PROXYCURL_API_KEY</code> in <code>.env</code>.
                  </p>
                </details>

                <details className="faq-item">
                  <summary>Is my LinkedIn data kept private?</summary>
                  <p className="faq-answer">
                    Yes. Uploaded Profile PDFs and LinkedIn CSV/ZIP archives are parsed locally
                    inside your browser and never require your LinkedIn password.
                  </p>
                </details>

                <details className="faq-item">
                  <summary>What cards are included in every Wrapped?</summary>
                  <p className="faq-answer">
                    You get 7 cards: Persona Summary, Top Posts &amp; Heatmap, Writing Age, Posting
                    Rhythm, 2026 Month-by-Month Timeline, Network Orbit, and a Year-End Note, plus
                    a downloadable 1080×1620 PNG card.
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
