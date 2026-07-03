import path from "path";
import { extractImageMetadata } from "./exif";
import { extractVideoMetadata } from "./video";
import { getImageDimensions } from "./thumbnail";
import { isImageFile, isVideoFile } from "./media";
import type { MediaFile, MediaMetadata } from "@/types";

export async function getMediaMetadata(
  media: MediaFile
): Promise<MediaMetadata> {
  const base: MediaMetadata = {
    path: media.path,
  };

  if (media.type === "image" || media.type === "live-photo") {
    const imagePath = media.path;
    const [exifMeta, dimensions] = await Promise.all([
      extractImageMetadata(imagePath),
      getImageDimensions(imagePath),
    ]);

    Object.assign(base, exifMeta);
    if (dimensions) {
      base.width = dimensions.width;
      base.height = dimensions.height;
    }
  } else if (media.type === "video") {
    const videoMeta = await extractVideoMetadata(media.path);
    Object.assign(base, videoMeta);
  }

  return base;
}

export function getCompanionVideoPath(imagePath: string): string {
  const dir = path.dirname(imagePath);
  const baseName = path.basename(imagePath, path.extname(imagePath));
  const videoExtensions = [".mov", ".mp4", ".m4v"];
  for (const ext of videoExtensions) {
    return path.join(dir, baseName + ext);
  }
  return path.join(dir, baseName + ".mov");
}
