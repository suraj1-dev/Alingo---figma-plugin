// components/FrameItem.tsx
import React, { useState, useRef } from "react";

interface Frame {
  id: string;
  name: string;
  x: number;
  y: number;
}

interface FrameItemProps {
  frame: Frame;
  onHighlight: (id: string) => void;
  onRename: (id: string, newName: string) => void;
}

const FrameItem: React.FC<FrameItemProps> = ({
  frame,
  onHighlight,
  onRename,
}) => {
  const [name, setName] = useState(frame.name);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleBlur = () => {
    const trimmedName = name.trim();
    if (trimmedName !== frame.name) {
      onRename(frame.id, trimmedName);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      inputRef.current?.blur();
    }
  };

  return (
    <div className="frame-item">
      <div className="frame-name">
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          title="Double-click to edit name. Press Enter or click outside to save."
        />
      </div>
      <div className="coord">{frame.x.toFixed(2)}</div>
      <div className="coord">{frame.y.toFixed(2)}</div>
      <button
        className="icon-btn"
        onClick={() => onHighlight(frame.id)}
        title="Highlight frame on canvas"
      >
        🔍
      </button>
    </div>
  );
};

export default FrameItem;
