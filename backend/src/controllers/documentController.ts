import { Response } from 'express';
import * as documentService from '../services/documentService';
import { AuthRequest } from '../types';

/**
 * Upload a document for a loan
 * POST /api/loans/:loanId/documents/upload
 */
export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { loanId } = req.params;
    const { documentTypeId, title } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: 'FILE_REQUIRED',
        message: 'No file provided',
      });
    }

    if (!documentTypeId) {
      return res.status(400).json({
        error: 'DOCUMENT_TYPE_REQUIRED',
        message: 'documentTypeId is required',
      });
    }

    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      return res.status(400).json({
        error: 'FILE_TOO_LARGE',
        message: 'File size exceeds 10MB limit',
      });
    }

    // Validate file type (whitelist)
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.status(400).json({
        error: 'INVALID_FILE_TYPE',
        message: `File type not allowed. Allowed types: ${allowedMimeTypes.join(', ')}`,
      });
    }

    const document = await documentService.uploadDocument(
      loanId,
      documentTypeId,
      title || file.originalname,
      file.path,
      file.mimetype,
      file.size,
      req.user!.userId
    );

    return res.status(201).json({
      data: document,
      message: 'Document uploaded successfully',
    });
  } catch (error: any) {
    if (error.code === 'INVALID_FILE_TYPE') {
      return res.status(400).json({
        error: 'INVALID_FILE_TYPE',
        message: error.message,
      });
    }
    if (error.code === 'FILE_TOO_LARGE') {
      return res.status(400).json({
        error: 'FILE_TOO_LARGE',
        message: error.message,
      });
    }
    if (error.code === 'DANGEROUS_FILE_EXTENSION') {
      return res.status(400).json({
        error: 'DANGEROUS_FILE_EXTENSION',
        message: error.message,
      });
    }
    if (error.message === 'Loan not found') {
      return res.status(404).json({
        error: 'LOAN_NOT_FOUND',
        message: 'Loan not found',
      });
    }
    if (error.message === 'Document type not found') {
      return res.status(404).json({
        error: 'DOCUMENT_TYPE_NOT_FOUND',
        message: 'Document type not found',
      });
    }
    console.error('Error uploading document:', error);
    return res.status(500).json({
      error: 'UPLOAD_ERROR',
      message: 'Failed to upload document',
    });
  }
};

/**
 * Get all documents for a loan
 * GET /api/loans/:loanId/documents
 */
export const getLoanDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const { loanId } = req.params;
    const { skip = '0', take = '20' } = req.query;

    const result = await documentService.getLoanDocuments(
      loanId,
      parseInt(skip as string),
      parseInt(take as string)
    );

    return res.status(200).json({
      data: result.documents,
      pagination: {
        skip: parseInt(skip as string),
        take: parseInt(take as string),
        total: result.total,
        page: result.page,
      },
    });
  } catch (error: any) {
    if (error.message === 'LOAN_NOT_FOUND') {
      return res.status(404).json({
        error: 'LOAN_NOT_FOUND',
        message: 'Loan not found',
      });
    }
    console.error('Error getting loan documents:', error);
    return res.status(500).json({
      error: 'FETCH_ERROR',
      message: 'Failed to fetch documents',
    });
  }
};

/**
 * Get a specific document
 * GET /api/documents/:documentId
 */
export const getDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId } = req.params;

    const document = await documentService.getDocumentById(documentId);

    return res.status(200).json({
      data: document,
    });
  } catch (error: any) {
    if (error.message === 'DOCUMENT_NOT_FOUND') {
      return res.status(404).json({
        error: 'DOCUMENT_NOT_FOUND',
        message: 'Document not found',
      });
    }
    console.error('Error getting document:', error);
    return res.status(500).json({
      error: 'FETCH_ERROR',
      message: 'Failed to fetch document',
    });
  }
};

/**
 * Download a document file
 * GET /api/documents/:documentId/download
 */
export const downloadDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId } = req.params;

    const document = await documentService.downloadDocument(documentId);

    // Set response headers for file download
    res.setHeader('Content-Type', document.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(document.fileName)}"`
    );

    return res.status(200).send(document.fileContent);
  } catch (error: any) {
    if (error.message === 'DOCUMENT_NOT_FOUND') {
      return res.status(404).json({
        error: 'DOCUMENT_NOT_FOUND',
        message: 'Document not found',
      });
    }
    if (error.message === 'FILE_NOT_FOUND') {
      return res.status(404).json({
        error: 'FILE_NOT_FOUND',
        message: 'Document file not found on server',
      });
    }
    console.error('Error downloading document:', error);
    return res.status(500).json({
      error: 'DOWNLOAD_ERROR',
      message: 'Failed to download document',
    });
  }
};

/**
 * Update document status
 * PUT /api/documents/:documentId
 */
export const updateDocumentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        error: 'STATUS_REQUIRED',
        message: 'status is required',
      });
    }

    const validStatuses = ['PENDING', 'VERIFIED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'INVALID_STATUS',
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const document = await documentService.updateDocumentStatus(
      documentId,
      status,
      req.user!.userId
    );

    return res.status(200).json({
      data: document,
      message: 'Document status updated successfully',
    });
  } catch (error: any) {
    if (error.message === 'DOCUMENT_NOT_FOUND') {
      return res.status(404).json({
        error: 'DOCUMENT_NOT_FOUND',
        message: 'Document not found',
      });
    }
    console.error('Error updating document status:', error);
    return res.status(500).json({
      error: 'UPDATE_ERROR',
      message: 'Failed to update document status',
    });
  }
};

/**
 * Delete a document
 * DELETE /api/documents/:documentId
 */
export const deleteDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId } = req.params;

    await documentService.deleteDocument(documentId, req.user!.userId);

    return res.status(200).json({
      message: 'Document deleted successfully',
    });
  } catch (error: any) {
    if (error.message === 'DOCUMENT_NOT_FOUND') {
      return res.status(404).json({
        error: 'DOCUMENT_NOT_FOUND',
        message: 'Document not found',
      });
    }
    console.error('Error deleting document:', error);
    return res.status(500).json({
      error: 'DELETE_ERROR',
      message: 'Failed to delete document',
    });
  }
};

export const getSignedDownloadUrl = async (req: AuthRequest, res: Response) => {
  try {
    const { documentId } = req.params;
    const { expiresIn = '3600' } = req.query;

    const url = await documentService.documentService.getSignedDownloadUrl(
      documentId,
      parseInt(expiresIn as string)
    );

    return res.status(200).json({
      url,
      expiresIn: parseInt(expiresIn as string),
    });
  } catch (error: any) {
    if (error.message === 'Document not found') {
      return res.status(404).json({
        error: 'DOCUMENT_NOT_FOUND',
        message: 'Document not found',
      });
    }
    console.error('Error generating signed URL:', error);
    return res.status(500).json({
      error: 'SIGNED_URL_ERROR',
      message: 'Failed to generate signed download URL',
    });
  }
};
