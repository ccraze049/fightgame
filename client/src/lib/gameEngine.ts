import { Player, Bullet } from "../components/Player";
import { checkCollision } from "./physics";
import { PlayerAI } from "./ai/PlayerAI";

export enum ArenaType {
  CYBERPUNK = 'cyberpunk',
  DESERT = 'desert', 
  NEON = 'neon',
  SPACE = 'space'
}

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
  private currentArena: ArenaType;
  private bullets: Bullet[] = [];

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, playHitSound: () => void, enableAI: boolean = true) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.playHitSound = playHitSound;
    this.groundY = canvas.height - 50;
    this.isAIEnabled = enableAI;
    this.currentArena = this.getRandomArena();
    
    // Initialize players
    this.player1 = new Player(100, this.groundY - 80, true, false);
    this.player2 = new Player(canvas.width - 150, this.groundY - 80, false, enableAI);
    
    // Initialize AI for Player 2
    this.aiPlayer = new PlayerAI('medium');

    console.log("Game engine initialized with players at:", {
      p1: { x: this.player1.state.x, y: this.player1.state.y },
      p2: { x: this.player2.state.x, y: this.player2.state.y },
      arena: this.currentArena
    });
  }

  private getRandomArena(): ArenaType {
    const arenas = Object.values(ArenaType);
    return arenas[Math.floor(Math.random() * arenas.length)];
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
    
    // Check for player shooting
    this.checkPlayerShooting();

    // Update bullets
    this.updateBullets();

    // Check for attack collisions
    this.checkAttackCollisions();
    
    // Check for bullet collisions
    this.checkBulletCollisions();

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

    // Draw enhanced background gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#0f0f23');
    gradient.addColorStop(0.3, '#1a1a2e');
    gradient.addColorStop(0.7, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw arena background details
    this.drawArenaBackground();

    // Draw enhanced ground with texture
    const groundGradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.canvas.height);
    groundGradient.addColorStop(0, '#5a5a5a');
    groundGradient.addColorStop(0.5, '#3a3a3a');
    groundGradient.addColorStop(1, '#2a2a2a');
    this.ctx.fillStyle = groundGradient;
    this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);

    // Draw ground line with glow effect
    this.ctx.shadowColor = '#ff6b6b';
    this.ctx.shadowBlur = 10;
    this.ctx.strokeStyle = '#ff6b6b';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.groundY);
    this.ctx.lineTo(this.canvas.width, this.groundY);
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Draw center line with pulsing effect
    const time = Date.now() * 0.003;
    const alpha = 0.3 + Math.sin(time) * 0.2;
    this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([15, 15]);
    this.ctx.beginPath();
    this.ctx.moveTo(this.canvas.width / 2, 0);
    this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Draw players
    this.player1.render(this.ctx);
    this.player2.render(this.ctx);
    
    // Draw bullets
    this.drawBullets();

    // Draw enhanced fight status
    this.drawFightStatus();
  }

  private drawArenaBackground(): void {
    const time = Date.now() * 0.002;
    
    switch (this.currentArena) {
      case ArenaType.CYBERPUNK:
        this.drawCyberpunkArena(time);
        break;
      case ArenaType.DESERT:
        this.drawDesertArena(time);
        break;
      case ArenaType.NEON:
        this.drawNeonArena(time);
        break;
      case ArenaType.SPACE:
        this.drawSpaceArena(time);
        break;
    }
  }

  private drawCyberpunkArena(time: number): void {
    // Cyberpunk city background with pink/blue neon
    for (let i = 0; i < 8; i++) {
      const buildingWidth = this.canvas.width / 8;
      const buildingHeight = 200 + Math.sin(time + i) * 50;
      
      this.ctx.fillStyle = `rgba(${100 + i * 10}, ${50 + Math.sin(time + i) * 20}, 150, 0.6)`;
      this.ctx.fillRect(i * buildingWidth, this.canvas.height - this.groundY - buildingHeight, 
                        buildingWidth - 10, buildingHeight);
      
      // Neon windows
      for (let j = 0; j < buildingHeight / 30; j++) {
        if (Math.random() > 0.3) {
          this.ctx.fillStyle = Math.random() > 0.5 ? '#ff00ff' : '#00ffff';
          this.ctx.fillRect(i * buildingWidth + 10, 
                           this.canvas.height - this.groundY - buildingHeight + j * 30, 
                           10, 10);
        }
      }
    }
  }

  private drawDesertArena(time: number): void {
    // Desert background with dunes and sun
    this.ctx.fillStyle = '#ff8c42';
    this.ctx.beginPath();
    this.ctx.arc(this.canvas.width * 0.8, 100, 60, 0, Math.PI * 2);
    this.ctx.fill();

    // Sand dunes
    for (let i = 0; i < 5; i++) {
      const x = (i * this.canvas.width) / 4;
      const height = 100 + Math.sin(time + i) * 30;
      
      this.ctx.fillStyle = `rgba(194, 154, 108, ${0.3 + i * 0.1})`;
      this.ctx.beginPath();
      this.ctx.arc(x, this.canvas.height - this.groundY, height, Math.PI, 0);
      this.ctx.fill();
    }
  }

  private drawNeonArena(time: number): void {
    // Neon grid background
    this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.3 + Math.sin(time) * 0.2})`;
    this.ctx.lineWidth = 2;
    
    // Vertical lines
    for (let x = 0; x < this.canvas.width; x += 100) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y < this.canvas.height; y += 100) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  private drawSpaceArena(time: number): void {
    // Space background with stars and planets
    this.ctx.fillStyle = '#000022';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Stars
    for (let i = 0; i < 50; i++) {
      const x = (i * 37) % this.canvas.width;
      const y = (i * 73) % this.canvas.height;
      const twinkle = Math.sin(time * 2 + i) * 0.5 + 0.5;
      
      this.ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
      this.ctx.fillRect(x, y, 2, 2);
    }
    
    // Planet in background
    const planetGradient = this.ctx.createRadialGradient(
      this.canvas.width * 0.7, 150, 0,
      this.canvas.width * 0.7, 150, 80
    );
    planetGradient.addColorStop(0, '#8a4fff');
    planetGradient.addColorStop(1, '#4a0e4e');
    this.ctx.fillStyle = planetGradient;
    this.ctx.beginPath();
    this.ctx.arc(this.canvas.width * 0.7, 150, 80, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawFightStatus(): void {
    // Enhanced status panel with gradient background
    const statusGradient = this.ctx.createLinearGradient(
      this.canvas.width / 2 - 120, 20,
      this.canvas.width / 2 + 120, 80
    );
    statusGradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
    statusGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.9)');
    statusGradient.addColorStop(1, 'rgba(0, 0, 255, 0.8)');
    this.ctx.fillStyle = statusGradient;
    this.ctx.fillRect(this.canvas.width / 2 - 120, 20, 240, 60);

    // Border with glow
    this.ctx.strokeStyle = '#ff6b6b';
    this.ctx.lineWidth = 2;
    this.ctx.shadowColor = '#ff6b6b';
    this.ctx.shadowBlur = 5;
    this.ctx.strokeRect(this.canvas.width / 2 - 120, 20, 240, 60);
    this.ctx.shadowBlur = 0;

    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 20px Inter';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('⚡ BATTLE ARENA ⚡', this.canvas.width / 2, 50);

    // Draw round info with glow
    this.ctx.font = 'bold 14px Inter';
    this.ctx.shadowColor = '#ffff00';
    this.ctx.shadowBlur = 3;
    this.ctx.fillStyle = '#ffff00';
    this.ctx.fillText('ROUND 1', this.canvas.width / 2, 70);
    this.ctx.shadowBlur = 0;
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
    this.player1.state.ammo = 30;
    this.player1.state.isShooting = false;
    this.player1.state.shootCooldown = 0;

    this.player2.state.x = this.canvas.width - 150;
    this.player2.state.y = this.groundY - 80;
    this.player2.state.health = 100;
    this.player2.state.velocityX = 0;
    this.player2.state.velocityY = 0;
    this.player2.state.isAttacking = false;
    this.player2.state.attackCooldown = 0;
    this.player2.state.ammo = 30;
    this.player2.state.isShooting = false;
    this.player2.state.shootCooldown = 0;
    
    // Clear all bullets
    this.bullets = [];

    // Reset AI
    this.aiPlayer = new PlayerAI('medium');

    console.log("Game engine reset");
  }
  
  private checkPlayerShooting(): void {
    // Handle Player 1 shooting - when SPACE key triggers shooting
    if (this.player1.state.isShooting && this.player1.state.shootCooldown <= 0) {
      const bullet = this.player1.shoot();
      if (bullet) {
        this.bullets.push(bullet);
        console.log("Player 1 fires bullet:", bullet);
      }
    }
    
    // Handle Player 2 shooting (AI controlled)
    if (this.player2.state.isShooting && this.player2.state.shootCooldown <= 0) {
      const bullet = this.player2.shoot();
      if (bullet) {
        this.bullets.push(bullet);
        console.log("Player 2 fires bullet:", bullet);
      }
    }
  }
  
  private updateBullets(): void {
    // Update bullet positions and remove off-screen bullets
    this.bullets = this.bullets.filter(bullet => {
      bullet.x += bullet.velocityX;
      bullet.y += bullet.velocityY;
      
      // Remove bullets that are off screen
      return bullet.x > -50 && bullet.x < this.canvas.width + 50 && 
             bullet.y > -50 && bullet.y < this.canvas.height + 50;
    });
  }
  
  private checkBulletCollisions(): void {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      // Check collision with Player 1
      if (bullet.playerId !== 1 && checkCollision(
        { x: bullet.x, y: bullet.y, width: 6, height: 3 },
        this.player1.state
      )) {
        this.player1.takeDamage(bullet.damage);
        this.playHitSound();
        this.bullets.splice(i, 1);
        console.log(`Bullet hits Player 1 for ${bullet.damage} damage. P1 Health: ${this.player1.state.health}`);
        continue;
      }
      
      // Check collision with Player 2
      if (bullet.playerId !== 2 && checkCollision(
        { x: bullet.x, y: bullet.y, width: 6, height: 3 },
        this.player2.state
      )) {
        this.player2.takeDamage(bullet.damage);
        this.playHitSound();
        this.bullets.splice(i, 1);
        console.log(`Bullet hits Player 2 for ${bullet.damage} damage. P2 Health: ${this.player2.state.health}`);
        continue;
      }
      
      // Check collision with ground
      if (bullet.y + 3 >= this.groundY) {
        this.bullets.splice(i, 1);
      }
    }
  }
  
  private drawBullets(): void {
    this.bullets.forEach(bullet => {
      // Draw bullet with glow effect
      this.ctx.shadowColor = bullet.playerId === 1 ? '#00ff00' : '#ff0000';
      this.ctx.shadowBlur = 5;
      this.ctx.fillStyle = bullet.playerId === 1 ? '#00ff00' : '#ff0000';
      this.ctx.fillRect(bullet.x, bullet.y, 6, 3);
      
      // Draw bullet trail
      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = bullet.playerId === 1 ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
      this.ctx.fillRect(bullet.x - bullet.velocityX * 0.5, bullet.y, 4, 2);
    });
    this.ctx.shadowBlur = 0;
  }

  public cleanup(): void {
    this.player1.cleanup();
    this.player2.cleanup();
  }
}
