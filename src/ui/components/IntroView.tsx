// components/IntroView.tsx
import React from "react";

interface IntroViewProps {
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const IntroView: React.FC<IntroViewProps> = ({ onAnalyze, isAnalyzing }) => {
  return (
    <div data-step>
      <h2>Frames &amp; Names – keep them clean! ✨</h2>
      <p>
        <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}>
          Aligno
        </span>{" "}
        is a lightweight companion for keeping frames neat and aligned.
        Designers often place frames without worrying about decimals — until
        those tiny fractions show up in specs.
      </p>

      <ul>
        <li>
          <span className="feature-check">✓</span> Analyze your page to find
          frames with decimal X/Y.
        </li>
        <li>
          <span className="feature-check">✓</span> Preview results with frame
          names &amp; positions.
        </li>
        <li>
          <span className="feature-check">✓</span> Highlight frames directly on
          the canvas.
        </li>
        <li>
          <span className="feature-check">✓</span> Rename frames inline from the
          plugin window.
        </li>
        <li>
          <span className="feature-check">✓</span> Snap all frames to whole
          numbers instantly.
        </li>
      </ul>

      <button
        className="cta"
        onClick={onAnalyze}
        disabled={isAnalyzing}
        aria-label="Analyze page"
      >
        {isAnalyzing ? "Analyzing..." : "Let's Analyze 🚀"}
      </button>
    </div>
  );
};

export default IntroView;
