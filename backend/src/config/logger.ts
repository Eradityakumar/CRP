import winston from 'winston';
import { env } from './env.js';

export const logger = winston.createLogger({
  level: env.IS_PROD ? 'info' : 'debug',
  silent: env.IS_TEST,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    env.IS_PROD
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(({ level, message, timestamp, ...meta }) => {
            const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
            return `${timestamp} [${level}]: ${message}${extra}`;
          })
        )
  ),
  transports: [new winston.transports.Console()],
});
