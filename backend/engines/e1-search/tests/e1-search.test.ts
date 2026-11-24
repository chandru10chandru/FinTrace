import { describe, it, expect } from 'vitest';
import { InvertedIndex } from '../src/indexer.js';
import { PostingList } from '../src/postings.js';
import { BM25Scorer } from '../src/bm25.js';
import { TopKHeap } from '../src/top-k.js';
import { SearchEngine, DocumentMetadata } from '../src/index.js';

describe('E1: DSA Search Engine (Inverted Index, BM25 & Top-K)', () => {
  const sampleDocs: DocumentMetadata[] = [
    {
      id: 1,
      companySymbol: 'TCS',
      companyName: 'Tata Consultancy Services',
      filingTitle: 'TCS Annual Report FY24',
      fiscalYear: 'FY24',
      publicationDate: '2024-05-15T10:30:00Z',
      sectionNumber: 1,
      sectionTitle: 'Financial Highlights',
      content: 'Tata Consultancy Services reported consolidated revenue of Rs 240,893 crore for FY24. Operating margin expanded to 24.6%.',
      sha256Hash: '0c0f94c1d2fe95fa2865f51779fc110f68bd605d64f4a6fb28bf77409288a24b'
    },
    {
      id: 2,
      companySymbol: 'INFY',
      companyName: 'Infosys Limited',
      filingTitle: 'Infosys Annual Report FY24',
      fiscalYear: 'FY24',
      publicationDate: '2024-05-22T14:00:00Z',
      sectionNumber: 1,
      sectionTitle: 'Financial Performance',
      content: 'Infosys delivered consolidated revenues of $18.56 billion in FY24 with operating margin of 20.7%. Free cash flow reached $2.88 billion.',
      sha256Hash: '54d03c1d5b3e08fbfe74bf9f920fefa025adcb40be0aa9419b646159c5adc6da'
    },
    {
      id: 3,
      companySymbol: 'RELIANCE',
      companyName: 'Reliance Industries Limited',
      filingTitle: 'Reliance Annual Report FY24',
      fiscalYear: 'FY24',
      publicationDate: '2024-08-07T18:00:00Z',
      sectionNumber: 1,
      sectionTitle: 'Gross Turnover',
      content: 'Reliance Industries consolidated gross revenue for FY24 reached Rs 1,000,122 crore. Reliance Retail expanded store footprint.',
      sha256Hash: 'a84efec81edd96ae4d204cd43be32369e23334c3b2d9bb35f0e189d9ec994a63'
    }
  ];

  it('tokenizes text and strips stopwords properly', () => {
    const tokens = InvertedIndex.tokenize('The operating margin and revenue grew in FY24!');
    expect(tokens).toContain('operating');
    expect(tokens).toContain('margin');
    expect(tokens).toContain('revenue');
    expect(tokens).toContain('grew');
    expect(tokens).toContain('fy24');
    expect(tokens).not.toContain('the');
    expect(tokens).not.toContain('and');
    expect(tokens).not.toContain('in');
  });

  it('maintains sorted posting lists and executes two-pointer intersection in O(M+N)', () => {
    const listA = new PostingList();
    const listB = new PostingList();

    listA.addOccurrence(1, 0);
    listA.addOccurrence(3, 1);
    listA.addOccurrence(5, 2);

    listB.addOccurrence(2, 0);
    listB.addOccurrence(3, 1);
    listB.addOccurrence(5, 2);
    listB.addOccurrence(7, 3);

    const intersection = PostingList.intersect(listA, listB);
    expect(intersection).toEqual([3, 5]);
  });

  it('computes BM25 score deterministically', () => {
    const index = new InvertedIndex();
    sampleDocs.forEach(d => index.addDocument(d));

    const scorer = new BM25Scorer(index);
    const scoreDoc1 = scorer.score(1, ['revenue', 'margin']);
    const scoreDoc3 = scorer.score(3, ['revenue', 'margin']);

    // Doc 1 contains both revenue and margin, Doc 3 contains only revenue
    expect(scoreDoc1).toBeGreaterThan(0);
    expect(scoreDoc3).toBeGreaterThan(0);
    expect(scoreDoc1).toBeGreaterThan(scoreDoc3);
  });

  it('maintains min-heap invariant in TopKHeap', () => {
    const heap = new TopKHeap(2);
    heap.insert(1, 2.5);
    heap.insert(2, 1.2);
    heap.insert(3, 4.8);
    heap.insert(4, 0.5);

    const top2 = heap.getSortedResults();
    expect(top2).toHaveLength(2);
    expect(top2[0].docId).toBe(3); // score 4.8
    expect(top2[1].docId).toBe(1); // score 2.5
  });

  it('filters results by company and fiscal period', () => {
    const engine = new SearchEngine();
    engine.indexDocuments(sampleDocs);

    // Search for "revenue" across all companies
    const allResults = engine.search('revenue');
    expect(allResults.length).toBe(3);

    // Filter by company TCS
    const tcsResults = engine.search('revenue', { companySymbol: 'TCS' });
    expect(tcsResults.length).toBe(1);
    expect(tcsResults[0].companySymbol).toBe('TCS');

    // Filter by INFY
    const infyResults = engine.search('revenue', { companySymbol: 'INFY' });
    expect(infyResults.length).toBe(1);
    expect(infyResults[0].companySymbol).toBe('INFY');
  });

  it('executes Boolean AND using posting list intersection', () => {
    const engine = new SearchEngine();
    engine.indexDocuments(sampleDocs);

    // "margin AND retail" -> No document contains both
    const none = engine.search('margin AND retail');
    expect(none.length).toBe(0);

    // "revenue AND margin" -> Only TCS and INFY contain both
    const matches = engine.search('revenue AND margin');
    expect(matches.length).toBe(2);
    const symbols = matches.map(m => m.companySymbol);
    expect(symbols).toContain('TCS');
    expect(symbols).toContain('INFY');
    expect(symbols).not.toContain('RELIANCE');
  });
});

