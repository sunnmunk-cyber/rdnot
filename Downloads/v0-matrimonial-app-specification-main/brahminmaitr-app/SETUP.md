# Brahmin Maitr App - Setup Documentation

## Project Overview
A React Native matrimonial app built with Expo, featuring tRPC for type-safe API communication, Zustand for state management, and a modern UI with NativeWind (Tailwind CSS).

## Tech Stack

### Core Framework
- **Expo SDK 53.0.4** - React Native framework
- **React 19.0.0** - UI library
- **React Native 0.79.1** - Mobile framework
- **TypeScript 5.8.3** - Type safety

### Routing & Navigation
- **expo-router 5.0.3** - File-based routing
- **@react-navigation/native 7.1.6** - Navigation library
- **react-native-screens 4.10.0** - Native screen optimization
- **react-native-safe-area-context 5.3.0** - Safe area handling

### Backend & API
- **Hono 4.9.9** - Lightweight web framework
- **@hono/trpc-server 0.4.0** - tRPC adapter for Hono
- **@trpc/server 11.6.0** - tRPC server
- **@trpc/client 11.6.0** - tRPC client
- **@trpc/react-query 11.6.0** - React Query integration
- **@tanstack/react-query 5.90.2** - Data fetching & caching
- **superjson 2.2.2** - JSON serialization with Date support
- **zod 4.1.11** - Schema validation

### State Management
- **Zustand 5.0.2** - Lightweight state management

### UI & Styling
- **NativeWind 4.1.23** - Tailwind CSS for React Native
- **lucide-react-native 0.475.0** - Icon library
- **expo-linear-gradient 14.1.4** - Gradient components
- **expo-blur 14.1.4** - Blur effects
- **react-native-svg 15.11.2** - SVG support

### Expo Modules
- **expo-image 2.1.6** - Optimized image component
- **expo-image-picker 16.1.4** - Image selection
- **expo-location 18.1.4** - Location services
- **expo-haptics 14.1.4** - Haptic feedback
- **expo-font 13.3.0** - Custom fonts
- **expo-constants 17.1.4** - App constants
- **expo-linking 7.1.4** - Deep linking
- **expo-web-browser 14.2.0** - In-app browser
- **expo-splash-screen 0.30.7** - Splash screen
- **expo-status-bar 2.2.3** - Status bar styling
- **expo-system-ui 5.0.6** - System UI configuration
- **expo-symbols 0.4.4** - SF Symbols support

### Utilities
- **@react-native-async-storage/async-storage 2.1.2** - Local storage
- **react-native-gesture-handler 2.24.0** - Gesture handling
- **@ungap/structured-clone 1.3.0** - Deep cloning
- **@stardazed/streams-text-encoding 1.0.2** - Text encoding
- **@nkzw/create-context-hook 1.1.0** - Context hook utility

### Web Support
- **react-dom 19.0.0** - React DOM for web
- **react-native-web 0.20.0** - React Native for web

### Development Tools
- **@babel/core 7.25.2** - JavaScript compiler
- **@expo/ngrok 4.1.0** - Tunneling for development
- **ESLint 9.31.0** - Code linting
- **eslint-config-expo 9.2.0** - Expo ESLint config

## Installation Steps

### 1. Install Dependencies
```bash
# Using npm
npm install

# Using yarn
yarn install

# Using bun
bun install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:

```env
# API Configuration
EXPO_PUBLIC_RORK_API_BASE_URL=http://localhost:8081

# For production, replace with your actual API URL
# EXPO_PUBLIC_RORK_API_BASE_URL=https://your-api-domain.com
```

### 3. Start Development Server
```bash
# Start with tunnel (recommended for testing on physical devices)
npm start

# Start for web
npm run start-web

# Start with debugging
npm run start-web-dev

# Clear cache and start
npx expo start --clear

