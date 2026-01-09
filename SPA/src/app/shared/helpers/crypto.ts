import { environment } from '../../../environments/environment';
import CryptoJS from 'crypto-js';

export class CryptoService {
  private static secretKey = environment.secretKey; // Strong secret key

  // Encrypt data
  static encryptData(data: any): string {
    return CryptoJS.AES.encrypt(
      JSON.stringify(data),
      this.secretKey
    ).toString();
  }

  // Decrypt data
  static decryptData(encryptedData: string): any {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error('Error decrypting data:', error);
      return null;
    }
  }
}
