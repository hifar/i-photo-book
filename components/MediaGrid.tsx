"use client";

import { useEffect, useRef, useCallback } from "react";
import type { MediaFile } from "@/types";

interface MediaGridProps {
  media: MediaFile[];
  rootPath: string;
  selectedPath: string | null;
  onSelect: (media: MediaFile) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MediaCard({
  item,
  rootPath,
  selected,
  onClick,
}: {
  item: MediaFile;
  rootPath: string;
  selected: boolean;
  onClick: () => void;
}) {
  const isVideo = item.type === "video";
  const isLivePhoto = item.type === "live-photo";
  const thumbnailUrl = `/api/thumbnail?path=${encodeURIComponent(
    item.path
  )}&rootPath=${encodeURIComponent(rootPath)}`;

  return (
    <button
      onClick={onClick}
      className={`relative group aspect-square rounded-lg overflow-hidden border-2 transition-all ${
        selected
          ? "border-blue-500 ring-2 ring-blue-200"
          : "border-transparent hover:border-gray-300"
      }`}
    >
      <img
        src={thumbnailUrl}
        alt={item.name}
        loading="lazy"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
        {formatDate(item.modifiedTime)}
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-2 text-white text-xs truncate opacity-0 group-hover:opacity-100 transition-opacity">
        {item.name}
      </div>
      {(isVideo || isLivePhoto) && (
        <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
          {isLivePhoto && <span>LIVE</span>}
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6.3 5.84a.75.75 0 00-1.06 1.06l4.78 4.78-4.78 4.78a.75.75 0 101.06 1.06l5.25-5.25a.75.75 0 000-1.06L6.3 5.84z" />
            <path d="M13.3 5.84a.75.75 0 00-1.06 1.06l4.78 4.78-4.78 4.78a.75.75 0 101.06 1.06l5.25-5.25a.75.75 0 000-1.06L13.3 5.84z" />
          </svg>
        </div>
      )}
    </button>
  );
}

export default function MediaGrid({
  media,
  rootPath,
  selectedPath,
  onSelect,
  onLoadMore,
  hasMore,
}: MediaGridProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && onLoadMore) {
        onLoadMore();
      }
    },
    [hasMore, onLoadMore]
  );

  useEffect(() => {
    if (!onLoadMore) return;

    observerRef.current = new IntersectionObserver(handleObserver, {
      rootMargin: "100px",
    });

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [handleObserver, onLoadMore]);

  if (media.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        该文件夹中没有照片或视频
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
        {media.map((item) => (
          <MediaCard
            key={item.path}
            item={item}
            rootPath={rootPath}
            selected={item.path === selectedPath}
            onClick={() => onSelect(item)}
          />
        ))}
      </div>
      {onLoadMore && (
        <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
          {hasMore && (
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      )}
    </div>
  );
}
