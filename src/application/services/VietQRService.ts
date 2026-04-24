export class VietQRService {
  private bankId = "MB"; // Default Bank: MB Bank
  private accountNo = "0903333333"; // Placeholder Account
  private accountName = "CONG TY AgriSystem";

  /**
   * Generates a payment URL based on the VietQR.io API.
   */
  generateQrUrl(amount: number, description: string) {
    const baseUrl = "https://img.vietqr.io/image";
    const template = "compact"; // or 'qr_only', 'compact2'
    
    // Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<DESCRIPTION>&accountName=<NAME>
    return `${baseUrl}/${this.bankId}-${this.accountNo}-${template}.png?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(this.accountName)}`;
  }

  getBankDetails() {
    return {
      bank: this.bankId,
      accountNo: this.accountNo,
      accountName: this.accountName
    };
  }
}

