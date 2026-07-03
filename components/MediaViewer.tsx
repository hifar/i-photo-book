"use client";

import { useEffect, useState } from "react";
import type { MediaFile, MediaMetadata } from "@/types";
import { formatDuration } from "@/lib/format";

interface MediaViewerProps {
  media: MediaFile | null;
  rootPath: string;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

function MetadataPanel({ metadata }: { metadata: MediaMetadata | null }) {
  if (!metadata) {
    return (
      <div className="p-4 text-sm text-gray-500">加载元数据中...</div>
    );
  }

  const items = [
    { label: "尺寸", value: metadata.width && metadata.height ? `${metadata.width} × ${metadata.height}` : undefined },
    { label: "拍摄时间", value: metadata.dateTaken ? new Date(metadata.dateTaken).toLocaleString("zh-CN") : undefined },
    { label: "设备", value: metadata.make || metadata.model ? [metadata.make, metadata.model].filter(Boolean).join(" ") : undefined },
    { label: "镜头", value: metadata.lens },
    { label: "光圈", value: metadata.fNumber },
    { label: "快门", value: metadata.exposureTime },
    { label: "ISO", value: metadata.iso?.toString() },
    { label: "焦距", value: metadata.focalLength },
    { label: "时长", value: metadata.duration ? formatDuration(metadata.duration) : undefined },
    { label: "编码", value: metadata.codec },
    { label: "帧率", value: metadata.frameRate ? `${metadata.frameRate.toFixed(2)} fps` : undefined },
    { label: "码率", value: metadata.bitrate ? `${(metadata.bitrate / 1000).toFixed(0)} kbps` : undefined },
    { label: "GPS", value: metadata.gps ? `${metadata.gps.latitude.toFixed(6)}, ${metadata.gps.longitude.toFixed(6)}` : undefined },
    { label: "位置", value: metadata.location ? [metadata.location.city, metadata.location.state, metadata.location.country].filter(Boolean).join(", ") : undefined },
  ];

  return (
    <div className="p-4 space-y-2 text-sm">
      {items.map((item) =>
        item.value ? (
          <div key={item.label} className="flex justify-between">
            <span className="text-gray-500">{item.label}</span>
            <span className="text-gray-900 text-right max-w-[60%]">{item.value}</span>
          </div>
        ) : null
      )}
    </div>
  );
}

export default function MediaViewer({
  media,
  rootPath,
  onClose,
  onPrevious,
  onNext,
}: MediaViewerProps) {
  const [metadata, setMetadata] = useState<MediaMetadata | null>(null);
  const [showInfo, setShowInfo] = useState(true);

  useEffect(() => {
    if (!media) {
      setMetadata(null);
      return;
    }

    setMetadata(null);
    fetch(
      `/api/metadata?path=${encodeURIComponent(media.path)}&rootPath=${encodeURIComponent(
        rootPath
      )}`
    )
      .then((res) => res.json())
      .then((data) => setMetadata(data))
      .catch(console.error);
  }, [media, rootPath]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrevious();
      if (e.key === "ArrowRight") onNext();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onPrevious, onNext]);

  if (!media) return null;

  const fileUrl = `/api/file?path=${encodeURIComponent(
    media.path
  )}&rootPath=${encodeURIComponent(rootPath)}`;
  const isVideo = media.type === "video";
  const isLivePhoto = media.type === "live-photo";

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between p-4 text-white">
          <h3 className="text-sm font-medium truncate">{media.name}</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="信息"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="关闭"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center relative overflow-hidden">
          <button
            onClick={onPrevious}
            className="absolute left-4 z-10 p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {isVideo || isLivePhoto ? (
            <video
              src={fileUrl}
              controls
              autoPlay
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <img
              src={fileUrl}
              alt={media.name}
              className="max-w-full max-h-full object-contain"
            />
          )}

          <button
            onClick={onNext}
            className="absolute right-4 z-10 p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto flex-shrink-0">
          <div className="p-4 border-b border-gray-200">
            <h4 className="font-medium text-gray-900">照片信息</h4>
          </div>
          <MetadataPanel metadata={metadata} />
        </div>
      )}
    </div>
  );
}
