import { NextRequest, NextResponse } from "next/server";
import { listMediaFiles, validatePath } from "@/lib/media";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rootPath = searchParams.get("rootPath");
  const folderPath = searchParams.get("folderPath") || rootPath;

  if (!rootPath || !folderPath) {
    return NextResponse.json(
      { error: "rootPath and folderPath are required" },
      { status: 400 }
    );
  }

  if (!validatePath(rootPath, folderPath)) {
    return NextResponse.json(
      { error: "Invalid folder path" },
      { status: 403 }
    );
  }

  try {
    const media = await listMediaFiles(rootPath, folderPath);
    return NextResponse.json(media);
  } catch (error) {
    console.error("Failed to list media files:", error);
    return NextResponse.json(
      { error: "Failed to list media files" },
      { status: 500 }
    );
  }
}
