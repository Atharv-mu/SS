import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { COLORS, SPACING } from '../theme';
import { Donation } from '../context/AppContext';

interface MapMockProps {
  donations: Donation[];
  onSelectDonation: (id: string) => void;
}

export const MapMock: React.FC<MapMockProps> = ({ donations, onSelectDonation }) => {
  const [selectedDonId, setSelectedDonId] = useState<string | null>(null);

  // Map coordinates grid mapping (converting lat/lon to absolute visual positions)
  // New Delhi Okhla reference points mapping to visual 350x450 canvas
  const getVisualCoordinates = (donation: Donation) => {
    const defaultCoords = { x: 180, y: 220 };
    if (!donation.donor_latitude || !donation.donor_longitude) return defaultCoords;
    
    // Scaling calculations around New Delhi center
    const latBase = 28.5355; 
    const lonBase = 77.2638;
    
    const latDiff = donation.donor_latitude - latBase;
    const lonDiff = donation.donor_longitude - lonBase;

    // Map visual constraints
    const x = 180 + (lonDiff * 8000); 
    const y = 220 - (latDiff * 8000);

    // Bound visual checks
    return {
      x: Math.max(20, Math.min(310, x)),
      y: Math.max(40, Math.min(350, y))
    };
  };

  const activeDonation = donations.find(d => d.id === selectedDonId);

  return (
    <View style={styles.container}>
      {/* Visual Cartographic Map Layer */}
      <View style={styles.mapCanvas}>
        {/* Gridded guidelines */}
        <View style={styles.gridLineH} />
        <View style={[styles.gridLineH, { top: 150 }]} />
        <View style={[styles.gridLineH, { top: 300 }]} />
        <View style={styles.gridLineV} />
        <View style={[styles.gridLineV, { left: 130 }]} />
        <View style={[styles.gridLineV, { left: 260 }]} />

        {/* Parks & Water bodies visual indicators */}
        <View style={styles.parkZone} />
        <View style={styles.waterZone} />
        <View style={styles.commercialZone} />

        {/* Street Lines */}
        <View style={styles.streetMain} />
        <View style={styles.streetSecondary} />
        <View style={styles.streetDiagonal} />

        {/* Live Coordinate Pins */}
        {donations.map((don) => {
          const coords = getVisualCoordinates(don);
          const isSelected = don.id === selectedDonId;
          
          return (
            <TouchableOpacity
              key={don.id}
              activeOpacity={0.8}
              style={[
                styles.pinWrapper,
                { left: coords.x, top: coords.y }
              ]}
              onPress={() => setSelectedDonId(isSelected ? null : don.id)}
            >
              <View style={[
                styles.pinBubble, 
                isSelected && styles.pinBubbleSelected
              ]}>
                <Text style={styles.pinIconText}>
                  {don.category.includes('BAKERY') ? '🍞' :
                   don.category.includes('MEAT') ? '🍗' :
                   don.category.includes('DAIRY') ? '🥛' : '🍲'}
                </Text>
              </View>
              <View style={[
                styles.pinArrow,
                isSelected && styles.pinArrowSelected
              ]} />
            </TouchableOpacity>
          );
        })}

        {/* Active Claim Pop-up Card Overlay (Figma Map Carousel Card style) */}
        {activeDonation && (
          <View style={styles.carouselContainer}>
            <View style={styles.foodCard}>
              <Image 
                source={{ uri: activeDonation.image_url }} 
                style={styles.cardImage} 
              />
              <View style={styles.cardInfo}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {activeDonation.donor_name || 'Donor'}
                  </Text>
                  <Text style={styles.cardDistance}>
                    {(Math.random() * 4 + 0.2).toFixed(1)} Km
                  </Text>
                </View>

                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{activeDonation.category}</Text>
                </View>

                <Text style={styles.cardMeta}>
                  ⚖️ {activeDonation.weight} Kg  •  🕒 {activeDonation.pickup_time}
                </Text>

                <TouchableOpacity 
                  style={styles.detailsBtn}
                  onPress={() => {
                    onSelectDonation(activeDonation.id);
                  }}
                >
                  <Text style={styles.detailsBtnText}>View Listing Details</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECEBE4', // Cartography background
  },
  mapCanvas: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#E2E1D8',
    top: 50,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#E2E1D8',
    left: 40,
  },
  parkZone: {
    position: 'absolute',
    width: 140,
    height: 120,
    backgroundColor: '#E2F1E4', // Park green
    borderRadius: 8,
    top: 40,
    left: 20,
  },
  waterZone: {
    position: 'absolute',
    width: 80,
    height: 300,
    backgroundColor: '#E1F5FE', // Blue river
    borderRadius: 16,
    right: -20,
    top: 60,
    transform: [{ rotate: '15deg' }],
  },
  commercialZone: {
    position: 'absolute',
    width: 90,
    height: 90,
    backgroundColor: '#F5F5F0',
    borderWidth: 1,
    borderColor: '#E7E6DE',
    borderRadius: 4,
    bottom: 40,
    left: 40,
  },
  streetMain: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 24,
    backgroundColor: '#FFFFFF', // Wide road
    top: 220,
  },
  streetSecondary: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 16,
    backgroundColor: '#FFFFFF',
    left: 180,
  },
  streetDiagonal: {
    position: 'absolute',
    width: 600,
    height: 12,
    backgroundColor: '#FFFFFF',
    top: 100,
    left: -100,
    transform: [{ rotate: '-30deg' }],
  },
  pinWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 48,
    zIndex: 50,
  },
  pinBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  pinBubbleSelected: {
    borderColor: COLORS.dangerText,
    transform: [{ scale: 1.15 }],
  },
  pinIconText: {
    fontSize: 14,
  },
  pinArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderLeftColor: 'transparent',
    borderRightWidth: 6,
    borderRightColor: 'transparent',
    borderTopWidth: 8,
    borderTopColor: COLORS.primary,
    marginTop: -2,
  },
  pinArrowSelected: {
    borderTopColor: COLORS.dangerText,
  },
  carouselContainer: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    zIndex: 90,
  },
  foodCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImage: {
    width: 90,
    height: '100%',
    minHeight: 110,
    borderRadius: 12,
  },
  cardInfo: {
    flex: 1,
    paddingLeft: SPACING.sm,
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    paddingRight: SPACING.xs,
  },
  cardDistance: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.categoryBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.categoryText,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  detailsBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  detailsBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  }
});
