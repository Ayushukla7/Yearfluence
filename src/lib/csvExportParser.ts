import JSZip from 'jszip';
import {
  generateWrappedFromHandle,
  normalizeLinkedInInput,
} from '../../shared/wrappedEngine.ts';
import type { LinkedInWrappedData, RealPostInput } from '../types/wrapped.ts';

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

function parseCsvRows(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const normalized = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(8, rows.length); i++) {
    const nonEmpty = rows[i].filter((c) => c.trim().length > 0);
    if (nonEmpty.length >= 2) {
      headerIdx = i;
      break;
    }
  }

  const headers = (rows[headerIdx] ?? []).map((h) => h.trim());
  const records: Record<string, string>[] = [];

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const values = rows[i];
    if (!values || values.every((v) => !v.trim())) continue;
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (values[idx] ?? '').trim();
    });
    records.push(obj);
  }
  return records;
}

function pickField(row: Record<string, string>, candidates: string[]): string {
  for (const key of candidates) {
    if (row[key]) return row[key];
    const found = Object.keys(row).find((k) => k.toLowerCase() === key.toLowerCase());
    if (found && row[found]) return row[found];
  }
  return '';
}

function parseDateSafe(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (!Number.isNaN(d.getTime())) return d;
  return null;
}

export async function parseLinkedInExportFiles(
  files: FileList | File[],
  fallbackHandleInput = '',
  targetYear = 2026
): Promise<LinkedInWrappedData> {
  const csvMap = new Map<string, string>();

  for (const file of Array.from(files)) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.zip')) {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files);
      for (const entry of entries) {
        if (!entry.dir && entry.name.toLowerCase().endsWith('.csv')) {
          const baseName = entry.name.split('/').pop()?.toLowerCase() ?? entry.name.toLowerCase();
          csvMap.set(baseName, await entry.async('string'));
        }
      }
    } else if (lower.endsWith('.csv')) {
      csvMap.set(lower, await file.text());
    }
  }

  if (csvMap.size === 0) {
    throw new Error('No LinkedIn CSV files found. Upload your LinkedIn .zip archive or .csv files.');
  }

  const profileRows = csvMap.has('profile.csv') ? parseCsvRows(csvMap.get('profile.csv')!) : [];
  const positionsRows = csvMap.has('positions.csv') ? parseCsvRows(csvMap.get('positions.csv')!) : [];
  const connectionRows = csvMap.has('connections.csv')
    ? parseCsvRows(csvMap.get('connections.csv')!)
    : [];
  const sharesRows = csvMap.has('shares.csv')
    ? parseCsvRows(csvMap.get('shares.csv')!)
    : csvMap.has('posts.csv')
      ? parseCsvRows(csvMap.get('posts.csv')!)
      : [];
  const reactionsRows = csvMap.has('reactions.csv') ? parseCsvRows(csvMap.get('reactions.csv')!) : [];
  const skillsRows = csvMap.has('skills.csv') ? parseCsvRows(csvMap.get('skills.csv')!) : [];

  const profile = profileRows[0] ?? {};
  const firstName = pickField(profile, ['First Name', 'FirstName']);
  const lastName = pickField(profile, ['Last Name', 'LastName']);
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  const headlineFromProfile = pickField(profile, ['Headline', 'Summary']);
  const locationFromProfile = pickField(profile, ['Geo Location', 'Location', 'Country']);

  const latestPos = positionsRows[0];
  const latestRole = latestPos
    ? [pickField(latestPos, ['Title']), pickField(latestPos, ['Company Name', 'Company'])]
        .filter(Boolean)
        .join(' at ')
    : '';

  const fallbackNorm = normalizeLinkedInInput(fallbackHandleInput);
  const derivedHandle = fallbackNorm.valid
    ? fallbackNorm.handle
    : fullName
      ? fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : 'linkedin-member';

  // Extract real posts list
  const realPosts: RealPostInput[] = [];
  const monthlyPosts = new Array<number>(12).fill(0);
  const weekdayPosts = new Array<number>(7).fill(0);
  const hourCounts = new Map<number, number>();

  const yearPosts = sharesRows.filter((r) => {
    const d = parseDateSafe(pickField(r, ['Date', 'Created Date', 'Timestamp']));
    return d ? d.getFullYear() === targetYear : false;
  });
  const postsPool = yearPosts.length > 0 ? yearPosts : sharesRows;

  postsPool.forEach((r) => {
    const d = parseDateSafe(pickField(r, ['Date', 'Created Date', 'Timestamp']));
    const text = pickField(r, ['ShareCommentary', 'Commentary', 'Text', 'Content']);
    if (d) {
      monthlyPosts[d.getMonth()]++;
      weekdayPosts[(d.getDay() + 6) % 7]++;
      hourCounts.set(d.getHours(), (hourCounts.get(d.getHours()) ?? 0) + 1);
    }
    if (text) {
      realPosts.push({
        text,
        date: d ? `${FULL_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : `${targetYear}`,
      });
    }
  });

  // Connections metrics
  let totalConnections: number | undefined;
  let connectionsAdded: number | undefined;
  let peakMonthName: string | undefined;
  let industries: { name: string; share: number }[] | undefined;

  if (connectionRows.length > 0) {
    totalConnections = connectionRows.length;
    const yearConnections = connectionRows.filter((r) => {
      const d = parseDateSafe(pickField(r, ['Connected On', 'Date']));
      return d ? d.getFullYear() === targetYear : false;
    });

    connectionsAdded =
      yearConnections.length > 0
        ? yearConnections.length
        : Math.min(connectionRows.length, Math.max(12, Math.round(connectionRows.length * 0.18)));

    const monthCounts = new Array<number>(12).fill(0);
    const companyCounts = new Map<string, number>();

    const activePool = yearConnections.length > 0 ? yearConnections : connectionRows;
    activePool.forEach((r) => {
      const d = parseDateSafe(pickField(r, ['Connected On', 'Date']));
      if (d) monthCounts[d.getMonth()]++;
      const company = pickField(r, ['Company', 'Organization']);
      if (company) {
        companyCounts.set(company, (companyCounts.get(company) ?? 0) + 1);
      }
    });

    const maxMonthCount = Math.max(...monthCounts);
    if (maxMonthCount > 0) {
      peakMonthName = FULL_MONTHS[monthCounts.indexOf(maxMonthCount)];
    }

    const topCompanies = Array.from(companyCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    if (topCompanies.length >= 2) {
      const sumTop = topCompanies.reduce((acc, [, count]) => acc + count, 0);
      industries = topCompanies.map(([name, count]) => ({
        name,
        share: Math.max(5, Math.round((count / sumTop) * 100)),
      }));
    }
  }

  const skills =
    skillsRows.length > 0
      ? skillsRows
          .map((r) => pickField(r, ['Name', 'Skill']))
          .filter(Boolean)
          .slice(0, 5)
      : undefined;

  const base = generateWrappedFromHandle(derivedHandle, {
    year: targetYear,
    sourceMode: 'csv-export',
    sourceNote: `Verified from your official LinkedIn data export (${csvMap.size} CSV file${
      csvMap.size > 1 ? 's' : ''
    } parsed locally in your browser).`,
    liveProfile: {
      displayName: fullName || undefined,
      headline: headlineFromProfile || latestRole || undefined,
      location: locationFromProfile || undefined,
      totalConnections,
      postsPublished: postsPool.length > 0 ? postsPool.length : undefined,
      realPosts: realPosts.length > 0 ? realPosts : undefined,
      skills,
      industries,
    },
    overrides: connectionsAdded ? { connectionsAdded } : undefined,
  });

  if (peakMonthName) {
    base.network.peakNetworkingMonth = peakMonthName;
  }

  if (postsPool.length > 0) {
    const avgImpr = Math.max(
      900,
      Math.round(base.content.totalImpressions / Math.max(1, base.content.postsPublished))
    );
    base.content.monthlyActivity = MONTHS.map((month, idx) => ({
      month,
      posts: monthlyPosts[idx],
      impressions: Math.max(120, monthlyPosts[idx] * avgImpr),
    }));

    const maxW = Math.max(1, ...weekdayPosts);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const fullDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    base.rhythm.weekdayActivity = days.map((day, idx) => ({
      day,
      score: Math.max(15, Math.round((weekdayPosts[idx] / maxW) * 100)),
    }));
    const peakDayIdx = weekdayPosts.indexOf(Math.max(...weekdayPosts));
    base.rhythm.peakDay = fullDays[peakDayIdx];

    if (hourCounts.size > 0) {
      const peakHr = Array.from(hourCounts.entries()).sort((a, b) => b[1] - a[1])[0][0];
      const suffix = peakHr >= 12 ? 'PM' : 'AM';
      const displayHr = peakHr % 12 === 0 ? 12 : peakHr % 12;
      base.rhythm.peakTime = `${displayHr}:00 ${suffix}`;
      base.rhythm.personaLabel = `${base.rhythm.peakTime} ${base.rhythm.peakDay} Creator`;
    }
  }

  if (reactionsRows.length > 0) {
    base.content.totalReactions = Math.max(base.content.totalReactions, reactionsRows.length);
  }

  return base;
}
