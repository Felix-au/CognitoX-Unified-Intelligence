"use client";

import { useEffect, useRef, useState } from "react";

// Easily customizable animation parameters
const CONFIG = {
  innerSize: 8,                  // Default size of inner dot
  outerSize: 32,                 // Default size of outer ring
  lerpFactor: 0.16,              // Easing trail factor (lower = slower/smoother)
  snapAttraction: 0.28,          // Elastic pull towards the mouse when snapped (0.0 to 1.0)
  clickScaleInner: 0.45,         // Scale factor of inner dot on mouse click
  clickScaleOuter: 0.78,         // Scale factor of outer ring on mouse click
  rippleDuration: 350,           // Duration of click ripple animation in ms
};

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export default function CustomCursor() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [cursorType, setCursorType] = useState<"default" | "pointer" | "grab" | "grabbing" | "loading">("default");
  
  // Refs to control positions directly in DOM (bypasses React state rendering for 60fps performance)
  const outerContainerRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<HTMLDivElement>(null);
  const innerContainerRef = useRef<HTMLDivElement>(null);
  const innerDotRef = useRef<HTMLDivElement>(null);

  // Position coordinates tracking
  const mouseRef = useRef({ x: 0, y: 0 });
  const innerRef = useRef({ x: 0, y: 0 });
  const outerRef = useRef({ x: 0, y: 0 });
  
  // Snapping and Hovering Target Element tracking
  const hoveredElementRef = useRef<HTMLElement | null>(null);
  const elementRectRef = useRef<DOMRect | null>(null);
  
  // Boolean state tracking (refs used inside requestAnimationFrame to prevent stale closures)
  const isHiddenRef = useRef(true);
  const isTextInputRef = useRef(false);
  const isMouseDownRef = useRef(false);
  const isTouchDeviceRef = useRef(false);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    // 1. Accessibility check: Prefers-reduced-motion
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotionRef.current = motionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    // 2. Touch detection fallback (hides custom cursor on mobile)
    const touchQuery = window.matchMedia("(pointer: coarse)");
    isTouchDeviceRef.current = touchQuery.matches || ("ontouchstart" in window);
    const handleTouchChange = (e: MediaQueryListEvent) => {
      isTouchDeviceRef.current = e.matches;
    };
    touchQuery.addEventListener("change", handleTouchChange);

    if (isTouchDeviceRef.current || prefersReducedMotionRef.current) {
      return () => {
        motionQuery.removeEventListener("change", handleMotionChange);
        touchQuery.removeEventListener("change", handleTouchChange);
      };
    }

    // Hide native cursor class on mount
    document.documentElement.classList.add("custom-cursor-active");

    // Track mouse position globally
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      
      if (isHiddenRef.current) {
        isHiddenRef.current = false;
        updateVisibility();
      }
    };

    // Track click state
    const handleMouseDown = () => {
      isMouseDownRef.current = true;
      if (innerDotRef.current) {
        innerDotRef.current.style.transform = `scale(${CONFIG.clickScaleInner})`;
      }
      if (outerRingRef.current && !hoveredElementRef.current) {
        outerRingRef.current.style.transform = `scale(${CONFIG.clickScaleOuter})`;
      }

      // Add click ripple element
      const newRipple: Ripple = {
        id: Date.now(),
        x: mouseRef.current.x,
        y: mouseRef.current.y,
      };
      setRipples((prev) => [...prev, newRipple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
      }, CONFIG.rippleDuration);
    };

    const handleMouseUp = () => {
      isMouseDownRef.current = false;
      if (innerDotRef.current) {
        innerDotRef.current.style.transform = "scale(1)";
      }
      if (outerRingRef.current) {
        outerRingRef.current.style.transform = "scale(1)";
      }
    };

    // Track when mouse leaves the window boundaries
    const handleMouseLeaveWindow = () => {
      isHiddenRef.current = true;
      updateVisibility();
    };

    const handleMouseEnterWindow = () => {
      isHiddenRef.current = false;
      updateVisibility();
    };

    // Event delegation on hover: Detect interactive and text input elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      // Detect if user is hovering over text fields
      const isText = target.matches('input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea, [contenteditable], [contenteditable] *');
      const hasTextCursor = window.getComputedStyle(target).cursor === "text";

      if (isText || hasTextCursor) {
        isTextInputRef.current = true;
        updateVisibility();
        return;
      } else if (isTextInputRef.current) {
        isTextInputRef.current = false;
        updateVisibility();
      }

      // Check grabs / grabbing dragging cursor states
      const cursorStyle = window.getComputedStyle(target).cursor;
      if (cursorStyle === "grab" || target.closest(".grab")) {
        setCursorType("grab");
      } else if (cursorStyle === "grabbing" || target.closest(".grabbing")) {
        setCursorType("grabbing");
      } else if (cursorStyle === "wait" || target.closest(".loading-state")) {
        setCursorType("loading");
      } else {
        setCursorType("default");
      }

      // Search for nearest interactive element in parent hierarchy
      const interactiveEl = target.closest<HTMLElement>(
        'a, button, [role="button"], input[type="submit"], select, .shortcut-card, .file-chip, .btn-primary, .btn-secondary, .btn-toolbar, .mode-toggle button, .brand-logo, .tab-btn, .file-chip-remove'
      );

      if (interactiveEl) {
        setCursorType("pointer");
        
        // Only trigger snapping calculations for relatively small icons/buttons
        const rect = interactiveEl.getBoundingClientRect();
        const isSmall = rect.width <= 120 && rect.height <= 80;

        if (isSmall) {
          hoveredElementRef.current = interactiveEl;
          elementRectRef.current = rect;
          
          if (outerRingRef.current) {
            outerRingRef.current.style.width = `${rect.width + 10}px`;
            outerRingRef.current.style.height = `${rect.height + 10}px`;
            outerRingRef.current.style.borderRadius = window.getComputedStyle(interactiveEl).borderRadius || "8px";
            outerRingRef.current.style.backgroundColor = "var(--sidebar-active-bg)";
            outerRingRef.current.style.borderColor = "var(--border-focus)";
          }
        } else {
          // Large interactive element: just enlarge ring on pointer instead of wrapping bounds
          hoveredElementRef.current = null;
          elementRectRef.current = null;
          resetOuterRingVisual();
          if (outerRingRef.current) {
            outerRingRef.current.style.width = "52px";
            outerRingRef.current.style.height = "52px";
            outerRingRef.current.style.backgroundColor = "rgba(99, 102, 241, 0.04)";
          }
        }
      } else {
        hoveredElementRef.current = null;
        elementRectRef.current = null;
        resetOuterRingVisual();
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const leavingTextInput = target.matches('input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea, [contenteditable], [contenteditable] *');
      if (leavingTextInput) {
        isTextInputRef.current = false;
        updateVisibility();
      }
    };

    const resetOuterRingVisual = () => {
      if (outerRingRef.current) {
        outerRingRef.current.style.width = `${CONFIG.outerSize}px`;
        outerRingRef.current.style.height = `${CONFIG.outerSize}px`;
        outerRingRef.current.style.borderRadius = "50%";
        outerRingRef.current.style.backgroundColor = "transparent";
        outerRingRef.current.style.borderColor = "var(--accent-secondary)";
      }
    };

    const updateVisibility = () => {
      const outerOpacity = (isHiddenRef.current || isTextInputRef.current) ? "0" : "1";
      const innerOpacity = isHiddenRef.current ? "0" : "1"; // Keep inner dot visible unless mouse leaves window completely

      if (outerContainerRef.current) {
        outerContainerRef.current.style.opacity = outerOpacity;
      }
      if (innerContainerRef.current) {
        innerContainerRef.current.style.opacity = innerOpacity;
      }
    };

    // Dynamic snapping center updates when user scrolls
    const handleScroll = () => {
      if (hoveredElementRef.current) {
        elementRectRef.current = hoveredElementRef.current.getBoundingClientRect();
      }
    };

    // Register mouse hooks
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeaveWindow, { passive: true });
    document.addEventListener("mouseenter", handleMouseEnterWindow, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("mouseout", handleMouseOut, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    // 60 FPS requestAnimationFrame Easing Loop
    let animationFrameId: number;

    const renderLoop = () => {
      // 1. Render Inner Dot (high responsiveness / 1:1 feel)
      innerRef.current.x += (mouseRef.current.x - innerRef.current.x) * 0.75;
      innerRef.current.y += (mouseRef.current.y - innerRef.current.y) * 0.75;

      if (innerContainerRef.current) {
        // Shift position by half innerSize to keep centered
        const offsetX = CONFIG.innerSize / 2;
        const offsetY = CONFIG.innerSize / 2;
        innerContainerRef.current.style.transform = `translate3d(${innerRef.current.x - offsetX}px, ${innerRef.current.y - offsetY}px, 0)`;
      }

      // 2. Render Outer Ring (smooth lerp, snap/magnetic attraction when hovering items)
      let targetX = mouseRef.current.x;
      let targetY = mouseRef.current.y;
      let currentW = CONFIG.outerSize;
      let currentH = CONFIG.outerSize;

      if (hoveredElementRef.current && elementRectRef.current) {
        const rect = elementRectRef.current;
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        currentW = rect.width + 10;
        currentH = rect.height + 10;

        // Snapped state target coordinates pull dynamically towards mouse position (elastic magnetic effect)
        targetX = centerX + (mouseRef.current.x - centerX) * CONFIG.snapAttraction;
        targetY = centerY + (mouseRef.current.y - centerY) * CONFIG.snapAttraction;
      }

      outerRef.current.x += (targetX - outerRef.current.x) * CONFIG.lerpFactor;
      outerRef.current.y += (targetY - outerRef.current.y) * CONFIG.lerpFactor;

      if (outerContainerRef.current) {
        // Shift position by half width and height to keep centered on targets
        const offsetX = (hoveredElementRef.current ? currentW : CONFIG.outerSize) / 2;
        const offsetY = (hoveredElementRef.current ? currentH : CONFIG.outerSize) / 2;
        outerContainerRef.current.style.transform = `translate3d(${outerRef.current.x - offsetX}px, ${outerRef.current.y - offsetY}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeaveWindow);
      document.removeEventListener("mouseenter", handleMouseEnterWindow);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(animationFrameId);
      motionQuery.removeEventListener("change", handleMotionChange);
      touchQuery.removeEventListener("change", handleTouchChange);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, []);

  // Return null if touch device or prefers-reduced-motion is active (automatic fallback to native browser cursor)
  if (typeof window !== "undefined" && (isTouchDeviceRef.current || prefersReducedMotionRef.current)) {
    return null;
  }

  return (
    <>
      {/* Outer Snapping Ring */}
      <div
        ref={outerContainerRef}
        className="custom-cursor-container outer-container"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          pointerEvents: "none",
          zIndex: 999999,
          willChange: "transform",
          opacity: 0,
          transition: "opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div
          ref={outerRingRef}
          className={`outer-ring-visual ${cursorType}`}
          style={{
            width: CONFIG.outerSize,
            height: CONFIG.outerSize,
            borderRadius: "50%",
            border: "1px solid var(--accent-secondary)",
            transition: "width 0.22s cubic-bezier(0.25, 1, 0.5, 1), height 0.22s cubic-bezier(0.25, 1, 0.5, 1), border-radius 0.22s, background-color 0.22s, border-color 0.22s, transform 0.15s cubic-bezier(0.25, 1, 0.5, 1)",
            boxShadow: "0 0 10px rgba(99, 102, 241, 0.12)",
          }}
        />
      </div>

      {/* Inner Core Dot */}
      <div
        ref={innerContainerRef}
        className="custom-cursor-container inner-container"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          pointerEvents: "none",
          zIndex: 999999,
          willChange: "transform",
          opacity: 0,
          transition: "opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div
          ref={innerDotRef}
          className={`inner-dot-visual ${cursorType}`}
          style={{
            width: CONFIG.innerSize,
            height: CONFIG.innerSize,
            borderRadius: "50%",
            backgroundColor: "var(--accent-primary)",
            transition: "transform 0.18s cubic-bezier(0.25, 1, 0.5, 1), background-color 0.22s",
            boxShadow: "0 0 6px var(--accent-primary)",
          }}
        />
      </div>

      {/* Click Ripple Overlay */}
      {ripples.map((ripple) => (
        <div
          key={ripple.id}
          className="cursor-ripple-effect"
          style={{
            position: "fixed",
            left: ripple.x,
            top: ripple.y,
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: "1.5px solid var(--accent-primary)",
            pointerEvents: "none",
            zIndex: 999998,
            transform: "translate(-50%, -50%)",
            animation: `ripple-expand ${CONFIG.rippleDuration}ms cubic-bezier(0.1, 0.8, 0.3, 1) forwards`,
          }}
        />
      ))}

      <style jsx global>{`
        /* Global rules to hide default browser cursor when custom cursor is active */
        @media (pointer: fine) {
          html.custom-cursor-active,
          html.custom-cursor-active body,
          html.custom-cursor-active a,
          html.custom-cursor-active button,
          html.custom-cursor-active [role="button"],
          html.custom-cursor-active select,
          html.custom-cursor-active label,
          html.custom-cursor-active input[type="submit"],
          html.custom-cursor-active .shortcut-card {
            cursor: none !important;
          }
          
          /* Preserve default text I-beam for typing inputs */
          html.custom-cursor-active input[type="text"],
          html.custom-cursor-active input[type="email"],
          html.custom-cursor-active input[type="password"],
          html.custom-cursor-active input[type="search"],
          html.custom-cursor-active textarea,
          html.custom-cursor-active [contenteditable] {
            cursor: text !important;
          }
        }

        /* Ripple Keyframes */
        @keyframes ripple-expand {
          0% {
            transform: translate(-50%, -50%) scale(0.4);
            opacity: 0.8;
          }
          100% {
            transform: translate(-50%, -50%) scale(4.8);
            opacity: 0;
          }
        }

        /* Loading / Grabbing cursor variants */
        .outer-ring-visual.loading {
          border-style: dashed !important;
          border-color: var(--accent-primary) !important;
          animation: cursor-loading-spin 1.8s linear infinite;
        }

        @keyframes cursor-loading-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .inner-dot-visual.grab {
          background-color: var(--accent-secondary) !important;
          box-shadow: 0 0 6px var(--accent-secondary) !important;
          transform: scale(0.85);
        }

        .inner-dot-visual.grabbing {
          background-color: var(--accent-danger) !important;
          box-shadow: 0 0 6px var(--accent-danger) !important;
          transform: scale(0.68);
        }
      `}</style>
    </>
  );
}
