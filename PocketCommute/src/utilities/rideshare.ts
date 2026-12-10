import * as Linking from 'expo-linking';

import type { HandoffTiming } from '@/utilities/handoffTiming';
import type { Location } from '@/types/location';

type RideUrls = {
  app: string;
  web: string;
};

const enc = encodeURIComponent;

export function uberUrls(pickup: Location, destination: Location): RideUrls {
  const query =
    'action=setPickup' +
    `&pickup[latitude]=${pickup.latitude}&pickup[longitude]=${pickup.longitude}` +
    `&pickup[nickname]=${enc(pickup.formattedAddress)}` +
    `&pickup[formatted_address]=${enc(pickup.formattedAddress)}` +
    `&dropoff[latitude]=${destination.latitude}&dropoff[longitude]=${destination.longitude}` +
    `&dropoff[nickname]=${enc(destination.formattedAddress)}` +
    `&dropoff[formatted_address]=${enc(destination.formattedAddress)}`;

  return {
    app: `uber://riderequest?${query}`,
    web: `https://m.uber.com/?${query}`,
  };
}

export function lyftUrls(pickup: Location, destination: Location): RideUrls {
  const query =
    `id=lyft&pickup[latitude]=${pickup.latitude}&pickup[longitude]=${pickup.longitude}` +
    `&destination[latitude]=${destination.latitude}` +
    `&destination[longitude]=${destination.longitude}` +
    // Optional experimental labels; provider handling must be tested on-device.
    `&pickup[address]=${enc(pickup.formattedAddress)}` +
    `&destination[address]=${enc(destination.formattedAddress)}`;

  return {
    app: `lyft://ridetype?${query}`,
    web: `https://ride.lyft.com/u?${query}`,
  };
}

export async function openRideApp({ app, web }: RideUrls, timing?: HandoffTiming): Promise<void> {
  try {
    await Linking.openURL(app);
    timing?.nativeSettled('resolved');
  } catch {
    timing?.nativeSettled('rejected');
    // Let a failed web fallback reject so the screen can display the error.
    timing?.fallbackStarted();
    try {
      await Linking.openURL(web);
      timing?.fallbackSettled('resolved');
    } catch (error) {
      timing?.fallbackSettled('rejected');
      throw error;
    }
  }
}
