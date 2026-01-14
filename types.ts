export interface ProcessedImage {
  originalUrl: string;
  processedUrl: string | null;
  mimeType: string;
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type ImageAspect = '1:1' | '3:4' | '4:3' | '16:9' | '9:16';