import multer from 'multer';
import { env } from '../config/env.js';

export const uploadSingleFile = (fieldName = 'file') =>
  multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: env.MAX_UPLOAD_BYTES,
      files: 1,
    },
  }).single(fieldName);
