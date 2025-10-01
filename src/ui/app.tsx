// App.tsx
import React, { useState, useEffect } from "react";
import { NetworkMessages } from "@common/network/messages";
import IntroView from "./components/IntroView";
import ResultsView from "./components/ResultsView";
import "./App.css";

interface Frame {
  id: string;
  name: string;
  x: number;
  y: number;
}

const App: React.FC = () => {
  const [view, setView] = useState<"intro" | "results">("intro");
  const [frames, setFrames] = useState<Frame[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);

  useEffect(() => {
    // Listen for messages from plugin side
    (NetworkMessages as any).ANALYSIS_RESULTS?.onReceive(
      (data: { frames?: Frame[] }) => {
        setFrames(data?.frames || []);
        setView("results");
        setIsAnalyzing(false);
        setIsSnapping(false);
      }
    );

    (NetworkMessages as any).ERROR?.onReceive?.(
      (data: { message?: string }) => {
        alert(`Aligno error: ${data?.message || "unknown error"}`);
        setIsAnalyzing(false);
        setIsSnapping(false);
      }
    );

    (NetworkMessages as any).HELLO_UI?.onReceive?.(
      (data: { text?: string }) => {
        console.log("Plugin says:", data?.text);
      }
    );
  }, []);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    (NetworkMessages as any).ANALYZE_FRAMES?.send?.({});
  };

  const handleSnap = () => {
    if (frames.length === 0) return;
    setIsSnapping(true);
    const ids = frames.map((f) => f.id);
    (NetworkMessages as any).SNAP_FRAMES?.send?.({ ids });
  };

  const handleHighlight = (id: string) => {
    (NetworkMessages as any).HIGHLIGHT_FRAME?.send?.({ id });
  };

  const handleRename = (id: string, newName: string) => {
    (NetworkMessages as any).RENAME_FRAME?.send?.({ id, newName });
  };

  const handleClose = () => {
    (NetworkMessages as any).CLOSE_PLUGIN?.send?.({});
  };

  return (
    <div className="app">
      <Topbar />
      <div className="container">
        {view === "intro" ? (
          <IntroView onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
        ) : (
          <ResultsView
            frames={frames}
            onSnap={handleSnap}
            onHighlight={handleHighlight}
            onRename={handleRename}
            onReAnalyze={handleAnalyze}
            isSnapping={isSnapping}
          />
        )}
      </div>
    </div>
  );
};

const Topbar: React.FC = () => (
  <div className="topbar">
    <div className="dot" aria-hidden="true" />
    <div className="title">Aligno</div>
  </div>
);

export default App;
