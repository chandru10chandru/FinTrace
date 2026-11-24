import { PostingList } from './postings.js';

export interface DocumentMetadata {
  id: number;
  companySymbol: string;
  companyName: string;
  filingTitle: string;
  fiscalYear: string;
  publicationDate: string;
  sectionNumber: number;
  sectionTitle: string;
  content: string;
  sha256Hash: string;
}

export class InvertedIndex {
  private index: Map<string, PostingList> = new Map();
  private documents: Map<number, DocumentMetadata> = new Map();
  private docLengths: Map<number, number> = new Map();
  private avgDocLength: number = 0;

  // Standard English financial & grammar stopwords
  private static readonly STOPWORDS = new Set([
    'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are',
    'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but',
    'by', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
    'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'him', 'his', 'how',
    'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'me', 'more', 'most', 'my', 'myself',
    'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'out',
    'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their',
    'theirs', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
    'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while',
    'who', 'whom', 'why', 'with', 'would'
  ]);

  public static stem(word: string): string {
    if (word.length <= 3) return word;
    if (word === 'infosys') return 'infosys';
    if (word.endsWith('ies') && word.length > 4) return word.slice(0, -3) + 'y';
    if (word.endsWith('ves')) return word.slice(0, -1);
    if (word.endsWith('ses') || word.endsWith('xes') || word.endsWith('zes') || word.endsWith('ches') || word.endsWith('shes')) {
      return word.slice(0, -2);
    }
    if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) {
      return word.slice(0, -1);
    }
    return word;
  }

  public static tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1 && !InvertedIndex.STOPWORDS.has(t))
      .map(t => InvertedIndex.stem(t));
  }

  public addDocument(doc: DocumentMetadata): void {
    this.documents.set(doc.id, doc);
    const tokens = InvertedIndex.tokenize(doc.content);
    this.docLengths.set(doc.id, tokens.length);

    tokens.forEach((token, pos) => {
      let list = this.index.get(token);
      if (!list) {
        list = new PostingList();
        this.index.set(token, list);
      }
      list.addOccurrence(doc.id, pos);
    });

    this.recalculateStats();
  }

  public clear(): void {
    this.index.clear();
    this.documents.clear();
    this.docLengths.clear();
    this.avgDocLength = 0;
  }

  public getPostingList(token: string): PostingList | undefined {
    return this.index.get(token.toLowerCase());
  }

  public getDocument(id: number): DocumentMetadata | undefined {
    return this.documents.get(id);
  }

  public getAllDocumentIds(): number[] {
    return Array.from(this.documents.keys());
  }

  public getTotalDocuments(): number {
    return this.documents.size;
  }

  public getAvgDocLength(): number {
    return this.avgDocLength;
  }

  public getDocLength(docId: number): number {
    return this.docLengths.get(docId) || 0;
  }

  private recalculateStats(): void {
    if (this.docLengths.size === 0) {
      this.avgDocLength = 0;
      return;
    }
    let sum = 0;
    for (const len of this.docLengths.values()) {
      sum += len;
    }
    this.avgDocLength = sum / this.docLengths.size;
  }
}

