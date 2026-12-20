import React, { useState, useEffect, useRef } from "react";
import { Rate, Collapse, Tag } from "antd";
import {
  StarFilled,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  CustomerServiceOutlined,
  CheckCircleOutlined,
  TagOutlined,
  ArrowRightOutlined,
  InstagramOutlined,
  LeftOutlined,
  RightOutlined,
  GiftOutlined,
  CrownOutlined,
  CopyOutlined,
  CheckOutlined,
} from "@ant-design/icons";

import HeroSlider from "../components/HeroSlider";
import ProductCard from "../components/ProductCard";
import LuxuryLoader from "../components/LuxuryLoader";
import RibbonGlow from "../components/RibbonGlow";
import HoverFaqAccordion from "../components/HoverFaqAccordion";
import Snowfall from "../components/Snowfall";
import { getSiteContent } from "../services/siteContent";

const GALLERY_ROW_1 = [
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
];

const GALLERY_ROW_2 = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=800&q=80",
];

// 3D Elastic Card Component with Mouse Tilt, Spring Bounce & Glare (Divi Motion Elastic Cards)
const ElasticCard = ({ children, className = "", style = {} }) => {
  const [tilt, setTilt] = useState({
    x: 0,
    y: 0,
    glareX: 50,
    glareY: 50,
    isHovered: false,
  });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const x = px - 0.5;
    const y = py - 0.5;

    setTilt({
      x: -y * 8, // Max 8 degree tilt on X axis
      y: x * 8, // Max 8 degree tilt on Y axis
      glareX: px * 100,
      glareY: py * 100,
      isHovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glareX: 50, glareY: 50, isHovered: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative will-change-transform overflow-hidden cursor-pointer ${className}`}
      style={{
        ...style,
        transform: tilt.isHovered
          ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.025, 1.025, 1.025) translateY(-6px)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1) translateY(0px)",
        transition: tilt.isHovered
          ? "transform 0.08s ease-out, box-shadow 0.2s ease-out"
          : "transform 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease-out",
        boxShadow: tilt.isHovered
          ? "0 25px 45px -12px rgba(0, 0, 0, 0.18), 0 0 20px rgba(53, 211, 255, 0.12)"
          : "0 10px 30px -10px rgba(0, 0, 0, 0.05)",
      }}
    >
      {/* 3D Elastic Glare Lighting Layer */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
        style={{
          opacity: tilt.isHovered ? 0.35 : 0,
          background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 65%)`,
        }}
      />
      {children}
    </div>
  );
};

