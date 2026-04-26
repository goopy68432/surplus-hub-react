# Surplus Hub React Migration

This repository contains the **React-based Monorepo** for the Surplus Hub project, migrated from Flutter.

## 📂 Project Structure

```
surplus-hub-react/
├── apps/
│   ├── web/            # Next.js Application (Web Platform)
│   └── mobile/         # Expo Application (iOS & Android)
├── packages/
│   ├── ui/             # Shared UI Components
│   ├── config/         # Shared configurations (ESLint, TSConfig)
│   └── core/           # (Planned) Shared Business Logic
├── ARCHITECTURE.md     # Detailed Architecture Documentation
└── REQUIREMENTS.md     # Technical Requirements Specification
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm (or pnpm)

### Installation

```bash
npm install
```

### Running the Project

- **Web**: `npm run dev --workspace=web` (Starts Next.js on localhost:3000)
- **Mobile**: `npm run start --workspace=mobile` (Starts Expo Metro Bundler)

## 📝 Documentation

- [Architecture Design](./ARCHITECTURE.md)
- [Technical Requirements](./REQUIREMENTS.md)
- [Migration Report](../surplus-hub-flutter/MIGRATION_REPORT.md)

## ⚠️ Current Status (Migration Phase 1)

- **Monorepo Initialized**: Turborepo structure set up.
- **Web App**: Initialized with Next.js.
- **Mobile App**: Initialized with Expo (React Native).
- **Next Steps**:
    1.  Align React versions (Web is React 19, Mobile is React 18 - need to unify to React 18).
    2.  Configure NativeWind (Tailwind) for shared styling.
    3.  Begin porting Auth logic.
