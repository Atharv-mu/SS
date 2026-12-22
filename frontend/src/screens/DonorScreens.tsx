import React, { useState } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, ScrollView, Image, Switch, FlatList } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useApp, Donation } from '../context/AppContext';

// --- MAIN NAV CONTAINER ---
interface FlowProps {
  activeSubView: 'home' | 'post' | 'schedule' | 'history';
  setActiveSubView: (view: 'home' | 'post' | 'schedule' | 'history') => void;
}

export const DonorScreens: React.FC = () => {
  const [activeSubView, setActiveSubView] = useState<'home' | 'post' | 'schedule' | 'history'>('home');

  const renderContent = () => {
    switch (activeSubView) {
      case 'home':
        return <DonorHome activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'post':
        return <PostFood activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'schedule':
        return <ScheduleFood activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
      case 'history':
        return <DonorHistory activeSubView={activeSubView} setActiveSubView={setActiveSubView} />;
    }
  };

  return (
    <View style={styles.mainContainer}>
      {/* App Body Zone */}
      <View style={styles.contentZone}>{renderContent()}</View>

      {/* LOWER TAB BAR NAVIGATION (Exact Figma spec) */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setActiveSubView('home')}
        >
          <Text style={[styles.tabIcon, activeSubView === 'home' && styles.tabIconActive]}>🏠</Text>
          <Text style={[styles.tabText, activeSubView === 'home' && styles.tabTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setActiveSubView('post')}
        >
          <Text style={[styles.tabIcon, activeSubView === 'post' && styles.tabIconActive]}>➕</Text>
          <Text style={[styles.tabText, activeSubView === 'post' && styles.tabTextActive]}>Post</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setActiveSubView('schedule')}
        >
          <Text style={[styles.tabIcon, activeSubView === 'schedule' && styles.tabIconActive]}>📅</Text>
          <Text style={[styles.tabText, activeSubView === 'schedule' && styles.tabTextActive]}>Schedule</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabItem} 
          onPress={() => setActiveSubView('history')}
        >
          <Text style={[styles.tabIcon, activeSubView === 'history' && styles.tabIconActive]}>🕒</Text>
          <Text style={[styles.tabText, activeSubView === 'history' && styles.tabTextActive]}>History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ==========================================
// 1. DONOR HOME SCREEN
// ==========================================
const DonorHome: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { user, donations, logout } = useApp();

  // Stats calculation
  const totalWeight = donations
    .filter(d => d.donor_id === user?.id && d.status === 'approved')
    .reduce((sum, d) => sum + d.weight, 0);

  const pendingCount = donations
    .filter(d => d.donor_id === user?.id && d.status === 'pending').length;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Top Welcome Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.headerSub}>GOOD MORNING,</Text>
          <Text style={styles.headerTitle}>{user?.name || 'ABC Bakery'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Dashboard Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E9' }]}>
            <Text style={styles.statIconText}>⚖️</Text>
          </View>
          <Text style={styles.statLabel}>Food Rescued</Text>
          <Text style={styles.statValue}>{totalWeight} Kg</Text>
          <Text style={styles.statDelta}>+0% this month</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIconContainer, { backgroundColor: '#E1F5FE' }]}>
            <Text style={styles.statIconText}>⏳</Text>
          </View>
          <Text style={styles.statLabel}>Active Claims</Text>
          <Text style={styles.statValue}>{pendingCount}</Text>
          <Text style={styles.statDelta}>Needs review</Text>
        </View>
      </View>

      {/* Ready to Make an Impact? Card (Figma center illustration block) */}
      <View style={styles.impactCard}>
        <View style={styles.impactImageContainer}>
          <Text style={styles.impactImage}>🍎🥖🥛</Text>
        </View>
        <Text style={styles.impactTitle}>Ready to make an Impact?</Text>
        <Text style={styles.impactDesc}>
          Have leftover bakery items, prepared meals, or dairy? List them now and direct them to verified local shelves!
        </Text>
        <View style={styles.impactActions}>
          <TouchableOpacity 
            style={styles.impactPrimaryBtn}
            onPress={() => setActiveSubView('post')}
          >
            <Text style={styles.impactPrimaryBtnText}>+ Post Food</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.impactSecondaryBtn}
            onPress={() => setActiveSubView('schedule')}
          >
            <Text style={styles.impactSecondaryBtnText}>Schedule Regular Pickups</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Short quick view list of donor's listings */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Recent Donations</Text>
        <TouchableOpacity onPress={() => setActiveSubView('history')}>
          <Text style={styles.sectionLink}>View All</Text>
        </TouchableOpacity>
      </View>

      {donations.filter(d => d.donor_id === user?.id).slice(0, 2).map((item) => (
        <View key={item.id} style={styles.recentDonCard}>
          <View style={styles.recentDonHeader}>
            <Text style={styles.recentDonCategory}>{item.category}</Text>
            <View style={[
              styles.statusChip,
              item.status === 'approved' && { backgroundColor: COLORS.successBg },
              item.status === 'pending' && { backgroundColor: COLORS.warningBg },
              item.status === 'rejected' && { backgroundColor: COLORS.dangerBg }
            ]}>
              <Text style={[
                styles.statusChipText,
                item.status === 'approved' && { color: COLORS.successText },
                item.status === 'pending' && { color: COLORS.warningText },
                item.status === 'rejected' && { color: COLORS.dangerText }
              ]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.recentDonMeta}>
            🗓️ {item.pickup_date} • ⚖️ {item.weight} Kg
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};

// ==========================================
// 2. POST FOOD SCREEN
// ==========================================
const PostFood: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { createDonation } = useApp();
  const [category, setCategory] = useState<string>('BAKERY/GRAINS');
  const [weight, setWeight] = useState<string>('2');
  const [freshFor, setFreshFor] = useState<string>('1');
  const [packaging, setPackaging] = useState<boolean>(true);
  const [pickupDate, setPickupDate] = useState<string>('2026-05-22');
  const [pickupTime, setPickupTime] = useState<string>('13:00-14:00');
  const [instructions, setInstructions] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  const categories = ['BAKERY/GRAINS', 'MEAT/PROTEIN', 'DAIRY', 'PREPARED MEAL'];

  const handlePost = async () => {
    if (!weight || !pickupDate || !pickupTime) return;
    const ok = await createDonation({
      category,
      weight: parseFloat(weight),
      fresh_for: parseInt(freshFor),
      packaging: packaging ? 1 : 0,
      image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      pickup_date: pickupDate,
      pickup_time: pickupTime,
      gate_instructions: instructions,
      recurrence: 'none'
    });

    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setActiveSubView('home');
      }, 1500);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Post Food</Text>
      
      {success ? (
        <View style={styles.successToast}>
          <Text style={styles.successToastText}>🎉 Food Posted Successfully!</Text>
        </View>
      ) : null}

      <View style={styles.formCard}>
        <Text style={styles.formLabel}>Food Category</Text>
        <View style={styles.categoryRow}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[
                styles.categoryChip,
                category === cat && styles.categoryChipActive
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[
                styles.categoryChipText,
                category === cat && styles.categoryChipTextActive
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.formLabel}>Weight (in Kg)</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. 5"
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
        />

        <Text style={styles.formLabel}>Fresh For (in Days)</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. 2"
          keyboardType="numeric"
          value={freshFor}
          onChangeText={setFreshFor}
        />

        <View style={styles.toggleRow}>
          <Text style={styles.formLabel}>Packaging Included?</Text>
          <Switch 
            value={packaging}
            onValueChange={setPackaging}
            trackColor={{ false: '#767577', true: COLORS.primary }}
          />
        </View>

        {/* Photo Box Placeholder */}
        <Text style={styles.formLabel}>Add Food Image</Text>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderIcon}>📷</Text>
          <Text style={styles.imagePlaceholderText}>Verified Photo Recommended</Text>
        </View>

        <Text style={styles.formLabel}>Pickup Date</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="YYYY-MM-DD"
          value={pickupDate}
          onChangeText={setPickupDate}
        />

        <Text style={styles.formLabel}>Pickup Time Window</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. 13:00-14:00"
          value={pickupTime}
          onChangeText={setPickupTime}
        />

        <Text style={styles.formLabel}>Gate / Entry Instructions</Text>
        <TextInput 
          style={[styles.formInput, { height: 60 }]}
          placeholder="Leave security gate directives..."
          multiline
          value={instructions}
          onChangeText={setInstructions}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handlePost}>
          <Text style={styles.submitBtnText}>Post Food</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 3. SCHEDULE FOOD SCREEN
