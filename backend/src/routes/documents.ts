import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as documentController from '../controllers/documentController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    // Generate unique filename: {loanId}-{timestamp}-{random}.{ext}
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const ext = path.extname(file.originalname);
    const filename = `${timestamp}-${random}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/documents/:loanId/upload
 * Upload a document for a loan
 */
router.post('/:loanId/upload', upload.single('file'), documentController.uploadDocument);

/**
 * GET /api/documents/:loanId/list
 * Get all documents for a loan
 */
router.get('/:loanId/list', documentController.getLoanDocuments);

/**
 * GET /api/documents/:documentId
 * Get a specific document
 */
router.get('/:documentId', documentController.getDocument);

/**
 * GET /api/documents/:documentId/download
 * Download a document file
 */
router.get('/:documentId/download', documentController.downloadDocument);

/**
 * PUT /api/documents/:documentId
 * Update document status
 */
router.put('/:documentId', documentController.updateDocumentStatus);

/**
 * DELETE /api/documents/:documentId
 * Delete a document
 */
router.delete('/:documentId', documentController.deleteDocument);

router.get('/:documentId/signed-url', documentController.getSignedDownloadUrl);

export default router;
