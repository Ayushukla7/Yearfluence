import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface HowItWorksDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HowItWorksDialog({ open, onClose }: HowItWorksDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby="how-dialog-title"
      onClose={handleClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-inner">
        <div className="dialog-header">
          <h1 id="how-dialog-title">How Real LinkedIn Data Works</h1>
          <button
            type="button"
            className="ghost-btn"
            aria-label="Close guide"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <section>
          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.3rem', color: '#f4f423' }}>
            Why does LinkedIn block direct scraping?
          </h2>
          <p className="field-hint" style={{ margin: 0 }}>
            LinkedIn returns HTTP 429 / Authwall to unauthenticated server requests. So when you
            paste only an ID without an API key, Yearfluence shows an honest preview—and gives you
            3 instant ways to load 100% real data:
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.3rem', color: '#f4f423' }}>
            1. Profile PDF (10 Seconds)
          </h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Open any LinkedIn profile → click <strong>More → Save to PDF</strong> → upload that PDF
            here. Yearfluence parses your real name, headline, location, summary, and skills locally.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.3rem', color: '#f4f423' }}>
            2. LinkedIn Data Export (ZIP / CSV)
          </h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Settings &amp; Privacy → Data privacy → Get a copy of your data. Drop the ZIP or CSVs
            (<code>Connections.csv</code>, <code>Shares.csv</code>, <code>Profile.csv</code>) for
            verified metrics, heatmap, and top bangers.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '0.96rem', margin: '0 0 0.3rem', color: '#f4f423' }}>
            3. Paste Recent Posts or Configure .env API Key
          </h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Paste 2–10 of your real LinkedIn posts in the <strong>Paste Posts</strong> tab to
            compute your true Writing Age, Top Bangers, and Themes—or add <code>RAPIDAPI_KEY</code>{' '}
            / <code>PROXYCURL_API_KEY</code> in <code>.env</code>.
          </p>
        </section>

        <div className="dialog-actions">
          <button
            type="button"
            className="primary-cta"
            onClick={() => dialogRef.current?.close()}
            autoFocus
          >
            Got it
          </button>
        </div>
      </div>
    </dialog>
  );
}
