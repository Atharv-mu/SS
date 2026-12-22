import React from 'react';
import { View, StyleSheet, Text, Platform, Dimensions, ScrollView, Pressable, Linking } from 'react-native';
import { COLORS } from '../theme';

interface DeviceFrameProps {
  children: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children }) => {
  const isWeb = Platform.OS === 'web';

  if (!isWeb) {
    return <View style={styles.nativeContainer}>{children}</View>;
  }

  return (
    <View style={styles.webWrapper}>
      {/* Dynamic light glowing background for desktop web view */}
      <View style={styles.gradientBg} />

      <View style={styles.phoneOuterBorder}>
        {/* Physical Ring/Silent Switch & Buttons on Outer Border */}
        <View style={[styles.outerButton, { top: 120, left: -4, height: 30 }]} />
        <View style={[styles.outerButton, { top: 180, left: -4, height: 50 }]} />
        <View style={[styles.outerButton, { top: 240, left: -4, height: 50 }]} />
        <View style={[styles.outerButton, { top: 200, right: -4, height: 60 }]} />

        <View style={styles.phoneScreen}>
          {/* Top Notch / Dynamic Island */}
          <View style={styles.notchContainer}>
            <View style={styles.notchLeftTime}>
              <Text style={styles.notchTimeText}>9:41</Text>
            </View>
            <View style={styles.dynamicIsland}>
              <View style={styles.cameraLens} />
              <View style={styles.speakerGrille} />
            </View>
            <View style={styles.notchRightIcons}>
              {/* Signal Bars */}
              <View style={styles.signalIcon}>
                <View style={[styles.signalBar, { height: 4 }]} />
                <View style={[styles.signalBar, { height: 6 }]} />
                <View style={[styles.signalBar, { height: 8 }]} />
                <View style={[styles.signalBar, { height: 10 }]} />
              </View>
              {/* Wifi Icon */}
              <Text style={styles.statusSymbol}>📶</Text>
              {/* Battery Indicator */}
              <View style={styles.batteryIcon}>
                <View style={styles.batteryBody} />
                <View style={styles.batteryCap} />
              </View>
            </View>
          </View>

          {/* Actual Mobile App Render Zone */}
          <View style={styles.appContainer}>{children}</View>

          {/* Simulated Home Indicator Bar */}
          <View style={styles.homeIndicatorContainer}>
            <View style={styles.homeIndicator} />
          </View>
        </View>
      </View>
      
      {/* Technical label for web previewers */}
      <Text style={styles.previewTag}>Surplus App • Mobile Viewport Emulator</Text>

      {/* Premium APK Download Button */}
      <Pressable 
        style={styles.apkDownloadButton}
        onPress={() => Linking.openURL('/app-release.apk')}
      >
        <Text style={styles.apkBtnIcon}>📲</Text>
        <View style={styles.apkBtnTextContainer}>
          <Text style={styles.apkBtnTitle}>Download Android APK</Text>
          <Text style={styles.apkBtnSubtitle}>Direct Installer • v1.0.0</Text>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  webWrapper: {
    flex: 1,
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#0F1513', // Pitch dark green slate background
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  gradientBg: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    borderRadius: 300,
    backgroundColor: '#044D3A',
    opacity: 0.15,
    filter: 'blur(120px)',
    zIndex: 0,
  },
  phoneOuterBorder: {
    width: 402,
    height: 874,
    borderRadius: 50,
    backgroundColor: '#1E2422', // Milled titanium outer case
    padding: 10,
    boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.75)',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#343B38',
    zIndex: 10,
  },
  outerButton: {
    position: 'absolute',
    width: 4,
    backgroundColor: '#111',
    borderRadius: 2,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 40,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#0D0F0E',
  },
  notchContainer: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    backgroundColor: COLORS.background,
    zIndex: 100,
  },
  notchLeftTime: {
    width: 60,
    alignItems: 'flex-start',
  },
  notchTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    letterSpacing: -0.2,
  },
  dynamicIsland: {
    width: 110,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  cameraLens: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#121226',
    borderWidth: 1.5,
    borderColor: '#0A0A14',
  },
  speakerGrille: {
    width: 45,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1A1A1A',
  },
  notchRightIcons: {
    width: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  signalIcon: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1.5,
    width: 14,
    height: 10,
  },
  signalBar: {
    width: 2,
    backgroundColor: '#000000',
    borderRadius: 0.5,
  },
  statusSymbol: {
    fontSize: 10,
    color: '#000000',
  },
  batteryIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 20,
    height: 10,
  },
  batteryBody: {
    flex: 1,
    height: '100%',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  batteryCap: {
    width: 1.5,
    height: 4,
    backgroundColor: '#000000',
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
  },
  appContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  homeIndicatorContainer: {
    height: 20,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    position: 'absolute',
    bottom: 0,
    zIndex: 100,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#000000',
  },
  previewTag: {
    marginTop: 16,
    color: '#66756F',
    fontSize: 12,
    letterSpacing: 0.5,
    fontWeight: '500',
    zIndex: 10,
  },
  apkDownloadButton: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FC8019', // Swiggy Orange
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#FF9E4A',
    shadowColor: '#FC8019',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 100,
  },
  apkBtnIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  apkBtnTextContainer: {
    flexDirection: 'column',
  },
  apkBtnTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  apkBtnSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 1,
  }
});
