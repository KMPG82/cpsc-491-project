import MaterialDesignIcons from '@react-native-vector-icons/material-design-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const purple = '#6750A4';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const compact = width < 360;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <View style={styles.brandIcon} accessible={false}>
            <MaterialDesignIcons name="routes" size={25} color={purple} />
          </View>
          <Text style={styles.brandName}>PocketCommute</Text>
        </View>

        <View style={styles.intro}>
          <Text accessibilityRole="header" style={[styles.heading, compact && styles.compactHeading]}>
            Where are you headed?
          </Text>
          <Text style={styles.subtitle}>A simpler way to get there.</Text>
        </View>

        <View style={styles.mapCard}>
          <Image
            source={require('@/assets/images/commute-map.svg')}
            style={styles.map}
            contentFit="cover"
            accessible={false}
          />
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Plan your commute</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Navigation. Find a route that fits your priorities."
            onPress={() => router.navigate('/(tabs)/commute')}
            style={({ pressed }) => [styles.card, styles.navigationCard, pressed && styles.pressed]}
          >
            <View style={[styles.cardIcon, styles.navigationIcon]} accessible={false}>
              <MaterialDesignIcons name="compass-outline" size={29} color={purple} />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle}>Navigation</Text>
              <Text style={styles.cardDescription}>Find a route that fits your priorities.</Text>
            </View>
            <MaterialDesignIcons name="arrow-right" size={23} color={purple} accessible={false} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Rideshare. Set your trip, then open Uber or Lyft."
            onPress={() => router.navigate('/(tabs)/rideshare_input')}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardIcon} accessible={false}>
              <MaterialDesignIcons name="car-outline" size={29} color={purple} />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle}>Rideshare</Text>
              <Text style={styles.cardDescription}>Set your trip, then open Uber or Lyft.</Text>
            </View>
            <MaterialDesignIcons name="arrow-right" size={23} color={purple} accessible={false} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  content: {
    width: '100%', maxWidth: 640, alignSelf: 'center',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 36,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: '#F0EAF8', alignItems: 'center', justifyContent: 'center',
  },
  brandName: { fontSize: 20, fontWeight: '700', color: '#35244F', letterSpacing: -0.5, flexShrink: 1 },
  intro: { marginTop: 34, marginBottom: 24 },
  heading: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -1, color: '#292132' },
  compactHeading: { fontSize: 30, lineHeight: 37 },
  subtitle: { fontSize: 16, lineHeight: 25, color: '#777080', marginTop: 10 },
  mapCard: { borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: '#EDE7F4' },
  map: { width: '100%', aspectRatio: 1.65 },
  section: { marginTop: 30, gap: 14 },
  sectionTitle: { fontSize: 21, lineHeight: 28, fontWeight: '700', color: '#35244F', marginBottom: 3 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 18, minHeight: 112, borderRadius: 23,
    borderWidth: 1, borderColor: '#E9E2F0', backgroundColor: '#FFFFFF',
  },
  navigationCard: { backgroundColor: '#F7F3FC', borderColor: '#EAE0F7' },
  cardIcon: {
    width: 52, height: 52, borderRadius: 17,
    backgroundColor: '#F3EEF9', alignItems: 'center', justifyContent: 'center',
  },
  navigationIcon: { backgroundColor: '#EAE0F7' },
  cardCopy: { flex: 1, gap: 6 },
  cardTitle: { fontSize: 19, fontWeight: '700', color: '#35244F' },
  cardDescription: { fontSize: 14, lineHeight: 21, color: '#777080' },
  pressed: { opacity: 0.7 },
});
