import { Player } from "../components/Player";
import { checkCollision } from "./physics";
import { PlayerAI } from "./ai/PlayerAI";

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private player1: Player;
  private player2: Player;
  private groundY: number;
  private playHitSound: () => void;
  private lastHitTime: number = 0;
  private hitCooldown: number = 500; // ms between hits
  private aiPlayer: PlayerAI;
  private isAIEnabled: boolean;

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, playHitSound: () => void, enableAI: boolean = true) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.playHitSound = playHitSound;
    this.groundY = canvas.height - 50;
    this.isAIEnabled = enableAI;
    
    // Initialize players
    this.player1 = new Player(100, this.groundY - 80, true, false);
    this.player2 = new Player(canvas.width - 150, this.groundY - 80, false, enableAI);
    
    // Initialize AI for Player 2
    this.aiPlayer = new PlayerAI('medium');

    console.log("Game engine initialized with players at:", {
      p1: { x: this.player1.state.x, y: this.player1.state.y },
      p2: { x: this.player2.state.x, y: this.player2.state.y }
    });
  }

  public update(): number | null {
    // AI decision making for Player 2
    if (this.isAIEnabled) {
      const aiDecision = this.aiPlayer.makeDecision(
        this.player2.state,
        this.player1.state,
        this.groundY,
        this.canvas.width
      );
      this.player2.controlWithAI(aiDecision);
    }

    // Update players
    this.player1.update(this.groundY, this.canvas.width);
    this.player2.update(this.groundY, this.canvas.width);

    // Check for attack collisions
    this.checkAttackCollisions();

    // Check for winner
    if (this.player1.state.health <= 0) {
      console.log("Player 2 wins!");
      return 2;
    }
    if (this.player2.state.health <= 0) {
      console.log("Player 1 wins!");
      return 1;
    }

    return null;
  }

  public render(): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw background gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw ground
    this.ctx.fillStyle = '#4a4a4a';
    this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);

    // Draw ground line
    this.ctx.strokeStyle = '#666';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.groundY);
    this.ctx.lineTo(this.canvas.width, this.groundY);
    this.ctx.stroke();

    // Draw center line
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 10]);
    this.ctx.beginPath();
    this.ctx.moveTo(this.canvas.width / 2, 0);
    this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Draw players
    this.player1.render(this.ctx);
    this.player2.render(this.ctx);

    // Draw fight status
    this.drawFightStatus();
  }

  private drawFightStatus(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(this.canvas.width / 2 - 100, 20, 200, 60);

    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 16px Inter';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('FIGHT!', this.canvas.width / 2, 45);

    // Draw round info
    this.ctx.font = '14px Inter';
    this.ctx.fillText('Round 1', this.canvas.width / 2, 65);
  }

  private checkAttackCollisions(): void {
    const currentTime = Date.now();
    
    // Check player 1 attacks on player 2
    const p1AttackBox = this.player1.getAttackBox();
    if (p1AttackBox && checkCollision(p1AttackBox, this.player2.state)) {
      if (currentTime - this.lastHitTime > this.hitCooldown) {
        const damage = this.player1.state.attackType === 'punch' ? 8 : 12;
        this.player2.takeDamage(damage);
        this.playHitSound();
        this.lastHitTime = currentTime;
        console.log(`Player 1 ${this.player1.state.attackType} hits Player 2 for ${damage} damage. P2 Health: ${this.player2.state.health}`);
      }
    }

    // Check player 2 attacks on player 1
    const p2AttackBox = this.player2.getAttackBox();
    if (p2AttackBox && checkCollision(p2AttackBox, this.player1.state)) {
      if (currentTime - this.lastHitTime > this.hitCooldown) {
        const damage = this.player2.state.attackType === 'punch' ? 8 : 12;
        this.player1.takeDamage(damage);
        this.playHitSound();
        this.lastHitTime = currentTime;
        console.log(`Player 2 ${this.player2.state.attackType} hits Player 1 for ${damage} damage. P1 Health: ${this.player1.state.health}`);
      }
    }
  }

  public handleResize(width: number, height: number): void {
    this.groundY = height - 50;
    
    // Adjust player positions if they're out of bounds
    if (this.player1.state.y + this.player1.state.height > this.groundY) {
      this.player1.state.y = this.groundY - this.player1.state.height;
    }
    if (this.player2.state.y + this.player2.state.height > this.groundY) {
      this.player2.state.y = this.groundY - this.player2.state.height;
    }
    
    // Keep players within canvas bounds
    if (this.player1.state.x + this.player1.state.width > width) {
      this.player1.state.x = width - this.player1.state.width;
    }
    if (this.player2.state.x + this.player2.state.width > width) {
      this.player2.state.x = width - this.player2.state.width;
    }
  }

  public reset(): void {
    // Reset player positions and health
    this.player1.state.x = 100;
    this.player1.state.y = this.groundY - 80;
    this.player1.state.health = 100;
    this.player1.state.velocityX = 0;
    this.player1.state.velocityY = 0;
    this.player1.state.isAttacking = false;
    this.player1.state.attackCooldown = 0;

    this.player2.state.x = this.canvas.width - 150;
    this.player2.state.y = this.groundY - 80;
    this.player2.state.health = 100;
    this.player2.state.velocityX = 0;
    this.player2.state.velocityY = 0;
    this.player2.state.isAttacking = false;
    this.player2.state.attackCooldown = 0;

    // Reset AI
    this.aiPlayer = new PlayerAI('medium');

    console.log("Game engine reset");
  }

  public cleanup(): void {
    this.player1.cleanup();
    this.player2.cleanup();
  }
}
