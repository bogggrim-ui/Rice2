export class VietQRService {
  private readonly config = {
    BANK_ID: process.env.BANK_ID || "MB",
    ACCOUNT_NO: process.env.BANK_ACCOUNT_NO || "291220021999",
    ACCOUNT_NAME: process.env.BANK_ACCOUNT_NAME || "NGUYEN THE ANH",
    TEMPLATE: "compact2",
  };

  /**
   * Generates a payment URL based on the VietQR.io API.
   */
  generateQrUrl(amount: number, description: string) {
    const baseUrl = "https://img.vietqr.io/image";
    
    // Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<DESCRIPTION>&accountName=<NAME>
    return `${baseUrl}/${this.config.BANK_ID}-${this.config.ACCOUNT_NO}-${this.config.TEMPLATE}.png?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(this.config.ACCOUNT_NAME)}`;
  }

  getBankDetails() {
    return {
      bank: this.config.BANK_ID,
      accountNo: this.config.ACCOUNT_NO,
      accountName: this.config.ACCOUNT_NAME
    };
  }
}

