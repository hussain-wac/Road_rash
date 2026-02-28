import { useAtomValue } from "jotai";
import { speedAtom } from "../store/gameStore";

/**
 * HUD — premium glassmorphism heads-up display.
 *
 * Features:
 *   • Animated speedometer with gradient accent
 *   • Speed bar indicator
 *   • Control hints with keyboard icons
 *   • Game title with glow
 *
 * Reads speedAtom from Jotai — only this component re-renders
 * when speed changes, not the 3D scene.
 */
export default function HUD() {
  const speed = useAtomValue(speedAtom);
  const kmh = Math.round(speed * 3.6);
  const speedPercent = Math.min(kmh / 120, 1); // normalize to 120 km/h max

  return (
    <div
      className="hud-overlay"
      style={{ fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}
    >
      {/* ─── Game Title ─── */}
      <div
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <div
          style={{
            fontSize: "1.5rem",
            fontWeight: 900,
            letterSpacing: "0.08em",
            color: "#fff",
            textShadow:
              "0 0 20px rgba(230,57,70,0.6), 0 2px 10px rgba(0,0,0,0.5)",
          }}
        >
          🏍️ ROAD RASH 3D
        </div>
        <div
          style={{
            fontSize: "0.6rem",
            background: "linear-gradient(135deg, #e63946, #ff6b6b)",
            padding: "2px 8px",
            borderRadius: "4px",
            fontWeight: 700,
            color: "#fff",
            letterSpacing: "0.1em",
          }}
        >
          PROTOTYPE
        </div>
      </div>

      {/* ─── Speed Display ─── */}
      <div
        style={{
          position: "absolute",
          bottom: "1.5rem",
          right: "1.5rem",
          background: "rgba(10, 10, 20, 0.75)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderRadius: "20px",
          padding: "1.2rem 1.8rem",
          color: "white",
          minWidth: "150px",
          textAlign: "center",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow:
            "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Speed number */}
        <div
          style={{
            fontSize: "3rem",
            fontWeight: 800,
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            background:
              kmh > 60
                ? "linear-gradient(135deg, #ff6b6b, #e63946)"
                : "linear-gradient(135deg, #fff, #ccc)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            transition: "all 0.3s ease",
          }}
        >
          {kmh}
        </div>

        {/* Unit label */}
        <div
          style={{
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            opacity: 0.5,
            marginTop: "0.15rem",
            fontWeight: 600,
          }}
        >
          km/h
        </div>

        {/* Speed bar */}
        <div
          style={{
            marginTop: "0.8rem",
            height: "4px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${speedPercent * 100}%`,
              background:
                speedPercent > 0.7
                  ? "linear-gradient(90deg, #ff6b6b, #e63946)"
                  : speedPercent > 0.4
                  ? "linear-gradient(90deg, #ffa726, #ff7043)"
                  : "linear-gradient(90deg, #66bb6a, #43a047)",
              borderRadius: "2px",
              transition: "width 0.15s ease-out, background 0.3s ease",
            }}
          />
        </div>
      </div>

      {/* ─── Controls ─── */}
      <div
        style={{
          position: "absolute",
          bottom: "1.5rem",
          left: "1.5rem",
          background: "rgba(10, 10, 20, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderRadius: "14px",
          padding: "0.8rem 1.2rem",
          color: "rgba(255,255,255,0.6)",
          fontSize: "0.72rem",
          lineHeight: 1.8,
          border: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Key>W</Key>
          <span>Accelerate</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Key>A</Key>
          <Key>D</Key>
          <span>Turn Left / Right</span>
        </div>
      </div>
    </div>
  );
}

/** Styled keyboard key icon */
function Key({ children }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "1.4rem",
        height: "1.4rem",
        padding: "0 0.35rem",
        background: "rgba(255,255,255,0.1)",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: "5px",
        fontSize: "0.65rem",
        fontWeight: 700,
        color: "rgba(255,255,255,0.8)",
        boxShadow: "0 2px 0 rgba(0,0,0,0.3)",
      }}
    >
      {children}
    </span>
  );
}
