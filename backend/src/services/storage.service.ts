import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StorageProvider } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { BadRequestError } from '../utils/errors.js';

const PUBLIC_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/public');
const PRIVATE_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/private');

export const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
export const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === 'image/webp') {
    return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  }
  if (mimeType === 'image/avif') {
    return buffer.toString('ascii', 4, 8) === 'ftyp';
  }
  if (mimeType === 'application/pdf') {
    return buffer.toString('ascii', 0, 4) === '%PDF';
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
    // ZIP container PK\x03\x04
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (mimeType === 'application/vnd.ms-powerpoint') {
    // OLE2 compound document
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  }
  return false;
}

function getSafeExtension(mimeType: string): string {
  const map: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/avif': '.avif',
    'application/pdf': '.pdf',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  };
  return map[mimeType] || '';
}

function getS3Client(): S3Client {
  return new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(env.S3_ENDPOINT),
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });
}

export async function storeUploadedFile(params: {
  file: Express.Multer.File;
  isPrivate: boolean;
  allowedTypes: 'image' | 'document' | 'both';
  altText?: string;
  uploadedById?: string;
}) {
  const { file, isPrivate, allowedTypes, altText, uploadedById } = params;

  const isImage = ALLOWED_IMAGE_MIMES.has(file.mimetype);
  const isDoc = ALLOWED_DOC_MIMES.has(file.mimetype);

  if (allowedTypes === 'image' && !isImage) {
    throw new BadRequestError('Only JPEG, PNG, WebP, or AVIF images are allowed.');
  }
  if (allowedTypes === 'document' && !isDoc) {
    throw new BadRequestError('Only PDF or PowerPoint (.ppt/.pptx) documents are allowed.');
  }
  if (allowedTypes === 'both' && !isImage && !isDoc) {
    throw new BadRequestError('Unsupported file format.');
  }

  if (!validateMagicBytes(file.buffer, file.mimetype)) {
    throw new BadRequestError('File content does not match its declared file type.');
  }

  const ext = getSafeExtension(file.mimetype);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const folder = isPrivate ? 'private' : 'public';
  const storageKey = `${folder}/${uniqueName}`;

  let storageProvider: StorageProvider = StorageProvider.LOCAL;
  let url = `/api/media/public/${uniqueName}`;

  if (env.STORAGE_PROVIDER === 'cloudinary' && env.CLOUDINARY_CLOUD_NAME && !isPrivate) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });
    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `crpf/${folder}`, resource_type: isImage ? 'image' : 'raw', public_id: uniqueName.replace(ext, '') },
        (err, result) => {
          if (err || !result) reject(err || new Error('Cloudinary upload failed'));
          else resolve({ secure_url: result.secure_url, public_id: result.public_id });
        }
      );
      stream.end(file.buffer);
    });
    storageProvider = StorageProvider.CLOUDINARY;
    url = uploaded.secure_url;
  } else if (env.STORAGE_PROVIDER === 's3' && env.S3_BUCKET) {
    const s3 = getS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: storageKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );
    storageProvider = StorageProvider.S3;
    url = isPrivate ? `/api/media/private/${uniqueName}` : `/api/media/public/${uniqueName}`;
  } else {
    const targetDir = isPrivate ? PRIVATE_UPLOAD_DIR : PUBLIC_UPLOAD_DIR;
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, uniqueName), file.buffer);
    storageProvider = StorageProvider.LOCAL;
    url = isPrivate ? `/api/media/private/${uniqueName}` : `/api/media/public/${uniqueName}`;
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: uniqueName,
      originalName: path.basename(file.originalname).slice(0, 180),
      mimeType: file.mimetype,
      sizeBytes: file.size,
      storageProvider,
      storageKey,
      url,
      isPrivate,
      altText: altText?.trim() || null,
      uploadedById: uploadedById || null,
    },
  });

  return asset;
}

export async function readAssetStreamOrUrl(asset: {
  filename: string;
  storageProvider: StorageProvider;
  storageKey: string;
  url: string;
  isPrivate: boolean;
  mimeType: string;
}): Promise<{ type: 'file'; filePath: string } | { type: 'redirect'; redirectUrl: string }> {
  if (asset.storageProvider === StorageProvider.S3 && env.S3_BUCKET) {
    const s3 = getS3Client();
    const signedUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: asset.storageKey }),
      { expiresIn: 300 }
    );
    return { type: 'redirect', redirectUrl: signedUrl };
  }
  if (asset.storageProvider === StorageProvider.CLOUDINARY) {
    return { type: 'redirect', redirectUrl: asset.url };
  }
  const baseDir = asset.isPrivate ? PRIVATE_UPLOAD_DIR : PUBLIC_UPLOAD_DIR;
  const safeName = path.basename(asset.filename);
  const fullPath = path.resolve(baseDir, safeName);
  if (!fullPath.startsWith(baseDir)) {
    throw new BadRequestError('Invalid asset path');
  }
  return { type: 'file', filePath: fullPath };
}

export async function deleteStoredAsset(assetId: string): Promise<void> {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: assetId } });
  if (!asset) return;

  if (asset.storageProvider === StorageProvider.LOCAL) {
    const baseDir = asset.isPrivate ? PRIVATE_UPLOAD_DIR : PUBLIC_UPLOAD_DIR;
    const filePath = path.resolve(baseDir, path.basename(asset.filename));
    if (filePath.startsWith(baseDir)) {
      await fs.unlink(filePath).catch(() => undefined);
    }
  } else if (asset.storageProvider === StorageProvider.S3 && env.S3_BUCKET) {
    const s3 = getS3Client();
    await s3.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: asset.storageKey })).catch(() => undefined);
  }

  await prisma.mediaAsset.delete({ where: { id: assetId } });
}
