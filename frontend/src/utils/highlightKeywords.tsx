import React from 'react';

const HIGHLIGHT_STOPWORDS = new Set([
  'why', 'what', 'when', 'where', 'which', 'who', 'whom', 'how',
  'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'has', 'have', 'had', 'having', 'do', 'does', 'did',
  'and', 'or', 'not', 'the', 'for', 'of', 'in', 'on', 'at', 'to', 'by', 'with', 'from',
  'a', 'an', 'vs', 'it', 'its', 'as', 'that', 'this', 'these', 'those',
  'about', 'compare', 'comparison', 'between', 'all', 'any', 'can', 'will',
  'big', 'huge', 'very', 'more', 'most', 'only', 'also', 'report', 'query',
]);

const TYPO_TERM_MAP: Record<string, string> = {
  zoamto: 'zomato',
  zomto: 'zomato',
  swigy: 'swiggy',
  relaince: 'reliance',
  infosis: 'infosys',
};

/**
 * Extract clean searchable root & surface keywords from the user query and BM25 matched stems.
 */
export function extractHighlightTerms(queryText?: string, bm25MatchingTerms?: string[]): string[] {
  const termSet = new Set<string>();

  if (bm25MatchingTerms) {
    for (const raw of bm25MatchingTerms) {
      const clean = raw.trim().toLowerCase();
      if (clean.length >= 2 && !HIGHLIGHT_STOPWORDS.has(clean)) {
        termSet.add(clean);
      }
    }
  }

  if (queryText) {
    const tokens = queryText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    for (let tok of tokens) {
      tok = TYPO_TERM_MAP[tok] || tok;
      if (tok.length < 2 || HIGHLIGHT_STOPWORDS.has(tok)) continue;
      termSet.add(tok);
      // Add simple root stems so plural/inflected words match across excerpts
      if (tok.length >= 5 && tok.endsWith('ies')) {
        termSet.add(tok.slice(0, -3) + 'y');
      } else if (tok.length >= 5 && (tok.endsWith('es') || tok.endsWith('ed'))) {
        termSet.add(tok.slice(0, -2));
      } else if (tok.length >= 5 && tok.endsWith('ing')) {
        termSet.add(tok.slice(0, -3));
      } else if (tok.length >= 4 && tok.endsWith('s')) {
        termSet.add(tok.slice(0, -1));
      }
    }
  }

  // Sort longer tokens first so greedy alternation matches full words before shorter stems
  return Array.from(termSet).sort((a, b) => b.length - a.length).slice(0, 14);
}

/**
 * Render plain text with highlighted keyword <mark> spans for search results & statutory excerpts.
 */
export function highlightKeywords(
  text: string,
  queryText?: string,
  bm25MatchingTerms?: string[]
): React.ReactNode {
  if (!text) return text;
  const terms = extractHighlightTerms(queryText, bm25MatchingTerms);
  if (terms.length === 0) return text;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const splitRegex = new RegExp(`(\\b(?:${escaped})[a-z0-9]*)`, 'gi');
  const parts = text.split(splitRegex);

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="bg-amber-200/80 text-gray-950 font-semibold px-0.5 rounded">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}
