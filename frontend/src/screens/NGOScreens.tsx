import React, { useState } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, ScrollView, Image, FlatList, Dimensions, ActivityIndicator } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useApp, Donation, Claim } from '../context/AppContext';
import { MapMock } from '../components/MapMock';

interface FlowProps {
  activeSubView: 'home' | 'search' | 'map' | 'details' | 'claims' | 'history';
  setActiveSubView: (view: 'home' | 'search' | 'map' | 'details' | 'claims' | 'history') => void;
}

export const NGOScreens: React.FC = () => {
  const { currentScreen, navigateTo, selectedDonationId, setSelectedDonationId } = useApp();
  const [activeSubView, setActiveSubView] = useState<'home' | 'search' | 'map' | 'details' | 'claims' | 'history'>('home');

  const renderContent = () => {
    switch (activeSubView) {
      case 'home':
        return <NGOHome activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'search':
        return <SearchGrid activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'map':
        return <SearchMap activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'details':
        return <FoodDetails activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'claims':
        return <ClaimsList activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'history':
        return <NGOHistory activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
    }
  };

  return (
    <View style={styles.mainContainer}>
      {/* App Body Zone */}
      <View style={styles.contentZone}>{renderContent()}</View>

      {/* LOWER TAB BAR NAVIGATION */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => { setSelectedDonationId(null); setActiveSubView('home'); }}
        >
          <Text style={[styles.tabIcon, activeSubView === 'home' && styles.tabIconActive]}>🏠</Text>
          <Text style={[styles.tabText, activeSubView === 'home' && styles.tabTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => { setSelectedDonationId(null); setActiveSubView('search'); }}
        >
          <Text style={[styles.tabIcon, activeSubView === 'search' && styles.tabIconActive]}>🔍</Text>
          <Text style={[styles.tabText, activeSubView === 'search' && styles.tabTextActive]}>Search</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => { setSelectedDonationId(null); setActiveSubView('map'); }}
        >
          <Text style={[styles.tabIcon, activeSubView === 'map' && styles.tabIconActive]}>🗺️</Text>
          <Text style={[styles.tabText, activeSubView === 'map' && styles.tabTextActive]}>Map View</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => { setSelectedDonationId(null); setActiveSubView('claims'); }}
        >
          <Text style={[styles.tabIcon, activeSubView === 'claims' && styles.tabIconActive]}>🎒</Text>
          <Text style={[styles.tabText, activeSubView === 'claims' && styles.tabTextActive]}>Claims</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ==========================================
// 1. NGO HOME SCREEN
// ==========================================
const NGOHome: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { user, donations, logout, setSelectedDonationId } = useApp();

  const activeDonations = donations.filter(d => d.status === 'pending');

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Header Profile Block */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.headerSub}>WELCOME NGO SHELF,</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>{user?.name || 'Feed The Need'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Metrics Row */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E9' }]}>
            <Text style={styles.statIconText}>👥</Text>
          </View>
          <Text style={styles.statLabel}>Lives Impacted</Text>
          <Text style={styles.statValue}>2.5 K</Text>
          <Text style={styles.statDelta}>+12% this week</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIconContainer, { backgroundColor: '#E1F5FE' }]}>
            <Text style={styles.statIconText}>🍲</Text>
          </View>
          <Text style={styles.statLabel}>Meals Distributed</Text>
          <Text style={styles.statValue}>120</Text>
          <Text style={styles.statDelta}>From surplus feeds</Text>
        </View>
      </View>

      {/* Horizontal Carousel Section (Figma Nearby Surplus) */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Nearby Surplus</Text>
        <TouchableOpacity onPress={() => setActiveSubView('search')}>
          <Text style={styles.sectionLink}>View All</Text>
        </TouchableOpacity>
      </View>

      {activeDonations.length === 0 ? (
        <View style={styles.emptyCarousel}>
          <Text style={styles.emptyCarouselText}>No active listings nearby today.</Text>
        </View>
      ) : (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.carouselScroll}
        >
          {activeDonations.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.carouselCard}
              activeOpacity={0.9}
              onPress={() => {
                setSelectedDonationId(item.id);
                setActiveSubView('details');
              }}
            >
              <Image source={{ uri: item.image_url }} style={styles.carouselImg} />
              <View style={styles.carouselInfo}>
                <View style={styles.carouselHeaderRow}>
                  <Text style={styles.carouselCardTitle} numberOfLines={1}>{item.donor_name}</Text>
                  <Text style={styles.carouselDistance}>0.2 Km</Text>
                </View>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{item.category}</Text>
                </View>
                <Text style={styles.carouselMeta}>
                  ⚖️ {item.weight} Kg  •  🕒 {item.pickup_time}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Action Toggles for Quick Views */}
      <View style={[styles.sectionHeaderRow, { marginTop: SPACING.md }]}>
        <Text style={styles.sectionTitle}>Explore Methods</Text>
      </View>
      
      <View style={styles.exploreGrid}>
        <TouchableOpacity 
          style={styles.exploreBtn}
          onPress={() => setActiveSubView('search')}
        >
          <Text style={styles.exploreIcon}>🔍</Text>
          <Text style={styles.exploreTitle}>Grid Search View</Text>
          <Text style={styles.exploreDesc}>Browse active postings in beautiful responsive cards</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.exploreBtn, { backgroundColor: '#E0F7FA' }]}
          onPress={() => setActiveSubView('map')}
        >
          <Text style={styles.exploreIcon}>🗺️</Text>
          <Text style={[styles.exploreTitle, { color: '#00838F' }]}>Interactive Maps</Text>
          <Text style={styles.exploreDesc}>Pinpoint local donations on visual street grids</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 2. SEARCH GRID SCREEN
