export class SchemaValidator {
  public static isValidCin(cin: string): boolean {
    // Standard Indian Corporate Identification Number (CIN) format: L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits (21 characters)
    return /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(cin);
  }

  public static isValidSha256(hash: string): boolean {
    return /^[a-f0-9]{64}$/i.test(hash);
  }
}
