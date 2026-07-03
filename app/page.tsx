"use client";

import { useState, useEffect, useCallback } from "react";
import RootSelector from "@/components/RootSelector";
import FolderTree from "@/components/FolderTree";
import MediaGrid from "@/components/MediaGrid";
import MediaViewer from "@/components/MediaViewer";
import type { FolderNode, MediaFile } from "@/types";

export default function Home() {
  const [rootPath, setRootPath] = useState<string>("");
  const [folders, setFolders] = useState<FolderNode[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRootChange = useCallback((newRootPath: string) => {
    setRootPath(newRootPath);
    setSelectedFolder(null);
    setMedia([]);
    setError(null);
  }, []);

  useEffect(() => {
    if (!rootPath) return;

    setLoading(true);
    fetch(`/api/folders?rootPath=${encodeURIComponent(rootPath)}`)
      .then((res) => res.json())
      .then((data: FolderNode[]) => {
        setFolders(data);
        if (data.length > 0) {
          setSelectedFolder(data[0].path);
        }
      })
      .catch((err) => {
        console.error("Failed to load folders:", err);
        setError("加载文件夹失败");
      })
      .finally(() => setLoading(false));
  }, [rootPath]);

  useEffect(() => {
    if (!rootPath || !selectedFolder) return;

    setLoading(true);
    fetch(
      `/api/media?rootPath=${encodeURIComponent(
        rootPath
      )}&folderPath=${encodeURIComponent(selectedFolder)}`
    )
      .then((res) => res.json())
      .then((data: MediaFile[]) => {
        setMedia(data);
      })
      .catch((err) => {
        console.error("Failed to load media:", err);
        setError("加载媒体文件失败");
      })
      .finally(() => setLoading(false));
  }, [rootPath, selectedFolder]);

  const handleSelectMedia = useCallback((item: MediaFile) => {
    setSelectedMedia(item);
  }, []);

  const handleCloseViewer = useCallback(() => {
    setSelectedMedia(null);
  }, []);

  const handlePrevious = useCallback(() => {
    if (!selectedMedia) return;
    const index = media.findIndex((m) => m.path === selectedMedia.path);
    if (index > 0) {
      setSelectedMedia(media[index - 1]);
    }
  }, [selectedMedia, media]);

  const handleNext = useCallback(() => {
    if (!selectedMedia) return;
    const index = media.findIndex((m) => m.path === selectedMedia.path);
    if (index < media.length - 1) {
      setSelectedMedia(media[index + 1]);
    }
  }, [selectedMedia, media]);

  return (
    <main className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">iPhoto Book</h1>
        <div className="text-sm text-gray-500">
          {rootPath ? `${media.length} 个项目` : "未选择文件夹"}
        </div>
      </header>

      <RootSelector onRootChange={handleRootChange} />

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-2 text-sm">{error}</div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
            文件夹
          </div>
          {loading && folders.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <FolderTree
              nodes={folders}
              selectedPath={selectedFolder}
              onSelect={setSelectedFolder}
            />
          )}
        </aside>

        <section className="flex-1 bg-gray-100">
          {rootPath ? (
            <MediaGrid
              media={media}
              rootPath={rootPath}
              selectedPath={selectedMedia?.path || null}
              onSelect={handleSelectMedia}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              请在上方输入照片根文件夹路径
            </div>
          )}
        </section>
      </div>

      <MediaViewer
        media={selectedMedia}
        rootPath={rootPath}
        onClose={handleCloseViewer}
        onPrevious={handlePrevious}
        onNext={handleNext}
      />
    </main>
  );
}
