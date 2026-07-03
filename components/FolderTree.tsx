"use client";

import { useState } from "react";
import type { FolderNode } from "@/types";

interface FolderTreeProps {
  nodes: FolderNode[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
}

function FolderItem({
  node,
  selectedPath,
  onSelect,
  level,
}: {
  node: FolderNode;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  level: number;
}) {
  const [expanded, setExpanded] = useState(level < 1);
  const hasChildren = node.children.length > 0;
  const isSelected = node.path === selectedPath;

  return (
    <div>
      <button
        onClick={() => {
          onSelect(node.path);
          if (hasChildren) setExpanded(!expanded);
        }}
        className={`w-full flex items-center gap-1 px-2 py-1.5 text-left text-sm hover:bg-gray-100 transition-colors ${
          isSelected ? "bg-blue-50 text-blue-700" : "text-gray-700"
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
      >
        {hasChildren && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600"
          >
            {expanded ? "▼" : "▶"}
          </span>
        )}
        {!hasChildren && <span className="w-4" />}
        <svg
          className="w-4 h-4 flex-shrink-0 text-yellow-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
        </svg>
        <span className="truncate">{node.name}</span>
      </button>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <FolderItem
              key={child.path}
              node={child}
              selectedPath={selectedPath}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FolderTree({
  nodes,
  selectedPath,
  onSelect,
}: FolderTreeProps) {
  if (nodes.length === 0) return null;

  return (
    <div className="overflow-y-auto flex-1">
      {nodes.map((node) => (
        <FolderItem
          key={node.path}
          node={node}
          selectedPath={selectedPath}
          onSelect={onSelect}
          level={0}
        />
      ))}
    </div>
  );
}
