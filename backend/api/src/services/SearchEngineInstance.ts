import { SearchEngine, DocumentMetadata } from '@fintrace/e1-search';
import { FilingRepository } from '@fintrace/e2-data';

export class SearchEngineService {
  private static instance: SearchEngine | null = null;
  private static isInitialized = false;

  public static getInstance(): SearchEngine {
    if (!this.instance) {
      this.instance = new SearchEngine();
    }
    return this.instance;
  }

  /**
   * Hydrates the in-memory E1 inverted index from PostgreSQL filing sections.
   */
  public static async hydrate(): Promise<number> {
    const engine = this.getInstance();
    engine.clear();

    const sections = await FilingRepository.findAllSectionsForIndex();
    const docs: DocumentMetadata[] = sections.map(s => ({
      id: s.id,
      companySymbol: s.company_symbol,
      companyName: s.company_name,
      filingTitle: s.filing_title,
      fiscalYear: s.fiscal_year,
      publicationDate: s.publication_date,
      sectionNumber: s.section_number,
      sectionTitle: s.section_title,
      content: s.content,
      sha256Hash: s.sha256_hash,
    }));

    engine.indexDocuments(docs);
    this.isInitialized = true;
    console.log(`[E4:SearchEngineService] Hydrated E1 index with ${docs.length} document sections.`);
    return docs.length;
  }

  public static isReady(): boolean {
    return this.isInitialized;
  }
}

