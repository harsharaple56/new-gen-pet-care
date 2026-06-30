import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Splash: undefined;
  OnboardingOne: undefined;
  OnboardingTwo: undefined;
  Login: undefined;
  Otp: { phone?: string } | undefined;
  SetupProfile: undefined;
  Dashboard: undefined;
  PetListingFeed: undefined;
  SearchFilter: undefined;
  FilterActiveState:
    | { species?: string[]; verifiedOnly?: boolean; priceMin?: number; priceMax?: number }
    | undefined;
  PetDetails: { petId: string };
  AddPetListing: undefined;
  MyPetListings: undefined;
  WishlistFavorites: undefined;
  MapView: undefined;
  RegisterShop: undefined;
  ShopDashboard: undefined;
  ShopDetails: { shopId: string };
  SellerTrustProfile: { sellerId: string };
  WriteReview: { shopId?: string; petId?: string; targetName?: string };
  ReportListing: { shopId?: string; petId?: string; targetUserId?: string; targetName?: string };
  Chat: { chatId: string };
  ProfileSettings: undefined;
  Notifications: undefined;
  SkeletonLoading: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
