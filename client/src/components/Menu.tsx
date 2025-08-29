import { useFighting } from "../lib/stores/useFighting";
import { useAudio } from "../lib/stores/useAudio";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export default function Menu() {
  const { startFight } = useFighting();
  const { toggleMute, isMuted } = useAudio();

  const handleStartGame = () => {
    startFight();
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gradient-to-b from-red-900 via-gray-900 to-black">
      <Card className="w-96 bg-black/80 border-red-500 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-red-400">
            FIGHT GAME
          </CardTitle>
          <p className="text-gray-300 text-lg">2D Fighting Arena</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleStartGame}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 text-xl"
          >
            START FIGHT
          </Button>
          
          <Button 
            onClick={toggleMute}
            variant="outline"
            className="w-full border-red-500 text-red-400 hover:bg-red-500/20"
          >
            {isMuted ? '🔇 SOUND OFF' : '🔊 SOUND ON'}
          </Button>
          
          <div className="mt-6 text-sm text-gray-400 space-y-2">
            <div className="font-semibold text-red-400">PLAYER 1 CONTROLS:</div>
            <div>A/D - Move Left/Right</div>
            <div>W - Jump</div>
            <div>C - Punch</div>
            <div>V - Kick</div>
            
            <div className="font-semibold text-red-400 mt-4">PLAYER 2 CONTROLS:</div>
            <div>←/→ - Move Left/Right</div>
            <div>↑ - Jump</div>
            <div>M - Punch</div>
            <div>N - Kick</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