// ==========================================
const ScheduleFood: React.FC<FlowProps> = ({ setActiveSubView }) => {
  const { createDonation } = useApp();
  const [category, setCategory] = useState<string>('DAIRY');
  const [weight, setWeight] = useState<string>('5');
  const [freshFor, setFreshFor] = useState<string>('2');
  const [recurrence, setRecurrence] = useState<string>('daily');
  const [pickupTime, setPickupTime] = useState<string>('10:00-12:00');
  const [instructions, setInstructions] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  const handleSchedule = async () => {
    if (!weight) return;
    const ok = await createDonation({
      category,
      weight: parseFloat(weight),
      fresh_for: parseInt(freshFor),
      packaging: 1,
      image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600',
      pickup_date: 'Recurring Schedule',
      pickup_time: pickupTime,
      gate_instructions: instructions,
      recurrence
    });

    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setActiveSubView('home');
      }, 1500);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.scheduleHeader}>
        <View style={styles.calendarBadge}>
          <Text style={styles.calendarBadgeIcon}>📅</Text>
        </View>
        <Text style={styles.pageTitle}>Schedule Food</Text>
        <Text style={styles.pageSub}>Automate recurring listings to save time</Text>
      </View>

      {success ? (
        <View style={styles.successToast}>
          <Text style={styles.successToastText}>📅 Pickup Scheduled!</Text>
        </View>
      ) : null}

      <View style={styles.formCard}>
        <Text style={styles.formLabel}>Recurrence Pattern</Text>
        <View style={styles.recurrenceContainer}>
          {['daily', 'weekly', 'monthly'].map((p) => (
            <TouchableOpacity 
              key={p} 
              style={[
                styles.recurrenceBtn,
                recurrence === p && styles.recurrenceBtnActive
              ]}
              onPress={() => setRecurrence(p)}
            >
              <Text style={[
                styles.recurrenceBtnText,
                recurrence === p && styles.recurrenceBtnTextActive
              ]}>
                {p.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.formLabel}>Food Category</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. DAIRY"
          value={category}
          onChangeText={setCategory}
        />

        <Text style={styles.formLabel}>Expected Batch Weight (Kg)</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. 10"
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
        />

        <Text style={styles.formLabel}>Regular Pickup Hours</Text>
        <TextInput 
          style={styles.formInput}
          placeholder="e.g. 10:00 - 12:00"
          value={pickupTime}
          onChangeText={setPickupTime}
        />

        <Text style={styles.formLabel}>Pickup Instructions</Text>
        <TextInput 
          style={[styles.formInput, { height: 60 }]}
          placeholder="Directions for regularly assigned NGO drivers..."
          multiline
          value={instructions}
          onChangeText={setInstructions}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSchedule}>
          <Text style={styles.submitBtnText}>Schedule Regular Pickups</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 4. DONOR HISTORY SCREEN
// ==========================================
const DonorHistory: React.FC<FlowProps> = () => {
  const { user, donations } = useApp();
  const [search, setSearch] = useState<string>('');

  const myHistory = donations.filter(d => 
    d.donor_id === user?.id &&
    (search === '' || d.category.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <View style={styles.mainContainer}>
      <Text style={[styles.pageTitle, { paddingHorizontal: SPACING.md, paddingTop: SPACING.md }]}>History</Text>
      
      {/* Search Input Bar */}
      <View style={styles.searchBarContainer}>
        <TextInput 
          style={styles.searchBar}
          placeholder="Search records..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList 
        data={myHistory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyViewText}>No donation records found.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>{user?.name}</Text>
                <Text style={styles.historyDate}>
                  {item.pickup_date} • #{item.id}
                </Text>
              </View>

              <View style={[
                styles.statusChip,
                item.status === 'approved' && { backgroundColor: COLORS.successBg },
                item.status === 'pending' && { backgroundColor: COLORS.warningBg },
                item.status === 'rejected' && { backgroundColor: COLORS.dangerBg }
              ]}>
                <Text style={[
                  styles.statusChipText,
                  item.status === 'approved' && { color: COLORS.successText },
                  item.status === 'pending' && { color: COLORS.warningText },
                  item.status === 'rejected' && { color: COLORS.dangerText }
                ]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>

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
  impactCard: {
    backgroundColor: '#E8F5E9', // Light green brand container
    borderRadius: 24,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  impactImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  impactImage: {
    fontSize: 28,
  },
  impactTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  impactDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  impactActions: {
    width: '100%',
    gap: SPACING.sm,
  },
  impactPrimaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
  },
  impactPrimaryBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  impactSecondaryBtn: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  impactSecondaryBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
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
  recentDonCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recentDonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentDonCategory: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  recentDonMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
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
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: SPACING.md,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: SPACING.sm,
  },
  formInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginVertical: SPACING.sm,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.background,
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
  imagePlaceholder: {
    height: 100,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
  },
  imagePlaceholderIcon: {
    fontSize: 24,
  },
  imagePlaceholderText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.md,
    ...SHADOWS.light,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  successToast: {
    backgroundColor: COLORS.successBg,
    padding: SPACING.sm,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  successToastText: {
    color: COLORS.successText,
    fontWeight: '700',
  },
  scheduleHeader: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  calendarBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  calendarBadgeIcon: {
    fontSize: 24,
  },
  pageSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  recurrenceContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginVertical: SPACING.sm,
  },
  recurrenceBtn: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    alignItems: 'center',
  },
  recurrenceBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#E8F5E9',
  },
  recurrenceBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  recurrenceBtnTextActive: {
    color: COLORS.primary,
  },
  searchBarContainer: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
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
  emptyView: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyViewText: {
    color: COLORS.textSecondary,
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
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '700',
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
  categoryBadge: {
    backgroundColor: COLORS.categoryBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.categoryText,
  },
  historyWeight: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  }
});
