import axios, { AxiosInstance } from 'axios';

export default class Logger {
  private client: AxiosInstance;

  constructor(authToken: string) {
    this.client = axios.create({
      baseURL: 'http://20.244.56.144/evaluation-service/logs',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
  }

  public async log(
    stack: string,
    level: 'info' | 'warn' | 'error' | 'fatal',
    pkg: string,
    message: string
  ): Promise<void> {
    try {
      await this.client.post('', {
        stack,
        level,
        package: pkg,
        message
      });
    } catch (err) {
      // Fallback to console if logger service is unreachable
      console.error(`Logging failed [${level}] ${pkg}:`, (err as Error).message);
    }
  }
}
