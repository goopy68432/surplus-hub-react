# Surplus Hub React Migration Architecture

## 1. Overview
This document outlines the architecture for the **Surplus Hub** migration from Flutter to a **React-based Monorepo**. The goal is to maximize code sharing between Web and Mobile platforms while delivering a native-quality experience.

## 2. Monorepo Structure (Turborepo)
We utilize **Turborepo** to manage the workspace, enabling shared dependencies and efficient build caching.

```
/surplus-hub-react
├── apps/
│   ├── web/            # Next.js (App Router) - Web Platform
│   └── mobile/         # Expo (React Native) - iOS & Android
├── packages/
│   ├── ui/             # Shared UI Components (NativeWind/Tailwind)
│   ├── core/           # Business Logic, API, Hooks, Types
│   └── config/         # Shared configurations (ESLint, TSConfig)
```

## 3. Technology Stack

| Category | Technology | Reasoning |
| :--- | :--- | :--- |
| **Monorepo** | **Turborepo** | Fast build system, easy configuration. |
| **Package Manager** | **pnpm** | Efficient disk space usage, fast installation. |
| **Web Framework** | **Next.js 14+** | Server-Side Rendering (SSR) for SEO, App Router. |
| **Mobile Framework** | **Expo SDK 50+** | Managed workflow, easy native module integration. |
| **Styling** | **NativeWind (Tailwind)** | Universal styling for Web & Mobile. |
| **State (Server)** | **TanStack Query** | Efficient data fetching, caching, and sync. |
| **State (Client)** | **Zustand** | Lightweight global state management. |
| **Navigation** | **Expo Router** | File-based routing for both Web & Mobile. |
| **Auth** | **Clerk** | Unified authentication for Next.js and Expo. |

## 4. Domain Architecture (Clean Architecture Adaptation)

We adapt the existing Flutter Clean Architecture into a React Service/Hook pattern.

### 4.1 Folder Structure (inside `packages/core` or `apps/*/src`)
```
src/
├── features/
│   ├── auth/           # Login, Register
│   ├── chat/           # Chat Rooms, Messages
│   ├── material/       # Material Listing, Detail, Registration
│   ├── community/      # Community Posts
│   └── profile/        # User Profile, Settings
├── shared/
│   ├── api/            # Axios setup, API Client
│   ├── hooks/          # Common hooks (useDebounce, etc.)
│   └── types/          # TypeScript Interfaces
```

### 4.2 Pattern Mapping

| Flutter Concept | React Equivalent | Example |
| :--- | :--- | :--- |
| **Repository** | **Service Functions** | `authService.login()` |
| **UseCase** | **Custom Hooks** | `useLogin()` (wraps useMutation) |
| **Bloc/Cubit** | **TanStack Query** | `useQuery(['user'], fetchUser)` |
| **Model** | **TS Interface** | `interface User { id: string; ... }` |

## 5. Navigation Strategy
We use **Expo Router** to provide a unified navigation experience.
- **File-based routing**: `app/index.tsx`, `app/(tabs)/home.tsx`.
- **Deep Linking**: Automatically handled by Expo Router.

## 6. State Management Details
- **Server State**: All API data is managed by **TanStack Query**.
    - Keys: `['materials', id]`, `['chat', roomId]`
    - Stale Time: Configured per feature (e.g., Materials: 5min, Chat: 0s).
- **Client State**: UI state (modals, filters) managed by **Zustand**.
    - `useUIStore`: `isSidebarOpen`, `themeMode`, etc.

## 7. Native Modules (Expo)
- **Camera**: `expo-image-picker`
- **Location**: `expo-location`
- **Notifications**: `expo-notifications`

## 8. CI/CD Pipeline
- **Web**: Vercel (Auto-deploy on git push).
- **Mobile**: EAS Build (Expo Application Services) for creating `.apk` and `.ipa`.
