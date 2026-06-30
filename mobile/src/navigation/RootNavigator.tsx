/**
 * RootNavigator — a single native stack hosting all 22 screens.
 * The floating BottomTabBar (rendered inside screens) navigates between the
 * main tabs, exactly matching the custom pill design in the references.
 */
import { NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { colors } from '@/constants/theme';
import {
  AddPetListingScreen,
  ChatScreen,
  DashboardScreen,
  FilterActiveStateScreen,
  LoginScreen,
  MapViewScreen,
  MyPetListingsScreen,
  NotificationsScreen,
  OnboardingOneScreen,
  OnboardingTwoScreen,
  OtpScreen,
  PetDetailsScreen,
  PetListingFeedScreen,
  ProfileSettingsScreen,
  RegisterShopScreen,
  SearchFilterScreen,
  SellerTrustProfileScreen,
  SetupProfileScreen,
  ShopDashboardScreen,
  ShopDetailsScreen,
  SkeletonLoadingScreen,
  SplashScreen,
  WishlistFavoritesScreen,
  WriteReviewScreen,
  ReportListingScreen,
} from '@/screens';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  dark: false,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.textDark,
    border: colors.border,
    notification: colors.coral,
  },
  fonts: {
    regular: { fontFamily: 'Poppins_400Regular', fontWeight: '400' as const },
    medium: { fontFamily: 'Poppins_500Medium', fontWeight: '500' as const },
    bold: { fontFamily: 'Poppins_700Bold', fontWeight: '700' as const },
    heavy: { fontFamily: 'Poppins_800ExtraBold', fontWeight: '800' as const },
  },
};

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      Splash: 'splash',
      OnboardingOne: 'onboarding-one',
      OnboardingTwo: 'onboarding-two',
      Login: 'login',
      Otp: 'otp',
      SetupProfile: 'setup-profile',
      Dashboard: 'dashboard',
      PetListingFeed: 'pet-feed',
      SearchFilter: 'search-filter',
      FilterActiveState: 'filter-active',
      PetDetails: 'pet/:petId',
      AddPetListing: 'add-pet',
      MyPetListings: 'my-listings',
      WishlistFavorites: 'wishlist',
      MapView: 'map',
      RegisterShop: 'register-shop',
      ShopDashboard: 'shop-dashboard',
      ShopDetails: 'shop/:shopId',
      SellerTrustProfile: 'seller/:sellerId',
      WriteReview: 'write-review',
      ReportListing: 'report',
      Chat: 'chat/:chatId',
      ProfileSettings: 'profile',
      Notifications: 'notifications',
      SkeletonLoading: 'skeleton',
    },
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="OnboardingOne" component={OnboardingOneScreen} />
        <Stack.Screen name="OnboardingTwo" component={OnboardingTwoScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Otp" component={OtpScreen} />
        <Stack.Screen name="SetupProfile" component={SetupProfileScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="PetListingFeed" component={PetListingFeedScreen} />
        <Stack.Screen
          name="SearchFilter"
          component={SearchFilterScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="FilterActiveState" component={FilterActiveStateScreen} />
        <Stack.Screen name="PetDetails" component={PetDetailsScreen} />
        <Stack.Screen name="AddPetListing" component={AddPetListingScreen} />
        <Stack.Screen name="MyPetListings" component={MyPetListingsScreen} />
        <Stack.Screen name="WishlistFavorites" component={WishlistFavoritesScreen} />
        <Stack.Screen name="MapView" component={MapViewScreen} />
        <Stack.Screen name="RegisterShop" component={RegisterShopScreen} />
        <Stack.Screen name="ShopDashboard" component={ShopDashboardScreen} />
        <Stack.Screen name="ShopDetails" component={ShopDetailsScreen} />
        <Stack.Screen
          name="SellerTrustProfile"
          component={SellerTrustProfileScreen}
          options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="WriteReview"
          component={WriteReviewScreen}
          options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="ReportListing"
          component={ReportListingScreen}
          options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="SkeletonLoading" component={SkeletonLoadingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
