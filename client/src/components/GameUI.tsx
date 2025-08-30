import { useFighting } from "../lib/stores/useFighting";
import { useAudio } from "../lib/stores/useAudio";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";

export default function GameUI() {
  const { gamePhase, player1, player2, winner, backToMenu, resetMatch } = useFighting();
  const { toggleMute, isMuted } = useAudio();

  // Force re-render when health changes
  const player1Health = player1?.health ?? 100;
  const player2Health = player2?.health ?? 100;

  if (gamePhase === 'fighting') {
    return (
      <div className="absolute inset-0 pointer-events-none">
        {/* Health Bars */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
          {/* Player 1 Health */}
          <Card className="w-80 bg-black/70 border-red-500">
            <CardContent className="p-4">
              <div className="text-blue-400 font-bold mb-2">PLAYER 1</div>
              <Progress
                value={player1Health}
                max={100}
                className="h-6 bg-gray-700"
              />
              <div className="text-xs text-gray-300 mt-1">
                Health: {player1Health}/100
              </div>
            </CardContent>
          </Card>

          {/* Mute Button */}
          <Button
            onClick={toggleMute}
            variant="outline"
            size="sm"
            className="bg-black/70 border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            {isMuted ? '🔇' : '🔊'}
          </Button>

          {/* Player 2 Health */}
          <Card className="w-80 bg-black/70 border-red-500">
            <CardContent className="p-4">
              <div className="text-red-400 font-bold mb-2">PLAYER 2 (AI)</div>
              <Progress
                value={player2Health}
                max={100}
                className="h-6 bg-gray-700"
              />
              <div className="text-xs text-gray-300 mt-1">
                Health: {player2Health}/100
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls Help */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between text-xs text-gray-400 pointer-events-auto">
          <div className="bg-black/70 p-2 rounded">
            <div className="text-blue-400 font-bold">PLAYER 1:</div>
            <div>←/→-Move W/S-Jump H-Punch K-Kick SPACE-Shoot</div>
          </div>
          <div className="bg-black/70 p-2 rounded">
            <div className="text-red-400 font-bold">INFO:</div>
            <div>Use guns for ranged damage!</div>
            <div>SPACE to Shoot - 30 bullets each</div>
          </div>
        </div>
      </div>
    );
  }

  if (gamePhase === 'round_end' || gamePhase === 'match_end') {
    return (
      <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
        <Card className="w-96 bg-black/90 border-red-500 text-white">
          <CardContent className="p-8 text-center space-y-6">
            <div className="text-4xl font-bold text-red-400">
              {winner === 1 ? 'PLAYER 1 WINS!' : 'PLAYER 2 WINS!'}
            </div>

            <div className="text-xl text-gray-300">
              {gamePhase === 'round_end' ? 'Round Complete' : 'Match Complete'}
            </div>

            <div className="space-y-3">
              <Button
                onClick={resetMatch}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3"
              >
                FIGHT AGAIN
              </Button>

              <Button
                onClick={backToMenu}
                variant="outline"
                className="w-full border-red-500 text-red-400 hover:bg-red-500/20"
              >
                BACK TO MENU
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}