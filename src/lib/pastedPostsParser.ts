import {
  generateWrappedFromHandle,
  normalizeLinkedInInput,
} from '../../shared/wrappedEngine.ts';
import type { LinkedInWrappedData, RealPostInput } from '../types/wrapped.ts';

export function buildWrappedFromPastedPosts(params: {
  handleInput: string;
  displayName?: string;
  headline?: string;
  connectionsCount?: number;
  impressionsCount?: number;
  postsRawText: string;
  year?: number;
}): LinkedInWrappedData {
  const norm = normalizeLinkedInInput(params.handleInput || params.displayName || 'member');
  const handle = norm.valid ? norm.handle : 'linkedin-member';

  // Split pasted posts by blank lines or --- separators
  const blocks = params.postsRawText
    .split(/\n\s*---+\s*\n|\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length >= 12);

  const realPosts: RealPostInput[] = blocks.map((text, idx) => ({
    text,
    date: `${params.year ?? 2026} · Post #${idx + 1}`,
  }));

  if (realPosts.length === 0) {
    throw new Error('Paste at least one LinkedIn post (separated by blank lines) to analyze your real writing.');
  }

  return generateWrappedFromHandle(handle, {
    year: params.year ?? 2026,
    sourceMode: 'pasted-posts',
    sourceNote: `Analyzed ${realPosts.length} real LinkedIn post${
      realPosts.length > 1 ? 's' : ''
    } directly from your text.`,
    liveProfile: {
      displayName: params.displayName?.trim() || undefined,
      headline: params.headline?.trim() || undefined,
      totalConnections: params.connectionsCount,
      postsPublished: realPosts.length,
      realPosts,
    },
    overrides: params.impressionsCount
      ? { totalImpressions: params.impressionsCount }
      : undefined,
  });
}
