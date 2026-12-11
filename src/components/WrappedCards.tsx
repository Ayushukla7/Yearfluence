import { Award, Calendar, Flame, PenTool, Sparkles, Users } from 'lucide-react';
import type { LinkedInWrappedData } from '../types/wrapped.ts';

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function CardFooter({ handle, label }: { handle: string; label: string }) {
  return (
    <div className="card-footer-meta">
      <span>@{handle}</span>
      <span>{label}</span>
    </div>
  );
}

/** 1. Flagship Persona & Core Stats Card */
export function RpgPersonaCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-card hero-cobalt" aria-label="LinkedIn Persona summary card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow">{data.year} LinkedIn Persona</span>
          <Sparkles size={16} color="#93c5fd" aria-hidden="true" />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginTop: '0.85rem' }}>
          <div className="avatar-circle">{data.avatarInitials}</div>
          <div>
            <strong style={{ display: 'block', fontSize: '1.08rem', lineHeight: 1.2 }}>
              {data.displayName}
            </strong>
            <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>{data.archetype.title}</span>
          </div>
        </div>

        <p style={{ margin: '0.7rem 0 0', fontSize: '0.8rem', opacity: 0.88 }}>
          {data.headline}
        </p>
      </div>

      <div style={{ display: 'grid', gap: '0.45rem' }}>
        {data.rpgCard.attributes.slice(0, 4).map((attr) => (
          <div key={attr.label}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.74rem',
                fontWeight: 600,
              }}
            >
              <span>{attr.label}</span>
              <span>{attr.score}/5</span>
            </div>
            <div className="attr-bar-track" aria-hidden="true">
              <span className="attr-bar-fill" style={{ width: `${(attr.score / 5) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="kpi-row-3">
        <div className="kpi-box">
          <strong>{formatCompact(data.content.totalReactions)}</strong>
          <span>Reactions</span>
        </div>
        <div className="kpi-box">
          <strong>{data.content.postsPublished}</strong>
          <span>Posts</span>
        </div>
        <div className="kpi-box">
          <strong>{formatCompact(data.network.totalConnections)}</strong>
          <span>Connections</span>
        </div>
      </div>

      <CardFooter handle={data.handle} label="yearfluence.app" />
    </article>
  );
}

/** 2. Top 3 Bangers + 52-Week Activity Heatmap */
export function BangersCard({ data }: { data: LinkedInWrappedData }) {
  const sampleWeeks = data.rhythm.heatmapWeeks.filter((_, i) => i % 2 === 0).slice(0, 26);

  return (
    <article className="wrapped-card tint-blue" aria-label="Top posts and activity heatmap card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow">Top {data.year} Posts</span>
          <Award size={16} color="#0a66c2" aria-hidden="true" />
        </div>
        <h3 className="card-title">Your Standout Moments</h3>
      </div>

      <div className="heatmap-grid" aria-hidden="true">
        {sampleWeeks.map((week, wi) => (
          <div key={wi} style={{ display: 'grid', gap: '3px' }}>
            {week.map((val, di) => (
              <span key={di} className={`hm-dot ${val > 0 ? `l${val}` : ''}`} />
            ))}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {data.content.bangers.slice(0, 3).map((post) => (
          <div className="banger-item" key={post.rank}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
                color: '#0a66c2',
                marginBottom: '0.2rem',
              }}
            >
              <span>#{post.rank} Highlight</span>
              <span>{post.reactions.toLocaleString()} reactions</span>
            </div>
            <p style={{ margin: 0, color: '#334155' }}>
              {post.excerpt.length > 90 ? `${post.excerpt.slice(0, 87)}...` : post.excerpt}
            </p>
          </div>
        ))}
      </div>

      <CardFooter handle={data.handle} label="Activity & Top Posts" />
    </article>
  );
}

/** 3. Writing Age & Voice Card */
export function WritingAgeCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-card" aria-label="Writing Age card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow">Writing Style</span>
          <PenTool size={16} color="#0a66c2" aria-hidden="true" />
        </div>
        <h3 className="card-title">Your LinkedIn Writing Age</h3>
      </div>

      <div style={{ paddingBlock: '0.5rem' }}>
        <div className="writing-age-num">{data.writingAge.age}</div>
        <strong style={{ display: 'block', marginTop: '0.45rem', fontSize: '1rem', color: '#0f172a' }}>
          {data.writingAge.verdict}
        </strong>
        <p style={{ margin: '0.4rem 0 0', fontSize: '0.84rem', color: '#475569' }}>
          {data.writingAge.roast}
        </p>
      </div>

      <div
        style={{
          padding: '0.7rem 0.85rem',
          borderRadius: '0.75rem',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          fontSize: '0.78rem',
          color: '#334155',
        }}
      >
        Average post length: <strong>~{data.writingAge.avgWordsPerPost} words</strong>
      </div>

      <CardFooter handle={data.handle} label="Linguistic Profile" />
    </article>
  );
}

/** 4. Posting Archetype & Rhythm Card */
export function RoastCard({ data }: { data: LinkedInWrappedData }) {
  const maxScore = Math.max(1, ...data.rhythm.weekdayActivity.map((d) => d.score));

  return (
    <article className="wrapped-card slate-dark" aria-label="Posting Rhythm and Archetype card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow">Posting Cadence</span>
          <Flame size={16} color="#60a5fa" aria-hidden="true" />
        </div>
        <h3 className="card-title">{data.archetype.title}</h3>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: 'rgba(255,255,255,0.78)' }}>
          {data.roastCard.copy}
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '0.4rem',
          alignItems: 'end',
          height: 112,
          padding: '0.75rem 0.6rem 0.5rem',
          borderRadius: '0.85rem',
          background: 'rgba(255,255,255,0.06)',
        }}
        aria-hidden="true"
      >
        {data.rhythm.weekdayActivity.map((d) => (
          <div
            key={d.day}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              height: '100%',
              gap: '0.3rem',
            }}
          >
            <div
              style={{
                width: '100%',
                borderRadius: 4,
                height: `${Math.max(14, Math.round((d.score / maxScore) * 68))}px`,
                background: data.rhythm.peakDay.startsWith(d.day) ? '#60a5fa' : 'rgba(255,255,255,0.28)',
              }}
            />
            <span style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.75)' }}>{d.day}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '0.8rem', color: '#93c5fd', fontWeight: 600 }}>
        Peak window: {data.rhythm.personaLabel}
      </div>

      <CardFooter handle={data.handle} label={`${data.rhythm.longestStreakWeeks}-week streak`} />
    </article>
  );
}

/** 5. 12-Month Timeline Card */
export function TimelineCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-card" aria-label="2026 Month-by-Month Timeline card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow">Month by Month</span>
          <Calendar size={16} color="#0a66c2" aria-hidden="true" />
        </div>
        <h3 className="card-title">Your {data.year} Timeline</h3>
      </div>

      <div className="timeline-list">
        {data.timeline.map((item) => (
          <div
            key={item.month}
            className="timeline-row"
            style={{ opacity: item.active ? 1 : 0.58 }}
          >
            <span className={`month-tag ${item.active ? 'active' : ''}`}>{item.month}</span>
            <span
              style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                color: '#334155',
              }}
            >
              {item.summary}
            </span>
          </div>
        ))}
      </div>

      <CardFooter handle={data.handle} label="12-Month Log" />
    </article>
  );
}

/** 6. Network Gravity & Skills Card */
export function NetworkCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-card tint-emerald" aria-label="Network and Skills card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="card-eyebrow" style={{ color: '#059669' }}>
            Network Orbit
          </span>
          <Users size={16} color="#059669" aria-hidden="true" />
        </div>
        <h3 className="card-title">
          Top {data.network.topConnectorPercentile}% Connector
        </h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        <div className="banger-item">
          <strong style={{ display: 'block', fontSize: '1.25rem', color: '#0f172a' }}>
            +{data.network.connectionsAdded}
          </strong>
          <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Added in {data.year}</span>
        </div>
        <div className="banger-item">
          <strong style={{ display: 'block', fontSize: '1.25rem', color: '#0f172a' }}>
            {formatCompact(data.content.totalImpressions)}
          </strong>
          <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Total reach</span>
        </div>
      </div>

      <div>
        <span style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem' }}>
          Core Themes &amp; Skills
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {data.topics.topThemes.slice(0, 3).map((t) => (
            <span
              key={t.label}
              style={{
                padding: '0.24rem 0.6rem',
                borderRadius: '999px',
                background: '#eff6ff',
                color: '#0a66c2',
                fontSize: '0.73rem',
                fontWeight: 600,
              }}
            >
              {t.label}
            </span>
          ))}
          {data.topics.topSkills.slice(0, 3).map((s) => (
            <span
              key={s}
              style={{
                padding: '0.24rem 0.6rem',
                borderRadius: '999px',
                background: '#f1f5f9',
                color: '#334155',
                fontSize: '0.73rem',
                fontWeight: 600,
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <CardFooter handle={data.handle} label={`Peak: ${data.network.peakNetworkingMonth}`} />
    </article>
  );
}

/** 7. Clean Year-End Summary Note Card */
export function LetterCard({ data }: { data: LinkedInWrappedData }) {
  return (
    <article className="wrapped-card" aria-label="Year-End Summary Note card">
      <div>
        <span className="card-eyebrow">Year in Review</span>
        <h3 className="card-title">{data.letter.greeting}</h3>
      </div>

      <div style={{ display: 'grid', gap: '0.65rem', fontSize: '0.82rem', color: '#334155' }}>
        {data.letter.paragraphs.map((p, idx) => (
          <p key={idx} style={{ margin: 0 }}>
            {p}
          </p>
        ))}
      </div>

      <div>
        <strong style={{ fontSize: '0.82rem', color: '#0a66c2' }}>{data.letter.signOff}</strong>
      </div>

      <CardFooter handle={data.handle} label={`${data.year} Recap`} />
    </article>
  );
}