// ==========================================
const SearchGrid: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { donations, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, setSelectedDonationId } = useApp();
  const categories = ['ALL', 'BAKERY/GRAINS', 'MEAT/PROTEIN', 'DAIRY', 'PREPARED MEAL'];

  // Filter listings
  const filtered = donations.filter(d => {
    const matchStatus = d.status === 'pending';
    const matchSearch = searchQuery === '' || d.donor_name?.toLowerCase().includes(searchQuery.toLowerCase()) || d.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = !selectedCategory || selectedCategory === 'ALL' || d.category === selectedCategory;
    return matchStatus && matchSearch && matchCategory;
  });

  return (
    <View style={styles.mainContainer}>
      {/* Screen Title & Back Arrow */}
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => setActiveSubView('home')}>
          <Text style={styles.backBtnText}>⬅️ Home</Text>
        </TouchableOpacity>
        <Text style={styles.screenTitleText}>Active Surplus</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchBarContainer}>
        <TextInput 
          style={styles.searchBar}
          placeholder="Search by business, category..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Category horizontal filters */}
      <View style={{ height: 45 }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: SPACING.md, gap: SPACING.xs }}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                (selectedCategory === cat || (!selectedCategory && cat === 'ALL')) && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(cat === 'ALL' ? null : cat)}
            >
              <Text style={[
                styles.categoryChipText,
                (selectedCategory === cat || (!selectedCategory && cat === 'ALL')) && styles.categoryChipTextActive
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList 
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: SPACING.md, paddingBottom: 100 }}
        numColumns={1}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyViewText}>No active listings match your criteria.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.gridItemCard}
            activeOpacity={0.9}
            onPress={() => {
              setSelectedDonationId(item.id);
              setActiveSubView('details');
            }}
          >
            <Image source={{ uri: item.image_url }} style={styles.gridItemImg} />
            <View style={styles.gridItemInfo}>
              <View style={styles.gridItemHeaderRow}>
                <Text style={styles.gridItemTitle} numberOfLines={1}>{item.donor_name}</Text>
                <Text style={styles.gridItemDistance}>0.2 Km</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{item.category}</Text>
              </View>
              <Text style={styles.gridItemMeta}>
                ⚖️ {item.weight} Kg  •  🕒 {item.pickup_time}
              </Text>
              <Text style={styles.gridItemLoc} numberOfLines={1}>
                📍 {item.donor_address}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

