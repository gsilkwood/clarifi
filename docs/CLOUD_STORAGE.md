# Cloud Storage Integration

ClariFi supports multiple cloud storage backends for document management:

## Supported Storage Modes

### 1. Local Storage (Default)
Files are stored on the local filesystem in the `uploads/` directory.

```env
STORAGE_MODE=local
```

### 2. AWS S3
Files are stored in an Amazon S3 bucket.

```env
STORAGE_MODE=s3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_S3_BUCKET=clarifi-documents
```

**Setup:**
1. Create an S3 bucket in your AWS account
2. Create an IAM user with `s3:PutObject`, `s3:GetObject`, and `s3:DeleteObject` permissions
3. Configure the credentials in your `.env` file

### 3. Google Cloud Storage
Files are stored in a Google Cloud Storage bucket.

```env
STORAGE_MODE=gcs
GCS_BUCKET=clarifi-documents
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

**Setup:**
1. Create a GCS bucket in your Google Cloud project
2. Create a service account with `Storage Object Admin` role
3. Download the service account key JSON file
4. Set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable

## Features

### File Validation
- **Size limit**: 50MB per file
- **MIME type whitelist**: PDF, images (JPEG, PNG, GIF, WebP), Office documents, text files
- **Extension blacklist**: Executable files (.exe, .bat, .sh, etc.)

### Security
- Unique filename generation: `{loanId}-{timestamp}-{random}.{ext}`
- Storage key tracking for reliable file management
- Signed URL generation for secure, time-limited downloads
- Audit logging for all document operations

### Signed URLs
Generate time-limited URLs for secure document downloads:

```bash
GET /api/documents/:documentId/signed-url?expiresIn=3600
```

Response:
```json
{
  "url": "https://...",
  "expiresIn": 3600
}
```

## API Endpoints

### Upload Document
```bash
POST /api/documents/:loanId/upload
Content-Type: multipart/form-data

{
  "file": <binary>,
  "documentTypeId": "doc_type_id",
  "title": "Document Title"
}
```

### Download Document
```bash
GET /api/documents/:documentId/download
```

### Get Signed Download URL
```bash
GET /api/documents/:documentId/signed-url?expiresIn=3600
```

### List Documents
```bash
GET /api/documents/:loanId/list?skip=0&take=20
```

### Update Document Status
```bash
PUT /api/documents/:documentId
{
  "status": "VERIFIED" | "REJECTED" | "PENDING"
}
```

### Delete Document
```bash
DELETE /api/documents/:documentId
```

## Migration Guide

### From Local to S3

1. **Export existing documents:**
   ```bash
   # Backup local uploads directory
   tar -czf uploads-backup.tar.gz uploads/
   ```

2. **Update environment:**
   ```env
   STORAGE_MODE=s3
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   AWS_S3_BUCKET=clarifi-documents
   ```

3. **Upload existing files to S3:**
   ```bash
   # Use AWS CLI or custom migration script
   aws s3 sync uploads/ s3://clarifi-documents/
   ```

4. **Update database records:**
   ```sql
   UPDATE documents 
   SET 
     file_url = CONCAT('https://clarifi-documents.s3.amazonaws.com/', storage_key),
     storage_key = SUBSTRING(file_url FROM 10)
   WHERE storage_key IS NULL;
   ```

5. **Restart the application**

### From Local to GCS

Similar process but using `gsutil`:

```bash
gsutil -m cp -r uploads/* gs://clarifi-documents/
```

## Error Handling

The storage service throws specific error codes:

- `INVALID_FILE_TYPE`: File MIME type not in whitelist
- `FILE_TOO_LARGE`: File exceeds 50MB limit
- `DANGEROUS_FILE_EXTENSION`: Executable or script file detected
- `STORAGE_ERROR`: Cloud storage operation failed

## Monitoring

Monitor storage operations through:
- Application logs (console.error for storage errors)
- Audit logs in database (all upload/delete operations)
- Cloud provider metrics (S3/GCS dashboards)

## Best Practices

1. **Production environments**: Always use cloud storage (S3 or GCS)
2. **Development**: Local storage is acceptable
3. **Bucket lifecycle**: Configure automatic archival of old documents
4. **Versioning**: Enable bucket versioning for disaster recovery
5. **Access control**: Use minimal IAM permissions
6. **Encryption**: Enable server-side encryption on S3/GCS buckets
7. **Signed URLs**: Use expiration times appropriate for your use case (default: 1 hour)

## Future Enhancements

- [ ] Virus scanning integration (ClamAV)
- [ ] Automatic document versioning
- [ ] Thumbnail generation for images/PDFs
- [ ] OCR for text extraction
- [ ] Encryption at rest (custom encryption layer)
- [ ] Content delivery network (CDN) integration