// Elastic Overlapping Card Stack with Fanning/Spread Hover Interaction (Divi Motion Elastic Card Demo 03)
const ElasticCardStack = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const stackImages = [
    {
      id: 1,
      src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80",
      title: "MULBERRY SILK",
      subtitle: "PARISIAN TAILORING",
    },
    {
      id: 2,
      src: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80",
      title: "HEAVYWEIGHT COTTON",
      subtitle: "280 GSM STREETWEAR",
    },
    {
      id: 3,
      src: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80",
      title: "GOODYEAR DERBY",
      subtitle: "CALFSKIN FOOTWEAR",
    },
  ];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -y * 10, y: x * 10 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-[300px] sm:w-[380px] h-[360px] sm:h-[440px] flex items-center justify-center cursor-pointer py-4"
    >
      {stackImages.map((img, idx) => {
        let transformStyle = "";
        if (isHovered) {
          if (idx === 0) {
            transformStyle = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y - 12}deg) translateX(-110px) translateY(-10px) rotate(-8deg) scale(1.08)`;
          } else if (idx === 1) {
            transformStyle = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateX(0px) translateY(-20px) rotate(0deg) scale(1.15)`;
          } else {
            transformStyle = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y + 12}deg) translateX(110px) translateY(-10px) rotate(8deg) scale(1.08)`;
          }
        } else {
          if (idx === 0) {
            transformStyle =
              "perspective(1000px) translateX(-45px) translateY(10px) rotate(-6deg) scale(0.95)";
          } else if (idx === 1) {
            transformStyle =
              "perspective(1000px) translateX(0px) translateY(0px) rotate(0deg) scale(1)";
          } else {
            transformStyle =
              "perspective(1000px) translateX(45px) translateY(-10px) rotate(6deg) scale(0.95)";
          }
        }

        return (
          <div
            key={img.id}
            className="absolute w-[180px] sm:w-[220px] h-[250px] sm:h-[300px] rounded-[32px] overflow-hidden border-2 border-neutral-700/80 shadow-2xl transition-all duration-500 will-change-transform group/card bg-neutral-900"
            style={{
              transform: transformStyle,
              zIndex: idx === 1 ? 30 : idx === 2 ? 20 : 10,
              transition: isHovered
                ? "transform 0.12s ease-out, box-shadow 0.2s ease-out"
                : "transform 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
              boxShadow: isHovered
                ? "0 30px 60px -15px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 255, 255, 0.1)"
                : "0 15px 35px -10px rgba(0, 0, 0, 0.4)",
            }}
          >
            <img
              src={img.src}
              alt={img.title}
              className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end">
              <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                {img.subtitle}
              </span>
              <h4 className="text-xs sm:text-sm font-bold font-serif text-white uppercase tracking-wider">
                {img.title}
              </h4>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// 3D Round Carousel Component (Originkit) - Optimized Without High-CPU Auto-Loop
const RoundCarousel = ({
  images = [],
  imageWidth = 260,
  imageHeight = 320,
  spacing = 2.5,
  drag = true,
  sensitivity = 4.5,
  tilt = -6,
  perspective = 2500,
  cornerRadius = 24,
  innerDim = 3.5,
  background = "#000000",
  style = {},
}) => {
  const defaultImages = [
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  ];

  const items = images.length > 0 ? images : defaultImages;
  const count = items.length;

  const ringRef = useRef(null);
  const rafRef = useRef(0);
  const rotYRef = useRef(0);
  const velRef = useRef(0);
  const dragRef = useRef({ active: false, x: 0 });
  const [isGrabbing, setIsGrabbing] = useState(false);

  const angle = 360 / count;
  const factor = 1 + spacing * 0.15;
  const radius = (imageWidth * factor) / (2 * Math.tan(Math.PI / count));
  const radiusPx = cornerRadius;

  const applyTransform = () => {
    if (ringRef.current) {
      ringRef.current.style.transform = `translateZ(${-radius}px) rotateY(${rotYRef.current}deg)`;
    }
  };

  // Initial stationary layout (No auto loop = 0% background CPU / GPU load)
  useEffect(() => {
    applyTransform();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [radius, count]);

  // Smooth coasting friction loop after drag release
  const startMomentumLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!dragRef.current.active) {
        if (Math.abs(velRef.current) > 0.08) {
          rotYRef.current += velRef.current * dt;
          velRef.current *= 0.92; // smooth friction decay
          applyTransform();
          rafRef.current = requestAnimationFrame(loop);
          return;
        } else {
          velRef.current = 0;
          applyTransform();
          rafRef.current = 0;
          return; // STOPS COMPLETELY WHEN STILL: 0% CPU
        }
      } else {
        applyTransform();
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  // Smooth step rotate via buttons
  const rotateStep = (direction) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const step = direction === "left" ? angle : -angle;
    const startRot = rotYRef.current;
    const targetRot = startRot + step;
    const duration = 380; // ms
    let startTime = null;

    const anim = (now) => {
      if (!startTime) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      rotYRef.current = startRot + step * ease;
      applyTransform();

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(anim);
      } else {
        rotYRef.current = targetRot;
        applyTransform();
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(anim);
  };

  const onPointerDown = (e) => {
    if (!drag) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, x: e.clientX };
    velRef.current = 0;
    setIsGrabbing(true);
    startMomentumLoop();
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    d.x = e.clientX;
    const k = 0.25 * sensitivity;
    rotYRef.current += dx * k;
    velRef.current = dx * k * 60;
    applyTransform();
  };

  const onPointerUp = (e) => {
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch (_) {}
    dragRef.current.active = false;
    setIsGrabbing(false);
  };

  const faceBase = {
    position: "absolute",
    inset: 0,
    borderRadius: radiusPx,
    overflow: "hidden",
    backfaceVisibility: "hidden",
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div
        style={{
          ...style,
          width: "100%",
          height: "460px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background,
          perspective: `${perspective}px`,
          cursor: drag ? (isGrabbing ? "grabbing" : "grab") : "default",
          touchAction: "none",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt}deg)`,
          }}
        >
          <div
            ref={ringRef}
            style={{
              position: "relative",
              width: imageWidth,
              height: imageHeight,
              transformStyle: "preserve-3d",
            }}
          >
            {items.map((img, i) => {
              const src = typeof img === "string" ? img : img?.src;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `rotateY(${i * angle}deg) translateZ(${radius}px)`,
                    transformStyle: "preserve-3d",
                  }}
                >
                  <div
                    style={{
                      ...faceBase,
                      backgroundColor: src ? "transparent" : "#222",
                      backgroundImage: src ? `url(${src})` : undefined,
                      boxShadow:
                        "0 20px 50px rgba(0,0,0,0.7), 0 0 25px rgba(245,158,11,0.25)",
                      border: "1px solid rgba(255,255,255,0.18)",
                    }}
                  />
                  <div
                    style={{
                      ...faceBase,
                      transform: "rotateY(180deg)",
                      backgroundColor: src ? "transparent" : "#181818",
                      backgroundImage: src ? `url(${src})` : undefined,
                      filter: `brightness(${innerDim / 10})`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Manual Navigation Controls (Clean Left & Right Arrows) */}
      <div className="flex items-center justify-center gap-3 mt-3 relative z-20">
        <button
          type="button"
          onClick={() => rotateStep("left")}
          className="w-10 h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700/80 flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-md"
          title="Rotate Left"
        >
          <LeftOutlined className="text-xs" />
        </button>

        <span className="text-[10px] font-mono tracking-widest uppercase text-neutral-500 px-2">
          DRAG OR CLICK TO EXPLORE
        </span>

        <button
          type="button"
          onClick={() => rotateStep("right")}
          className="w-10 h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700/80 flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-md"
          title="Rotate Right"
        >
          <RightOutlined className="text-xs" />
        </button>
      </div>
    </div>
  );
};

// WebGL2 Ribbon Glow Background Animation (Originkit)
const RIBBON_LAYERS = 84;
const RIBBON_TWIST = 1.25;
const RIBBON_DRAG = 0.18;
const RIBBON_MAX_DPR = 2;
const RIBBON_NAME = "RibbonGlow";

