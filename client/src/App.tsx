import { useEffect, useState } from "react";
import { useAudio } from "./lib/stores/useAudio";
import { useFighting } from "./lib/stores/useFighting";
import Game from "./components/Game";
import Menu from "./components/Menu";
import "@fontsource/inter";

function App() {
  const { gamePhase } = useFighting();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  const [showGame, setShowGame] = useState(false);

  // Initialize audio
  useEffect(() => {
    const bgMusic = new Audio('/sounds/background.mp3');
    const hitSfx = new Audio('/sounds/hit.mp3');
    const successSfx = new Audio('/sounds/success.mp3');

    bgMusic.loop = true;
    bgMusic.volume = 0.3;

    setBackgroundMusic(bgMusic);
    setHitSound(hitSfx);
    setSuccessSound(successSfx);

    setShowGame(true);
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

  if (!showGame) {
    return (
      <div className="w-full h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gray-900 overflow-hidden">
      {gamePhase === 'menu' && <Menu />}
      {(gamePhase === 'fighting' || gamePhase === 'round_end' || gamePhase === 'match_end') && <Game />}
    </div>
  );
}

export default App;
