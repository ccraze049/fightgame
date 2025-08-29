export interface PlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
  health: number;
  isJumping: boolean;
  isGrounded: boolean;
  direction: 1 | -1; // 1 for right, -1 for left
  isAttacking: boolean;
  attackType: 'punch' | 'kick' | null;
  attackCooldown: number;
  color: string;
  isPlayer1: boolean;
}

export class Player {
  public state: PlayerState;
  private keys: Set<string> = new Set();
  private isAI: boolean = false;

  constructor(x: number, y: number, isPlayer1: boolean, isAI: boolean = false) {
    this.state = {
      x,
      y,
      width: 50,
      height: 80,
      velocityX: 0,
      velocityY: 0,
      health: 100,
      isJumping: false,
      isGrounded: true,
      direction: isPlayer1 ? 1 : -1,
      isAttacking: false,
      attackType: null,
      attackCooldown: 0,
      color: isPlayer1 ? '#3b82f6' : '#ef4444', // blue for P1, red for P2
      isPlayer1
    };

    this.isAI = isAI;

    // Set up keyboard event listeners only for human players
    if (!isAI) {
      this.setupKeyboardControls();
    }
  }

  private setupKeyboardControls() {
    const handleKeyDown = (event: KeyboardEvent) => {
      this.keys.add(event.code);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      this.keys.delete(event.code);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Store cleanup function for removal
    (this as any)._keyboardCleanup = () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }

  public cleanup() {
    if ((this as any)._keyboardCleanup) {
      (this as any)._keyboardCleanup();
    }
  }

  public update(groundY: number, canvasWidth: number): void {
    if (!this.isAI) {
      this.handleInput();
    }
    this.updatePhysics(groundY, canvasWidth);
    this.updateAttack();
  }

  public controlWithAI(aiDecision: any): void {
    if (!this.isAI) return;

    // Reset velocities
    this.state.velocityX *= 0.8;

    // Apply AI movement
    if (aiDecision.move === 'left') {
      this.state.velocityX = -5;
      this.state.direction = -1;
    } else if (aiDecision.move === 'right') {
      this.state.velocityX = 5;
      this.state.direction = 1;
    }

    // Apply AI jumping
    if (aiDecision.jump && this.state.isGrounded) {
      this.state.velocityY = -15;
      this.state.isJumping = true;
      this.state.isGrounded = false;
    }

    // Apply AI attacks
    if (aiDecision.attack !== 'none' && !this.state.isAttacking && this.state.attackCooldown <= 0) {
      this.startAttack(aiDecision.attack);
    }
  }

  private handleInput(): void {
    const { isPlayer1 } = this.state;
    
    // Player 1 controls: A/D for movement, W for jump, C for punch, V for kick
    // Player 2 controls: Arrow keys for movement, Up for jump, M for punch, N for kick
    
    const leftKey = isPlayer1 ? 'KeyA' : 'ArrowLeft';
    const rightKey = isPlayer1 ? 'KeyD' : 'ArrowRight';
    const jumpKey = isPlayer1 ? 'KeyW' : 'ArrowUp';
    const punchKey = isPlayer1 ? 'KeyC' : 'KeyM';
    const kickKey = isPlayer1 ? 'KeyV' : 'KeyN';

    // Movement
    if (this.keys.has(leftKey)) {
      this.state.velocityX = -5;
      this.state.direction = -1;
    } else if (this.keys.has(rightKey)) {
      this.state.velocityX = 5;
      this.state.direction = 1;
    } else {
      this.state.velocityX *= 0.8; // Apply friction
    }

    // Jumping
    if (this.keys.has(jumpKey) && this.state.isGrounded) {
      this.state.velocityY = -15;
      this.state.isJumping = true;
      this.state.isGrounded = false;
    }

    // Attacks
    if (this.keys.has(punchKey) && !this.state.isAttacking && this.state.attackCooldown <= 0) {
      this.startAttack('punch');
    } else if (this.keys.has(kickKey) && !this.state.isAttacking && this.state.attackCooldown <= 0) {
      this.startAttack('kick');
    }
  }

  private updatePhysics(groundY: number, canvasWidth: number): void {
    // Apply gravity
    if (!this.state.isGrounded) {
      this.state.velocityY += 0.8; // gravity
    }

    // Update position
    this.state.x += this.state.velocityX;
    this.state.y += this.state.velocityY;

    // Boundary checking
    if (this.state.x < 0) {
      this.state.x = 0;
      this.state.velocityX = 0;
    }
    if (this.state.x + this.state.width > canvasWidth) {
      this.state.x = canvasWidth - this.state.width;
      this.state.velocityX = 0;
    }

    // Ground collision
    if (this.state.y + this.state.height >= groundY) {
      this.state.y = groundY - this.state.height;
      this.state.velocityY = 0;
      this.state.isGrounded = true;
      this.state.isJumping = false;
    } else {
      this.state.isGrounded = false;
    }
  }

  private startAttack(type: 'punch' | 'kick'): void {
    this.state.isAttacking = true;
    this.state.attackType = type;
    this.state.attackCooldown = type === 'punch' ? 30 : 45; // frames
  }

  private updateAttack(): void {
    if (this.state.attackCooldown > 0) {
      this.state.attackCooldown--;
    }

    if (this.state.isAttacking && this.state.attackCooldown <= 0) {
      this.state.isAttacking = false;
      this.state.attackType = null;
    }
  }

  public getAttackBox(): { x: number; y: number; width: number; height: number } | null {
    if (!this.state.isAttacking) return null;

    const attackWidth = this.state.attackType === 'punch' ? 30 : 40;
    const attackHeight = this.state.attackType === 'punch' ? 30 : 35;
    
    const attackX = this.state.direction > 0 
      ? this.state.x + this.state.width 
      : this.state.x - attackWidth;
    
    const attackY = this.state.y + (this.state.attackType === 'kick' ? 40 : 20);

    return {
      x: attackX,
      y: attackY,
      width: attackWidth,
      height: attackHeight
    };
  }

  public takeDamage(amount: number): void {
    this.state.health = Math.max(0, this.state.health - amount);
  }

  public render(ctx: CanvasRenderingContext2D): void {
    // Draw player body
    ctx.fillStyle = this.state.color;
    ctx.fillRect(this.state.x, this.state.y, this.state.width, this.state.height);

    // Draw direction indicator (simple arrow)
    ctx.fillStyle = 'white';
    const arrowX = this.state.x + this.state.width / 2;
    const arrowY = this.state.y + 10;
    
    if (this.state.direction > 0) {
      // Right arrow
      ctx.beginPath();
      ctx.moveTo(arrowX - 5, arrowY);
      ctx.lineTo(arrowX + 5, arrowY);
      ctx.lineTo(arrowX, arrowY - 8);
      ctx.closePath();
      ctx.fill();
    } else {
      // Left arrow
      ctx.beginPath();
      ctx.moveTo(arrowX + 5, arrowY);
      ctx.lineTo(arrowX - 5, arrowY);
      ctx.lineTo(arrowX, arrowY - 8);
      ctx.closePath();
      ctx.fill();
    }

    // Draw attack box if attacking
    if (this.state.isAttacking) {
      const attackBox = this.getAttackBox();
      if (attackBox) {
        ctx.fillStyle = this.state.attackType === 'punch' ? 'rgba(255, 255, 0, 0.6)' : 'rgba(255, 165, 0, 0.6)';
        ctx.fillRect(attackBox.x, attackBox.y, attackBox.width, attackBox.height);
      }
    }

    // Draw health bar above player
    const healthBarWidth = this.state.width;
    const healthBarHeight = 6;
    const healthBarX = this.state.x;
    const healthBarY = this.state.y - 15;

    // Health bar background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);

    // Health bar fill
    const healthPercent = this.state.health / 100;
    ctx.fillStyle = healthPercent > 0.6 ? '#00ff00' : healthPercent > 0.3 ? '#ffff00' : '#ff0000';
    ctx.fillRect(healthBarX, healthBarY, healthBarWidth * healthPercent, healthBarHeight);
  }
}
