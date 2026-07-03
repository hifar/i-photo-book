export interface FolderNode {
  name: string;
  path: string;
  children: FolderNode[];
}

export interface MediaFile {
  name: string;
  path: string;
  relativePath: string;
  type: "image" | "video" | "live-photo";
  extension: string;
  size: number;
  modifiedTime: number;
  hasVideoCompanion?: boolean;
}

export interface MediaMetadata {
  path: string;
  width?: number;
  height?: number;
  dateTaken?: string;
  make?: string;
  model?: string;
  lens?: string;
  fNumber?: string;
  exposureTime?: string;
  iso?: number;
  focalLength?: string;
  gps?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  location?: {
    country?: string;
    city?: string;
    state?: string;
    sublocation?: string;
  };
  duration?: number;
  codec?: string;
  frameRate?: number;
  bitrate?: number;
}

export interface ThumbnailOptions {
  width?: number;
  height?: number;
  quality?: number;
}
