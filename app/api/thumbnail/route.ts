import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { validatePath } from "@/lib/media";
import { generateThumbnail } from "@/lib/thumbnail";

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
    const thumbnail = await generateThumbnail(filePath);

    return new NextResponse(new Uint8Array(thumbnail), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("Failed to generate thumbnail:", error);
    return NextResponse.json(
      { error: "Failed to generate thumbnail" },
      { status: 500 }
    );
  }
}
