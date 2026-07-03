import { NextRequest, NextResponse } from "next/server";
import { scanFolders } from "@/lib/media";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rootPath = searchParams.get("rootPath");

  if (!rootPath) {
    return NextResponse.json(
      { error: "rootPath is required" },
      { status: 400 }
    );
  }

  try {
    const folders = await scanFolders(rootPath);
    return NextResponse.json(folders);
  } catch (error) {
    console.error("Failed to scan folders:", error);
    return NextResponse.json(
      { error: "Failed to scan folders" },
      { status: 500 }
    );
  }
}
