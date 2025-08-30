export interface Bullet {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  damage: number;
  playerId: number;
}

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
  ammo: number;
  maxAmmo: number;
  isShooting: boolean;
  shootCooldown: number;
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
      isPlayer1,
      ammo: 30,
      maxAmmo: 30,
      isShooting: false,
      shootCooldown: 0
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

    // Player 1 controls: Arrow Keys for movement, SPACE for shoot, H for punch, K for kick, W/S for jump
    // Player 2 controls: J/L for movement, I for jump, O for punch, U for kick, Y for shoot

    const leftKey = isPlayer1 ? 'ArrowLeft' : 'KeyJ';
    const rightKey = isPlayer1 ? 'ArrowRight' : 'KeyL';
    const jumpKey1 = isPlayer1 ? 'KeyW' : 'KeyI'; // W key for Player 1 jump
    const jumpKey2 = isPlayer1 ? 'KeyS' : null; // S key for Player 1 jump
    const punchKey = isPlayer1 ? 'KeyH' : 'KeyO';
    const kickKey = isPlayer1 ? 'KeyK' : 'KeyU';
    const shootKey = isPlayer1 ? 'Space' : 'KeyY'; // SPACE for Player 1 shoot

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

    // Jumping - Player 1 can use W or S keys, Player 2 uses I key
    if (this.state.isGrounded && (
        this.keys.has(jumpKey1) || 
        (jumpKey2 && this.keys.has(jumpKey2))
      )) {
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

    // Shooting
    if (this.keys.has(shootKey) && !this.state.isShooting && this.state.shootCooldown <= 0 && this.state.ammo > 0) {
      this.shoot();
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

  public shoot(): Bullet | null {
    if (this.state.ammo <= 0 || this.state.shootCooldown > 0) {
      return null;
    }

    this.state.isShooting = true;
    this.state.shootCooldown = 20; // frames
    this.state.ammo--;

    // Create bullet
    const bulletSpeed = 12;
    const bulletX = this.state.direction > 0
      ? this.state.x + this.state.width + 20
      : this.state.x - 10;
    const bulletY = this.state.y + 35; // Gun position

    return {
      x: bulletX,
      y: bulletY,
      velocityX: bulletSpeed * this.state.direction,
      velocityY: 0,
      damage: 15,
      playerId: this.state.isPlayer1 ? 1 : 2
    };
  }

  private updateAttack(): void {
    if (this.state.attackCooldown > 0) {
      this.state.attackCooldown--;
    }

    if (this.state.isAttacking && this.state.attackCooldown <= 0) {
      this.state.isAttacking = false;
      this.state.attackType = null;
    }

    // Update shooting cooldown
    if (this.state.shootCooldown > 0) {
      this.state.shootCooldown--;
    }

    if (this.state.isShooting && this.state.shootCooldown <= 0) {
      this.state.isShooting = false;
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
    const centerX = this.state.x + this.state.width / 2;
    const centerY = this.state.y + this.state.height / 2;

    // Draw player body (torso)
    ctx.fillStyle = this.state.color;
    ctx.fillRect(this.state.x + 10, this.state.y + 25, this.state.width - 20, 35);

    // Draw head
    ctx.fillStyle = '#ffdbac'; // skin color
    ctx.beginPath();
    ctx.arc(centerX, this.state.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();

    // Draw eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(centerX - 6, this.state.y + 12, 2, 2);
    ctx.fillRect(centerX + 4, this.state.y + 12, 2, 2);

    // Draw legs
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(this.state.x + 15, this.state.y + 60, 8, 20);
    ctx.fillRect(this.state.x + 27, this.state.y + 60, 8, 20);

    // Draw arms and guns
    ctx.fillStyle = '#ffdbac';
    const armLength = 20;
    const armY = this.state.y + 35;

    if (this.state.direction > 0) {
      // Right-facing arms
      ctx.fillRect(this.state.x + this.state.width - 5, armY, armLength, 6);
      ctx.fillRect(this.state.x - 5, armY, armLength, 6);

      // Draw guns
      ctx.fillStyle = '#444';
      ctx.fillRect(this.state.x + this.state.width + 10, armY + 1, 25, 4);
      ctx.fillRect(this.state.x + 10, armY + 1, 25, 4);

      // Gun barrels
      ctx.fillStyle = '#222';
      ctx.fillRect(this.state.x + this.state.width + 32, armY + 1.5, 8, 3);
      ctx.fillRect(this.state.x + 32, armY + 1.5, 8, 3);
    } else {
      // Left-facing arms
      ctx.fillRect(this.state.x - armLength + 5, armY, armLength, 6);
      ctx.fillRect(this.state.x + this.state.width - armLength + 5, armY, armLength, 6);

      // Draw guns
      ctx.fillStyle = '#444';
      ctx.fillRect(this.state.x - 35, armY + 1, 25, 4);
      ctx.fillRect(this.state.x + this.state.width - 35, armY + 1, 25, 4);

      // Gun barrels
      ctx.fillStyle = '#222';
      ctx.fillRect(this.state.x - 43, armY + 1.5, 8, 3);
      ctx.fillRect(this.state.x + this.state.width - 43, armY + 1.5, 8, 3);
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