// components/ResultsView.tsx
import React from "react";
import FrameList from "./FrameList";

interface Frame {
  id: string;
  name: string;
  x: number;
  y: number;
}

interface ResultsViewProps {
  frames: Frame[];
  onSnap: () => void;
  onHighlight: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onReAnalyze: () => void;
  isSnapping: boolean;
}

const ResultsView: React.FC<ResultsViewProps> = ({
  frames,
  onSnap,
  onHighlight,
  onRename,
  onReAnalyze,
  isSnapping,
}) => {
  const hasFrames = frames.length > 0;

  return (
    <div data-step>
      <div>
        <div className="results-header">
          {hasFrames
            ? `${frames.length} frame${
                frames.length === 1 ? "" : "s"
              } found out of shape!`
            : "All frames are aligned 🎉"}
        </div>
        {hasFrames && <div className="results-sub">Let's fix them.</div>}
      </div>

      {hasFrames ? (
        <>
          <FrameList
            frames={frames}
            onHighlight={onHighlight}
            onRename={onRename}
          />
          <div style={{ marginTop: "12px" }}>
            <button className="cta" onClick={onSnap} disabled={isSnapping}>
              {isSnapping ? "Snapping..." : "Snap 'em all 🪄"}
            </button>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div style={{ fontSize: "14px", marginBottom: "8px" }}>
            ✅ No misaligned frames found
          </div>
          <div className="muted" style={{ marginBottom: "12px" }}>
            Your canvas looks clean. Re-run analyze if you changed anything.
          </div>
          <button className="small-btn" onClick={onReAnalyze}>
            Re-analyze
          </button>
        </div>
      )}
    </div>
  );
};

export default ResultsView;
