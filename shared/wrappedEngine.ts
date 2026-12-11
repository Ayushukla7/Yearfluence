import type {
  ArchetypeId,
  CustomWrappedOverrides,
  DataSourceMode,
  LinkedInWrappedData,
  RealPostInput,
  TimelineMonthItem,
  TopPostSummary,
} from '../src/types/wrapped.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const CURATED_PROFILES: Record<
  string,
  {
    displayName: string;
    headline: string;
    location: string;
    themes: string[];
    skills: string[];
    topPosts: string[];
    signaturePhrase: string;
    archetype: ArchetypeId;
    industries: { name: string; share: number }[];
  }
> = {
  satyanadella: {
    displayName: 'Satya Nadella',
    headline: 'Chairman and CEO at Microsoft',
    location: 'Redmond, Washington',
    themes: ['AI & Copilot', 'Cloud Platforms', 'Developer Tools', 'Digital Transformation', 'Leadership'],
    skills: ['Enterprise AI', 'Cloud Strategy', 'Platform Ecosystems', 'Product Vision', 'Leadership'],
    topPosts: [
      'Every workflow is becoming an AI-native canvas. What matters most this year is turning intelligence into real-world empowerment.',
      'Seeing developers build agentic systems across Azure and GitHub this year has been remarkable.',
      'Culture eats strategy for breakfast—and a learn-it-all mindset stays our biggest advantage.',
    ],
    signaturePhrase: '"Empowered every person and organization..."',
    archetype: 'catalyst',
    industries: [
      { name: 'Software & Cloud', share: 48 },
      { name: 'Artificial Intelligence', share: 29 },
      { name: 'Executive Leadership', share: 14 },
      { name: 'Developer Tools', share: 9 },
    ],
  },
  sundarpichai: {
    displayName: 'Sundar Pichai',
    headline: 'CEO at Google and Alphabet',
    location: 'Mountain View, California',
    themes: ['Frontier AI', 'Search & Gemini', 'Quantum Computing', 'Developer Ecosystem', 'Science'],
    skills: ['Product Strategy', 'AI Research', 'Global Scale', 'Platform Architecture', 'Engineering'],
    topPosts: [
      'Seeing researchers and engineers take breakthroughs from lab prototypes to billions of users in months defined this year.',
      'AI is the most profound shift we are working on—helping developers and creators build faster than ever.',
      'Grateful to the teams pushing boundaries across Search, Cloud, Android, and DeepMind.',
    ],
    signaturePhrase: '"Making helpful technology accessible..."',
    archetype: 'strategist',
    industries: [
      { name: 'AI & Research', share: 44 },
      { name: 'Consumer Platforms', share: 27 },
      { name: 'Cloud Infrastructure', share: 19 },
      { name: 'Deep Tech', share: 10 },
    ],
  },
};

const ARCHETYPES: Record<
  ArchetypeId,
  {
    title: string;
    rpgTitle: string;
    subtitle: string;
    description: string;
    badgeTag: string;
    tags: [string, string, string, string];
    roastTitle: string;
    roastCopy: string;
  }