const RIBBON_VERT_SRC = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }
`;

const RIBBON_FIELD_SRC = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform float uSize;
uniform float uAngle;
uniform vec2 uMouse;
uniform float uOn;
uniform float uReach;
uniform vec2 uVel;
out vec4 o;

const float TAU = 6.28318530718;
const float LAYERS = ${RIBBON_LAYERS.toFixed(1)};
const float TWIST = ${RIBBON_TWIST.toFixed(3)};
const float DRAG = ${RIBBON_DRAG.toFixed(3)};
const float GAIN = 0.62;
const vec2 CENTRE = vec2(-0.62, 0.24);
const float TILT = 0.6;
const float ZOOM = 1.05;
const float THETA = 2.13;
const float SHEAR = 0.963;
const float SHRINK = 0.953;
const vec2 WARP_FREQ = vec2(0.42, 2.4);
const vec2 WARP_AMP = vec2(0.13, 0.027);
const vec2 ASPECT = vec2(2.1, 0.17);
const float OFFSET = 0.36;
const float GLOW = 0.0021;
const float SOFT = 0.0019;
const float FALLOFF = 0.37;
const float PHASE = 12.0;
const float CYCLE = 0.16;
const float HUE_TRAVEL = 2.0;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
  vec2 R = uRes;
  vec2 pos = (gl_FragCoord.xy - 0.5 * R) / R.y;

  vec2 d = pos - uMouse;
  float w = uOn * exp(-dot(d, d) / (uReach * uReach));
  if (w > 1e-4) pos = uMouse + rot(w * TWIST) * d * (1.0 - 0.3 * min(w, 1.0)) - uVel * min(w, 1.0) * DRAG;

  pos = rot(uAngle) * pos / uSize;
  float t = uTime * 0.49 + PHASE;
  float breath = (-sin(uTime * 0.735) + sin(uTime * 0.49 + 1.0)) * 0.25 + 0.5;
  vec2 u = rot(TILT) * ((pos - CENTRE) * (ZOOM - breath * 0.085));
  mat2 fold = mat2(cos(THETA), sin(THETA), -SHEAR, cos(THETA));

  vec3 col = vec3(0.0);
  for (float i = 1.0; i <= LAYERS; i += 1.0) {
    u.x -= sin(u.y * WARP_FREQ.x + t + i * 0.007) * WARP_AMP.x;
    u.y -= sin(u.x * WARP_FREQ.y - t + i * 0.02) * WARP_AMP.y;
    u = fold * u * SHRINK;
    vec2 q = (u - vec2(OFFSET + breath * 0.1, 0.0)) * ASPECT;
    float g = GLOW / (dot(q, q) + SOFT) * (0.25 + breath * 0.4);
    float r = length(u);
    float k = sin(i * CYCLE + t * 1.2 + r * HUE_TRAVEL) * 0.5 + 0.5;
    col += g * mix(uC1, uC2, k) * (0.62 + 0.5 * k) * exp2(-r * FALLOFF);
  }
  vec3 x = max(col * GAIN, 0.0);
  col = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.85, 0.92, 0.98));
  col *= 1.0 - smoothstep(0.5, 1.6, length(pos)) * 0.07;
  o = vec4(col, 1.0);
}
`;

const RIBBON_FINISH_SRC = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBg;
uniform float uPaper;
out vec4 o;

float ign(vec2 p, float f) { p += 5.588238 * mod(f, 64.0); return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec3 L = max(texture(uField, frag / uRes).rgb, 0.0);

  vec3 dark = uBg + L * (1.0 - uBg);
  float strength = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  vec3 paper = uBg * (1.0 - strength) + L * 0.96;
  vec3 col = mix(dark, paper, uPaper);
  col += (ign(frag, floor(uTime * 24.0)) - 0.5) / 255.0;
  o = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const ribbonColorCache = new Map();

function parseRibbonColor(input) {
  if (!input) return null;
  const key = String(input);
  if (ribbonColorCache.has(key)) return ribbonColorCache.get(key) ?? null;
  let s = key.trim();
  const v = s.match(/^var\(\s*--[^,]+,\s*(.+)\)$/);
  if (v) s = v[1].trim();
  let out = null;
  if (s.charAt(0) === "#") {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4)
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length >= 6) {
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b))
        out = [r / 255, g / 255, b / 255];
    }
  } else {
    const m = s.match(/^(rgba?|hsla?)\(([^)]*)\)/i);
    if (m) {
      const parts = m[2].split(/[\s,/]+/).filter(Boolean);
      const f = (i) => parseFloat(parts[i]);
      if (parts.length >= 3 && [0, 1, 2].every((i) => Number.isFinite(f(i)))) {
        if (m[1].toLowerCase().startsWith("rgb")) {
          const ch = (i) => (parts[i].endsWith("%") ? f(i) / 100 : f(i) / 255);
          out = [ch(0), ch(1), ch(2)];
        } else {
          const hh = (((f(0) % 360) + 360) % 360) / 360;
          const ss = f(1) / 100;
          const ll = f(2) / 100;
          const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
          const p = 2 * ll - q;
          const hue = (t) => {
            t = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
          };
          out = [hue(hh + 1 / 3), hue(hh), hue(hh - 1 / 3)];
        }
        out = out.map((c) => Math.min(1, Math.max(0, c)));
      }
    }
  }
  ribbonColorCache.set(key, out);
  return out;
}

function ribbonColor(input, fallback) {
  return parseRibbonColor(input) ?? parseRibbonColor(fallback);
}

function ribbonNum(v, fb) {
  return typeof v === "number" && isFinite(v) ? v : fb;
}

