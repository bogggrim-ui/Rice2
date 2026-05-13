export class VietQRService {
  private readonly config = {
    BANK_ID: (process.env.BANK_ID || "MB").trim(),
    ACCOUNT_NO: (process.env.BANK_ACCOUNT_NO || "").trim(),
    ACCOUNT_NAME: (process.env.BANK_ACCOUNT_NAME || "").trim(),
    TEMPLATE: "compact2",
  };

  /**
   * Generates a payment URL based on the VietQR.io API.
   * Returns null if bank account env is not configured (no placeholder account).
   */
  generateQrUrl(amount: number, description: string): string | null {
    if (!this.config.ACCOUNT_NO) {
      return null;
    }

    const baseUrl = "https://img.vietqr.io/image";

    return `${baseUrl}/${this.config.BANK_ID}-${this.config.ACCOUNT_NO}-${this.config.TEMPLATE}.png?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(this.config.ACCOUNT_NAME || "Merchant")}`;
  }

  getBankDetails() {
    return {
      bank: this.config.BANK_ID,
      accountNo: this.config.ACCOUNT_NO,
      accountName: this.config.ACCOUNT_NAME,
    };
  }
}
