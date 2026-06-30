# Pet Premium Care — Mobile (React Native + Expo)

Premium pet marketplace & care app. This package is the **frontend only**, built to
match the Figma PNG references in `/Screens` pixel-for-pixel. It runs entirely on
**mock data** — no backend required yet.

## Tech stack

- React Native + **Expo (SDK 51)**
- **TypeScript** (strict)
- **React Navigation** (native stack) with a custom floating tab bar
- **Zustand** for favourites/wishlist state
- **Poppins** font family (rounded type used throughout the designs)
- `@expo/vector-icons`, `expo-linear-gradient`

## Project structure

```
mobile/
  App.tsx                 # font loading + root navigator
  app.json
  babel.config.js         # @ -> ./src path alias
  tsconfig.json
  src/
    components/            # AppButton, AppInput, PetCard, ShopCard, FilterChip,
                          # Avatar, ScreenHeader, BottomTabBar, SkeletonCard,
                          # RatingBadge, TrustBadge, EmptyState, Screen
    constants/theme.ts    # colors, spacing, radius, fonts, shadows (design tokens)
    data/mock.ts          # mock pets, shops, chats, sellers, categories
    hooks/                # useTabNavigation
    navigation/           # RootNavigator + route types
    screens/              # all 22 screens
    store/                # favorites store (zustand)
    types/                # shared domain types
```

## Screens (PNG → file)

| Reference | Screen |
|---|---|
| screen-splash | `SplashScreen.tsx` |
| screen-ob-1 / ob-2 | `OnboardingOneScreen.tsx` / `OnboardingTwoScreen.tsx` |
| screen-login | `LoginScreen.tsx` |
| screen-otp | `OtpScreen.tsx` |
| screen-setup | `SetupProfileScreen.tsx` |
| screen-dashboard | `DashboardScreen.tsx` |
| pet-listing-feed | `PetListingFeedScreen.tsx` |
| search-filter | `SearchFilterScreen.tsx` |
| filter-active-state | `FilterActiveStateScreen.tsx` |
| pet-details | `PetDetailsScreen.tsx` |
| add-pet-listing | `AddPetListingScreen.tsx` |
| my-pet-listings | `MyPetListingsScreen.tsx` |
| wishlist-favorites | `WishlistFavoritesScreen.tsx` |
| map-view | `MapViewScreen.tsx` |
| register-shop | `RegisterShopScreen.tsx` |
| shop-dashboard | `ShopDashboardScreen.tsx` |
| shop-details | `ShopDetailsScreen.tsx` |
| seller-trust-profile | `SellerTrustProfileScreen.tsx` |
| chat-screen | `ChatScreen.tsx` |
| profile-settings | `ProfileSettingsScreen.tsx` |
| skeleton-loading | `SkeletonLoadingScreen.tsx` |

## Run

```bash
cd mobile
npm install
npm start         # then press i (iOS), a (Android) or scan the QR in Expo Go
```

> Images use remote URLs, so a device/emulator with internet access shows them.

## Notes

- The flow starts at the splash screen and walks through onboarding → login →
  OTP → setup → dashboard. The center paw / tab bar moves between the main tabs.
- All data lives in `src/data/mock.ts`. When the backend is ready, swap the mock
  imports for API service calls — the component layer won't need changes.
