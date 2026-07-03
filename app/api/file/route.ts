import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import decodeHeic from "heic-decode";
import { validatePath, isImageFile, isVideoFile } from "@/lib/media";

const MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  tiff: "image/tiff",
  tif: "image/tiff",
  heic: "image/heic",
  heif: "image/heif",
  dng: "image/dng",
  raw: "image/x-raw",
  cr2: "image/x-canon-cr2",
  cr3: "image/x-canon-cr3",
  nef: "image/x-nikon-nef",
  arw: "image/x-sony-arw",
  raf: "image/x-fuji-raf",
  orf: "image/x-olympus-orf",
  rw2: "image/x-panasonic-rw2",
  pef: "image/x-pentax-pef",
  sr2: "image/x-sony-sr2",
  mov: "video/quicktime",
  mp4: "video/mp4",
  m4v: "video/mp4",
  "3gp": "video/3gpp",
  avi: "video/x-msvideo",
  mkv: "video/x-matroska",
  flv: "video/x-flv",
  wmv: "video/x-ms-wmv",
  webm: "video/webm",
  mts: "video/mp2t",
  m2ts: "video/mp2t",
  ts: "video/mp2t",
};

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase().slice(1);
  return MIME_TYPES[ext] || "application/octet-stream";
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const filePath = searchParams.get("path");
  const rootPath = searchParams.get("rootPath");

  if (!filePath || !rootPath) {
    return NextResponse.json(
      { error: "path and rootPath are required" },
      { status: 400 }
    );
  }

  if (!validatePath(rootPath, filePath)) {
    return NextResponse.json(
      { error: "Invalid file path" },
      { status: 403 }
    );
  }

  try {
    await fs.access(filePath);
    const ext = path.extname(filePath).toLowerCase();

    // Convert HEIC/HEIF to JPEG for browser compatibility
    if (ext === ".heic" || ext === ".heif") {
      let buffer: Buffer;
      try {
        buffer = await sharp(filePath, { failOn: "none" })
          .jpeg({ quality: 92, progressive: true })
          .toBuffer();
      } catch {
        const fileBuffer = await fs.readFile(filePath);
        const images = await decodeHeic({ buffer: fileBuffer });
        const firstImage = Array.isArray(images) ? images[0] : images;
        buffer = await sharp(Buffer.from(firstImage.data), {
          raw: { width: firstImage.width, height: firstImage.height, channels: 4 },
        })
          .jpeg({ quality: 92, progressive: true })
          .toBuffer();
      }
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    const buffer = await fs.readFile(filePath);
    const contentType = getContentType(filePath);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("Failed to read file:", error);
    return NextResponse.json(
      { error: "Failed to read file" },
      { status: 500 }
    );
  }
}