function ribbonClampN(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function ribbonLink(gl, frag, label) {
  const shader = (type, src) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(`${RIBBON_NAME} ${label} shader:`, gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = shader(gl.VERTEX_SHADER, RIBBON_VERT_SRC);
  const fs = shader(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(`${RIBBON_NAME} ${label} link:`, gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function ribbonLocations(gl, prog, names) {
  const out = {};
  for (const n of names) out[n] = gl.getUniformLocation(prog, n);
  return out;
}

function ribbonFieldTarget(gl) {
  const fbo = gl.createFramebuffer();
  let tex = null;
  let w = 0;
  let h = 0;
  let half = !!gl.getExtension("EXT_color_buffer_float");
  return {
    fbo,
    texture: () => tex,
    width: () => w,
    height: () => h,
    resize(nw, nh) {
      if (nw === w && nh === h && tex) return;
      for (let attempt = 0; attempt < 2; attempt++) {
        if (tex) gl.deleteTexture(tex);
        tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          half ? gl.RGBA16F : gl.RGBA8,
          nw,
          nh,
          0,
          gl.RGBA,
          half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          null,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          tex,
          0,
        );
        const ok =
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (ok || !half) break;
        half = false;
      }
      w = nw;
      h = nh;
    },
    dispose() {
      if (tex) gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
    },
  };
}

function ribbonTrackPointer(root) {
  const p = { tx: 0, ty: 0, inside: false, seen: false };
  const read = (e) => {
    const r = root.getBoundingClientRect();
    const sx = root.offsetWidth / (r.width || 1);
    const sy = root.offsetHeight / (r.height || 1);
    p.tx = (e.clientX - r.left) * sx;
    p.ty = (e.clientY - r.top) * sy;
    p.inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
    p.seen = true;
  };
  const out = (e) => {
    if (!e.relatedTarget) p.inside = false;
  };
  window.addEventListener("pointermove", read, { passive: true });
  window.addEventListener("pointerdown", read, { passive: true });
  document.addEventListener("pointerout", out);
  return {
    p,
    dispose() {
      window.removeEventListener("pointermove", read);
      window.removeEventListener("pointerdown", read);
      document.removeEventListener("pointerout", out);
    },
  };
}

const RIBBON_DEFAULTS = {
  background: "#0B0A10",
  color1: "#2FD3F2",
  color2: "#7B61FF",
};

// RibbonGlow imported from components/RibbonGlow

const HomePage = ({
  products = [],
  loading = false,
  onQuickView,
  onAddToCart,
  onBuyNow,
  wishlistItems = [],
  onToggleWishlist,
  onExploreCategory,
  onNavigatePage,
}) => {
  const [activeTab, setActiveTab] = useState("viral"); // "viral" | "discount"

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  const [siteContent, setSiteContent] = useState(() => getSiteContent());
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [giftUnwrapped, setGiftUnwrapped] = useState(false);
  const [holidayCopied, setHolidayCopied] = useState(false);
  const [xmasTimeLeft, setXmasTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isChristmasDay: false,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const year = now.getFullYear();
      const isDec25 = now.getMonth() === 11 && now.getDate() === 25;
      if (isDec25) {
        setXmasTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isChristmasDay: true });
        return;
      }
      const targetYear =
        now.getMonth() === 11 && now.getDate() > 25 ? year + 1 : year;
      const target = new Date(targetYear, 11, 25, 0, 0, 0);
      const diff = Math.max(0, target.getTime() - now.getTime());
      setXmasTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isChristmasDay: false,
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      setSiteContent(getSiteContent());
    };
    window.addEventListener("legacy_site_content_updated", handleUpdate);
    return () =>
      window.removeEventListener("legacy_site_content_updated", handleUpdate);
  }, []);

  // Track viewport width for responsive layout adjustments
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Filter products for Home Page curations
  const viralProducts = products
    .filter((p) => p.is_featured || p.is_new)
    .slice(0, 4);
  const discountProducts = products
    .filter(
      (p) => p.original_price && Number(p.original_price) > Number(p.price),
    )
    .slice(0, 4);

  // Fallback to slice if filters yield empty
  const displayProducts =
    activeTab === "viral"
      ? viralProducts.length > 0
        ? viralProducts
        : products.slice(0, 4)
      : discountProducts.length > 0
        ? discountProducts
        : products.slice(0, 4);

  // Dynamic Testimonials Data from Site Content
  const elasticTestimonials =
    siteContent?.testimonials && siteContent.testimonials.length > 0
      ? siteContent.testimonials
      : [];
  const testimonialSummary = siteContent?.testimonialSummary || {};

  // FAQ Items
  const faqItems = [
    {
      key: "1",
      label: (
        <span className="font-serif font-bold uppercase text-black text-xs sm:text-sm">
          HOW LONG DOES WORLDWIDE EXPRESS SHIPPING TAKE?
        </span>
      ),
      children: (
        <p className="text-xs sm:text-sm text-neutral-600 font-light leading-relaxed">
          Express shipments via DHL Express deliver in 2–4 business days
          worldwide. Tracking details are dispatched immediately via email.
        </p>
      ),
    },
    {
      key: "2",
      label: (
        <span className="font-serif font-bold uppercase text-black text-xs sm:text-sm">
          WHAT IS YOUR RETURN & EXCHANGE POLICY?
        </span>
      ),
      children: (
        <p className="text-xs sm:text-sm text-neutral-600 font-light leading-relaxed">
          We offer a 30-day complimentary return and size exchange guarantee.
          Items must be unworn in original luxury packaging with tags intact.
        </p>
      ),
    },
    {
      key: "3",
      label: (
        <span className="font-serif font-bold uppercase text-black text-xs sm:text-sm">
          ARE THE GARMENTS INDEED 100% ORGANIC & HANDMADE?
        </span>
      ),
      children: (
        <p className="text-xs sm:text-sm text-neutral-600 font-light leading-relaxed">
          Yes. Our shirts utilize certified 100% Mulberry silk, tees are knitted
          from 280 GSM combed cotton, and footwear is Goodyear welted in Porto
          ateliers.
        </p>
      ),
    },
  ];

  // Instagram Feed Photos
  const instaPhotos = [
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80",
  ];

  return (
    <div className="bg-white text-neutral-900 pb-16 relative">
      {/* Ambient Winter Snowfall Overlay */}
      {snowEnabled && (
        <div className="fixed inset-0 pointer-events-none z-30 opacity-75">
          <Snowfall
            count={95}
            sizeMin={1.4}
            sizeMax={3.4}
            speedMin={0.5}
            speedMax={1.6}
            wind={0.25}
            color="#ffffff"
          />
        </div>
      )}

      {/* 1. Animated Hero Carousel */}
      <HeroSlider onExploreCategory={onExploreCategory} />

      {/* 2. Merry Christmas Atelier Celebration Showcase */}
      <section className="relative overflow-hidden bg-[#0a1410] text-white border-y border-amber-500/25 mt-8 sm:mt-12">
        {/* Festive Snowfall inside the Holiday Showcase */}
        {snowEnabled && (
          <div className="absolute inset-0 pointer-events-none z-0 opacity-60">
            <Snowfall
              count={70}
              sizeMin={1.2}
              sizeMax={3.0}
              speedMin={0.4}
              speedMax={1.3}
              color="#fde68a"
            />
          </div>
        )}

        {/* Subtle Radial Champagne & Crimson Glow */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              "radial-gradient(circle at 18% 20%, rgba(185, 28, 28, 0.28) 0%, transparent 48%), radial-gradient(circle at 82% 80%, rgba(217, 119, 6, 0.22) 0%, transparent 50%)",
          }}
        />

        {/* Animated Santa Claus & Reindeer Sleigh Gliding Across the Holiday Sky */}
        <style>{`
          @keyframes santaSleighFly {
            0% { transform: translateX(-220px) translateY(6px) rotate(-2deg); opacity: 0; }
            8% { opacity: 0.9; }
            50% { transform: translateX(52vw) translateY(-8px) rotate(1deg); opacity: 0.95; }
            92% { opacity: 0.9; }
            100% { transform: translateX(115vw) translateY(4px) rotate(-2deg); opacity: 0; }
          }
          @keyframes santaWave {
            0%, 100% { transform: rotate(-4deg); }
            50% { transform: rotate(8deg); }
          }
          .santa-sleigh-track {
            animation: santaSleighFly 18s linear infinite;
          }
          .santa-gentle-bob {
            animation: santaWave 3.2s ease-in-out infinite;
          }
        `}</style>

        <div className="absolute top-3 left-0 pointer-events-none z-10 santa-sleigh-track hidden sm:block">
          <svg
            width="180"
            height="48"
            viewBox="0 0 220 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Magic Stardust Trail */}
            <circle cx="12" cy="36" r="1.5" fill="#FDE68A" opacity="0.5" />
            <circle cx="24" cy="40" r="2" fill="#FBBF24" opacity="0.7" />
            <circle cx="38" cy="34" r="1.5" fill="#FDE68A" opacity="0.85" />
            {/* Sleigh Runners & Body */}
            <path d="M44 46 C58 50, 88 50, 100 42" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M54 46 L58 38 M84 45 L82 38" stroke="#FBBF24" strokeWidth="2" />
            <path d="M48 26 C50 38, 60 40, 88 39 L96 28 C84 30, 62 30, 48 26 Z" fill="#B91C1C" stroke="#FBBF24" strokeWidth="1.5" />
            {/* Gift Sack */}
            <circle cx="60" cy="24" r="7" fill="#92400E" stroke="#FDE68A" strokeWidth="1" />
            {/* Santa in Sleigh */}
            <circle cx="76" cy="18" r="5" fill="#FDE2C8" />
            <path d="M71 16 C72 10, 80 10, 82 15 Z" fill="#DC2626" />
            <circle cx="82.5" cy="15" r="1.8" fill="#FFFFFF" />
            <path d="M71 19 C73 24, 79 24, 81 19" fill="#FFFFFF" />
            <path d="M69 29 C70 22, 82 22, 83 29 Z" fill="#DC2626" />
            {/* Reins */}
            <path d="M95 30 Q122 25 148 28" stroke="#FDE68A" strokeWidth="1" strokeDasharray="2 2" />
            {/* Reindeer 1 */}
            <ellipse cx="156" cy="30" rx="10" ry="5" fill="#9A5B25" />
            <path d="M164 27 L169 20 L174 21 L170 26 Z" fill="#9A5B25" />
            <circle cx="174.5" cy="21" r="1.6" fill="#EF4444" />
            <path d="M167 20 L165 13 M167 17 L170 15 M169 20 L172 14" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M150 34 L147 43 M162 34 L167 42" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
            {/* Reindeer 2 */}
            <ellipse cx="188" cy="27" rx="9" ry="4.5" fill="#B46D31" />
            <path d="M195 24 L200 17 L205 18 L201 23 Z" fill="#B46D31" />
            <circle cx="205.5" cy="18" r="1.8" fill="#EF4444" />
            <path d="M198 17 L196 10 M198 14 L201 12 M200 17 L203 11" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M182 31 L179 40 M194 31 L199 39" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Editorial Holiday Greeting & Santa Claus Illustration */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="flex flex-col sm:flex-row items-center lg:items-end justify-center lg:justify-start gap-4">
                {/* Custom Illustrated Santa Claus Character */}
                <div className="santa-gentle-bob shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-b from-red-900/60 to-black/50 border border-amber-400/40 p-2 flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(220,38,38,0.55)]">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Santa Claus"
                  >
                    {/* Coat Shoulders */}
                    <path d="M18 95 C18 72, 82 72, 82 95 Z" fill="#C81E1E" />
                    <path d="M45 76 L55 76 L55 95 L45 95 Z" fill="#FFFFFF" />
                    {/* Gold Belt */}
                    <rect x="22" y="85" width="56" height="6" rx="2" fill="#1F2937" />
                    <rect x="44" y="83" width="12" height="10" rx="2" stroke="#FBBF24" strokeWidth="2.2" fill="none" />
                    {/* Head */}
                    <circle cx="50" cy="48" r="19" fill="#FAD4B8" />
                    {/* Rosy Cheeks */}
                    <circle cx="39" cy="50" r="3.2" fill="#F87171" opacity="0.55" />
                    <circle cx="61" cy="50" r="3.2" fill="#F87171" opacity="0.55" />
                    {/* Eyes */}
                    <circle cx="43" cy="44" r="2.1" fill="#111827" />
                    <circle cx="57" cy="44" r="2.1" fill="#111827" />
                    {/* Nose */}
                    <circle cx="50" cy="49" r="3.4" fill="#EF4444" />
                    {/* Fluffy White Beard & Mustache */}
                    <path
                      d="M30 50 C28 70, 40 80, 50 80 C60 80, 72 70, 70 50 C65 55, 58 55, 50 53 C42 55, 35 55, 30 50 Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M37 53 C41 49, 47 50, 50 54 C53 50, 59 49, 63 53 C59 57, 53 57, 50 55 C47 57, 41 57, 37 53 Z"
                      fill="#F9FAFB"
                      stroke="#E5E7EB"
                      strokeWidth="0.8"
                    />
                    {/* Santa Red Hat */}
                    <path d="M29 36 C32 14, 62 10, 74 28 L68 35 Z" fill="#DC2626" />
                    {/* White Hat Trim & Pom-Pom */}
                    <rect x="27" y="32" width="46" height="8" rx="4" fill="#FFFFFF" />
                    <circle cx="76" cy="29" r="5.5" fill="#FFFFFF" />
                  </svg>
                </div>

                <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black font-serif uppercase tracking-tight leading-[1.05] text-white m-0">
                  MERRY{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200">
                    CHRISTMAS
                  </span>
                  <span className="block text-base sm:text-xl font-normal tracking-[0.22em] text-emerald-200/90 mt-2">
                    ATELIER WINTER CELEBRATION
                  </span>
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-neutral-300 font-light max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Celebrate the festive season with Maison Legacy. Every holiday
                order arrives in our signature gold-embossed winter gift box
                with complimentary express dispatch and seasonal atelier
                privileges.
              </p>

              {/* Festive Actions */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("discount");
                    const el = document.getElementById("products-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:brightness-110 text-neutral-950 font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_10px_28px_-6px_rgba(251,191,36,0.55)] transition-all cursor-pointer active:scale-95"
                >
                  <GiftOutlined className="text-sm" />
                  <span>EXPLORE HOLIDAY OFFERS</span>
                  <ArrowRightOutlined className="text-xs" />
                </button>

                <button
                  type="button"
                  onClick={() => setSnowEnabled((prev) => !prev)}
                  className="px-4 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer"
                >
                  {snowEnabled ? "PAUSE SNOWFALL" : "LET IT SNOW"}
                </button>
              </div>

              {/* 3 Festive Atelier Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 text-left">
                  <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-amber-300 block">
                    BESPOKE WRAPPING
                  </span>
                  <span className="text-[11px] text-neutral-300 block mt-0.5">
                    Complimentary wax-sealed holiday gift box
                  </span>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 text-left">
                  <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-emerald-300 block">
                    FESTIVE DISPATCH
                  </span>
                  <span className="text-[11px] text-neutral-300 block mt-0.5">
                    Priority same-day courier across Phnom Penh
                  </span>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-3 text-left">
                  <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-rose-300 block">
                    WINTER CAPSULE
                  </span>
                  <span className="text-[11px] text-neutral-300 block mt-0.5">
                    Limited Mulberry silk & leather editions
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Live Christmas Countdown & Interactive Gift Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-gradient-to-b from-[#13221c] to-[#0c1310] border border-amber-400/35 p-5 sm:p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] space-y-5 relative overflow-hidden">
                {/* Countdown Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[10px] font-mono font-extrabold uppercase tracking-[0.22em] text-amber-300 flex items-center gap-1.5">
                    <CrownOutlined />
                    <span>
                      {xmasTimeLeft.isChristmasDay
                        ? "CHRISTMAS DAY CELEBRATION"
                        : "COUNTDOWN TO CHRISTMAS"}
                    </span>
                  </span>
                  <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-red-600/30 border border-red-400/40 text-red-200 font-bold">
                    DEC 25
                  </span>
                </div>

                {/* Live Countdown Tiles */}
                {xmasTimeLeft.isChristmasDay ? (
                  <div className="py-4 text-center rounded-xl bg-amber-400/10 border border-amber-300/30">
                    <span className="font-serif text-2xl sm:text-3xl font-black text-amber-300 tracking-wider uppercase block">
                      JOYEUX NOËL!
                    </span>
                    <span className="text-xs font-mono text-emerald-200 mt-1 block">
                      Wishing you warmth, elegance & timeless style.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5 text-center">
                    {[
                      { label: "DAYS", val: xmasTimeLeft.days },
                      { label: "HRS", val: xmasTimeLeft.hours },
                      { label: "MIN", val: xmasTimeLeft.minutes },
                      { label: "SEC", val: xmasTimeLeft.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl bg-black/40 border border-white/10 py-3 px-2"
                      >
                        <div className="font-mono text-2xl sm:text-3xl font-black text-white leading-none">
                          {String(unit.val).padStart(2, "0")}
                        </div>
                        <div className="text-[9px] font-mono font-bold tracking-[0.2em] text-amber-300/90 mt-1.5">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Interactive Holiday Gift Reveal */}
                <div className="rounded-xl bg-black/35 border border-amber-400/25 p-4 text-center space-y-3">
                  {!giftUnwrapped ? (
                    <>
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-amber-500 text-white flex items-center justify-center mx-auto shadow-lg">
                        <GiftOutlined className="text-xl" />
                      </div>
                      <div>
                        <p className="font-serif font-bold text-sm uppercase tracking-wider text-white m-0">
                          A FESTIVE ATELIER GIFT AWAITS
                        </p>
                        <p className="text-[11px] font-mono text-neutral-400 m-0 mt-1">
                          Tap below to unwrap your seasonal greeting & holiday
                          perk
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGiftUnwrapped(true)}
                        className="w-full py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-600 text-white font-mono font-extrabold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-md active:scale-[0.98]"
                      >
                        UNWRAP HOLIDAY GREETING
                      </button>
                    </>
                  ) : (
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-mono font-extrabold uppercase tracking-[0.2em] text-emerald-300 block">
                        SEASON&apos;S GREETINGS FROM MAISON LEGACY
                      </span>
                      <p className="text-xs text-neutral-200 leading-relaxed m-0">
                        Enjoy complimentary luxury holiday gift packaging &
                        priority dispatch on every order this Christmas season.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof onExploreCategory === "function") {
                              onExploreCategory("all");
                            } else if (typeof onNavigatePage === "function") {
                              onNavigatePage("shop");
                            }
                          }}
                          className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-mono font-black text-[11px] uppercase tracking-wider transition-all cursor-pointer"
                        >
                          SHOP HOLIDAY COLLECTION
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText("Merry Christmas from Alexandre Luxe!");
                            setHolidayCopied(true);
                            setTimeout(() => setHolidayCopied(false), 2000);
                          }}
                          className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          {holidayCopied ? (
                            <CheckOutlined className="text-emerald-400" />
                          ) : (
                            <CopyOutlined />
                          )}
                          <span>{holidayCopied ? "SHARED" : "SHARE WISH"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Curated Home Product Showcase with White Luxury Background */}
      <div
        className="relative overflow-hidden py-16 sm:py-20 scroll-reveal bg-white border-t border-b border-neutral-200"
        id="products-section"
      >
        {/* Originkit Ribbon Glow WebGL Animated Backdrop (Light Mode) */}
        <div className="absolute inset-0 z-0 opacity-25 pointer-events-none">
          <RibbonGlow
            background="#FFFFFF"
            color1="#F59E0B"
            color2="#CBD5E1"
            speed={35}
            size={110}
            angle={-180}
            reach={300}
          />
        </div>

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-8 sm:mb-10">
            <span className="text-[10px] sm:text-xs font-bold text-amber-600 uppercase tracking-widest block mb-1">
              CURATED SELECTION
            </span>
            <h2 className="text-2xl sm:text-5xl font-black font-serif uppercase tracking-tight text-black mb-4">
              FEATURED DROPS & SPECIAL OFFERS
            </h2>
            <div className="w-16 h-0.5 bg-black mx-auto mb-6" />

            {/* Curation Filter Tabs */}
            <div className="inline-flex p-1.5 bg-neutral-100/90 backdrop-blur-md rounded-full border border-neutral-200/90 shadow-sm">
              <button
                onClick={() => setActiveTab("viral")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
                  activeTab === "viral"
                    ? "bg-amber-400 text-black shadow-md scale-105"
                    : "text-neutral-600 hover:text-black font-semibold"
                }`}
              >
                <ThunderboltOutlined className="text-sm" />
                <span>VIRAL & HOT DROPS</span>
              </button>
              <button
                onClick={() => setActiveTab("discount")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
                  activeTab === "discount"
                    ? "bg-amber-400 text-black shadow-md scale-105"
                    : "text-neutral-600 hover:text-black font-semibold"
                }`}
              >
                <TagOutlined className="text-sm" />
                <span>SPECIAL OFFERS ({discountProducts.length})</span>
              </button>
            </div>
          </div>

          {/* Product Cards Grid */}
          {loading ? (
            <div className="py-12 flex justify-center items-center">
              <LuxuryLoader text="LOADING" size="2.5em" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-10 scroll-reveal-stagger">
              {displayProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={onQuickView}
                  onAddToCart={onAddToCart}
                  onBuyNow={onBuyNow}
                  isWishlisted={wishlistItems.some((i) => i.id === product.id)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}

          {/* View Full Collection Button */}
          <div className="text-center pt-4">
            <button
              onClick={() => onExploreCategory("all")}
              className="bg-black text-white hover:bg-amber-400 hover:text-black font-extrabold text-xs tracking-widest uppercase px-8 h-12 rounded-full shadow-lg transition-all hover:scale-105 inline-flex items-center space-x-2 cursor-pointer"
            >
              <span>EXPLORE ENTIRE CATALOGUE ({products.length} ITEMS)</span>
              <ArrowRightOutlined />
            </button>
          </div>
        </div>
      </div>

      {/* 4. High-Fashion "IMAGINE DESIGN DELIVER" Elastic Cards Showcase (Divi Motion Demo 03) */}
      <div className="bg-[#0f1316] text-white py-20 sm:py-28 relative overflow-hidden border-t border-neutral-900 scroll-reveal">
        {/* Subtle Radial Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800/30 via-[#0f1316] to-[#0f1316] pointer-events-none" />

        <div className="max-w-[1720px] w-[90%] mx-auto relative z-10">
          {/* Top Header Row: EST. 2021 + Red Accent Line */}
          <div className="flex items-center gap-4 sm:gap-6 mb-8">
            <span className="text-lg sm:text-2xl font-medium font-sans text-white tracking-widest uppercase">
              EST. 2021
            </span>
            <div className="w-24 sm:w-40 h-[2px] bg-[#cd6459]" />
          </div>

          {/* Grid Layout: Big Typography + Overlapping Fanning Elastic Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 sm:mb-16">
            {/* Left Typography Block: IMAGINE & DESIGN */}
            <div className="lg:col-span-7">
              <h1 className="text-5xl sm:text-7xl md:text-[110px] lg:text-[140px] xl:text-[170px] font-black font-serif uppercase tracking-tighter text-white leading-none mb-2 sm:mb-4">
                IMAGINE
              </h1>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                <div className="w-32 h-16 sm:w-48 sm:h-24 rounded-2xl overflow-hidden border border-neutral-700 shadow-2xl shrink-0 hidden sm:block">
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80"
                    alt="Atelier Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h1 className="text-5xl sm:text-7xl md:text-[110px] lg:text-[140px] xl:text-[170px] font-black font-serif uppercase tracking-tighter text-white leading-none">
                  DESIGN
                </h1>
              </div>
            </div>

            {/* Right Overlapping Elastic Cards Stack (Fans out on hover!) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end my-6 lg:my-0">
              <ElasticCardStack />
            </div>
          </div>

          {/* Bottom Grid: DELIVER Typography + Atelier Description */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-neutral-800/80 pt-10">
            <div className="lg:col-span-8 relative">
              <h1 className="text-5xl sm:text-7xl md:text-[110px] lg:text-[140px] xl:text-[170px] font-black font-serif uppercase tracking-tighter text-white leading-none">
                DELIVER
              </h1>
              {/* Floating Union 16 Badge Accent Image */}
              <div className="absolute -top-4 right-4 sm:right-16 w-16 sm:w-24 h-20 sm:h-28 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-2xl rotate-12 hidden sm:block pointer-events-none">
                <img
                  src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80"
                  alt="Haute Couture Badge"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-4">
              <p className="text-neutral-300 font-sans text-sm sm:text-lg font-normal leading-relaxed mb-6">
                Creating timeless luxury fashion that blends innovation,
                Parisian craftsmanship, and haute-couture elegance into every
                carefully designed piece.
              </p>
              <div className="flex items-center gap-3 text-xs font-mono text-neutral-400 tracking-widest uppercase">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>PARISIAN LUXURY ATELIER</span>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="text-center pt-12">
            <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest">
              [ SCROLL ]
            </span>
          </div>
        </div>
      </div>

      {/* 5. Elastic Cards Client Reviews & Testimonials Section (Divi Motion Demo 05) */}
      <div className="bg-[#eaf7ff] py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-sky-100 overflow-hidden scroll-reveal">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="mb-14 text-center sm:text-left flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-black inline-block" />
                <span className="text-xs font-semibold uppercase tracking-widest text-neutral-800">
                  OUR TESTIMONIALS
                </span>
              </div>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-black font-serif uppercase tracking-tight text-[#121212] leading-[0.95]">
                REAL STORIES <br className="hidden sm:block" />
                FROM REAL CLIENTS
              </h2>
            </div>
            <div className="text-center sm:text-right">
              <span className="text-xs font-bold font-mono text-neutral-500 uppercase tracking-widest block mb-1">
                OVERALL SATISFACTION
              </span>
              <div className="flex items-center justify-center sm:justify-end gap-1 text-amber-400 text-lg">
                {[...Array(5)].map((_, i) => (
                  <StarFilled key={i} />
                ))}
                <span className="text-black font-bold font-mono text-sm ml-2">
                  4.98 / 5.0
                </span>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {elasticTestimonials.map((item) => (
              <ElasticCard
                key={item.id}
                className="bg-white border-[8px] sm:border-[10px] border-[#eaf7ff] rounded-[36px] sm:rounded-[50px] p-7 sm:p-9 flex flex-col justify-between group"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex items-center space-x-1 text-amber-400 mb-6">
                    {[...Array(item.rating)].map((_, i) => (
                      <StarFilled key={i} className="text-sm" />
                    ))}
                  </div>

                  {/* Review Text */}
                  <p className="text-neutral-900 text-base sm:text-lg font-medium leading-relaxed mb-8">
                    "{item.comment}"
                  </p>

                  {/* Stats Row */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {item.stats.map((st, idx) => (
                      <div key={idx}>
                        <h4 className="font-serif text-3xl sm:text-4xl font-normal text-[#121212]">
                          {st.value}
                        </h4>
                        <p className="text-xs text-neutral-400 font-medium">
                          {st.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  {/* Divider */}
                  <div className="w-full h-px bg-neutral-100 my-5" />

                  {/* Profile Footer */}
                  <div className="flex items-center gap-3.5">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover border border-neutral-200"
                    />
                    <div>
                      <h4 className="font-serif font-bold text-lg text-[#000000] leading-snug">
                        {item.name}
                      </h4>
                      <p className="text-xs text-neutral-400 font-normal">
                        {item.role}
                      </p>
                    </div>
                  </div>
                </div>
              </ElasticCard>
            ))}

            {/* Dark Highlight Summary Card (Card 5) */}
            <ElasticCard className="bg-[#121212] text-white border-[8px] sm:border-[10px] border-[#eaf7ff] rounded-[36px] sm:rounded-[50px] p-7 sm:p-9 flex flex-col justify-between md:col-span-2 lg:col-span-1">
              <div>
                {/* Rating Score */}
                <div className="mb-4">
                  <span className="font-serif text-5xl sm:text-6xl text-white font-normal">
                    {testimonialSummary.score || "4.9"} /{" "}
                    <sub className="text-2xl text-neutral-400 font-light">
                      {testimonialSummary.scale || "5"}
                    </sub>
                  </span>
                </div>

                <p className="text-neutral-300 text-base sm:text-lg font-medium leading-relaxed mb-8">
                  {testimonialSummary.description || (
                    <>
                      Helping companies grow through{" "}
                      <span className="text-white font-bold underline decoration-amber-400 underline-offset-4">
                        {testimonialSummary.highlightText || "56+ successful"}
                      </span>{" "}
                      creative projects.
                    </>
                  )}
                </p>
              </div>

              <div>
                {/* Avatars + G2 Ratings */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex -space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                      alt="Reviewer"
                      className="w-9 h-9 rounded-full border-2 border-[#121212] object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                      alt="Reviewer"
                      className="w-9 h-9 rounded-full border-2 border-[#121212] object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80"
                      alt="Reviewer"
                      className="w-9 h-9 rounded-full border-2 border-[#121212] object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex text-amber-400 text-xs">
                      {[...Array(5)].map((_, i) => (
                        <StarFilled key={i} />
                      ))}
                    </div>
                    <span className="text-xs text-neutral-400 font-mono">
                      {testimonialSummary.badgeText || "G2 ratings (120+ reviews)"}
                    </span>
                  </div>
                </div>

                {/* Leave a Review Button */}
                <button
                  onClick={() => alert("Thank you for sharing your feedback!")}
                  className="w-full bg-white text-[#121212] hover:bg-[#35d3ff] hover:text-black font-semibold rounded-full py-4 text-center transition-colors duration-300 text-sm tracking-wide shadow-md cursor-pointer relative z-20"
                >
                  Leave a review
                </button>
              </div>
            </ElasticCard>
          </div>
        </div>
      </div>

      {/* 6. FAQ Accordion Section with Divi Motion Style Hover Accordion */}
      <div className="bg-neutral-50 py-16 border-t border-neutral-200 scroll-reveal-scale">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <span className="text-[10px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest block mb-1">
              QUESTIONS & ANSWERS
            </span>
            <h2 className="text-2xl sm:text-4xl font-black font-serif uppercase tracking-tight text-black mb-2">
              FREQUENTLY ASKED QUESTIONS
            </h2>
            <div className="w-12 h-0.5 bg-black mx-auto mb-8" />
          </div>

          <HoverFaqAccordion />
        </div>
      </div>

      {/* 7. 3D Round Carousel Gallery & Community Section (Originkit) */}
      <div className="pt-16 pb-14 bg-black text-white relative overflow-hidden border-t border-neutral-900">
        <div className="text-center mb-6 px-4 relative z-10">
          <span className="text-[10px] sm:text-xs font-bold text-amber-400 uppercase tracking-widest block mb-1">
            @LEGACY
          </span>
          <h2 className="text-2xl sm:text-4xl font-black font-serif uppercase tracking-tight text-white flex items-center justify-center gap-2">
            <InstagramOutlined className="text-amber-400" />
            <span>JOIN OUR STYLE COMMUNITY</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto mt-2 font-light">
            Drag left & right or use the controls to explore our 3D Parisian
            gallery showcase.
          </p>
        </div>

        {/* Originkit 3D Round Carousel (No Auto-Loop, Smooth Interactive Control) */}
        <RoundCarousel
          images={
            siteContent?.communityGalleryImages &&
            siteContent.communityGalleryImages.length > 0
              ? siteContent.communityGalleryImages
              : [...GALLERY_ROW_1, ...GALLERY_ROW_2]
          }
          imageWidth={260}
          imageHeight={320}
          spacing={2.5}
          tilt={-7}
        />
      </div>
    </div>
  );
};

export default HomePage;
