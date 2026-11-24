import crypto from 'crypto';

export interface ParsedSection {
  sectionNumber: number;
  sectionTitle: string;
  content: string;
  wordCount: number;
  sha256Hash: string;
}

export class FilingParser {
  public static parseSection(sectionNumber: number, title: string, text: string): ParsedSection {
    const cleanText = text.trim();
    const wordCount = cleanText.split(/\s+/).filter(w => w.length > 0).length;
    const sha256Hash = crypto.createHash('sha256').update(cleanText).digest('hex');

    return {
      sectionNumber,
      sectionTitle: title.trim(),
      content: cleanText,
      wordCount,
      sha256Hash,
    };
  }
}
