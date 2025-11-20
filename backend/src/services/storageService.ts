import fs from 'fs';
import path from 'path';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Storage } from '@google-cloud/storage';

type SaveResult = { filePath: string; fileUrl: string };
type StorageMode = 'local' | 's3' | 'gcs';

const mode = (process.env.STORAGE_MODE || 'local') as StorageMode;
const localDir = path.join(process.cwd(), 'uploads');

const s3Client =
  mode === 's3'
    ? new S3Client({
        region: process.env.AWS_REGION || 'us-east-1',
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
      })
    : null;

const s3Bucket = process.env.AWS_S3_BUCKET || '';

const gcsStorage = mode === 'gcs' ? new Storage() : null;
const gcsBucket = process.env.GCS_BUCKET || '';

export const storageService = {
  save: async (filename: string, buffer: Buffer, mimeType?: string): Promise<SaveResult> => {
    if (mode === 'local') {
      if (!fs.existsSync(localDir)) fs.mkdirSync(localDir, { recursive: true });
      const p = path.join(localDir, filename);
      await fs.promises.writeFile(p, buffer);
      return { filePath: p, fileUrl: `/uploads/${filename}` };
    }

    if (mode === 's3') {
      if (!s3Client || !s3Bucket) {
        throw new Error('S3 configuration missing: AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY required');
      }

      const command = new PutObjectCommand({
        Bucket: s3Bucket,
        Key: filename,
        Body: buffer,
        ContentType: mimeType || 'application/octet-stream',
      });

      await s3Client.send(command);

      const fileUrl = `https://${s3Bucket}.s3.amazonaws.com/${filename}`;
      return { filePath: `s3://${s3Bucket}/${filename}`, fileUrl };
    }

    if (mode === 'gcs') {
      if (!gcsStorage || !gcsBucket) {
        throw new Error('GCS configuration missing: GCS_BUCKET required');
      }

      const bucket = gcsStorage.bucket(gcsBucket);
      const file = bucket.file(filename);

      await file.save(buffer, {
        contentType: mimeType || 'application/octet-stream',
        metadata: {
          cacheControl: 'public, max-age=31536000',
        },
      });

      const fileUrl = `https://storage.googleapis.com/${gcsBucket}/${filename}`;
      return { filePath: `gs://${gcsBucket}/${filename}`, fileUrl };
    }

    throw new Error(`Unsupported storage mode: ${mode}`);
  },

  getSignedUrl: async (filename: string, expiresIn: number = 3600): Promise<string> => {
    if (mode === 'local') {
      return `/uploads/${filename}`;
    }

    if (mode === 's3') {
      if (!s3Client || !s3Bucket) {
        throw new Error('S3 configuration missing');
      }

      const command = new GetObjectCommand({
        Bucket: s3Bucket,
        Key: filename,
      });

      return await getSignedUrl(s3Client, command, { expiresIn });
    }

    if (mode === 'gcs') {
      if (!gcsStorage || !gcsBucket) {
        throw new Error('GCS configuration missing');
      }

      const bucket = gcsStorage.bucket(gcsBucket);
      const file = bucket.file(filename);

      const [url] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + expiresIn * 1000,
      });

      return url;
    }

    throw new Error(`Unsupported storage mode: ${mode}`);
  },

  delete: async (filePath: string): Promise<void> => {
    if (mode === 'local') {
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
      }
      return;
    }

    if (mode === 's3') {
      if (!s3Client || !s3Bucket) {
        throw new Error('S3 configuration missing');
      }

      const filename = filePath.replace(`s3://${s3Bucket}/`, '');

      const command = new DeleteObjectCommand({
        Bucket: s3Bucket,
        Key: filename,
      });

      await s3Client.send(command);
      return;
    }

    if (mode === 'gcs') {
      if (!gcsStorage || !gcsBucket) {
        throw new Error('GCS configuration missing');
      }

      const filename = filePath.replace(`gs://${gcsBucket}/`, '');
      const bucket = gcsStorage.bucket(gcsBucket);
      const file = bucket.file(filename);

      await file.delete();
      return;
    }

    throw new Error(`Unsupported storage mode: ${mode}`);
  },

  read: async (filePath: string): Promise<Buffer> => {
    if (mode === 'local') {
      return await fs.promises.readFile(filePath);
    }

    if (mode === 's3') {
      if (!s3Client || !s3Bucket) {
        throw new Error('S3 configuration missing');
      }

      const filename = filePath.replace(`s3://${s3Bucket}/`, '');

      const command = new GetObjectCommand({
        Bucket: s3Bucket,
        Key: filename,
      });

      const response = await s3Client.send(command);
      const stream = response.Body;

      if (!stream) {
        throw new Error('Empty response from S3');
      }

      const chunks: Uint8Array[] = [];
      for await (const chunk of stream as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    }

    if (mode === 'gcs') {
      if (!gcsStorage || !gcsBucket) {
        throw new Error('GCS configuration missing');
      }

      const filename = filePath.replace(`gs://${gcsBucket}/`, '');
      const bucket = gcsStorage.bucket(gcsBucket);
      const file = bucket.file(filename);

      const [contents] = await file.download();
      return contents;
    }

    throw new Error(`Unsupported storage mode: ${mode}`);
  },
};