# Offline mode (skip SDK checks)
npx expo start --offline
```

## Project Structure

```
brahminmaitr-app/
├── app/                      # Expo Router pages
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── _layout.tsx      # Tab layout configuration
│   │   ├── index.tsx        # Discover screen
│   │   ├── search.tsx       # Search screen
│   │   ├── messages.tsx     # Messages screen
│   │   └── profile.tsx      # Profile screen
│   └── _layout.tsx          # Root layout
├── backend/                  # Backend API
│   ├── trpc/                # tRPC configuration
│   │   ├── app-router.ts    # Main tRPC router
│   │   ├── create-context.ts # tRPC context
│   │   └── routes/          # API routes
│   └── hono.ts              # Hono server setup
├── components/              # Reusable components
│   ├── Button.tsx           # Button component
│   ├── Card.tsx             # Card component
│   └── Input.tsx            # Input component
├── constants/               # App constants
│   ├── colors.ts            # Color theme
│   ├── typography.ts        # Typography & spacing
│   └── spacing.ts           # Spacing constants
├── lib/                     # Utilities
│   └── trpc.ts              # tRPC client setup
├── mocks/                   # Mock data
│   ├── profiles.ts          # Profile mock data
│   ├── messages.ts          # Messages mock data
│   └── filterData.ts        # Filter options
├── store/                   # State management
│   └── useAppStore.ts       # Zustand store
├── types/                   # TypeScript types
│   └── index.ts             # Type definitions
├── .env                     # Environment variables
├── package.json             # Dependencies
└── tsconfig.json            # TypeScript config
```

## Key Features Implemented

### 1. Type-Safe API with tRPC
- Full-stack type safety
- SuperJSON for Date serialization
- React Query integration for caching

### 2. State Management
- Zustand store for global state
- Profile likes, passes, favorites
- Search filters
- Match filtering logic

### 3. Design System
- Maroon (#800000) primary color
- Gold (#FFD700) secondary color
- Comprehensive typography scale
- Spacing system
- Shadow presets

### 4. Mock Data
- 15 sample profiles
- Dynamic message generation
- Comprehensive filter options
- Match scoring system

### 5. Navigation
- 4 main tabs: Discover, Search, Messages, Profile
- File-based routing with Expo Router
- Type-safe navigation

## Scripts Explained

- **`npm start`** - Starts Expo with tunnel mode for easy device testing
- **`npm run start-web`** - Starts web version with tunnel
- **`npm run start-web-dev`** - Web version with debug logging
- **`npm run lint`** - Runs ESLint for code quality

## Common Issues & Solutions

### Issue: "No base url found"
**Solution:** Create `.env` file with `EXPO_PUBLIC_RORK_API_BASE_URL`

### Issue: Port already in use
**Solution:** Expo will automatically suggest an alternative port

### Issue: Network errors on startup
**Solution:** Use `npx expo start --offline` to skip SDK checks

### Issue: Cache issues
**Solution:** Run `npx expo start --clear` to clear Metro cache

## Development Workflow

1. **Start the development server**
   ```bash
   npm start
   ```

2. **Open on device/emulator**
   - Press `a` for Android
   - Press `i` for iOS
   - Press `w` for web
   - Scan QR code with Expo Go app

3. **Make changes**
   - Hot reload is enabled by default
   - Changes appear instantly

4. **Test API endpoints**
   - Backend runs on same port as Expo
   - tRPC routes available at `/api/trpc`

## Production Deployment

1. Update `.env` with production API URL
2. Build the app:
   ```bash
   npx expo build:android
   npx expo build:ios
   ```
3. Deploy backend separately (Vercel, Railway, etc.)
4. Update API URL in environment variables

## Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [tRPC Documentation](https://trpc.io/)
- [React Query Documentation](https://tanstack.com/query)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [NativeWind Documentation](https://www.nativewind.dev/)

## Support

For issues or questions, refer to the documentation links above or check the project's issue tracker.
