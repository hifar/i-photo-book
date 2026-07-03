import fs from "fs/promises";
import path from "path";
import type { FolderNode, MediaFile } from "@/types";

export const IMAGE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "bmp",
  "tiff",
  "tif",
  "heic",
  "heif",
  "dng",
  "raw",
  "cr2",
  "cr3",
  "nef",
  "arw",
  "raf",
  "orf",
  "rw2",
  "pef",
  "sr2",
  "proraw",
]);

export const VIDEO_EXTENSIONS = new Set([
  "mov",
  "mp4",
  "m4v",
  "3gp",
  "avi",
  "mkv",
  "flv",
  "wmv",
  "webm",
  "mts",
  "m2ts",
  "ts",
]);

export function isImageFile(fileName: string): boolean {
  const ext = path.extname(fileName).toLowerCase().slice(1);
  return IMAGE_EXTENSIONS.has(ext);
}

export function isVideoFile(fileName: string): boolean {
  const ext = path.extname(fileName).toLowerCase().slice(1);
  return VIDEO_EXTENSIONS.has(ext);
}

export function isMediaFile(fileName: string): boolean {
  return isImageFile(fileName) || isVideoFile(fileName);
}

export function getBaseName(fileName: string): string {
  return path.basename(fileName, path.extname(fileName));
}

export async function scanFolders(rootPath: string): Promise<FolderNode[]> {
  const rootName = path.basename(rootPath) || rootPath;

  async function scan(dirPath: string): Promise<FolderNode[]> {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const folders: FolderNode[] = [];

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith(".")) continue;

      const fullPath = path.join(dirPath, entry.name);
      const children = await scan(fullPath);
      folders.push({
        name: entry.name,
        path: fullPath,
        children,
      });
    }

    return folders.sort((a, b) => a.name.localeCompare(b.name));
  }

  const children = await scan(rootPath);
  return [
    {
      name: rootName,
      path: rootPath,
      children,
    },
  ];
}

export async function listMediaFiles(
  rootPath: string,
  folderPath: string
): Promise<MediaFile[]> {
  const entries = await fs.readdir(folderPath, { withFileTypes: true });
  const files: MediaFile[] = [];
  const videoCompanions = new Set<string>();

  // First pass: identify all media files
  const mediaEntries = entries.filter(
    (entry) => entry.isFile() && isMediaFile(entry.name)
  );

  // Detect live photo video companions (same basename as an image)
  for (const entry of mediaEntries) {
    if (!isVideoFile(entry.name)) continue;
    const baseName = getBaseName(entry.name);
    const hasImageCompanion = mediaEntries.some(
      (e) => isImageFile(e.name) && getBaseName(e.name) === baseName
    );
    if (hasImageCompanion) {
      videoCompanions.add(entry.name);
    }
  }

  for (const entry of mediaEntries) {
    const fullPath = path.join(folderPath, entry.name);
    const ext = path.extname(entry.name).toLowerCase().slice(1);
    const stat = await fs.stat(fullPath);
    const relativePath = path.relative(rootPath, fullPath);

    if (videoCompanions.has(entry.name)) {
      // This video is part of a live photo, skip as standalone
      continue;
    }

    const isImage = isImageFile(entry.name);
    const baseName = getBaseName(entry.name);
    const hasVideoCompanion = isImage
      ? mediaEntries.some(
          (e) =>
            isVideoFile(e.name) &&
            getBaseName(e.name) === baseName &&
            videoCompanions.has(e.name)
        )
      : false;

    files.push({
      name: entry.name,
      path: fullPath,
      relativePath,
      type: hasVideoCompanion ? "live-photo" : isImage ? "image" : "video",
      extension: ext,
      size: stat.size,
      modifiedTime: stat.mtime.getTime(),
      hasVideoCompanion,
    });
  }

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export function validatePath(rootPath: string, targetPath: string): boolean {
  const resolvedRoot = path.resolve(rootPath);
  const resolvedTarget = path.resolve(targetPath);
  return (
    resolvedTarget === resolvedRoot ||
    resolvedTarget.startsWith(resolvedRoot + path.sep)
  );
}
