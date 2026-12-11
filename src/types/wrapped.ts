export type DataSourceMode =
  | 'live-api'
  | 'pdf-profile'
  | 'csv-export'
  | 'pasted-posts'
  | 'public-meta'
  | 'preview';

export type ArchetypeId =
  | 'builder'
  | 'catalyst'
  | 'connector'
  | 'storyteller'
  | 'strategist';

export interface MonthlyActivityPoint {
  month: string;
  posts: number;
  impressions: number;
}

export interface TopicTheme {
  label: string;
  posts: number;
  accent: string;
}

export interface TopPostSummary {
  rank: 1 | 2 | 3;
  excerpt: string;
  dateLabel: string;
  impressions: number;
  reactions: number;
  comments: number;
  reposts: number;
  format: string;
}

export interface IndustryShare {
  name: string;
  share: number;
}

export interface TimelineMonthItem {
  month: string;
  emoji: string;
  summary: string;
  active: boolean;
}

export interface RpgAttribute {
  label: string;
  score: number; // 0-5
}

export interface LinkedInWrappedData {
  year: number;
  handle: string;
  profileUrl: string;
  displayName: string;
  headline: string;
  location: string;
  avatarInitials: string;
  avatarUrl?: string;
  sourceMode: DataSourceMode;
  isVerifiedRealData: boolean;
  sourceNote: string;
  network: {
    totalConnections: number;
    connectionsAdded: number;
    profileViews: number;
    searchAppearances: number;
    peakNetworkingMonth: string;
    topConnectorPercentile: number;
    topIndustries: IndustryShare[];
  };
  content: {
    postsPublished: number;
    totalImpressions: number;
    totalReactions: number;
    totalComments: number;
    totalReposts: number;
    engagementRate: number;
    monthlyActivity: MonthlyActivityPoint[];
    topPost: TopPostSummary;
    bangers: TopPostSummary[];
  };
  rhythm: {
    peakDay: string;
    peakTime: string;
    longestStreakWeeks: number;
    personaLabel: string;
    weekdayActivity: { day: string; score: number }[];
    /** 52 weeks x 7 days intensity (0 = none, 1-3 = active, 4 = banger) */
    heatmapWeeks: number[][];
  };
  topics: {
    topThemes: TopicTheme[];
    signaturePhrase: string;
    topSkills: string[];
  };
  writingAge: {
    age: number;
    verdict: string;
    roast: string;
    avgWordsPerPost: number;
  };
  rpgCard: {
    title: string;
    tagline: string;
    tags: [string, string, string, string];
    attributes: RpgAttribute[];
  };
  roastCard: {
    title: string;
    copy: string;
  };
  timeline: TimelineMonthItem[];
  letter: {
    greeting: string;
    paragraphs: string[];
    signOff: string;
  };
  archetype: {
    id: ArchetypeId;
    title: string;
    subtitle: string;
    description: string;
    vibeScore: number;
    badgeTag: string;
  };
}

export interface CustomWrappedOverrides {
  displayName?: string;
  headline?: string;
  location?: string;
  totalConnections?: number;
  connectionsAdded?: number;
  postsPublished?: number;
  totalImpressions?: number;
  totalReactions?: number;
  totalComments?: number;
  topTheme?: string;
  topPostExcerpt?: string;
}

export interface RealPostInput {
  text: string;
  date?: string;
  reactions?: number;
  comments?: number;
  impressions?: number;
}
