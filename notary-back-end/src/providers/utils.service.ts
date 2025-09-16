import bcrypt from 'bcrypt';
import crypto from 'crypto';

export class UtilsService {
  /**
   * generate hash from password or string
   * @param {string} password
   * @returns {string}
   */
  static generateHash(password: string): string {
    return bcrypt.hashSync(password, 10);
  }

  /**
   * generate random string
   * @param length
   */
  static generateRandomString(length: number): string {
    return Math.random()
      .toString(36)
      .replace(/[^a-zA-Z0-9]+/g, '')
      .substr(0, length);
  }

  /**
   * validate text with hash
   * @param {string} password
   * @param {string} hash
   * @returns {Promise<boolean>}
   */
  static validateHash(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash || '');
  }

  /**
   * generate SHA256 string
   *
   * @returns {string}
   */
  static generateSHA256String(): string {
    return crypto.createHash('sha256').update(`${new Date().toString()}${Math.random()}`).digest('hex');
  }
}
