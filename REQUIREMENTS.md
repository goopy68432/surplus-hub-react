# Technical Requirements Specification

## 1. Introduction
This document defines the technical requirements for migrating **Surplus Hub** to a React-based stack. The system must support Web (Desktop/Mobile), Android, and iOS with feature parity.

## 2. Platform Support
- **Web**: Modern Browsers (Chrome, Safari, Firefox, Edge). Responsive design for Desktop & Mobile Web.
- **Android**: Android 8.0 (Oreo) and above.
- **iOS**: iOS 15.0 and above.

## 3. Functional Requirements

### 3.1 Authentication (Feature: Auth)
- **Login/Register**: Support Email/Password and Social Login (Google/Apple via Clerk).
- **Session Management**: Persistent login state across app restarts.
- **Security**: Secure storage of tokens (SecureStore on Mobile, HttpOnly Cookies on Web).

### 3.2 Home & Material Management (Feature: Home/Material)
- **Material Feed**: Infinite scroll list of construction materials.
- **Filtering**: Filter by category, location, and price.
- **Search**: Keyword search with debounce.
- **Detail View**: Comprehensive view with images, map location, and seller info.

### 3.3 Material Registration (Feature: Register)
- **Form Input**: Title, Description, Price, Category.
- **Media**: Upload multiple images (Camera capture & Gallery selection).
- **Location**: Auto-detect current location (GPS) or manual address entry.

### 3.4 Chat System (Feature: Chat)
- **Real-time Messaging**: 1:1 chat between Buyer and Seller.
- **Chat List**: List of active conversations.
- **Notifications**: Push notifications for new messages.

### 3.5 Community (Feature: Community)
- **Board**: List of community posts.
- **Interaction**: Write posts, comments, and likes.

### 3.6 User Profile (Feature: Profile)
- **Dashboard**: User stats (Trade count, Rating).
- **My Items**: List of items registered by the user.
- **Settings**: App preferences (Notifications, Theme).

## 4. Non-Functional Requirements

### 4.1 Performance
- **Web**: First Contentful Paint (FCP) < 1.5s, Lighthouse Score > 90.
- **Mobile**: 60fps animations, App launch time < 2s.

### 4.2 Offline Capabilities
- Basic offline support (Cached read-only data for previously visited screens).
- Optimistic updates for Likes and Messages.

### 4.3 Accessibility (a11y)
- Support Screen Readers (VoiceOver/TalkBack).
- Minimum touch target size (44x44px).

## 5. Migration Constraints & Risks
- **Data Migration**: Ensure existing user data is compatible with the new API schema (if changed).
- **Feature Parity**: Camera and Location features were mocked in Flutter; must be fully implemented in React Native.
- **Clerk Integration**: Migration from custom JWT to Clerk requires user migration strategy (out of scope for app code, but critical for backend).
