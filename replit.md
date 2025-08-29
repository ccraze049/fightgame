# Overview

This is a 2D fighting game built as a full-stack web application. The game features two players battling in real-time with keyboard controls, health systems, round-based gameplay, and audio effects. The frontend is built with React and uses HTML5 Canvas for game rendering, while the backend provides a REST API foundation using Express.js with Drizzle ORM for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for development tooling
- **Game Engine**: Custom HTML5 Canvas-based 2D game engine with physics simulation
- **State Management**: Zustand stores for game state, audio management, and fighting mechanics
- **UI Components**: Radix UI components with Tailwind CSS for styling
- **Game Loop**: RequestAnimationFrame-based rendering with collision detection and player input handling

## Backend Architecture
- **Server**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Development**: Vite middleware integration for hot module replacement in development

## Game Systems
- **Player System**: Two-player fighting game with movement, jumping, and attack mechanics (punch/kick)
- **Physics Engine**: Custom physics with gravity, collision detection, and boundary constraints
- **Health System**: Damage calculation with visual health bars and round/match win conditions
- **Audio System**: Background music, hit sounds, and success sounds with mute functionality
- **Input System**: Keyboard controls for both players (WASD + CV for Player 1, Arrow keys + MN for Player 2)

## External Dependencies

### Core Technologies
- **Database**: Neon Database (PostgreSQL) - managed PostgreSQL hosting
- **ORM**: Drizzle ORM with PostgreSQL dialect for database schema and migrations
- **UI Library**: Radix UI primitives for accessible component foundation
- **Styling**: Tailwind CSS with custom color variables and dark mode support

### Game-Specific Libraries
- **React Three Fiber**: 3D graphics library (included but not actively used in current 2D implementation)
- **React Query**: Data fetching and caching for API interactions
- **Date-fns**: Date manipulation utilities
- **Zustand**: Lightweight state management solution

### Development Tools
- **Vite**: Build tool with React plugin and GLSL shader support
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Audio Assets
- Background music, hit sounds, and success sounds loaded from `/sounds/` directory
- Audio files support: MP3, OGG, WAV formats

The application uses a monorepo structure with shared TypeScript types and utilities, enabling type safety between frontend and backend while maintaining clear separation of concerns.