import React, { useState, useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View, Text, Pressable, Image, Linking, ScrollView, Platform, Dimensions } from 'react-native';
import { AppProvider, useApp } from './src/context/AppContext';
import { DeviceFrame } from './src/components/DeviceFrame';
import { Preloader } from './src/components/Preloader';
import { LoginScreen } from './src/screens/LoginScreen';
import { DonorScreens } from './src/screens/DonorScreens';
import { NGOScreens } from './src/screens/NGOScreens';
import { COLORS } from './src/theme';

// ============================================================================
// 1. PRODUCT LANDING PAGE VIEW (FOR WEB SITE VIEWERS)
// ============================================================================

const LandingPage: React.FC = () => {
  const [windowWidth, setWindowWidth] = useState(Dimensions.get('window').width);

  useEffect(() => {
    const onChange = () => {
      setWindowWidth(Dimensions.get('window').width);
    };
    const subscription = Dimensions.addEventListener('change', onChange);
    return () => subscription.remove();
  }, []);

  const isDesktop = windowWidth >= 960;

  const handleDownload = () => {
    Linking.openURL('/app-release.apk');
  };

  return (
    <ScrollView contentContainerStyle={landingStyles.wrapper}>
      {/* Dynamic light glowing background for desktop web view */}
      <View style={landingStyles.glowCircle1} />
      <View style={landingStyles.glowCircle2} />

      <View style={[landingStyles.container, isDesktop ? landingStyles.containerRow : landingStyles.containerCol]}>
        
        {/* Left Column: Hero Content & Call to Actions */}
        <View style={[landingStyles.leftColumn, isDesktop ? landingStyles.leftColWidth : landingStyles.fullWidth]}>
          {/* Logo Brand Header */}
          <View style={landingStyles.logoRow}>
            <Text style={landingStyles.logoIcon}>🍃</Text>
            <Text style={landingStyles.logoText}>SurplusShare</Text>
          </View>

          {/* Impact Headline */}
          <Text style={landingStyles.headline}>
            Redistribute Surplus.{'\n'}
            <Text style={{ color: '#1D9E75' }}>Save Lives.</Text>
          </Text>

          {/* Hero Copy */}
          <Text style={landingStyles.subheading}>
            A premium, high-fidelity platform connecting food donors, restaurants, and bakeries with verified local NGOs to instantly redirect surplus food, clothes, and books to those in need.
          </Text>

          {/* Spectacular Glowing APK Download CTA Button */}
          <Pressable 
            style={landingStyles.downloadBtn}
            onPress={handleDownload}
          >
            <Text style={landingStyles.btnIcon}>📲</Text>
            <View style={landingStyles.btnTextCol}>
              <Text style={landingStyles.btnTitle}>Download Android APK</Text>
              <Text style={landingStyles.btnSubtitle}>Direct Installer • v1.0.0 • 51.5 MB</Text>
            </View>
          </Pressable>

          {/* Elegant Feature Bullets */}
          <View style={landingStyles.bulletsContainer}>
            <View style={landingStyles.bulletRow}>
              <Text style={landingStyles.bulletCheck}>✓</Text>
              <Text style={landingStyles.bulletText}>Real-time Geolocation Food Map</Text>
            </View>
            <View style={landingStyles.bulletRow}>
              <Text style={landingStyles.bulletCheck}>✓</Text>
              <Text style={landingStyles.bulletText}>Freshness & Expiry Countdown Timers</Text>
            </View>
            <View style={landingStyles.bulletRow}>
              <Text style={landingStyles.bulletCheck}>✓</Text>
              <Text style={landingStyles.bulletText}>Gemini AI Need-Matching semantic search</Text>
            </View>
            <View style={landingStyles.bulletRow}>
              <Text style={landingStyles.bulletCheck}>✓</Text>
              <Text style={landingStyles.bulletText}>Safe-area protective bottom navigation</Text>
            </View>
          </View>

          {/* Verified platform stats */}
          <View style={landingStyles.metricsRow}>
            <View style={landingStyles.metricCard}>
              <Text style={landingStyles.metricValue}>120+</Text>
              <Text style={landingStyles.metricLabel}>Verified NGOs</Text>
            </View>
            <View style={landingStyles.metricCard}>
              <Text style={landingStyles.metricValue}>245 Kg</Text>
              <Text style={landingStyles.metricLabel}>Waste Avoided</Text>
            </View>
            <View style={landingStyles.metricCard}>
              <Text style={landingStyles.metricValue}>4.9 ★</Text>
              <Text style={landingStyles.metricLabel}>Donor Rating</Text>
            </View>
          </View>
        </View>

        {/* Right Column: Virtual App Screenshot inside high-fidelity Phone Mockup */}
        <View style={[landingStyles.rightColumn, isDesktop ? landingStyles.rightColWidth : landingStyles.fullWidth]}>
          <View style={landingStyles.phoneOuterBorder}>
            {/* Side physical buttons */}
            <View style={[landingStyles.outerButton, { top: 120, left: -4, height: 30 }]} />
            <View style={[landingStyles.outerButton, { top: 180, left: -4, height: 50 }]} />
            <View style={[landingStyles.outerButton, { top: 240, left: -4, height: 50 }]} />
            <View style={[landingStyles.outerButton, { top: 200, right: -4, height: 60 }]} />

            <View style={landingStyles.phoneScreen}>
              {/* Phone Status Notch / Dynamic Island */}
              <View style={landingStyles.notchContainer}>
                <Text style={landingStyles.notchTime}>9:41</Text>
                <View style={landingStyles.dynamicIsland} />
                <Text style={landingStyles.notchStatus}>📶 🔋</Text>
              </View>

              {/* HIGH-FIDELITY APP SCREEN MOCKUP */}
              <View style={landingStyles.mockAppBody}>
                {/* Mock Header Row */}
                <View style={landingStyles.mockHeader}>
                  <View>
                    <Text style={landingStyles.mockHeaderWelcome}>WELCOME NGO SHELF,</Text>
                    <Text style={landingStyles.mockHeaderTitle}>Feed The Need 🏠</Text>
                  </View>
                  <Text style={landingStyles.mockHeaderBell}>🔔</Text>
                </View>

                {/* Mock Search Bar */}
                <View style={landingStyles.mockSearchContainer}>
                  <Text style={landingStyles.mockSearchText}>Search fresh loaves, story books...</Text>
                  <Text style={landingStyles.mockSearchIcon}>🔍</Text>
                </View>

                {/* Mock Category Filters */}
                <View style={landingStyles.mockCategoriesRow}>
                  <Text style={[landingStyles.mockChip, landingStyles.mockChipActive]}>ALL</Text>
                  <Text style={landingStyles.mockChip}>FOOD</Text>
                  <Text style={landingStyles.mockChip}>CLOTHES</Text>
                  <Text style={landingStyles.mockChip}>BOOKS</Text>
                </View>

                {/* Card Feed Header */}
                <Text style={landingStyles.mockSectionTitle}>Nearby Opportunities</Text>

                {/* Mock Card 1: Food Listing */}
                <View style={landingStyles.mockCard}>
                  <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600' }} 
                    style={landingStyles.mockCardImg} 
                  />
                  <View style={landingStyles.mockCardContent}>
                    <View style={landingStyles.mockCardHeader}>
                      <Text style={landingStyles.mockCardTitle} numberOfLines={1}>Fresh Baked Bread Baskets</Text>
                      <Text style={landingStyles.mockCardDist}>0.8 Km</Text>
                    </View>
                    <Text style={landingStyles.mockCardDonor} numberOfLines={1}>Royal Bakery Delhi • ★ 4.8</Text>
                    
                    <View style={landingStyles.mockCardFooter}>
                      <Text style={landingStyles.mockCardMeta}>⚖️ 8.5 Kg</Text>
                      <View style={landingStyles.mockBadge}>
                        <Text style={landingStyles.mockBadgeText}>⏰ Expires in 2 hours</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Mock Card 2: Clothes Listing */}
                <View style={landingStyles.mockCard}>
                  <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1551854838-212c50b4c184?w=600' }} 
                    style={landingStyles.mockCardImg} 
                  />
                  <View style={landingStyles.mockCardContent}>
                    <View style={landingStyles.mockCardHeader}>
                      <Text style={landingStyles.mockCardTitle} numberOfLines={1}>Kids Winter Sweaters</Text>
                      <Text style={landingStyles.mockCardDist}>2.3 Km</Text>
                    </View>
                    <Text style={landingStyles.mockCardDonor} numberOfLines={1}>Urban Wardrobes • ★ 4.5</Text>
                    
                    <View style={landingStyles.mockCardFooter}>
                      <Text style={landingStyles.mockCardMeta}>⚖️ 6.0 Kg</Text>
                      <View style={landingStyles.mockBadgeGreen}>
                        <Text style={landingStyles.mockBadgeTextGreen}>Dry-Cleaned</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Safe-Area Raised Bottom Tab Bar Mockup */}
                <View style={landingStyles.mockTabBar}>
                  <View style={landingStyles.mockTabItem}>
                    <Text style={landingStyles.mockTabIconActive}>🏠</Text>
                    <Text style={landingStyles.mockTabTextActive}>Home</Text>
                  </View>
                  <View style={landingStyles.mockTabItem}>
                    <Text style={landingStyles.mockTabIcon}>🔍</Text>
                    <Text style={landingStyles.mockTabText}>Search</Text>
                  </View>
                  <View style={landingStyles.mockTabItem}>
                    <Text style={landingStyles.mockTabIcon}>🗺️</Text>
                    <Text style={landingStyles.mockTabText}>Map</Text>
                  </View>
                  <View style={landingStyles.mockTabItem}>
                    <Text style={landingStyles.mockTabIcon}>🎒</Text>
                    <Text style={landingStyles.mockTabText}>Claims</Text>
                  </View>
                </View>

                {/* Mock indicator bar */}
                <View style={landingStyles.mockIndicator} />
              </View>
            </View>
          </View>
          
          <Text style={landingStyles.screenshotTag}>Virtual Mockup Device View</Text>
        </View>
      </View>
    </ScrollView>
  );
};

