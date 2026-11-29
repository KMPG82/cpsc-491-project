import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6750A4',
        tabBarInactiveTintColor: '#777080',
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: styles.label,
        tabBarStyle: [
          styles.bar,
          { height: 60 + insets.bottom, paddingBottom: Math.max(insets.bottom, 8) },
        ],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="commute"
        options={{
          title: 'Navigation',
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons name={focused ? 'compass' : 'compass-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="rideshare_input"
        options={{
          title: 'Rideshare',
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons name={focused ? 'car' : 'car-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E9E2F0',
    paddingTop: 7,
    elevation: 0,
    shadowOpacity: 0,
  },
  label: { fontSize: 12, fontWeight: '600' },
});
