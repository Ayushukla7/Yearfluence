import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { CustomWrappedOverrides, LinkedInWrappedData } from '../types/wrapped.ts';

interface CustomizeDialogProps {
  open: boolean;
  data: LinkedInWrappedData;
  onClose: () => void;
  onApply: (overrides: CustomWrappedOverrides) => void;
}

export function CustomizeDialog({ open, data, onClose, onApply }: CustomizeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [displayName, setDisplayName] = useState(data.displayName);
  const [headline, setHeadline] = useState(data.headline);
  const [location, setLocation] = useState(data.location);
  const [totalConnections, setTotalConnections] = useState(String(data.network.totalConnections));
  const [connectionsAdded, setConnectionsAdded] = useState(String(data.network.connectionsAdded));
  const [postsPublished, setPostsPublished] = useState(String(data.content.postsPublished));
  const [totalImpressions, setTotalImpressions] = useState(String(data.content.totalImpressions));
  const [topTheme, setTopTheme] = useState(data.topics.topThemes[0]?.label ?? '');
  const [topPostExcerpt, setTopPostExcerpt] = useState(data.content.topPost.excerpt);

  useEffect(() => {
    setDisplayName(data.displayName);
    setHeadline(data.headline);
    setLocation(data.location);
    setTotalConnections(String(data.network.totalConnections));
    setConnectionsAdded(String(data.network.connectionsAdded));
    setPostsPublished(String(data.content.postsPublished));
    setTotalImpressions(String(data.content.totalImpressions));
    setTopTheme(data.topics.topThemes[0]?.label ?? '');
    setTopPostExcerpt(data.content.topPost.excerpt);
  }, [data]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parseNum = (val: string) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
    };

    onApply({
      displayName: displayName.trim() || undefined,
      headline: headline.trim() || undefined,
      location: location.trim() || undefined,
      totalConnections: parseNum(totalConnections),
      connectionsAdded: parseNum(connectionsAdded),
      postsPublished: parseNum(postsPublished),
      totalImpressions: parseNum(totalImpressions),
      topTheme: topTheme.trim() || undefined,
      topPostExcerpt: topPostExcerpt.trim() || undefined,
    });
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby="customize-dialog-title"
      onClose={handleDialogClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-inner">
        <div className="dialog-header">
          <h1 id="customize-dialog-title">Customize LinkedIn Wrapped</h1>
          <button
            type="button"
            className="ghost-btn"
            aria-label="Close customize dialog"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="field-hint" style={{ margin: 0 }}>
          Adjust any detail from your actual LinkedIn profile or Analytics tab to regenerate every
          slide and your downloadable PNG card.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field-stack">
            <label htmlFor="cust-name" className="field-label">
              Full Name
            </label>
            <input
              id="cust-name"
              className="text-input plain-input"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="field-stack">
            <label htmlFor="cust-headline" className="field-label">
              LinkedIn Headline
            </label>
            <input
              id="cust-headline"
              className="text-input plain-input"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
            />
          </div>

          <div className="dialog-grid">
            <div className="field-stack">
              <label htmlFor="cust-location" className="field-label">
                Location
              </label>
              <input
                id="cust-location"
                className="text-input plain-input"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="field-stack">
              <label htmlFor="cust-theme" className="field-label">
                #1 Topic You Posted About
              </label>
              <input
                id="cust-theme"
                className="text-input plain-input"
                type="text"
                value={topTheme}
                onChange={(e) => setTopTheme(e.target.value)}
              />
            </div>
          </div>

          <div className="dialog-grid">
            <div className="field-stack">
              <label htmlFor="cust-conn-total" className="field-label">
                Total Connections
              </label>
              <input
                id="cust-conn-total"
                className="text-input plain-input"
                type="text"
                inputMode="numeric"
                pattern="\d+"
                value={totalConnections}
                onChange={(e) => setTotalConnections(e.target.value)}
              />
            </div>

            <div className="field-stack">
              <label htmlFor="cust-conn-added" className="field-label">
                Connections Added ({data.year})
              </label>
              <input
                id="cust-conn-added"
                className="text-input plain-input"
                type="text"
                inputMode="numeric"
                pattern="\d+"
                value={connectionsAdded}
                onChange={(e) => setConnectionsAdded(e.target.value)}
              />
            </div>
          </div>

          <div className="dialog-grid">
            <div className="field-stack">
              <label htmlFor="cust-posts" className="field-label">
                Posts Published
              </label>
              <input
                id="cust-posts"
                className="text-input plain-input"
                type="text"
                inputMode="numeric"
                pattern="\d+"
                value={postsPublished}
                onChange={(e) => setPostsPublished(e.target.value)}
              />
            </div>

            <div className="field-stack">
              <label htmlFor="cust-impr" className="field-label">
                Total Post Impressions
              </label>
              <input
                id="cust-impr"
                className="text-input plain-input"
                type="text"
                inputMode="numeric"
                pattern="\d+"
                value={totalImpressions}
                onChange={(e) => setTotalImpressions(e.target.value)}
              />
            </div>
          </div>

          <div className="field-stack">
            <label htmlFor="cust-post" className="field-label">
              Your Top Post Excerpt
            </label>
            <textarea
              id="cust-post"
              className="text-input plain-input"
              rows={3}
              value={topPostExcerpt}
              onChange={(e) => setTopPostExcerpt(e.target.value)}
            />
          </div>

          <div className="dialog-actions">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </button>
            <button type="submit" className="primary-cta">
              Update Wrapped
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
