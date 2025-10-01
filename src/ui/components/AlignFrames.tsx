import { useEffect, useState } from "react";

type Frame = {
  id: string;
  name: string;
  x: number;
  y: number;
};

export default function AlignFrames() {
  const [step, setStep] = useState<"intro" | "results">("intro");
  const [frames, setFrames] = useState<Frame[]>([]);
  const [loading, setLoading] = useState(false);
  const [snapping, setSnapping] = useState(false);

  // Handle plugin messages
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage;
      if (!msg?.type) return;

      if (msg.type === "analysis-results") {
        setLoading(false);
        setFrames(Array.isArray(msg.frames) ? msg.frames : []);
        setStep("results");
        setSnapping(false);
      } else if (msg.type === "error") {
        setLoading(false);
        alert("Aligno error: " + (msg.message || "unknown error"));
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const analyze = () => {
    setLoading(true);
    parent.postMessage({ pluginMessage: { type: "analyze-frames" } }, "*");
  };

  const snapAll = () => {
    if (!frames.length) return;
    setSnapping(true);
    const ids = frames.map((f) => f.id);
    parent.postMessage({ pluginMessage: { type: "snap-frames", ids } }, "*");
  };

  const renameFrame = (id: string, newName: string) => {
    parent.postMessage(
      { pluginMessage: { type: "rename-frame", id, newName } },
      "*"
    );
  };

  const highlightFrame = (id: string) => {
    parent.postMessage({ pluginMessage: { type: "highlight-frame", id } }, "*");
  };

  return (
    <div className="h-screen bg-gray-50 text-gray-800 font-[Lora]">
      {/* Topbar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200">
        <div className="w-3 h-3 rounded bg-purple-500 shadow-[0_0_0_2px_rgba(147,51,234,0.06)]" />
        <div className="font-[Poppins] font-semibold text-sm">Aligno</div>
      </div>

      {/* Main container */}
      <div className="p-4 h-[calc(100%-48px)] overflow-auto">
        {step === "intro" && (
          <div>
            <h2 className="font-[Lora] text-xl mb-2">
              Frames &amp; Names – keep them clean! ✨
            </h2>
            <p className="text-sm leading-relaxed mb-3">
              <span className="font-[Poppins] font-medium">Aligno</span> is a
              lightweight companion for keeping frames neat and aligned.
              Designers often place frames without worrying about decimals —
              until those tiny fractions show up in specs.
            </p>

            <ul className="list-disc pl-5 space-y-2 text-sm">
              <li className="flex gap-2 items-center">
                <span className="w-4 h-4 flex items-center justify-center text-purple-600 text-xs rounded bg-gradient-to-b from-purple-50 to-purple-100">
                  ✓
                </span>
                Analyze your page to find frames with decimal X/Y.
              </li>
              <li className="flex gap-2 items-center">
                <span className="w-4 h-4 flex items-center justify-center text-purple-600 text-xs rounded bg-gradient-to-b from-purple-50 to-purple-100">
                  ✓
                </span>
                Preview results with frame names & positions.
              </li>
              <li className="flex gap-2 items-center">
                <span className="w-4 h-4 flex items-center justify-center text-purple-600 text-xs rounded bg-gradient-to-b from-purple-50 to-purple-100">
                  ✓
                </span>
                Highlight frames directly on the canvas.
              </li>
              <li className="flex gap-2 items-center">
                <span className="w-4 h-4 flex items-center justify-center text-purple-600 text-xs rounded bg-gradient-to-b from-purple-50 to-purple-100">
                  ✓
                </span>
                Rename frames inline from the plugin window.
              </li>
              <li className="flex gap-2 items-center">
                <span className="w-4 h-4 flex items-center justify-center text-purple-600 text-xs rounded bg-gradient-to-b from-purple-50 to-purple-100">
                  ✓
                </span>
                Snap all frames to whole numbers instantly.
              </li>
            </ul>

            <button
              onClick={analyze}
              disabled={loading}
              className="sticky bottom-3 w-[calc(100%-32px)] mx-auto mt-5 block rounded-xl bg-purple-700 text-white font-[Poppins] font-semibold text-sm py-3 px-4 shadow-md disabled:opacity-60"
            >
              {loading ? "Analyzing..." : "Let’s Analyze 🚀"}
            </button>
          </div>
        )}

        {step === "results" && (
          <div>
            <div>
              <div className="font-[Lora] text-lg mb-1">
                {frames.length > 0
                  ? `${frames.length} frame${
                      frames.length === 1 ? "" : "s"
                    } found out of shape!`
                  : "All frames are aligned 🎉"}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                {frames.length > 0
                  ? "Let's fix them."
                  : "Your canvas looks clean. Re-run analyze if you changed anything."}
              </div>
            </div>

            {frames.length === 0 ? (
              <div className="p-6 bg-white border border-gray-200 rounded-lg text-center text-gray-500">
                <div className="text-base mb-2">
                  ✅ No misaligned frames found
                </div>
                <button
                  onClick={analyze}
                  className="px-3 py-2 rounded-md bg-gray-100 border text-sm"
                >
                  Re-analyze
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {frames.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 bg-white border border-gray-200 p-2 rounded-md"
                  >
                    <div className="flex-1">
                      <input
                        className="w-full border rounded-md px-2 py-1 text-sm"
                        defaultValue={f.name}
                        onBlur={(e) =>
                          renameFrame(f.id, e.currentTarget.value.trim())
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          }
                        }}
                      />
                    </div>
                    <div className="w-20 text-center text-sm text-gray-500">
                      {f.x.toFixed(2)}
                    </div>
                    <div className="w-20 text-center text-sm text-gray-500">
                      {f.y.toFixed(2)}
                    </div>
                    <button
                      onClick={() => highlightFrame(f.id)}
                      className="text-purple-600 text-lg px-2"
                      title="Highlight frame"
                    >
                      🔍
                    </button>
                  </div>
                ))}
              </div>
            )}

            {frames.length > 0 && (
              <button
                onClick={snapAll}
                disabled={snapping}
                className="sticky bottom-3 w-[calc(100%-32px)] mx-auto mt-5 block rounded-xl bg-purple-700 text-white font-[Poppins] font-semibold text-sm py-3 px-4 shadow-md disabled:opacity-60"
              >
                {snapping ? "Snapping..." : "Snap ’em all 🪄"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
