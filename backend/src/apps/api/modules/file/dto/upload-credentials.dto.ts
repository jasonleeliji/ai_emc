// ai_emc/backend/src/modules/file/dto/upload-credentials.dto.ts
export class UploadCredentialsDto {
  // STS temporary credentials
  accessKeyId: string;
  accessKeySecret: string;
  stsToken: string;

  // OSS connection info
  region: string;
  bucket: string;

  // Target object key
  fileKey: string;
}