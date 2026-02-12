"use client";

import { useEffect, useRef } from "react";

export default function HeartParticles() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const hearts = ["❤", "💕", "💖", "💗", "💓", "🌹", "✨"];
    let interval: NodeJS.Timeout;

    const createHeart = () => {
      const heart = document.createElement("span");
      heart.className = "heart-particle";
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = Math.random() * 100 + "vw";
      heart.style.animationDuration = 4 + Math.random() * 4 + "s";
      heart.style.opacity = (0.3 + Math.random() * 0.5).toString();
      heart.style.fontSize = 0.8 + Math.random() * 1 + "rem";
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 8000);
    };

    interval = setInterval(createHeart, 600);
    return () => clearInterval(interval);
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-0 overflow-hidden" />;
}