// ==========================================
// 3. SEARCH MAP SCREEN
// ==========================================
const SearchMap: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { donations, setSelectedDonationId } = useApp();
  const activeDonations = donations.filter(d => d.status === 'pending');

  return (
    <View style={styles.mainContainer}>
      {/* Switch Header tabs */}
      <View style={styles.switchHeader}>
        <TouchableOpacity 
          style={styles.switchHeaderBtn}
          onPress={() => setActiveSubView('search')}
        >
          <Text style={styles.switchHeaderBtnText}>🗒️ List View</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.switchHeaderBtn, styles.switchHeaderBtnActive]}
        >
          <Text style={[styles.switchHeaderBtnText, styles.switchHeaderBtnTextActive]}>🗺️ Map View</Text>
        </TouchableOpacity>
      </View>

      {/* Embed MapMock component */}
      <MapMock 
        donations={activeDonations}
        onSelectDonation={(id) => {
          setSelectedDonationId(id);
          setActiveSubView('details');
        }}
      />
    </View>
  );
};

// ==========================================
// 4. FOOD DETAILS SCREEN
// ==========================================
const FoodDetails: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { donations, selectedDonationId, submitClaimRequest } = useApp();
  const [claiming, setClaiming] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const donation = donations.find(d => d.id === selectedDonationId);

  const handleClaim = async () => {
    if (!donation) return;
    setClaiming(true);
    setErrorMsg('');
    const res = await submitClaimRequest(donation.id);
    setClaiming(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setActiveSubView('claims');
      }, 1500);
    } else {
      setErrorMsg(res.error || 'Claiming failed');
    }
  };

  if (!donation) {
    return (
      <View style={styles.centeredView}>
        <Text style={styles.emptyViewText}>Donation details not found.</Text>
        <TouchableOpacity onPress={() => setActiveSubView('home')}>
          <Text style={styles.sectionLink}>Go Back Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Header row */}
      <TouchableOpacity 
        style={styles.backBtn}
        onPress={() => setActiveSubView('search')}
      >
        <Text style={styles.backBtnText}>⬅️ Back to Listings</Text>
      </TouchableOpacity>

      <Image source={{ uri: donation.image_url }} style={styles.detailsHeroImage} />

      {success ? (
        <View style={styles.successToast}>
          <Text style={styles.successToastIcon}>🔔</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.successToastTitle}>Claim Applied Successfully!</Text>
            <Text style={styles.successToastDesc}>Your request has been dispatched to {donation.donor_name}.</Text>
          </View>
        </View>
      ) : null}

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
        </View>
      ) : null}

      <View style={styles.detailsCard}>
        <View style={styles.detailsHeaderRow}>
          <Text style={styles.detailsTitle}>{donation.donor_name}</Text>
          <Text style={styles.detailsDistance}>0.2 Km away</Text>
        </View>

        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{donation.category}</Text>
        </View>

        {/* Dynamic Freshness Safety meter (Figma detail element) */}
        <Text style={styles.meterLabel}>Freshness Safety Window</Text>
        <View style={styles.meterContainer}>
          <View style={[
            styles.meterProgress, 
            { width: donation.fresh_for > 2 ? '100%' : donation.fresh_for === 2 ? '60%' : '30%' }
          ]} />
        </View>
        <Text style={styles.meterSub}>Good for {donation.fresh_for} day(s)</Text>

        {/* Technical features grids */}
        <View style={styles.featureGrid}>
          <View style={styles.featureBox}>
            <Text style={styles.featureEmoji}>⚖️</Text>
            <View>
              <Text style={styles.featureLabel}>TOTAL WEIGHT</Text>
              <Text style={styles.featureValue}>{donation.weight} Kg</Text>
            </View>
          </View>

          <View style={styles.featureBox}>
            <Text style={styles.featureEmoji}>📦</Text>
            <View>
              <Text style={styles.featureLabel}>PACKAGING</Text>
              <Text style={styles.featureValue}>
                {donation.packaging === 1 ? 'Included' : 'Bring Boxes'}
              </Text>
            </View>
          </View>
        </View>

        {/* Schedules */}
        <Text style={styles.sectionTitle}>Pickup Schedule</Text>
        <View style={styles.scheduleDetailCard}>
          <Text style={styles.scheduleText}>🗓️ Date: {donation.pickup_date}</Text>
          <Text style={styles.scheduleText}>🕒 Window: {donation.pickup_time}</Text>
        </View>

        {/* Entry guidelines */}
        {donation.gate_instructions ? (
          <>
            <Text style={[styles.sectionTitle, { marginTop: SPACING.md }]}>Entry & Gate Instructions</Text>
            <View style={styles.instructionsCard}>
              <Text style={styles.instructionsText}>{donation.gate_instructions}</Text>
            </View>
          </>
        ) : null}

        {/* Claim Request trigger */}
        <TouchableOpacity 
          style={styles.claimBtn}
          onPress={handleClaim}
          disabled={claiming}
        >
          {claiming ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.claimBtnText}>Request Food Claim</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 5. NGO CLAIMS LIST VIEW
