import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  generateWrappedFromHandle,
  normalizeLinkedInInput,
} from '../../shared/wrappedEngine.ts';
import type { LinkedInWrappedData } from '../types/wrapped.ts';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function parseLinkedInProfilePdf(
  file: File,
  fallbackHandleInput = '',
  targetYear = 2026
): Promise<LinkedInWrappedData> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

  const pageLines: string[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) pageLines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) pageLines.push(currentLine.trim());
  }

  const fullText = pageLines.join('\n');
  if (pageLines.length < 2) {
    throw new Error('Could not read text from this PDF. Make sure it is a LinkedIn Profile PDF.');
  }

  // LinkedIn Profile PDFs put Contact / Top Skills in sidebar, and Name + Headline + Location prominently
  const linkedinUrlMatch = fullText.match(/linkedin\.com\/in\/([a-z0-9-._]+)/i);
  const normFallback = normalizeLinkedInInput(fallbackHandleInput);
  const handle =
    linkedinUrlMatch?.[1]?.toLowerCase() ??
    (normFallback.valid ? normFallback.handle : 'linkedin-member');

  // Filter out common sidebar headers to locate Display Name & Headline
  const ignoreHeaders = new Set([
    'contact',
    'top skills',
    'languages',
    'certifications',
    'honors-awards',
    'summary',
    'experience',
    'education',
    'page 1 of 1',
    'page 1 of 2',
  ]);

  const cleanLines = pageLines.filter(
    (line) =>
      line.length > 1 &&
      !ignoreHeaders.has(line.toLowerCase()) &&
      !/^page \d+ of \d+$/i.test(line) &&
      !/@/.test(line) &&
      !/^\(LinkedIn\)$/i.test(line) &&
      !/^www\.linkedin\.com/i.test(line)
  );

  // Extract Top Skills section
  const skills: string[] = [];
  const skillsIdx = pageLines.findIndex((l) => /^top skills$/i.test(l));
  if (skillsIdx !== -1) {
    for (let i = skillsIdx + 1; i < Math.min(pageLines.length, skillsIdx + 8); i++) {
      const candidate = pageLines[i];
      if (/^(languages|certifications|summary|experience|contact|honors)/i.test(candidate)) break;
      if (candidate.length >= 2 && candidate.length <= 42) skills.push(candidate);
    }
  }

  // Extract Summary / About text as post-like signal for themes & writing age
  const summaryIdx = pageLines.findIndex((l) => /^summary$/i.test(l));
  const expIdx = pageLines.findIndex((l) => /^experience$/i.test(l));
  const summaryLines: string[] = [];
  if (summaryIdx !== -1) {
    const endIdx = expIdx > summaryIdx ? expIdx : Math.min(pageLines.length, summaryIdx + 12);
    for (let i = summaryIdx + 1; i < endIdx; i++) {
      summaryLines.push(pageLines[i]);
    }
  }

  // Heuristic: In LinkedIn PDFs, the person's name appears right before their headline & location,
  // or near the first 2-4 non-sidebar lines (typically 2-4 words, no commas)
  let displayName = '';
  let headline = '';
  let location = '';

  const nameCandidateIdx = cleanLines.findIndex(
    (l, idx) =>
      idx < 18 &&
      l.split(/\s+/).length >= 2 &&
      l.split(/\s+/).length <= 4 &&
      !/\d/.test(l) &&
      !skills.includes(l) &&
      !/^(english|hindi|spanish|french|german)/i.test(l)
  );

  if (nameCandidateIdx !== -1) {
    displayName = cleanLines[nameCandidateIdx];
    headline = cleanLines[nameCandidateIdx + 1] ?? '';
    const third = cleanLines[nameCandidateIdx + 2] ?? '';
    if (third && third.includes(',') && third.length < 60) {
      location = third;
    }
  }

  const summaryText = summaryLines.join(' ').trim();

  return generateWrappedFromHandle(handle, {
    year: targetYear,
    sourceMode: 'pdf-profile',
    sourceNote: `Parsed real profile data from "${file.name}" (${pdf.numPages} page${
      pdf.numPages > 1 ? 's' : ''
    }) locally in your browser.`,
    liveProfile: {
      displayName: displayName || undefined,
      headline: headline || undefined,
      location: location || undefined,
      skills: skills.length > 0 ? skills.slice(0, 5) : undefined,
      topPostExcerpt: summaryText || undefined,
      realPosts: summaryText ? [{ text: summaryText, date: `${targetYear}` }] : undefined,
    },
  });
}
