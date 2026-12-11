import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generateWrappedFromHandle,
  normalizeLinkedInInput,
} from '../shared/wrappedEngine.ts';
import type { CustomWrappedOverrides, RealPostInput } from '../src/types/wrapped.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

interface LiveProfilePayload {
  displayName?: string;
  headline?: string;
  location?: string;
  avatarUrl?: string;
  totalConnections?: number;
  postsPublished?: number;
  topPostExcerpt?: string;
  realPosts?: RealPostInput[];
  skills?: string[];
}

type LiveLookupResult =
  | { found: true; mode: 'live-api' | 'public-meta'; note: string; profile: LiveProfilePayload }
  | { found: false; mode: 'none' };

async function tryRapidApiLookup(profileUrl: string): Promise<LiveLookupResult | null> {
  const apiKey = process.env.RAPIDAPI_KEY?.trim();
  const apiHost =
    process.env.RAPIDAPI_HOST?.trim() || 'fresh-linkedin-profile-data.p.rapidapi.com';
  if (!apiKey) return null;

  try {
    const profileRes = await fetch(
      `https://${apiHost}/get-linkedin-profile?linkedin_url=${encodeURIComponent(
        profileUrl
      )}&include_skills=true`,
      {
        headers: { 'x-rapidapi-key': apiKey, 'x-rapidapi-host': apiHost },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!profileRes.ok) return null;
    const json = (await profileRes.json()) as {
      data?: {
        full_name?: string;
        headline?: string;
        city?: string;
        country?: string;
        profile_image_url?: string;
        connection_count?: number;
        follower_count?: number;
        skills?: string[];
      };
    };
    const d = json?.data;
    if (!d?.full_name) return null;

    // Also try fetching real posts from the same RapidAPI provider
    let realPosts: RealPostInput[] | undefined;
    try {
      const postsRes = await fetch(
        `https://${apiHost}/get-profile-posts?linkedin_url=${encodeURIComponent(
          profileUrl
        )}&type=posts`,
        {
          headers: { 'x-rapidapi-key': apiKey, 'x-rapidapi-host': apiHost },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (postsRes.ok) {
        const postsJson = (await postsRes.json()) as {
          data?: {
            text?: string;
            posted?: string;
            num_likes?: number;
            num_comments?: number;
          }[];
        };
        if (Array.isArray(postsJson?.data) && postsJson.data.length > 0) {
          realPosts = postsJson.data
            .filter((p) => p.text)
            .slice(0, 20)
            .map((p) => ({
              text: p.text ?? '',
              date: p.posted,
              reactions: p.num_likes,
              comments: p.num_comments,
            }));
        }
      }
    } catch {
      // Posts endpoint optional
    }

    return {
      found: true,
      mode: 'live-api',
      note: realPosts?.length
        ? `Live profile & ${realPosts.length} real LinkedIn posts fetched via RapidAPI.`
        : 'Live LinkedIn profile details fetched via RapidAPI.',
      profile: {
        displayName: d.full_name,
        headline: d.headline,
        location: [d.city, d.country].filter(Boolean).join(', ') || undefined,
        avatarUrl: d.profile_image_url,
        totalConnections: d.connection_count ?? d.follower_count,
        postsPublished: realPosts?.length,
        realPosts,
        skills: Array.isArray(d.skills) ? d.skills.slice(0, 5) : undefined,
      },
    };
  } catch {
    return null;
  }
}

async function tryProxycurlLookup(profileUrl: string): Promise<LiveLookupResult | null> {
  const apiKey = process.env.PROXYCURL_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://nubela.co/proxycurl/api/v2/linkedin?url=${encodeURIComponent(profileUrl)}`,
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return null;
    const d = (await res.json()) as {
      full_name?: string;
      headline?: string;
      city?: string;
      country_full_name?: string;
      profile_pic_url?: string;
      connections?: number;
      skills?: string[];
    };
    if (!d?.full_name) return null;

    return {
      found: true,
      mode: 'live-api',
      note: 'Live LinkedIn profile fetched via Proxycurl.',
      profile: {
        displayName: d.full_name,
        headline: d.headline,
        location: [d.city, d.country_full_name].filter(Boolean).join(', ') || undefined,
        avatarUrl: d.profile_pic_url,
        totalConnections: d.connections,
        skills: Array.isArray(d.skills) ? d.skills.slice(0, 5) : undefined,
      },
    };
  } catch {
    return null;
  }
}

async function trySerperLookup(handle: string): Promise<LiveLookupResult | null> {
  const serperKey = process.env.SERPER_API_KEY?.trim();
  if (!serperKey) return null;

  try {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': serperKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: `site:linkedin.com/in/${handle}`, num: 3 }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      organic?: { title?: string; snippet?: string; link?: string }[];
    };
    const hit = json.organic?.find((o) =>
      (o.link ?? '').toLowerCase().includes(`/in/${handle.toLowerCase()}`)
    );
    if (!hit?.title) return null;

    const cleanTitle = hit.title.replace(/\s*\|\s*LinkedIn.*$/i, '').trim();
    const parts = cleanTitle.split(/\s+-\s+/);
    const displayName = parts[0]?.trim();
    const headline = parts.slice(1).join(' - ').trim() || hit.snippet?.slice(0, 140);

    return {
      found: true,
      mode: 'public-meta',
      note: 'Real public profile headline matched via Google Search index.',
      profile: {
        displayName,
        headline: headline || undefined,
      },
    };
  } catch {
    return null;
  }
}

async function tryPublicMetaLookup(profileUrl: string): Promise<LiveLookupResult> {
  try {
    const res = await fetch(profileUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return { found: false, mode: 'none' };

    const html = await res.text();
    if (
      /authwall|uas\/login|Join LinkedIn|Sign In/i.test(html) &&
      !/<meta[^>]+property="og:title"/i.test(html)
    ) {
      return { found: false, mode: 'none' };
    }

    const titleMatch = html.match(
      /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i
    );
    const descMatch = html.match(
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
    );

    const rawTitle = titleMatch?.[1]?.replace(/\s*\|\s*LinkedIn.*$/i, '').trim();
    if (!rawTitle || /linkedin|sign in|log in/i.test(rawTitle)) {
      return { found: false, mode: 'none' };
    }

    const parts = rawTitle.split(/\s+-\s+/);
    return {
      found: true,
      mode: 'public-meta',
      note: 'Public LinkedIn metadata matched; upload Profile PDF or ZIP for complete personal analytics.',
      profile: {
        displayName: parts[0]?.trim(),
        headline: parts.slice(1).join(' - ').trim() || descMatch?.[1]?.slice(0, 140) || undefined,
      },
    };
  } catch {
    return { found: false, mode: 'none' };
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'yearfluence-api',
    enrichmentConfigured: Boolean(
      process.env.RAPIDAPI_KEY?.trim() ||
        process.env.PROXYCURL_API_KEY?.trim() ||
        process.env.SERPER_API_KEY?.trim()
    ),
  });
});

