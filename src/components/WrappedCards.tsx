import type { LinkedInWrappedData } from '../types/wrapped.ts';

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function CardWatermark({ handle }: { handle: string }) {
  return (
    <div className="card-watermark">
      <span>@{handle}</span>
      <span>yearfluence.app</span>
    </div>
  );
}

/** 1. YOUR 2026 BANGERS — Heatmap + Top 3 Posts Podium */
export function BangersCard({ data }: { data: LinkedInWrappedData }) {
  const sampleWeeks = data.rhythm.heatmapWeeks.filter((_, i) => i % 2 === 0).slice(0, 26);
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <article className="wrapped-poster-card interactive" aria-label="Your 2026 Bangers card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}>
        <div className="card-header-lg">YOUR {data.year} BANGERS</div>

        <div className="heatmap-mini" aria-hidden="true">
          {sampleWeeks.map((week, wi) => (
            <div key={wi} style={{ display: 'grid', gap: '2px' }}>
              {week.map((val, di) => (
                <span key={di} className={`hm-cell ${val > 0 ? `l${val}` : ''}`} />
              ))}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gap: '0.42rem', flex: 1 }}>
          {data.content.bangers.slice(0, 3).map((post, idx) => (
            <div
              key={idx}
              style={{
                padding: '0.45rem 0.55rem',
                borderRadius: '0.55rem',
                background: 'rgba(0,0,0,0.34)',
                border: '1px solid rgba(255,255,255,0.14)',
                fontSize: '0.66rem',
                lineHeight: 1.35,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  color: '#f4f423',
                  marginBottom: '0.15rem',
                }}
              >
                <span>
                  {medals[idx]} #{post.rank}
                </span>
                <span>{post.reactions.toLocaleString()} reacts</span>
              </div>
              <p style={{ margin: 0, color: '#fff' }}>
                {post.excerpt.length > 82 ? `${post.excerpt.slice(0, 79)}...` : post.excerpt}
              </p>
            </div>
          ))}
        </div>
      </div>

      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 2. ARCHETYPE ROAST CARD ("THE HARD HUSTLER") */
export function RoastCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-poster-card interactive" aria-label="LinkedIn Archetype Roast card">
      <div className="card-gold-frame" style={{ textAlign: 'center' }}>
        <div>
          <span
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.14em',
              color: '#f4f423',
              fontWeight: 700,
            }}
          >
            {data.year} PERSONA
          </span>
          <div className="card-header-lg" style={{ marginTop: '0.2rem' }}>
            {data.roastCard.title}
          </div>
        </div>

        {/* Crisp Pixel-Art Mascot SVG */}
        <svg
          width="110"
          height="92"
          viewBox="0 0 24 20"
          style={{ marginInline: 'auto', shapeRendering: 'crispEdges' }}
          aria-hidden="true"
        >
          <rect x="2" y="13" width="20" height="5" fill="#e6eaf5" rx="1" />
          <rect x="7" y="3" width="10" height="8" fill="#f4f423" />
          <rect x="6" y="5" width="12" height="5" fill="#f4f423" />
          <rect x="8" y="2" width="2" height="2" fill="#ff9a06" />
          <rect x="14" y="2" width="2" height="2" fill="#ff9a06" />
          <rect x="9" y="6" width="2" height="2" fill="#1d0800" />
          <rect x="13" y="6" width="2" height="2" fill="#1d0800" />
          <rect x="11" y="9" width="2" height="1" fill="#ff9a06" />
          <rect x="8" y="11" width="8" height="4" fill="#94a3b8" />
          <rect x="11" y="12" width="2" height="2" fill="#1d0800" />
        </svg>

        <p style={{ margin: 0, fontSize: '0.72rem', lineHeight: 1.45, color: '#fff' }}>
          {data.roastCard.copy}
        </p>
      </div>
      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 3. RPG TRADING-CARD PERSONA ("THE ALWAYS ONLINE") */
