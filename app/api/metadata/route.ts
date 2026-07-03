import { NextRequest, NextResponse } from "next/server";
import { validatePath, listMediaFiles } from "@/lib/media";
import { getMediaMetadata } from "@/lib/metadata";
import type { MediaFile } from "@/types";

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
    const folderPath = filePath.substring(0, filePath.lastIndexOf("\\")) || filePath.substring(0, filePath.lastIndexOf("/"));
    const mediaList = await listMediaFiles(rootPath, folderPath || rootPath);
    const media = mediaList.find((m) => m.path === filePath);

    if (!media) {
      return NextResponse.json(
        { error: "Media file not found" },
        { status: 404 }
      );
    }

    const metadata = await getMediaMetadata(media);
    return NextResponse.json(metadata);
  } catch (error) {
    console.error("Failed to extract metadata:", error);
    return NextResponse.json(
      { error: "Failed to extract metadata" },
      { status: 500 }
    );
  }
}
