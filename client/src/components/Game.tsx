import { useEffect, useRef } from "react";
import { useFighting } from "../lib/stores/useFighting";
import { useAudio } from "../lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import GameUI from "./GameUI";

export default function Game() {
  const { backgroundMusic, isMuted } = useAudio();
  const gameRef = useRef<HTMLDivElement>(null);

  // Play background music when game starts
  useEffect(() => {
    if (backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(console.log);
    }
    
    return () => {
      if (backgroundMusic) {
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
      }
    };
  }, [backgroundMusic, isMuted]);

  return (
    <div ref={gameRef} className="w-full h-screen relative bg-gray-900 overflow-hidden">
      <GameCanvas />
      <GameUI />
    </div>
  );
}
