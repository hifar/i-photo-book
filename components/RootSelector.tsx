"use client";

import { useState, useEffect } from "react";

interface RootSelectorProps {
  onRootChange: (rootPath: string) => void;
}

export default function RootSelector({ onRootChange }: RootSelectorProps) {
  const [rootPath, setRootPath] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("photoRootPath");
    if (saved) {
      setRootPath(saved);
      onRootChange(saved);
    }
  }, [onRootChange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rootPath.trim()) {
      localStorage.setItem("photoRootPath", rootPath.trim());
      onRootChange(rootPath.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-b border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        照片根文件夹
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={rootPath}
          onChange={(e) => setRootPath(e.target.value)}
          placeholder="例如：C:\\Users\\YourName\\Pictures\\iPhone"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
        >
          加载
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        输入 iPhone/iCloud 照片下载到的本地文件夹路径
      </p>
    </form>
  );
}
