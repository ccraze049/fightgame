
export interface AIDecision {
  move: 'left' | 'right' | 'none';
  jump: boolean;
  attack: 'punch' | 'kick' | 'none';
}

export class PlayerAI {
  private lastDecisionTime: number = 0;
  private decisionInterval: number = 200; // Make decisions every 200ms
  private currentDecision: AIDecision = { move: 'none', jump: false, attack: 'none' };
  private attackCooldown: number = 0;
  private difficulty: 'easy' | 'medium' | 'hard';

  constructor(difficulty: 'easy' | 'medium' | 'hard' = 'medium') {
    this.difficulty = difficulty;
    
    // Adjust AI reaction speed based on difficulty
    switch (difficulty) {
      case 'easy':
        this.decisionInterval = 400;
        break;
      case 'medium':
        this.decisionInterval = 200;
        break;
      case 'hard':
        this.decisionInterval = 100;
        break;
    }
  }

  public makeDecision(
    aiPlayer: any, 
    humanPlayer: any, 
    groundY: number,
    canvasWidth: number
  ): AIDecision {
    const currentTime = Date.now();
    
    // Update attack cooldown
    if (this.attackCooldown > 0) {
      this.attackCooldown--;
    }
    
    // Only make new decisions at intervals
    if (currentTime - this.lastDecisionTime < this.decisionInterval) {
      return this.currentDecision;
    }

    this.lastDecisionTime = currentTime;
    
    const distanceX = Math.abs(aiPlayer.x - humanPlayer.x);
    const distanceY = Math.abs(aiPlayer.y - humanPlayer.y);
    const isPlayerToLeft = humanPlayer.x < aiPlayer.x;
    
    let newDecision: AIDecision = { move: 'none', jump: false, attack: 'none' };

    // Attack logic - if close enough and not on cooldown
    if (distanceX < 80 && distanceY < 50 && this.attackCooldown <= 0) {
      // Choose attack based on distance and randomness
      if (distanceX < 50) {
        newDecision.attack = Math.random() > 0.6 ? 'kick' : 'punch';
        this.attackCooldown = 60; // Cooldown frames
      }
    }
    
    // Movement logic
    if (distanceX > 60) {
      // Move towards player
      newDecision.move = isPlayerToLeft ? 'left' : 'right';
    } else if (distanceX < 30) {
      // Too close, back away sometimes
      if (Math.random() > 0.7) {
        newDecision.move = isPlayerToLeft ? 'right' : 'left';
      }
    }
    
    // Jump logic
    if (humanPlayer.y < aiPlayer.y - 30 && aiPlayer.isGrounded) {
      // Player is above, try to jump
      newDecision.jump = Math.random() > 0.5;
    } else if (distanceX < 100 && Math.random() > 0.9 && aiPlayer.isGrounded) {
      // Random jump for unpredictability
      newDecision.jump = true;
    }

    // Add some randomness based on difficulty
    if (this.difficulty === 'easy' && Math.random() > 0.7) {
      // Easy AI sometimes makes random moves
      newDecision.move = ['left', 'right', 'none'][Math.floor(Math.random() * 3)] as any;
    }

    this.currentDecision = newDecision;
    return newDecision;
  }
}