// ==========================================
const ClaimsList: React.FC<FlowProps> = () => {
  const { claims, updateClaimStatus } = useApp();

  return (
    <View style={styles.mainContainer}>
      <Text style={[styles.pageTitle, { paddingHorizontal: SPACING.md, paddingTop: SPACING.md }]}>My Claims</Text>

      <FlatList 
        data={claims}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyViewText}>No claims submitted yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>{item.donor_name}</Text>
                <Text style={styles.historyDate}>
                  🗓️ {item.pickup_date} • 🕒 {item.pickup_time}
                </Text>
              </View>

              <View style={[
                styles.statusChip,
                item.status === 'approved' && { backgroundColor: COLORS.successBg },
                item.status === 'pending' && { backgroundColor: COLORS.warningBg },
                item.status === 'completed' && { backgroundColor: '#E0F7FA' },
                item.status === 'rejected' && { backgroundColor: COLORS.dangerBg }
              ]}>
                <Text style={[
                  styles.statusChipText,
                  item.status === 'approved' && { color: COLORS.successText },
                  item.status === 'pending' && { color: COLORS.warningText },
                  item.status === 'completed' && { color: '#00838F' },
                  item.status === 'rejected' && { color: COLORS.dangerText }
                ]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>

            {/* Approved directions contact panels (Figma Claims element) */}
            {item.status === 'approved' && (
              <View style={styles.approvedCard}>
                <Text style={styles.approvedTitle}>Pickup Directions & Contact</Text>
                <Text style={styles.approvedDesc}>📍 Location: {item.donor_address}</Text>
                <Text style={styles.approvedDesc}>📞 Phone: {item.donor_phone}</Text>
                
                <TouchableOpacity 
                  style={styles.completeBtn}
                  onPress={() => updateClaimStatus(item.id, 'completed')}
                >
                  <Text style={styles.completeBtnText}>Complete Pickup</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.historyFooter}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{item.category}</Text>
              </View>
              <Text style={styles.historyWeight}>{item.weight} Kg</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
};

// ==========================================
// 6. NGO HISTORY SCREEN
// ==========================================
const NGOHistory: React.FC<FlowProps> = () => {
  const { claims } = useApp();
  const completedClaims = claims.filter(c => c.status === 'completed');

  return (
    <View style={styles.mainContainer}>
      <Text style={[styles.pageTitle, { paddingHorizontal: SPACING.md, paddingTop: SPACING.md }]}>Distributions</Text>

      <FlatList 
        data={completedClaims}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyViewText}>No completed distributions yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>{item.donor_name}</Text>
                <Text style={styles.historyDate}>
                  🗓️ Completed • ⚖️ {item.weight} Kg
                </Text>
              </View>
              <View style={[styles.statusChip, { backgroundColor: '#E0F7FA' }]}>
                <Text style={[styles.statusChipText, { color: '#00838F' }]}>COMPLETED</Text>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentZone: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerSub: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1.5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    maxWidth: 260,
  },
  logoutBtn: {
    padding: 10,
    backgroundColor: '#ECEAE4',
    borderRadius: 12,
  },
  logoutBtnText: {
    fontSize: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    ...SHADOWS.light,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statIconText: {
    fontSize: 18,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  statDelta: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  carouselScroll: {
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  carouselCard: {
    width: 250,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  carouselImg: {
    width: '100%',
    height: 120,
  },
  carouselInfo: {
    padding: SPACING.md,
  },
  carouselHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  carouselCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    paddingRight: SPACING.xs,
  },
  carouselDistance: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  carouselMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  emptyCarousel: {
    height: 120,
    backgroundColor: '#F5F5F0',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E7E6DE',
  },
  emptyCarouselText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  exploreGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  exploreBtn: {
    flex: 1,
    backgroundColor: '#E8F5E9',
    borderRadius: 20,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  exploreIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  exploreTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  exploreDesc: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 14,
  },
  tabBar: {
    height: 75,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 15,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 20,
    color: COLORS.textSecondary,
  },
  tabIconActive: {
    transform: [{ scale: 1.1 }],
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  screenTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  searchBarContainer: {
    padding: SPACING.md,
  },
  searchBar: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#E8F5E9',
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  categoryChipTextActive: {
    color: COLORS.primary,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.categoryBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.categoryText,
  },
  gridItemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.light,
  },
  gridItemImg: {
    width: 100,
    height: '100%',
    minHeight: 110,
    borderRadius: 12,
  },
  gridItemInfo: {
    flex: 1,
    paddingLeft: SPACING.sm,
    justifyContent: 'space-between',
  },
  gridItemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridItemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    paddingRight: SPACING.xs,
  },
  gridItemDistance: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  gridItemMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  gridItemLoc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  emptyView: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyViewText: {
    color: COLORS.textSecondary,
  },
  switchHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 12,
    margin: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  switchHeaderBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  switchHeaderBtnActive: {
    backgroundColor: COLORS.primary,
  },
  switchHeaderBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  switchHeaderBtnTextActive: {
    color: COLORS.white,
  },
  centeredView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  backBtn: {
    marginBottom: SPACING.md,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  detailsHeroImage: {
    width: '100%',
    height: 200,
    borderRadius: 24,
    marginBottom: SPACING.md,
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  detailsDistance: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  meterLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  meterContainer: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  meterProgress: {
    height: '100%',
    backgroundColor: '#E65100', // Warning orange
    borderRadius: 4,
  },
  meterSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  featureGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginVertical: SPACING.md,
  },
  featureBox: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SPACING.sm,
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featureEmoji: {
    fontSize: 20,
  },
  featureLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  featureValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
  scheduleDetailCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SPACING.sm,
    marginVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scheduleText: {
    fontSize: 12,
    color: COLORS.text,
    lineHeight: 18,
  },
  instructionsCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: SPACING.sm,
    marginVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  instructionsText: {
    fontSize: 12,
    color: COLORS.text,
    lineHeight: 18,
  },
  claimBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.md,
    ...SHADOWS.light,
  },
  claimBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: COLORS.dangerBg,
    padding: SPACING.sm,
    borderRadius: 10,
    marginBottom: SPACING.md,
  },
  errorText: {
    color: COLORS.dangerText,
    fontSize: 12,
    fontWeight: '600',
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.light,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  historyDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  historyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: SPACING.sm,
  },
  historyWeight: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  approvedCard: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    borderRadius: 12,
    padding: SPACING.sm,
    marginVertical: SPACING.sm,
  },
  approvedTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.successText,
    marginBottom: 4,
  },
  approvedDesc: {
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  completeBtn: {
    backgroundColor: COLORS.successText,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  completeBtnText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  successToast: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: '#E8F5E9',
    borderColor: COLORS.primary,
    borderWidth: 2,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  successToastIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  successToastTitle: {
    color: '#1B5E20',
    fontWeight: '800',
    fontSize: 14,
  },
  successToastDesc: {
    color: '#2E7D32',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  }
});
