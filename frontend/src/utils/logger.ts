import axios from 'axios';

class FrontendLogger {
  private authToken = import.meta.env.VITE_AUTH_TOKEN;
  private baseURL = 'http://20.244.56.144/evaluation-service/logs';

  async log(level: string, packageName: string, message: string) {
    try {
      await axios.post(
        this.baseURL,
        {
          stack: 'frontend',
          level,
          package: packageName,
          message
        },
        {
          headers: {
            Authorization: `Bearer ${this.authToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (err) {
      console.error('Logging failed:', (err as Error).message);
    }
  }
}

export const logger = new FrontendLogger();