app.post('/api/wrapped', async (req, res) => {
  const { linkedinInput, year, overrides } = (req.body ?? {}) as {
    linkedinInput?: string;
    year?: number;
    overrides?: CustomWrappedOverrides;
  };

  const normalized = normalizeLinkedInInput(linkedinInput ?? '');
  if (!normalized.valid) {
    res.status(400).json({ error: normalized.error ?? 'Invalid LinkedIn ID or URL.' });
    return;
  }

  const targetYear = typeof year === 'number' && year >= 2020 && year <= 2030 ? year : 2026;

  let lookup: LiveLookupResult | null = await tryRapidApiLookup(normalized.profileUrl);
  if (!lookup) lookup = await tryProxycurlLookup(normalized.profileUrl);
  if (!lookup) lookup = await trySerperLookup(normalized.handle);
  if (!lookup) lookup = await tryPublicMetaLookup(normalized.profileUrl);

  const wrapped = generateWrappedFromHandle(normalized.handle, {
    year: targetYear,
    sourceMode: lookup.found ? lookup.mode : 'preview',
    sourceNote: lookup.found ? lookup.note : undefined,
    liveProfile: lookup.found ? lookup.profile : undefined,
    overrides,
  });

  res.json({ wrapped });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Yearfluence server listening on http://localhost:${PORT}`);
});