// ============================================================================
// 2. ROOT PLATFORM HYBRID SWITCHER
// ============================================================================

const AppContent: React.FC = () => {
  const { user } = useApp();
  const [showPreloader, setShowPreloader] = useState<boolean>(true);
  const isWeb = Platform.OS === 'web';

  // Direct Web Landing Page Mode
  if (isWeb) {
    return <LandingPage />;
  }

  // Native Mobile App Flow
  if (showPreloader) {
    return <Preloader onComplete={() => setShowPreloader(false)} />;
  }

  return (
    <DeviceFrame>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.container}>
          {!user ? (
            <LoginScreen />
          ) : user.role === 'donor' ? (
            <DonorScreens />
          ) : (
            <NGOScreens />
          )}
        </View>
      </SafeAreaView>
    </DeviceFrame>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

// ============================================================================
// 3. STYLESHEETS
// ============================================================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});

const landingStyles = StyleSheet.create({
  wrapper: {
    flexGrow: 1,
    backgroundColor: '#0A0E0C', // Dark Slate Emerald Green
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  glowCircle1: {
    position: 'absolute',
    width: 600,
    height: 600,
    borderRadius: 300,
    backgroundColor: '#0E5C44',
    opacity: 0.12,
    ...Platform.select({
      web: {
        filter: 'blur(130px)',
      }
    }),
    top: -100,
    left: -100,
    zIndex: 0,
  },
  glowCircle2: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: '#1E9D73',
    opacity: 0.08,
    ...Platform.select({
      web: {
        filter: 'blur(120px)',
      }
    }),
    bottom: -100,
    right: -100,
    zIndex: 0,
  },
  container: {
    maxWidth: 1200,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  containerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 40,
  },
  containerCol: {
    flexDirection: 'column',
    gap: 40,
  },
  leftColumn: {
    justifyContent: 'center',
  },
  leftColWidth: {
    width: '52%',
  },
  rightColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightColWidth: {
    width: '44%',
  },
  fullWidth: {
    width: '100%',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1D9E75',
    letterSpacing: -0.5,
  },
  headline: {
    fontSize: 44,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 52,
    letterSpacing: -1,
    marginBottom: 16,
  },
  subheading: {
    fontSize: 16,
    color: '#8A9B93',
    lineHeight: 24,
    marginBottom: 30,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FC8019', // Swiggy Orange
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 28,
    shadowColor: '#FC8019',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#FF9E4A',
    marginBottom: 35,
    maxWidth: 340,
  },
  downloadBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  btnIcon: {
    fontSize: 26,
    marginRight: 14,
  },
  btnTextCol: {
    flexDirection: 'column',
  },
  btnTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  btnSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  bulletsContainer: {
    gap: 12,
    marginBottom: 35,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bulletCheck: {
    color: '#1D9E75',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 12,
  },
  bulletText: {
    color: '#A0B0A7',
    fontSize: 14,
    fontWeight: '500',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 20,
  },
  metricCard: {
    backgroundColor: '#131A17',
    borderWidth: 1,
    borderColor: '#1D2A24',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  metricLabel: {
    fontSize: 11,
    color: '#667A70',
    fontWeight: '600',
    marginTop: 4,
  },
  phoneOuterBorder: {
    width: 330,
    height: 700,
    borderRadius: 44,
    backgroundColor: '#1E2422',
    padding: 8,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#343B38',
    ...Platform.select({
      web: {
        boxShadow: '0px 30px 60px -15px rgba(0, 0, 0, 0.8)',
      }
    }),
  },
  outerButton: {
    position: 'absolute',
    width: 4,
    backgroundColor: '#111',
    borderRadius: 2,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 36,
    backgroundColor: '#FDFDF9',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#0D0F0E',
  },
  notchContainer: {
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#FDFDF9',
  },
  notchTime: {
    fontSize: 11,
    fontWeight: '600',
    color: '#000000',
  },
  dynamicIsland: {
    width: 80,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#000000',
  },
  notchStatus: {
    fontSize: 9,
    color: '#000000',
  },
  mockAppBody: {
    flex: 1,
    backgroundColor: '#FDFDF9',
    position: 'relative',
  },
  mockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  mockHeaderWelcome: {
    fontSize: 8,
    fontWeight: '700',
    color: '#666',
    letterSpacing: 1,
  },
  mockHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1D9E75',
  },
  mockHeaderBell: {
    fontSize: 14,
  },
  mockSearchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    borderRadius: 10,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  mockSearchText: {
    fontSize: 11,
    color: '#999',
  },
  mockSearchIcon: {
    fontSize: 11,
  },
  mockCategoriesRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  mockChip: {
    fontSize: 9,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    color: '#666',
  },
  mockChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#1D9E75',
    color: '#1D9E75',
  },
  mockSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#222',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  mockCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ECEAE4',
    marginHorizontal: 16,
    marginBottom: 8,
    overflow: 'hidden',
    flexDirection: 'row',
    height: 76,
  },
  mockCardImg: {
    width: 76,
    height: 76,
  },
  mockCardContent: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
  },
  mockCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mockCardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#222',
    flex: 1,
  },
  mockCardDist: {
    fontSize: 8,
    fontWeight: '700',
    color: '#1D9E75',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  mockCardDonor: {
    fontSize: 9,
    color: '#777',
  },
  mockCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mockCardMeta: {
    fontSize: 9,
    color: '#555',
    fontWeight: '600',
  },
  mockBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mockBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#E65100',
  },
  mockBadgeGreen: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mockBadgeTextGreen: {
    fontSize: 8,
    fontWeight: '700',
    color: '#1D9E75',
  },
  mockTabBar: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    height: 52,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#ECEAE4',
    flexDirection: 'row',
    paddingBottom: 8, // protected safe area bottom
  },
  mockTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockTabIcon: {
    fontSize: 14,
    color: '#999',
  },
  mockTabIconActive: {
    fontSize: 14,
    color: '#1D9E75',
  },
  mockTabText: {
    fontSize: 8,
    color: '#999',
    fontWeight: '600',
    marginTop: 1,
  },
  mockTabTextActive: {
    fontSize: 8,
    color: '#1D9E75',
    fontWeight: '700',
    marginTop: 1,
  },
  mockIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 100,
    height: 3,
    backgroundColor: '#000',
    borderRadius: 1.5,
    alignSelf: 'center',
  },
  screenshotTag: {
    marginTop: 14,
    color: '#4B5B53',
    fontSize: 11,
    fontWeight: '600',
  },
});
