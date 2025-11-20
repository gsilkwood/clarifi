import { PrismaClient, DocumentStatus } from '@prisma/client';
import path from 'path';
import fs from 'fs';
import { storageService } from './storageService';

const prisma = new PrismaClient();
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024;

const DANGEROUS_EXTENSIONS = ['.exe', '.bat', '.cmd', '.sh', '.ps1', '.vbs', '.js', '.msi', '.jar', '.app'];

// Named exports for controller usage
export const getLoanDocuments = async (loanId: string, skip: number = 0, take: number = 20) => {
  return documentService.getLoanDocuments(loanId, skip, take);
};

export const getDocumentById = async (documentId: string) => {
  return documentService.getDocumentById(documentId);
};

export const uploadDocument = async (
  loanId: string,
  documentTypeId: string,
  title: string,
  filePath: string,
  mimeType: string,
  fileSize: number,
  userId: string
) => {
  const fileBuffer = await fs.promises.readFile(filePath);
  return documentService.uploadDocument({
    loanId,
    documentType: documentTypeId,
    fileName: title,
    fileBuffer,
    mimeType,
    fileSize,
    userId,
  });
};

export const downloadDocument = async (documentId: string) => {
  const result = await documentService.downloadDocument(documentId);
  const fileContent = await storageService.read(result.filePath);
  return {
    fileName: result.fileName,
    mimeType: result.mimeType,
    fileContent,
  };
};

export const updateDocumentStatus = async (
  documentId: string,
  status: DocumentStatus,
  userId: string
) => {
  return documentService.updateDocumentStatus(documentId, status, userId);
};

export const deleteDocument = async (documentId: string, userId: string) => {
  return documentService.deleteDocument(documentId, userId);
};

export const getDocument = async (documentId: string) => {
  return documentService.getDocumentById(documentId);
};

export const documentService = {
  // Get all documents for a loan
  getLoanDocuments: async (loanId: string, skip: number = 0, take: number = 20) => {
    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where: { loanId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.document.count({ where: { loanId } }),
    ]);

    return { documents, total, page: Math.floor(skip / take) + 1, pageSize: take };
  },

  // Get single document
  getDocumentById: async (documentId: string) => {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    return document;
  },

  // Upload document
  uploadDocument: async (data: {
    loanId: string;
    documentType: string;
    fileName: string;
    fileBuffer: Buffer;
    mimeType: string;
    fileSize: number;
    userId: string;
  }) => {
    if (!ALLOWED_MIME_TYPES.includes(data.mimeType)) {
      const error = new Error(`File type not allowed: ${data.mimeType}`) as Error & { code: string };
      error.code = 'INVALID_FILE_TYPE';
      throw error;
    }

    if (data.fileSize > MAX_FILE_SIZE) {
      const error = new Error(`File size exceeds maximum: ${MAX_FILE_SIZE} bytes`) as Error & { code: string };
      error.code = 'FILE_TOO_LARGE';
      throw error;
    }

    const ext = path.extname(data.fileName).toLowerCase();
    if (DANGEROUS_EXTENSIONS.includes(ext)) {
      const error = new Error(`Dangerous file extension: ${ext}`) as Error & { code: string };
      error.code = 'DANGEROUS_FILE_EXTENSION';
      throw error;
    }

    const loan = await prisma.loan.findUnique({
      where: { id: data.loanId },
    });

    if (!loan) {
      throw new Error('Loan not found');
    }

    const docType = await prisma.documentType.findUnique({ where: { id: data.documentType } });
    if (!docType) {
      throw new Error('Document type not found');
    }

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const filename = `${data.loanId}-${timestamp}-${randomString}${ext}`;

    const saved = await storageService.save(filename, data.fileBuffer, data.mimeType);

    const document = await prisma.document.create({
      data: {
        loanId: data.loanId,
        documentType: data.documentType,
        fileName: data.fileName,
        fileUrl: saved.fileUrl,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        status: DocumentStatus.UPLOADED,
        uploadedAt: new Date(),
        storageKey: filename,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        entityType: 'Document',
        entityId: document.id,
        action: 'UPLOAD',
        changes: JSON.stringify({
          fileName: data.fileName,
          documentType: data.documentType,
          fileSize: data.fileSize,
          mimeType: data.mimeType,
        }),
      },
    });

    return document;
  },

  // Download document
  downloadDocument: async (documentId: string) => {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    const storageKey = document.storageKey || path.basename(document.fileUrl);
    const filePath = document.fileUrl.startsWith('s3://') || document.fileUrl.startsWith('gs://')
      ? document.fileUrl
      : path.join(process.cwd(), document.fileUrl.substring(1));

    if (!fs.existsSync(filePath) && !document.fileUrl.startsWith('s3://') && !document.fileUrl.startsWith('gs://')) {
      throw new Error('File not found');
    }

    return {
      filePath,
      fileName: document.fileName,
      mimeType: document.mimeType,
      storageKey,
    };
  },

  // Update document status
  updateDocumentStatus: async (documentId: string, status: DocumentStatus, userId: string) => {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    const updated = await prisma.document.update({
      where: { id: documentId },
      data: {
        status,
        verifiedAt: status === DocumentStatus.VERIFIED ? new Date() : undefined,
        verifiedBy: status === DocumentStatus.VERIFIED ? userId : undefined,
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Document',
        entityId: documentId,
        action: 'UPDATE_STATUS',
        changes: JSON.stringify({ fromStatus: document.status, toStatus: status }),
      },
    });

    return updated;
  },

  // Delete document
  deleteDocument: async (documentId: string, userId: string) => {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    const storageKey = document.storageKey || path.basename(document.fileUrl);
    const filePath = document.fileUrl.startsWith('s3://') || document.fileUrl.startsWith('gs://')
      ? document.fileUrl
      : path.join(process.cwd(), document.fileUrl.substring(1));

    try {
      await storageService.delete(filePath);
    } catch (error) {
      console.error('[Document] Error deleting file from storage:', error);
    }

    await prisma.document.delete({
      where: { id: documentId },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        entityType: 'Document',
        entityId: documentId,
        action: 'DELETE',
        changes: JSON.stringify({
          fileName: document.fileName,
          storageKey,
        }),
      },
    });
  },

  getSignedDownloadUrl: async (documentId: string, expiresIn: number = 3600): Promise<string> => {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    const storageKey = document.storageKey || path.basename(document.fileUrl);

    return await storageService.getSignedUrl(storageKey, expiresIn);
  },
};