> = {
  builder: {
    title: 'The Quiet Builder',
    rpgTitle: 'THE SHIPPER',
    subtitle: 'High signal, zero fluff.',
    description:
      'You skip the empty hype cycles and show up with real craft, ship logs, and hard-won lessons people actually bookmark.',
    badgeTag: 'SHIP LOG CERTIFIED',
    tags: ['SELF-MADE', 'GRIT', 'BUILDER', 'CRAFT'],
    roastTitle: 'THE HARD HUSTLER',
    roastCopy:
      "You're the person pushing commits at midnight and casually dropping a clean product demo on Tuesday morning. Rest is optional, shipping is mandatory.",
  },
  catalyst: {
    title: 'The Feed Catalyst',
    rpgTitle: 'THE ALWAYS ONLINE',
    subtitle: 'Every post starts a thread.',
    description:
      'When you drop a sharp observation on the feed, half your network jumps into the comments before lunch.',
    badgeTag: 'CONVERSATION STARTER',
    tags: ['VOCAL', 'DRIVEN', 'BOLD', 'SOCIAL'],
    roastTitle: 'THE FEED CATALYST',
    roastCopy:
      "You open LinkedIn 'just to check one notification' and somehow leave three thoughtful comments, two reposts, and a viral thread.",
  },
  connector: {
    title: 'The Super Connector',
    rpgTitle: 'THE NETWORK HUB',
    subtitle: 'Your DMs make careers happen.',
    description:
      'You treat LinkedIn like a warm coffee table—bridging builders, hiring managers, and founders across industries.',
    badgeTag: 'TOP NETWORK GRAVITY',
    tags: ['WARM', 'CURIOUS', 'BRIDGE', 'TRUSTED'],
    roastTitle: 'THE INTRO MACHINE',
    roastCopy:
      'At least four people owe an interview, a co-founder intro, or a saved launch to your "Wait, you two should meet" messages.',
  },
  storyteller: {
    title: 'The Narrative Crafter',
    rpgTitle: 'THE STORYTELLER',
    subtitle: 'Scroll-stopping hooks, genuine substance.',
    description:
      'You know how to turn everyday work moments into memorable stories that earn shares without sounding robotic.',
    badgeTag: 'HIGH BOOKMARK RATE',
    tags: ['CREATIVE', 'CANDID', 'SHARP', 'MEMORABLE'],
    roastTitle: 'THE HOOK ARCHITECT',
    roastCopy:
      'Your first two lines always pass the "See more" test. Even your Monday updates read like a mini documentary.',
  },
  strategist: {
    title: 'The Pattern Spotter',
    rpgTitle: 'THE STRATEGIST',
    subtitle: 'Seeing three quarters ahead.',
    description:
      'Your breakdowns connect macro shifts to practical execution, making your feed a weekly briefing for peers.',
    badgeTag: 'SIGNAL OVER NOISE',
    tags: ['ANALYTICAL', 'FOCUS', 'VISION', 'CALM'],
    roastTitle: 'THE DEEP THINKER',
    roastCopy:
      'While everyone else reacts to breaking news, you already wrote a 5-bullet framework explaining what it means for next year.',
  },
};

const TOPIC_KEYWORDS: { topic: string; keywords: RegExp }[] = [
  { topic: 'AI & Agents', keywords: /\b(ai|llm|gpt|gemini|claude|agent|model|ml|machine learning|copilot)\b/i },
  { topic: 'Software Engineering', keywords: /\b(code|coding|react|typescript|node|api|backend|frontend|bug|deploy|system|architecture)\b/i },
  { topic: 'Product & Design', keywords: /\b(product|ux|ui|design|user|launch|feature|roadmap|ship|figma)\b/i },
  { topic: 'Startups & Founders', keywords: /\b(startup|founder|mvp|funding|growth|customer|revenue|saas|b2b)\b/i },
  { topic: 'Career & Learning', keywords: /\b(career|job|interview|internship|resume|mentor|learn|team|culture|hiring)\b/i },
  { topic: 'Open Source & Community', keywords: /\b(open source|github|community|hackathon|meetup|conference|talk)\b/i },
];