export function RpgPersonaCard({ data }: { data: LinkedInWrappedData }) {
  const sampleWeeks = data.rhythm.heatmapWeeks.filter((_, i) => i % 2 === 0).slice(0, 26);

  return (
    <article className="wrapped-poster-card interactive" aria-label="RPG Persona Trading card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.66rem',
            color: 'rgba(255,255,255,0.8)',
          }}
        >
          <span>Unwrapped</span>
          <span>{data.year}</span>
        </div>

        <div className="card-header-lg" style={{ fontSize: '1.85rem' }}>
          {data.rpgCard.title}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.58rem',
            fontWeight: 700,
            color: '#f4f423',
          }}
        >
          {data.rpgCard.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div>
          <div className="rpg-hex">{data.avatarInitials}</div>
          <div className="yellow-banner">{data.displayName}</div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.18rem 0.5rem',
            fontSize: '0.62rem',
            padding: '0.35rem 0.45rem',
            borderRadius: '0.5rem',
            background: 'rgba(0,0,0,0.32)',
          }}
        >
          {data.rpgCard.attributes.map((attr) => (
            <div key={attr.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{attr.label}:</span>
              <strong style={{ color: '#f4f423' }}>{attr.score}/5</strong>
            </div>
          ))}
        </div>

        <div className="heatmap-mini" aria-hidden="true" style={{ padding: '0.28rem' }}>
          {sampleWeeks.map((week, wi) => (
            <div key={wi} style={{ display: 'grid', gap: '1px' }}>
              {week.slice(0, 4).map((val, di) => (
                <span key={di} className={`hm-cell ${val > 0 ? `l${val}` : ''}`} />
              ))}
            </div>
          ))}
        </div>

        <div className="rpg-stats-row">
          <div className="rpg-stat-box">
            <strong>{formatCompact(data.content.totalReactions)}</strong>
            <span>reactions</span>
          </div>
          <div className="rpg-stat-box">
            <strong>{data.content.postsPublished}</strong>
            <span>posts</span>
          </div>
          <div className="rpg-stat-box">
            <strong>{formatCompact(data.network.totalConnections)}</strong>
            <span>connections</span>
          </div>
        </div>
      </div>

      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 4. CREAM / PARCHMENT PERSONAL LETTER CARD */
export function LetterCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-poster-card parchment interactive" aria-label="Year-End Letter card">
      <div className="letter-sheet">
        <div>
          <p style={{ margin: '0 0 0.45rem', fontWeight: 700 }}>{data.letter.greeting}</p>
          {data.letter.paragraphs.map((p, idx) => (
            <p key={idx} style={{ margin: '0 0 0.45rem' }}>
              {p}
            </p>
          ))}
        </div>
        <p style={{ margin: 0, fontWeight: 700 }}>{data.letter.signOff}</p>
      </div>
      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 5. YOUR WRITING AGE CARD */
export function WritingAgeCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-poster-card interactive" aria-label="Your Writing Age card">
      <div className="card-gold-frame" style={{ textAlign: 'center', justifyContent: 'space-around' }}>
        <div>
          <span style={{ fontSize: '0.7rem', color: '#f4f423', fontWeight: 700 }}>
            LINGUISTIC VIBE
          </span>
          <div className="card-header-lg">YOUR WRITING AGE</div>
        </div>

        <div
          className="pixel-title pixel-gradient"
          style={{
            fontSize: '6.2rem',
            lineHeight: 0.85,
            filter: 'drop-shadow(0 6px 24px rgba(244, 244, 35, 0.42))',
          }}
        >
          {data.writingAge.age}
        </div>

        <div>
          <strong style={{ display: 'block', color: '#f4f423', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
            {data.writingAge.verdict}
          </strong>
          <p style={{ margin: 0, fontSize: '0.68rem', color: 'rgba(255,255,255,0.88)' }}>
            {data.writingAge.roast}
          </p>
        </div>
      </div>
      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 6. 12-MONTH TIMELINE CARD */
export function TimelineCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-poster-card interactive" aria-label="2026 Timeline card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
        <div className="card-header-lg" style={{ fontSize: '1.7rem' }}>
          YOUR {data.year} TIMELINE
        </div>

        <div style={{ display: 'grid', gap: '0.24rem', flex: 1 }}>
          {data.timeline.map((item) => (
            <div
              key={item.month}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.58rem',
                opacity: item.active ? 1 : 0.62,
              }}
            >
              <span
                style={{
                  minWidth: '30px',
                  padding: '0.08rem 0.25rem',
                  borderRadius: '4px',
                  background: item.active ? '#f4f423' : 'rgba(255,255,255,0.16)',
                  color: item.active ? '#000' : '#fff',
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                {item.month}
              </span>
              <span aria-hidden="true">{item.emoji}</span>
              <span
                style={{
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.summary}
              </span>
            </div>
          ))}
        </div>
      </div>
      <CardWatermark handle={data.handle} />
    </article>
  );
}

/** 7. NETWORK & SKILLS CARD */
export function NetworkCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-poster-card interactive" aria-label="Network and Skills card">
      <div className="card-gold-frame">
        <div>
          <span style={{ fontSize: '0.68rem', color: '#f4f423', fontWeight: 700 }}>
            NETWORK GRAVITY
          </span>
          <div className="card-header-lg" style={{ textAlign: 'left', fontSize: '1.85rem' }}>
            TOP {data.network.topConnectorPercentile}% CONNECTOR
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
          <div className="rpg-stat-box">
            <strong>+{data.network.connectionsAdded}</strong>
            <span>added in {data.year}</span>
          </div>
          <div className="rpg-stat-box">
            <strong>{formatCompact(data.content.totalImpressions)}</strong>
            <span>impressions</span>
          </div>
        </div>

        <div style={{ fontSize: '0.66rem' }}>
          <strong style={{ color: '#f4f423', display: 'block', marginBottom: '0.25rem' }}>
            TOP THEMES &amp; SKILLS
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.28rem' }}>
            {data.topics.topThemes.slice(0, 3).map((t) => (
              <span
                key={t.label}
                style={{
                  padding: '0.16rem 0.45rem',
                  borderRadius: '999px',
                  background: 'rgba(244,244,35,0.16)',
                  border: '1px solid rgba(244,244,35,0.4)',
                  color: '#f4f423',
                }}
              >
                {t.label}
              </span>
            ))}
            {data.topics.topSkills.slice(0, 3).map((s) => (
              <span
                key={s}
                style={{
                  padding: '0.16rem 0.45rem',
                  borderRadius: '999px',
                  background: 'rgba(0,0,0,0.38)',
                  color: '#fff',
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.86)' }}>
          Peak rhythm: <strong>{data.rhythm.personaLabel}</strong>
        </div>
      </div>
      <CardWatermark handle={data.handle} />
    </article>
  );
}
