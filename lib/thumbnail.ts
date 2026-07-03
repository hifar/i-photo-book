import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import decodeHeic from "heic-decode";
import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import ffprobeInstaller from "@ffprobe-installer/ffprobe";
import { isImageFile, isVideoFile } from "./media";

ffmpeg.setFfmpegPath(ffmpegInstaller.path);
ffmpeg.setFfprobePath(ffprobeInstaller.path);

const THUMBNAIL_WIDTH = 320;
const THUMBNAIL_HEIGHT = 320;
const THUMBNAIL_QUALITY = 80;

export async function generateThumbnail(
  filePath: string
): Promise<Buffer> {
  if (isImageFile(filePath)) {
    return generateImageThumbnail(filePath);
  }
  if (isVideoFile(filePath)) {
    return generateVideoThumbnail(filePath);
  }
  throw new Error("Unsupported file type for thumbnail");
}

async function generateImageThumbnail(filePath: string): Promise<Buffer> {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".heic" || ext === ".heif") {
    try {
      // Try sharp first (if libvips has libheif support)
      return await sharp(filePath, { failOn: "none" })
        .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, { fit: "cover" })
        .jpeg({ quality: THUMBNAIL_QUALITY, progressive: true })
        .toBuffer();
    } catch {
      // Fallback to heic-decode
      const buffer = await fs.readFile(filePath);
      const images = await decodeHeic({ buffer });
      const firstImage = Array.isArray(images) ? images[0] : images;
      const { width, height, data } = firstImage;

      // Create JPEG from raw RGBA data using sharp
      return sharp(Buffer.from(data), {
        raw: { width, height, channels: 4 },
      })
        .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, { fit: "cover" })
        .jpeg({ quality: THUMBNAIL_QUALITY, progressive: true })
        .toBuffer();
    }
  }

  return sharp(filePath, { failOn: "none" })
    .resize(THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, { fit: "cover" })
    .jpeg({ quality: THUMBNAIL_QUALITY, progressive: true })
    .toBuffer();
}

async function generateVideoThumbnail(filePath: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    ffmpeg(filePath)
      .seekInput("00:00:00.500")
      .frames(1)
      .size(`${THUMBNAIL_WIDTH}x${THUMBNAIL_HEIGHT}`)
      .outputFormat("image2")
      .on("error", reject)
      .pipe()
      .on("data", (chunk: Buffer) => chunks.push(chunk))
      .on("end", () => resolve(Buffer.concat(chunks)))
      .on("error", reject);
  });
}

export async function getImageDimensions(
  filePath: string
): Promise<{ width: number; height: number } | undefined> {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".heic" || ext === ".heif") {
      const buffer = await fs.readFile(filePath);
      const images = await decodeHeic({ buffer });
      const firstImage = Array.isArray(images) ? images[0] : images;
      return { width: firstImage.width, height: firstImage.height };
    }
    const metadata = await sharp(filePath, { failOn: "none" }).metadata();
    if (metadata.width && metadata.height) {
      return { width: metadata.width, height: metadata.height };
    }
  } catch {
    // ignore
  }
  return undefined;
}