export function normalizeLinkedInInput(rawInput: string): {
  valid: boolean;
  handle: string;
  profileUrl: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      handle: '',
      profileUrl: '',
      error: 'Please enter a LinkedIn profile link or ID.',
    };
  }

  let candidate = trimmed;

  if (/linkedin\.com/i.test(candidate)) {
    const match = candidate.match(/linkedin\.com\/(?:in|pub|company)\/([^/?#\s]+)/i);
    if (match && match[1]) {
      candidate = match[1];
    } else {
      return {
        valid: false,
        handle: '',
        profileUrl: '',
        error: 'Enter a valid profile URL like linkedin.com/in/yourname or your LinkedIn ID.',
      };
    }
  } else {
    candidate = candidate.replace(/^@+/, '').replace(/^in\//i, '').replace(/\/+$/, '');
  }

  candidate = candidate.split(/[?#/\s]/)[0].toLowerCase();

  if (!/^[a-z0-9][a-z0-9-._]{1,98}[a-z0-9]?$/i.test(candidate)) {
    return {
      valid: false,
      handle: '',
      profileUrl: '',
      error: 'LinkedIn IDs may only contain letters, numbers, hyphens, dots, or underscores.',
    };
  }

  return {
    valid: true,
    handle: candidate,
    profileUrl: `https://www.linkedin.com/in/${encodeURIComponent(candidate)}/`,
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function formatHandleToName(handle: string): string {
  const cleaned = handle
    .replace(/-[0-9a-f]{5,}$/i, '')
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .trim();

  if (!cleaned) return handle;

  return cleaned
    .split(/\s+/)
    .slice(0, 4)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function computeWritingAge(posts: string[], fallbackRand: () => number) {
  if (posts.length === 0) {
    const age = Math.floor(23 + fallbackRand() * 16);
    return {
      age,
      verdict: age < 28 ? 'Sharp & modern' : 'Seasoned & polished',
      roast:
        'Upload your LinkedIn posts or Profile PDF to calculate your exact Writing Age from your real punctuation, hooks, and sentence rhythm.',
      avgWordsPerPost: Math.floor(45 + fallbackRand() * 75),
    };
  }

  const combined = posts.join('\n');
  const words = combined.split(/\s+/).filter(Boolean);
  const avgWordsPerPost = Math.max(8, Math.round(words.length / posts.length));
  const exclamations = (combined.match(/!/g) ?? []).length;
  const corporateWords = (
    combined.match(/\b(thrilled|honored|delighted|synergy|leverage|ecosystem|grateful|excited to announce)\b/gi) ??
    []
  ).length;
  const emojis = (combined.match(/[\u{1F300}-\u{1FAFF}]/gu) ?? []).length;

  let age = 26 + Math.min(18, Math.round(avgWordsPerPost / 14)) + Math.min(14, corporateWords * 2);
  age -= Math.min(7, emojis);
  age += Math.min(6, Math.round(exclamations / 3));
  age = Math.max(19, Math.min(64, age));

  let verdict = 'Balanced builder voice';
  let roast =
    'Crisp enough for the feed, grounded enough for real peers. You write like someone who actually ships.';

  if (age >= 42) {
    verdict = 'Executive keynote energy';
    roast =
      'Lots of structured sentences, classic LinkedIn polish, and "pleased to share" energy. Very C-suite.';
  } else if (age <= 25) {
    verdict = 'Fast & internet-native';
    roast =
      'Punchy lines, zero corporate stiffness, and straight-to-the-point hooks. You write at the speed of a group chat.';
  }

  return { age, verdict, roast, avgWordsPerPost };
}

export function extractThemesFromTexts(texts: string[], totalPosts: number) {
  const counts = TOPIC_KEYWORDS.map((entry) => {
    const hits = texts.reduce((acc, t) => acc + (entry.keywords.test(t) ? 1 : 0), 0);
    return { label: entry.topic, hits };
  })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const accents = ['#F4F423', '#FF9A06', '#38BDF8', '#FB7185', '#A78BFA'];

  if (counts.length > 0) {
    return counts.slice(0, 5).map((item, idx) => ({
      label: item.label,
      posts: Math.max(1, item.hits),
      accent: accents[idx % accents.length],
    }));
  }

  return [
    { label: 'Professional Updates', posts: Math.max(1, Math.round(totalPosts * 0.4)), accent: accents[0] },
    { label: 'Industry Insights', posts: Math.max(1, Math.round(totalPosts * 0.25)), accent: accents[1] },
    { label: 'Career Milestones', posts: Math.max(1, Math.round(totalPosts * 0.2)), accent: accents[2] },
  ];
}

function buildHeatmapFromMonthly(
  monthlyPosts: { month: string; posts: number }[],
  rand: () => number
): number[][] {
  // 52 weeks x 7 days
  const weeks: number[][] = [];
  for (let w = 0; w < 52; w++) {
    const monthIdx = Math.min(11, Math.floor((w / 52) * 12));
    const mPosts = monthlyPosts[monthIdx]?.posts ?? 0;
    const activeProb = Math.min(0.68, mPosts / 16);
    const days: number[] = [];
    for (let d = 0; d < 7; d++) {
      const r = rand();
      if (mPosts === 0 || r > activeProb) {
        days.push(0);
      } else if (r < activeProb * 0.14) {
        days.push(4); // banger dot
      } else {
        days.push(1 + Math.floor(rand() * 3));
      }
    }
    weeks.push(days);
  }
  return weeks;
}

function buildTimeline(
  monthlyPosts: { month: string; posts: number }[],
  topPostText: string,
  peakMonthIdx: number,
  isRealData: boolean
): TimelineMonthItem[] {
  const emojis = ['🚀', '💡', '⚡', '🌱', '🛠️', '📈', '🔥', '🤝', '🎯', '✨', '🧠', '🏆'];
  return MONTHS.map((m, idx) => {
    const count = monthlyPosts[idx]?.posts ?? 0;
    if (count === 0) {
      return {
        month: m.toUpperCase(),
        emoji: '🌱',
        summary: 'Out touching grass.',
        active: false,
      };
    }
    if (idx === peakMonthIdx && topPostText) {
      const snippet = topPostText.length > 58 ? `${topPostText.slice(0, 55)}...` : topPostText;
      return {
        month: m.toUpperCase(),
        emoji: '🔥',
        summary: `Peak month (${count} posts) — "${snippet}"`,
        active: true,
      };
    }
    return {
      month: m.toUpperCase(),
      emoji: emojis[idx % emojis.length],
      summary: isRealData
        ? `Published ${count} LinkedIn post${count > 1 ? 's' : ''} and engaged your network.`
        : `Estimated ${count} post${count > 1 ? 's' : ''} in ${FULL_MONTHS[idx]}.`,
      active: true,
    };
  });
}

export function generateWrappedFromHandle(
  rawHandle: string,
  options?: {
    year?: number;
    sourceMode?: DataSourceMode;
    sourceNote?: string;
    liveProfile?: {
      displayName?: string;
      headline?: string;
      location?: string;
      avatarUrl?: string;
      totalConnections?: number;
      postsPublished?: number;
      topPostExcerpt?: string;
      realPosts?: RealPostInput[];
      skills?: string[];
      industries?: { name: string; share: number }[];
    };
    overrides?: CustomWrappedOverrides;
  }
): LinkedInWrappedData {
  const normalized = normalizeLinkedInInput(rawHandle);
  const handle = normalized.valid ? normalized.handle : rawHandle.trim().toLowerCase() || 'member';
  const profileUrl = normalized.valid
    ? normalized.profileUrl
    : `https://www.linkedin.com/in/${encodeURIComponent(handle)}/`;

  const year = options?.year ?? 2026;
  const seed = hashString(`${handle}:${year}`);
  const rand = createRng(seed);

  const curated = CURATED_PROFILES[handle];
  const overrides = options?.overrides;
  const live = options?.liveProfile;
  const sourceMode: DataSourceMode = options?.sourceMode ?? 'preview';

  const isVerifiedRealData =
    sourceMode === 'live-api' ||
    sourceMode === 'pdf-profile' ||
    sourceMode === 'csv-export' ||
    sourceMode === 'pasted-posts' ||
    Boolean(overrides && Object.values(overrides).some(Boolean));

  const displayName =
    overrides?.displayName?.trim() ||
    live?.displayName?.trim() ||
    curated?.displayName ||
    formatHandleToName(handle);

  const headline =
    overrides?.headline?.trim() ||
    live?.headline?.trim() ||
    curated?.headline ||
    `LinkedIn Profile · @${handle}`;

  const location =
    overrides?.location?.trim() ||
    live?.location?.trim() ||
    curated?.location ||
    'LinkedIn Network';

  const realPosts = live?.realPosts ?? [];
  const postTexts = realPosts.map((p) => p.text).filter(Boolean);

  const postsPublished =
    overrides?.postsPublished ??
    live?.postsPublished ??
    (realPosts.length > 0 ? realPosts.length : Math.floor(14 + rand() * 48));

  const avgImpr = Math.floor(1200 + rand() * 5400);
  const sumRealImpressions = realPosts.reduce((s, p) => s + (p.impressions ?? 0), 0);
  const totalImpressions =
    overrides?.totalImpressions ??
    (sumRealImpressions > 0 ? sumRealImpressions : Math.max(postsPublished * 650, postsPublished * avgImpr));

  const totalConnections =
    overrides?.totalConnections ??
    live?.totalConnections ??
    Math.floor(420 + rand() * 3200);

  const connectionsAdded =
    overrides?.connectionsAdded ??
    Math.min(totalConnections, Math.floor(65 + rand() * 340));

  const sumRealReactions = realPosts.reduce((s, p) => s + (p.reactions ?? 0), 0);
  const sumRealComments = realPosts.reduce((s, p) => s + (p.comments ?? 0), 0);

  const engagementRate = Number((2.6 + rand() * 4.2).toFixed(1));
  const totalReactions =
    overrides?.totalReactions ??
    (sumRealReactions > 0 ? sumRealReactions : Math.max(30, Math.round((totalImpressions * engagementRate) / 100)));
  const totalComments =
    overrides?.totalComments ??
    (sumRealComments > 0 ? sumRealComments : Math.max(8, Math.round(totalReactions * 0.16)));
  const totalReposts = Math.max(3, Math.round(totalReactions * 0.07));

  const profileViews = Math.floor(connectionsAdded * (3.1 + rand() * 3.8));
  const searchAppearances = Math.floor(profileViews * (0.45 + rand() * 0.4));

  // Monthly activity
  const rawWeights = MONTHS.map((_, idx) => {
    const seasonal = idx === 8 || idx === 9 || idx === 1 ? 1.4 : 0.85;
    return seasonal * (0.4 + rand());
  });
  const weightSum = rawWeights.reduce((a, b) => a + b, 0);

  let remainingPosts = postsPublished;
  const monthlyActivity = MONTHS.map((month, idx) => {
    const share = rawWeights[idx] / weightSum;
    const isLast = idx === MONTHS.length - 1;
    const mPosts = isLast
      ? Math.max(0, remainingPosts)
      : Math.min(remainingPosts, Math.max(0, Math.round(postsPublished * share)));
    remainingPosts -= mPosts;
    const mImpressions = Math.max(mPosts * 250, Math.round(totalImpressions * share));
    return { month, posts: mPosts, impressions: mImpressions };
  });

  let peakIdx = 0;
  monthlyActivity.forEach((pt, idx) => {
    if (pt.impressions > monthlyActivity[peakIdx].impressions) peakIdx = idx;
  });

  // Themes
  const accents = ['#F4F423', '#FF9A06', '#38BDF8', '#FB7185', '#A78BFA'];
  const derivedThemes = curated?.themes
    ? curated.themes.map((label, idx) => ({
        label,
        posts: Math.max(2, Math.round(postsPublished * (0.32 - idx * 0.05))),
        accent: accents[idx % accents.length],
      }))
    : postTexts.length > 0
      ? extractThemesFromTexts(postTexts, postsPublished)
      : extractThemesFromTexts([headline], postsPublished);

  if (overrides?.topTheme?.trim()) {
    derivedThemes.unshift({
      label: overrides.topTheme.trim(),
      posts: Math.max(3, Math.round(postsPublished * 0.35)),
      accent: accents[0],
    });
  }
  const topThemes = derivedThemes.slice(0, 5);

  // Bangers (Top 3 Posts)
  let bangers: TopPostSummary[] = [];
  if (realPosts.length > 0) {
    const sorted = [...realPosts].sort(
      (a, b) =>
        (b.reactions ?? 0) * 3 +
        (b.comments ?? 0) * 5 +
        b.text.length -
        ((a.reactions ?? 0) * 3 + (a.comments ?? 0) * 5 + a.text.length)
    );
    bangers = sorted.slice(0, 3).map((p, idx) => {
      const rank = (idx + 1) as 1 | 2 | 3;
      const impr = p.impressions ?? Math.round(totalImpressions / Math.max(1, postsPublished));
      const react = p.reactions ?? Math.max(12, Math.round(impr * 0.035));
      const comm = p.comments ?? Math.max(3, Math.round(react * 0.18));
      return {
        rank,
        excerpt: p.text.length > 190 ? `${p.text.slice(0, 187)}...` : p.text,
        dateLabel: p.date || `${FULL_MONTHS[peakIdx]} ${year}`,
        impressions: impr,
        reactions: react,
        comments: comm,
        reposts: Math.max(1, Math.round(react * 0.08)),
        format: p.text.length > 260 ? 'Long-form Essay' : 'Feed Post',
      };
    });
  } else if (curated?.topPosts) {
    bangers = curated.topPosts.map((excerpt, idx) => {
      const rank = (idx + 1) as 1 | 2 | 3;
      const factor = idx === 0 ? 0.22 : idx === 1 ? 0.14 : 0.09;
      const impr = Math.round(totalImpressions * factor);
      const react = Math.round(impr * 0.04);
      return {
        rank,
        excerpt,
        dateLabel: `${FULL_MONTHS[(peakIdx + idx) % 12]} ${year}`,
        impressions: impr,
        reactions: react,
        comments: Math.round(react * 0.16),
        reposts: Math.round(react * 0.07),
        format: 'Public Post',
      };
    });
  } else {
    const customExcerpt = overrides?.topPostExcerpt?.trim() || live?.topPostExcerpt?.trim();
    bangers = [
      {
        rank: 1,
        excerpt:
          customExcerpt ||
          `Preview placeholder for @${handle}. Upload your LinkedIn Profile PDF, ZIP export, or paste your real posts to display your actual top bangers.`,
        dateLabel: `${FULL_MONTHS[peakIdx]} ${year}`,
        impressions: Math.round(totalImpressions * 0.2),
        reactions: Math.round(totalReactions * 0.24),
        comments: Math.round(totalComments * 0.25),
        reposts: Math.round(totalReposts * 0.25),
        format: customExcerpt ? 'Custom Highlight' : 'Preview Card',
      },
    ];
  }

  const topPost = bangers[0];

  // Weekday rhythm
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const peakDayIdx = Math.floor(rand() * 5);
  const weekdayActivity = days.map((day, idx) => ({
    day,
    score: idx === peakDayIdx ? 94 : idx < 5 ? Math.floor(40 + rand() * 45) : Math.floor(14 + rand() * 26),
  }));

  const peakHour = 8 + Math.floor(rand() * 4);
  const peakMin = [4, 12, 14, 22, 30, 41][Math.floor(rand() * 6)];
  const peakTime = `${peakHour}:${String(peakMin).padStart(2, '0')} AM`;

  const archetypeIds: ArchetypeId[] = ['builder', 'catalyst', 'connector', 'storyteller', 'strategist'];
  const archetypeId = curated?.archetype ?? archetypeIds[Math.floor(rand() * archetypeIds.length)];
  const archMeta = ARCHETYPES[archetypeId];

  const writingAge = computeWritingAge(
    postTexts.length > 0 ? postTexts : curated?.topPosts ?? [],
    rand
  );

  const heatmapWeeks = buildHeatmapFromMonthly(monthlyActivity, rand);
  const timeline = buildTimeline(monthlyActivity, topPost.excerpt, peakIdx, isVerifiedRealData);

  const topConnectorPercentile = Math.max(1, Math.min(18, Math.round(2 + rand() * 11)));
  const topThemeName = topThemes[0]?.label ?? 'Professional Growth';

  const letter = {
    greeting: `Dear ${displayName.split(' ')[0] || displayName},`,
    paragraphs: [
      `Looking back at ${year} on LinkedIn, your voice around ${topThemeName} stood out across ${postsPublished} posts and ${totalConnections.toLocaleString()} connections.`,
      isVerifiedRealData
        ? `Your peak momentum arrived in ${FULL_MONTHS[peakIdx]}, anchored by your standout post: "${topPost.excerpt.slice(0, 120)}${topPost.excerpt.length > 120 ? '...' : ''}".`
        : `This preview captures the shape of @${handle}'s LinkedIn year—connect your LinkedIn Profile PDF, ZIP export, or paste your recent posts to lock in 100% real highlights.`,
      `Keep showing up as ${archMeta.title} in ${year + 1}. Your network grows strongest when you share honest lessons from the work you are actually doing.`,
    ],
    signOff: 'With warmth & momentum — Yearfluence',
  };

  const defaultNote = curated
    ? `Curated public profile preview for ${displayName}. Upload your Profile PDF, ZIP export, or paste posts for personal analytics.`
    : `Preview mode for @${handle}: LinkedIn blocks unauthenticated scraping (HTTP 429). Upload your Profile PDF ("Save to PDF"), LinkedIn ZIP/CSV, or paste posts for 100% real stats.`;

  return {
    year,
    handle,
    profileUrl,
    displayName,
    headline,
    location,
    avatarInitials: getInitials(displayName),
    avatarUrl: live?.avatarUrl,
    sourceMode,
    isVerifiedRealData,
    sourceNote: options?.sourceNote ?? defaultNote,
    network: {
      totalConnections,
      connectionsAdded,
      profileViews,
      searchAppearances,
      peakNetworkingMonth: FULL_MONTHS[peakIdx],
      topConnectorPercentile,
      topIndustries: live?.industries ??
        curated?.industries ?? [
          { name: 'Technology & Software', share: 42 },
          { name: 'Product & Design', share: 26 },
          { name: 'Startups & Growth', share: 19 },
          { name: 'AI & Data', share: 13 },
        ],
    },
    content: {
      postsPublished,
      totalImpressions,
      totalReactions,
      totalComments,
      totalReposts,
      engagementRate,
      monthlyActivity,
      topPost,
      bangers,
    },
    rhythm: {
      peakDay: fullDays[peakDayIdx],
      peakTime,
      longestStreakWeeks: Math.floor(4 + rand() * 14),
      personaLabel: `${peakTime} ${fullDays[peakDayIdx]} ${
        archetypeId.charAt(0).toUpperCase() + archetypeId.slice(1)
      }`,
      weekdayActivity,
      heatmapWeeks,
    },
    topics: {
      topThemes,
      signaturePhrase:
        curated?.signaturePhrase ??
        (postTexts[0]
          ? `"${postTexts[0].split(/[.!?\n]/)[0].slice(0, 56)}..."`
          : `"Here is what shipping in ${year} taught me..."`),
      topSkills:
        live?.skills ??
        curated?.skills ?? ['Problem Solving', 'Product Thinking', 'Communication', 'Execution', 'Leadership'],
    },
    writingAge,
    rpgCard: {
      title: archMeta.rpgTitle,
      tagline: archMeta.subtitle,
      tags: archMeta.tags,
      attributes: [
        { label: 'Consistency', score: Math.min(5, Math.max(2, Math.round(postsPublished / 12))) },
        { label: 'Value Giver', score: 5 },
        { label: 'Network Pull', score: Math.min(5, Math.max(2, Math.round(totalConnections / 900))) },
        { label: 'Storycraft', score: 4 },
        { label: 'Signal', score: 5 },
        { label: 'Cringe', score: Math.max(0, Math.min(3, Math.round(writingAge.age / 20))) },
      ],
    },
    roastCard: {
      title: archMeta.roastTitle,
      copy: archMeta.roastCopy,
    },
    timeline,
    letter,
    archetype: {
      id: archetypeId,
      title: archMeta.title,
      subtitle: archMeta.subtitle,
      description: archMeta.description,
      vibeScore: Math.floor(87 + rand() * 12),
      badgeTag: archMeta.badgeTag,
    },
  };
}
