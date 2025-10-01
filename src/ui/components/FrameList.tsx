// components/FrameList.tsx
import React from "react";
import FrameItem from "./FrameItem";

interface Frame {
  id: string;
  name: string;
  x: number;
  y: number;
}

interface FrameListProps {
  frames: Frame[];
  onHighlight: (id: string) => void;
  onRename: (id: string, newName: string) => void;
}

const FrameList: React.FC<FrameListProps> = ({
  frames,
  onHighlight,
  onRename,
}) => {
  return (
    <div className="frame-list">
      {frames.map((frame) => (
        <FrameItem
          key={frame.id}
          frame={frame}
          onHighlight={onHighlight}
          onRename={onRename}
        />
      ))}
    </div>
  );
};

export default FrameList;
