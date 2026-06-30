/**
 * useTabNavigation — maps the custom BottomTabBar keys to stack routes.
 */
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { TabKey } from '@/components';
import type { RootStackParamList } from '@/navigation/types';

const ROUTE_BY_TAB: Record<TabKey, keyof RootStackParamList> = {
  home: 'Dashboard',
  search: 'PetListingFeed',
  sell: 'AddPetListing',
  map: 'MapView',
  profile: 'ProfileSettings',
};

export function useTabNavigation() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (tab: TabKey) => {
    navigation.navigate(ROUTE_BY_TAB[tab] as never);
  };
}
