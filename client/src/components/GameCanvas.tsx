import { useEffect, useRef, useCallback } from "react";
import { useFighting } from "../lib/stores/useFighting";
import { useAudio } from "../lib/stores/useAudio";
import { GameEngine } from "../lib/gameEngine";

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const { gamePhase, player1, player2, setWinner, resetMatch } = useFighting();
  const { playHit } = useAudio();

  // Initialize game engine
  const initializeGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Initialize game engine with AI enabled
    gameEngineRef.current = new GameEngine(canvas, ctx, playHit, true);
    
    // Start game loop
    const gameLoop = () => {
      if (gameEngineRef.current && gamePhase === 'fighting') {
        const winner = gameEngineRef.current.update();
        gameEngineRef.current.render();
        
        // Check for winner
        if (winner) {
          setWinner(winner);
        }
      }
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };
    
    gameLoop();
  }, [gamePhase, playHit, setWinner]);

  // Handle window resize
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameEngineRef.current) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gameEngineRef.current.handleResize(window.innerWidth, window.innerHeight);
  }, []);

  useEffect(() => {
    initializeGame();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initializeGame, handleResize]);

  // Reset game when match resets
  useEffect(() => {
    if (gamePhase === 'fighting' && gameEngineRef.current) {
      gameEngineRef.current.reset();
    }
  }, [gamePhase]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: 'none' }}
    />
  );
}
