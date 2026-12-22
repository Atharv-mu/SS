import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:cached_network_image/cached_network_image.dart';

void main() {
  runApp(
    const ProviderScope(
      child: SurplusShareApp(),
    ),
  );
}

// ============================================================================
// 1. DATA MODELS & STATE PROVIDERS (RIVERPOD)
// ============================================================================

enum UserRole { donor, receiver }

class UserProfile {
  final String uid;
  final String name;
  final String email;
  final UserRole role;
  final String phone;
  final String address;
  final double rating;
  final int totalDonations;
  final int reviewsCount;
  final bool isNgoVerified;
  final int wasteSavedKg;

  UserProfile({
    required this.uid,
    required this.name,
    required this.email,
    required this.role,
    required this.phone,
    required this.address,
    required this.rating,
    required this.totalDonations,
    required this.reviewsCount,
    required this.isNgoVerified,
    required this.wasteSavedKg,
  });

  UserProfile copyWith({UserRole? role, int? wasteSavedKg}) {
    return UserProfile(
      uid: uid,
      name: name,
      email: email,
      role: role ?? this.role,
      phone: phone,
      address: address,
      rating: rating,
      totalDonations: totalDonations,
      reviewsCount: reviewsCount,
      isNgoVerified: isNgoVerified,
      wasteSavedKg: wasteSavedKg ?? this.wasteSavedKg,
    );
  }
}

class SurplusItem {
  final String id;
  final String donorId;
  final String donorName;
  final double donorRating;
  final int donorTotalDonations;
  final int donorReviewsCount;
  final String category; // 'FOOD', 'CLOTHES', 'BOOKS'
  final String title;
  final String description;
  final double weightKg;
  final String imageUrl;
  final DateTime cookedOn;
  final int lifespanHours; // expiry indicator
  final String pickupWindow;
  final String approximateLandmark;
  final double distanceKm;
  final bool isClaimed;

  SurplusItem({
    required this.id,
    required this.donorId,
    required this.donorName,
    required this.donorRating,
    required this.donorTotalDonations,
    required this.donorReviewsCount,
    required this.category,
    required this.title,
    required this.description,
    required this.weightKg,
    required this.imageUrl,
    required this.cookedOn,
    required this.lifespanHours,
    required this.pickupWindow,
    required this.approximateLandmark,
    required this.distanceKm,
    this.isClaimed = false,
  });

  int get hoursRemaining {
    final expiry = cookedOn.add(Duration(hours: lifespanHours));
    final diff = expiry.difference(DateTime.now()).inHours;
    return diff > 0 ? diff : 0;
  }

  SurplusItem copyWith({bool? isClaimed}) {
    return SurplusItem(
      id: id,
      donorId: donorId,
      donorName: donorName,
      donorRating: donorRating,
      donorTotalDonations: donorTotalDonations,
      donorReviewsCount: donorReviewsCount,
      category: category,
      title: title,
      description: description,
      weightKg: weightKg,
      imageUrl: imageUrl,
      cookedOn: cookedOn,
      lifespanHours: lifespanHours,
      pickupWindow: pickupWindow,
      approximateLandmark: approximateLandmark,
      distanceKm: distanceKm,
      isClaimed: isClaimed ?? this.isClaimed,
    );
  }
}

class ClaimRequest {
  final String id;
  final String itemId;
  final String itemTitle;
  final String donorName;
  final String category;
  final String status; // 'PENDING', 'ACCEPTED', 'DONE'
  final DateTime requestedAt;
  final double weightKg;
  final String imageUrl;

  ClaimRequest({
    required this.id,
    required this.itemId,
    required this.itemTitle,
    required this.donorName,
    required this.category,
    required this.status,
    required this.requestedAt,
    required this.weightKg,
    required this.imageUrl,
  });

  ClaimRequest copyWith({String? status}) {
    return ClaimRequest(
      id: id,
      itemId: itemId,
      itemTitle: itemTitle,
      donorName: donorName,
      category: category,
      status: status ?? this.status,
      requestedAt: requestedAt,
      weightKg: weightKg,
      imageUrl: imageUrl,
    );
  }
}

// RIVERPOD CONTROLLERS

final authProvider = StateNotifierProvider<AuthNotifier, UserProfile?>((ref) => AuthNotifier());
class AuthNotifier extends StateNotifier<UserProfile?> {
  AuthNotifier() : super(null);

  void login(String email, UserRole role) {
    state = UserProfile(
      uid: 'user-${DateTime.now().millisecondsSinceEpoch}',
      name: email.contains('donor') ? 'Royal Bakery Delhi' : 'Hope Children Foundation',
      email: email,
      role: role,
      phone: '+91 98765 43210',
      address: 'Okhla Phase 3, Near Metro Station, New Delhi',
      rating: 4.8,
      totalDonations: 87,
      reviewsCount: 32,
      isNgoVerified: role == UserRole.receiver,
      wasteSavedKg: 245,
    );
  }

  void switchRole() {
    if (state != null) {
      final nextRole = state!.role == UserRole.donor ? UserRole.receiver : UserRole.donor;
      state = state!.copyWith(role: nextRole);
    }
  }

  void addImpactWeight(int kg) {
    if (state != null) {
      state = state!.copyWith(wasteSavedKg: state!.wasteSavedKg + kg);
    }
  }

  void logout() {
    state = null;
  }
}

final itemsProvider = StateNotifierProvider<ItemsNotifier, List<SurplusItem>>((ref) => ItemsNotifier());
class ItemsNotifier extends StateNotifier<List<SurplusItem>> {
  ItemsNotifier() : super(_initialItems);

  void postItem(SurplusItem item) {
    state = [item, ...state];
  }

  void claimItem(String id) {
    state = state.map((item) => item.id == id ? item.copyWith(isClaimed: true) : item).toList();
  }
}

final requestsProvider = StateNotifierProvider<RequestsNotifier, List<ClaimRequest>>((ref) => RequestsNotifier());
class RequestsNotifier extends StateNotifier<List<ClaimRequest>> {
  RequestsNotifier() : super(_initialRequests);

  void addRequest(ClaimRequest request) {
    state = [request, ...state];
  }

  void updateRequestStatus(String id, String status) {
    state = state.map((req) => req.id == id ? req.copyWith(status: status) : req).toList();
  }
}

final themeModeProvider = StateProvider<ThemeMode>((ref) => ThemeMode.light);
final selectedItemProvider = StateProvider<SurplusItem?>((ref) => null);
final showPreloaderProvider = StateProvider<bool>((ref) => true);

// SEED DATASETS

final List<SurplusItem> _initialItems = [
  SurplusItem(
    id: 'item-1',
    donorId: 'donor-1',
    donorName: 'Royal Bakery Delhi',
    donorRating: 4.8,
    donorTotalDonations: 87,
    donorReviewsCount: 32,
    category: 'FOOD',
    title: 'Fresh Baked Multi-grain Bread Baskets',
    description: '10 baskets of freshly baked organic multi-grain loaves. Ingredients are strictly vegetarian, packed in clean eco-friendly boxes.',
    weightKg: 8.5,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
    cookedOn: DateTime.now().subtract(const Duration(hours: 4)),
    lifespanHours: 6, // Expires in 2 hours
    pickupWindow: '5:00 PM - 7:00 PM today',
    approximateLandmark: 'Okhla Phase 3 Commercial Center',
    distanceKm: 0.8,
  ),
  SurplusItem(
    id: 'item-2',
    donorId: 'donor-2',
    donorName: 'Urban Wardrobes',
    donorRating: 4.5,
    donorTotalDonations: 43,
    donorReviewsCount: 15,
    category: 'CLOTHES',
    title: 'Kids Winter Woolen Sweaters Pack',
    description: 'Assorted pack of 15 kids woolen sweaters and cardigans. Dry-cleaned, packaged, and ready for distribution.',
    weightKg: 6.0,
    imageUrl: 'https://images.unsplash.com/photo-1551854838-212c50b4c184?w=600',
    cookedOn: DateTime.now().subtract(const Duration(days: 1)),
    lifespanHours: 120,
    pickupWindow: '10:00 AM - 6:00 PM',
    approximateLandmark: 'Connaught Place Block B',
    distanceKm: 2.3,
  ),
  SurplusItem(
    id: 'item-3',
    donorId: 'donor-3',
    donorName: 'City Library Hub',
    donorRating: 4.9,
    donorTotalDonations: 124,
    donorReviewsCount: 54,
    category: 'BOOKS',
    title: 'Primary School Storybooks and Novels',
    description: 'Educational books, colorful storybooks, and cartoon sketchbooks for children aged 5 to 12. Great condition!',
    weightKg: 12.0,
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600',
    cookedOn: DateTime.now().subtract(const Duration(days: 2)),
    lifespanHours: 720,
    pickupWindow: '9:00 AM - 5:00 PM',
    approximateLandmark: 'Saket Community Center',
    distanceKm: 1.4,
  ),
];

final List<ClaimRequest> _initialRequests = [
  ClaimRequest(
    id: 'req-1',
    itemId: 'item-3',
    itemTitle: 'Primary School Storybooks and Novels',
    donorName: 'City Library Hub',
    category: 'BOOKS',
    status: 'DONE',
    requestedAt: DateTime.now().subtract(const Duration(days: 3)),
    weightKg: 12.0,
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600',
  )
];

// ============================================================================
// 2. STYLING SCHEMES
// ============================================================================

const Color primaryColor = Color(0xFF1D9E75); // Brand Green
const Color backgroundLight = Color(0xFFFDFDF9);

ThemeData lightTheme = ThemeData(
  useMaterial3: true,
  brightness: Brightness.light,
  colorScheme: ColorScheme.fromSeed(
    seedColor: primaryColor,
    primary: primaryColor,
    background: backgroundLight,
  ),
  textTheme: GoogleFonts.outfitTextTheme(),
  cardTheme: const CardThemeData(
    elevation: 4,
    shadowColor: Colors.black26,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(16))),
  ),
);

ThemeData darkTheme = ThemeData(
  useMaterial3: true,
  brightness: Brightness.dark,
  colorScheme: ColorScheme.fromSeed(
    seedColor: primaryColor,
    primary: primaryColor,
    brightness: Brightness.dark,
  ),
  textTheme: GoogleFonts.outfitTextTheme(ThemeData.dark().textTheme),
  cardTheme: const CardThemeData(
    elevation: 4,
    shadowColor: Colors.black54,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(16))),
  ),
);

// ============================================================================
// 3. MAIN APP VIEWPORT
// ============================================================================

class SurplusShareApp extends ConsumerWidget {
  const SurplusShareApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeModeProvider);
    final showPreloader = ref.watch(showPreloaderProvider);

    return MaterialApp(
      title: 'SurplusShare',
      theme: lightTheme,
      darkTheme: darkTheme,
      themeMode: themeMode,
      debugShowCheckedModeBanner: false,
      home: showPreloader ? const StartupPreloader() : const MainShell(),
    );
  }
}

class MainShell extends ConsumerStatefulWidget {
  const MainShell({super.key});

  @override
  ConsumerState<MainShell> createState() => _MainShellState();
}

class _MainShellState extends ConsumerState<MainShell> {
  int _currentIndex = 0;
  final PageController _pageController = PageController();

  void _onTabTapped(int index) {
    setState(() {
      _currentIndex = index;
    });
    _pageController.animateToPage(
      index,
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: PageView(
        controller: _pageController,
        onPageChanged: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        children: const [
          BrowseTab(),
          RequestsTab(),
          PostTab(),
          MapTab(),
          ProfileTab(),
        ],
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Theme.of(context).cardColor,
          boxShadow: const [
            BoxShadow(
              color: Colors.black12,
              blurRadius: 10,
              offset: Offset(0, -2),
            )
          ],
        ),
        child: SafeArea(
          bottom: true,
          child: BottomNavigationBar(
            currentIndex: _currentIndex,
            onTap: _onTabTapped,
            type: BottomNavigationBarType.fixed,
            selectedItemColor: primaryColor,
            unselectedItemColor: Colors.grey.shade500,
            selectedLabelStyle: const TextStyle(fontWeight: FontWeight.bold),
            elevation: 0,
            items: const [
              BottomNavigationBarItem(icon: Icon(Icons.home_outlined), activeIcon: Icon(Icons.home), label: 'Home'),
              BottomNavigationBarItem(icon: Icon(Icons.folder_open_outlined), activeIcon: Icon(Icons.folder_open), label: 'Requests'),
              BottomNavigationBarItem(icon: Icon(Icons.add_circle_outline), activeIcon: Icon(Icons.add_circle), label: 'Post'),
              BottomNavigationBarItem(icon: Icon(Icons.map_outlined), activeIcon: Icon(Icons.map), label: 'Donors'),
              BottomNavigationBarItem(icon: Icon(Icons.person_outline), activeIcon: Icon(Icons.person), label: 'Profile'),
            ],
          ),
        ),
      ),
    );
  }
}

// ============================================================================
// 4. AUTH FLOW TRIGGER DIALOG
// ============================================================================

void triggerAuthGate(BuildContext context, WidgetRef ref, VoidCallback onSuccess) {
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    builder: (ctx) => const AuthGateSheet(),
  ).then((val) {
    if (ref.read(authProvider) != null) {
      onSuccess();
    }
  });
}

class AuthGateSheet extends ConsumerStatefulWidget {
  const AuthGateSheet({super.key});

  @override
  ConsumerState<AuthGateSheet> createState() => _AuthGateSheetState();
}

class _AuthGateSheetState extends ConsumerState<AuthGateSheet> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  UserRole _selectedRole = UserRole.receiver;
  bool _isSignUp = false;

  void _handleAuth() {
    if (_emailController.text.isEmpty || _passwordController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill in both email and password.')),
      );
      return;
    }
    ref.read(authProvider.notifier).login(_emailController.text, _selectedRole);
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Welcome, ${ref.read(authProvider)?.name}!')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 24,
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Center(
            child: Container(
              width: 50,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.shade300,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: 20),
          Text(
            _isSignUp ? 'Create SurplusShare Account' : 'Sign In Required',
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: primaryColor),
            textAlign: TextAlign.center,
          ),
          Text(
            _isSignUp ? 'Select your role and enter details to begin.' : 'Sign in to access post and claim actions.',
            style: const TextStyle(fontSize: 13, color: Colors.grey),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 20),

          // Role selection row
          if (_isSignUp) ...[
            const Text('SELECT ROLE', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1)),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: ChoiceChip(
                    label: const Center(child: Text('Receiver / NGO')),
                    selected: _selectedRole == UserRole.receiver,
                    selectedColor: primaryColor.withOpacity(0.15),
                    onSelected: (val) => setState(() => _selectedRole = UserRole.receiver),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ChoiceChip(
                    label: const Center(child: Text('Food Donor')),
                    selected: _selectedRole == UserRole.donor,
                    selectedColor: primaryColor.withOpacity(0.15),
                    onSelected: (val) => setState(() => _selectedRole = UserRole.donor),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],

          TextField(
            controller: _emailController,
            decoration: InputDecoration(
              labelText: 'Email Address',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              prefixIcon: const Icon(Icons.email_outlined),
            ),
            keyboardType: TextInputType.emailAddress,
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _passwordController,
            decoration: InputDecoration(
              labelText: 'Password',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              prefixIcon: const Icon(Icons.lock_outline),
            ),
            obscureText: true,
          ),
          const SizedBox(height: 20),

          ElevatedButton(
            onPressed: _handleAuth,
            style: ElevatedButton.styleFrom(
              backgroundColor: primaryColor,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: Text(_isSignUp ? 'Sign Up' : 'Let\'s Share Surplus!'),
          ),
          const SizedBox(height: 12),

          TextButton(
            onPressed: () {
              setState(() {
                _isSignUp = !_isSignUp;
              });
            },
            child: Text(_isSignUp ? 'Already have an account? Sign In' : 'New to SurplusShare? Sign Up'),
          ),

          // Quick testing credentials helper
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.grey.shade100,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('⚡ Developer Fast Login Credentials:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () {
                          _emailController.text = 'donor@surplus.com';
                          _passwordController.text = 'pass123';
                          setState(() => _selectedRole = UserRole.donor);
                        },
                        style: OutlinedButton.styleFrom(visualDensity: VisualDensity.compact),
                        child: const Text('Donor FastFill', style: TextStyle(fontSize: 10)),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () {
                          _emailController.text = 'ngo@surplus.com';
                          _passwordController.text = 'pass123';
                          setState(() => _selectedRole = UserRole.receiver);
                        },
                        style: OutlinedButton.styleFrom(visualDensity: VisualDensity.compact),
                        child: const Text('NGO FastFill', style: TextStyle(fontSize: 10)),
                      ),
                    ),
                  ],
                )
              ],
            ),
          )
        ],
      ),
    );
  }
}

// ============================================================================
// 5. TAB A: PUBLIC BROWSE / HOME
// ============================================================================

class BrowseTab extends ConsumerStatefulWidget {
  const BrowseTab({super.key});

  @override
  ConsumerState<BrowseTab> createState() => _BrowseTabState();
}

class _BrowseTabState extends ConsumerState<BrowseTab> {
  String _searchQuery = '';
  String _selectedCategory = 'ALL';
  String _needSearchQuery = '';
  bool _isNeedMatchingActive = false;

  @override
  Widget build(BuildContext context) {
    final selectedItem = ref.watch(selectedItemProvider);
    if (selectedItem != null) {
      return ItemDetailScreen(item: selectedItem);
    }

    final items = ref.watch(itemsProvider);
    final user = ref.watch(authProvider);

    // Apply standard search and chip filters
    var filtered = items.where((item) {
      final matchStatus = !item.isClaimed;
      final matchCategory = _selectedCategory == 'ALL' || item.category == _selectedCategory;
      final matchSearch = _searchQuery.isEmpty ||
          item.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          item.description.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          item.donorName.toLowerCase().contains(_searchQuery.toLowerCase());
      return matchStatus && matchCategory && matchSearch;
    }).toList();

    // AI NEED-MATCHING SIMULATION
    if (_isNeedMatchingActive && _needSearchQuery.isNotEmpty) {
      filtered = items.where((item) {
        // Semantic matches
        if (_needSearchQuery.toLowerCase().contains('children') || _needSearchQuery.toLowerCase().contains('kids') || _needSearchQuery.toLowerCase().contains('story')) {
          return item.category == 'BOOKS' || item.category == 'CLOTHES';
        }
        if (_needSearchQuery.toLowerCase().contains('eat') || _needSearchQuery.toLowerCase().contains('food') || _needSearchQuery.toLowerCase().contains('meals')) {
          return item.category == 'FOOD';
        }
        return true;
      }).toList();
    }

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: const BoxDecoration(
                color: primaryColor,
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.eco_outlined, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 8),
            Text(
              'SurplusShare',
              style: GoogleFonts.outfit(fontWeight: FontWeight.bold, color: primaryColor),
            ),
          ],
        ),
        actions: [
          if (user != null)
            Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Chip(
                avatar: const Icon(Icons.check_circle, size: 14, color: primaryColor),
                label: Text(user.role == UserRole.donor ? 'DONOR' : 'NGO/REC'),
                visualDensity: VisualDensity.compact,
              ),
            ),
        ],
      ),
      body: Column(
        children: [
          // Public Browse Banner Warning
          if (user == null)
            Container(
              color: Colors.amber.shade50,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: const Row(
                children: [
                  Icon(Icons.info_outline, color: Colors.amber, size: 16),
                  SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Browsing publicly. Sign in to send requests or post items.',
                      style: TextStyle(fontSize: 11, color: Colors.black87, fontWeight: FontWeight.bold),
                    ),
                  ),
                ],
              ),
            ),

          // Standard Search bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search fresh loaves, story books...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                contentPadding: const EdgeInsets.symmetric(vertical: 8),
              ),
              onChanged: (val) {
                setState(() {
                  _searchQuery = val;
                  _isNeedMatchingActive = false;
                });
              },
            ),
          ),

          // Gemini Need-Matching Semantic AI Search Input Box
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Card(
              color: primaryColor.withOpacity(0.06),
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              child: Padding(
                padding: const EdgeInsets.all(8.0),
                child: Row(
                  children: [
                    const Icon(Icons.psychology, color: primaryColor),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        decoration: const InputDecoration(
                          hintText: 'Gemini AI Match: "meals for kids"...',
                          border: InputBorder.none,
                          isDense: true,
                        ),
                        onChanged: (val) {
                          setState(() {
                            _needSearchQuery = val;
                          });
                        },
                      ),
                    ),
                    IconButton(
                      icon: Icon(_isNeedMatchingActive ? Icons.close : Icons.bolt, color: primaryColor),
                      onPressed: () {
                        setState(() {
                          _isNeedMatchingActive = !_isNeedMatchingActive;
                          if (!_isNeedMatchingActive) _needSearchQuery = '';
                        });
                      },
                    )
                  ],
                ),
              ),
            ),
          ),

          // Expiry Risk Warning Box if matching
          if (_isNeedMatchingActive && _needSearchQuery.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
              child: Row(
                children: [
                  const Icon(Icons.flash_on, size: 14, color: Colors.orange),
                  const SizedBox(width: 4),
                  Text(
                    'AI need matches activated for "${_needSearchQuery}"',
                    style: const TextStyle(fontSize: 10, color: Colors.orange, fontWeight: FontWeight.bold),
                  )
                ],
              ),
            ),

          // Filter chips row
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: ['ALL', 'FOOD', 'CLOTHES', 'BOOKS'].map((cat) {
                final isSelected = _selectedCategory == cat;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: FilterChip(
                    label: Text(cat),
                    selected: isSelected,
                    selectedColor: primaryColor.withOpacity(0.15),
                    onSelected: (val) {
                      setState(() {
                        _selectedCategory = cat;
                      });
                    },
                  ),
                );
              }).toList(),
            ),
          ),

          // Stream list of 3D rounded cards
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: filtered.length,
              itemBuilder: (ctx, idx) {
                final item = filtered[idx];
                return Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: Item3DCard(item: item),
                );
              },
            ),
          )
        ],
      ),
    );
  }
}

class Item3DCard extends ConsumerWidget {
  final SurplusItem item;

  const Item3DCard({super.key, required this.item});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final expiryShort = item.hoursRemaining <= 2;

    return GestureDetector(
      onTap: () {
        ref.read(selectedItemProvider.notifier).state = item;
      },
      child: Card(
        elevation: 4,
        shadowColor: Colors.black26,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Hero Image header
            Stack(
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                  child: Hero(
                    tag: 'img-${item.id}',
                    child: CachedNetworkImage(
                      imageUrl: item.imageUrl,
                      height: 160,
                      width: double.infinity,
                      fit: BoxFit.cover,
                      placeholder: (ctx, url) => Container(
                        height: 160,
                        color: Colors.grey.shade200,
                        child: const Center(child: CircularProgressIndicator(strokeWidth: 2)),
                      ),
                    ),
                  ),
                ),

                // Category badge overlay
                Positioned(
                  top: 12,
                  left: 12,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.black54,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      item.category,
                      style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),

                // Distance Badge Overlay
                Positioned(
                  top: 12,
                  right: 12,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: primaryColor,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      '${item.distanceKm} Km',
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
              ],
            ),

            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Expiry Risk Alert Warning Banner
                  if (expiryShort && item.category == 'FOOD')
                    Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.red.shade50,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: Colors.red.shade200),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.warning_amber, color: Colors.red, size: 12),
                          SizedBox(width: 6),
                          Text(
                            'AI Risk Alert: Expires in 2h, claim now!',
                            style: TextStyle(fontSize: 10, color: Colors.red, fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                    ),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          item.title,
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),

                  Row(
                    children: [
                      const Icon(Icons.storefront, size: 12, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(item.donorName, style: const TextStyle(fontSize: 12, color: Colors.grey)),
                      const SizedBox(width: 6),
                      Text('★ ${item.donorRating}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.amber)),
                    ],
                  ),
                  const SizedBox(height: 8),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '⚖ Weight: ${item.weightKg} Kg',
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.black54),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: expiryShort ? Colors.red.shade50 : Colors.green.shade50,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          'Expires in ${item.hoursRemaining} hours',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: expiryShort ? Colors.red : Colors.green,
                          ),
                        ),
                      )
                    ],
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }
}

// ============================================================================
// 6. DETAILED VIEW SCREEN (WITH GEOLOCATION RADII & PROFILE STATES)
// ============================================================================

class ItemDetailScreen extends ConsumerStatefulWidget {
  final SurplusItem item;

  const ItemDetailScreen({super.key, required this.item});

  @override
  ConsumerState<ItemDetailScreen> createState() => _ItemDetailScreenState();
}

class _ItemDetailScreenState extends ConsumerState<ItemDetailScreen> {
  bool _claiming = false;

  void _triggerClaim() {
    final user = ref.read(authProvider);
    if (user == null) {
      triggerAuthGate(context, ref, () {
        _submitRequest();
      });
    } else {
      _submitRequest();
    }
  }

  void _submitRequest() {
    setState(() {
      _claiming = true;
    });

    // Simulate Network Request
    Timer(const Duration(milliseconds: 1500), () {
      ref.read(itemsProvider.notifier).claimItem(widget.item.id);
      ref.read(requestsProvider.notifier).addRequest(
        ClaimRequest(
          id: 'req-${DateTime.now().millisecondsSinceEpoch}',
          itemId: widget.item.id,
          itemTitle: widget.item.title,
          donorName: widget.item.donorName,
          category: widget.item.category,
          status: 'PENDING',
          requestedAt: DateTime.now(),
          weightKg: widget.item.weightKg,
          imageUrl: widget.item.imageUrl,
        ),
      );

      setState(() {
        _claiming = false;
      });

      // Clear inline detail screen first
      ref.read(selectedItemProvider.notifier).state = null;

      // Show beautiful top in-app notification toast
      showPremiumInAppNotification(context, widget.item.donorName);
    });
  }

  @override
  Widget build(BuildContext context) {
    final item = widget.item;

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () {
            ref.read(selectedItemProvider.notifier).state = null;
          },
        ),
        title: const Text('Item Listing Details'),
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Hero Image Banner
            Hero(
              tag: 'img-${item.id}',
              child: CachedNetworkImage(
                imageUrl: item.imageUrl,
                height: 240,
                width: double.infinity,
                fit: BoxFit.cover,
              ),
            ),

            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Title + category Badge
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: primaryColor.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          item.category,
                          style: const TextStyle(color: primaryColor, fontSize: 10, fontWeight: FontWeight.bold),
                        ),
                      ),
                      Text(
                        '${item.distanceKm} Km away',
                        style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey),
                      )
                    ],
                  ),
                  const SizedBox(height: 8),

                  Text(
                    item.title,
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),

                  // Expiry Risk Alert Banner
                  if (item.category == 'FOOD')
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.orange.shade50,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.orange.shade200),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.flash_on, color: Colors.orange),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('AI FRESHNESS RATING: EXTREME RISK', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.orange)),
                                Text('Expires in ${item.hoursRemaining} hours! Cooked on: ${item.cookedOn.hour}:${item.cookedOn.minute.toString().padLeft(2, '0')}', style: const TextStyle(fontSize: 11)),
                              ],
                            ),
                          )
                        ],
                      ),
                    ),
                  const SizedBox(height: 16),

                  const Text('DESCRIPTION', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1)),
                  const SizedBox(height: 6),
                  Text(item.description, style: const TextStyle(fontSize: 14, height: 1.4)),
                  const SizedBox(height: 16),

                  // Approximate area map overlay message
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade100,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.location_on, color: primaryColor),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('APPROXIMATE LOCATION AREA', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.grey)),
                              Text(item.approximateLandmark, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                              const Text('(Actual address will be revealed to NGOs once the donor accepts requests.)', style: TextStyle(fontSize: 9, color: Colors.grey)),
                            ],
                          ),
                        )
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Donor Profile Segment
                  const Text('POSTED BY', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1)),
                  const SizedBox(height: 8),
                  Card(
                    elevation: 0,
                    color: Colors.grey.shade50,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: Colors.grey.shade200)),
                    child: Padding(
                      padding: const EdgeInsets.all(12.0),
                      child: Row(
                        children: [
                          Container(
                            width: 48,
                            height: 48,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(24),
                              color: primaryColor.withOpacity(0.2),
                            ),
                            child: const Center(child: Text('🏨', style: TextStyle(fontSize: 24))),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(item.donorName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                                Row(
                                  children: [
                                    const Icon(Icons.star, color: Colors.amber, size: 14),
                                    Text(' ${item.donorRating} ', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                                    Text('(${item.donorReviewsCount} reviews)', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                  ],
                                )
                              ],
                            ),
                          ),
                          Column(
                            children: [
                              Text('${item.donorTotalDonations}', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: primaryColor)),
                              const Text('DONATIONS', style: TextStyle(fontSize: 8, color: Colors.grey)),
                            ],
                          )
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Claim Trigger button
                  ElevatedButton(
                    onPressed: _triggerClaim,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                    child: _claiming
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text('Request Claim Surplus Item', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }
}

// ============================================================================
// 7. TAB B: REQUESTS (CLAIMS LOGGER & RATINGS)
// ============================================================================

class RequestsTab extends ConsumerWidget {
  const RequestsTab({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final requests = ref.watch(requestsProvider);
    final user = ref.watch(authProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('My Claims / Requests'),
      ),
      body: user == null
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text('🔒 Signed Out', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 6),
                    const Text('Please sign in to view requested surplus items.', style: TextStyle(color: Colors.grey), textAlign: TextAlign.center),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () => triggerAuthGate(context, ref, () {}),
                      child: const Text('Sign In'),
                    )
                  ],
                ),
              ),
            )
          : requests.isEmpty
              ? const Center(child: Text('No active claims submitted yet.'))
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: requests.length,
                  itemBuilder: (ctx, idx) {
                    final req = requests[idx];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Card(
                        child: Padding(
                          padding: const EdgeInsets.all(12.0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Row(
                                children: [
                                  ClipRRect(
                                    borderRadius: BorderRadius.circular(8),
                                    child: CachedNetworkImage(
                                      imageUrl: req.imageUrl,
                                      width: 60,
                                      height: 60,
                                      fit: BoxFit.cover,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(req.itemTitle, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                                        Text(req.donorName, style: const TextStyle(color: Colors.grey, fontSize: 12)),
                                        Text('⚖ Weight: ${req.weightKg} Kg • ${req.category}', style: const TextStyle(fontSize: 11)),
                                      ],
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: req.status == 'DONE'
                                          ? Colors.blue.shade50
                                          : req.status == 'ACCEPTED'
                                              ? Colors.green.shade50
                                              : Colors.orange.shade50,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Text(
                                      req.status,
                                      style: TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.bold,
                                        color: req.status == 'DONE'
                                            ? Colors.blue
                                            : req.status == 'ACCEPTED'
                                                ? Colors.green
                                                : Colors.orange,
                                      ),
                                    ),
                                  )
                                ],
                              ),

                              // Donor action panels
                              if (user.role == UserRole.donor && req.status == 'PENDING') ...[
                                const Divider(height: 20),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.end,
                                  children: [
                                    OutlinedButton(
                                      onPressed: () {
                                        ref.read(requestsProvider.notifier).updateRequestStatus(req.id, 'DONE');
                                        ref.read(authProvider.notifier).addImpactWeight(req.weightKg.toInt());
                                      },
                                      child: const Text('Accept Pickup'),
                                    ),
                                  ],
                                )
                              ],

                              // Rating panel for NGO after completed pickup
                              if (user.role == UserRole.receiver && req.status == 'DONE') ...[
                                const Divider(height: 20),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text('Rate this pickup:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                                    Row(
                                      children: List.generate(5, (starIdx) {
                                        return IconButton(
                                          icon: const Icon(Icons.star_border, color: Colors.amber, size: 18),
                                          onPressed: () {
                                            ScaffoldMessenger.of(context).showSnackBar(
                                              const SnackBar(content: Text('🎉 Thank you for rating the donor!')),
                                            );
                                          },
                                        );
                                      }),
                                    )
                                  ],
                                )
                              ]
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}

// ============================================================================
// 8. TAB C: POST SURPLUS (WITH GEMINI SMART DESCRIPTIONS)
// ============================================================================

class PostTab extends ConsumerStatefulWidget {
  const PostTab({super.key});

  @override
  ConsumerState<PostTab> createState() => _PostTabState();
}

class _PostTabState extends ConsumerState<PostTab> {
  final TextEditingController _titleController = TextEditingController();
  final TextEditingController _weightController = TextEditingController();
  final TextEditingController _lifespanController = TextEditingController();
  final TextEditingController _windowController = TextEditingController();
  final TextEditingController _descController = TextEditingController();

  String _selectedCategory = 'FOOD';
  String _geminiSuggestion = '';
  bool _posting = false;

  @override
  void initState() {
    super.initState();
    _titleController.addListener(_onTitleChanged);
  }

  @override
  void dispose() {
    _titleController.removeListener(_onTitleChanged);
    _titleController.dispose();
    super.dispose();
  }

  // Gemini AI Smart description suggester
  void _onTitleChanged() {
    final text = _titleController.text;
    if (text.isEmpty) {
      setState(() {
        _geminiSuggestion = '';
      });
      return;
    }

    // Simulate dynamic autocomplete suggestions from Gemini
    setState(() {
      if (text.toLowerCase().contains('bread')) {
        _geminiSuggestion = 'Delicious fresh baked artisan bread. Whole wheat, zero additives, baked fresh this morning at our kitchen.';
      } else if (text.toLowerCase().contains('sweater')) {
        _geminiSuggestion = 'Clean kids winter sweaters. Dry-cleaned and packed, ready to protect shelter families this winter.';
      } else if (text.toLowerCase().contains('book')) {
        _geminiSuggestion = 'Children educational textbooks and comic books. In excellent condition, suitable for primary shelf libraries.';
      } else {
        _geminiSuggestion = 'Freshly packed organic items. Stored in pristine conditions, ready for rapid pickup and distribution.';
      }
    });
  }

  void _handlePost() {
    final user = ref.read(authProvider);
    if (user == null) {
      triggerAuthGate(context, ref, () {});
      return;
    }

    if (_titleController.text.isEmpty || _weightController.text.isEmpty || _lifespanController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill in title, weight, and lifespan hours.')),
      );
      return;
    }

    setState(() {
      _posting = true;
    });

    Timer(const Duration(milliseconds: 1500), () {
      final newItem = SurplusItem(
        id: 'item-${DateTime.now().millisecondsSinceEpoch}',
        donorId: user.uid,
        donorName: user.name,
        donorRating: user.rating,
        donorTotalDonations: user.totalDonations + 1,
        donorReviewsCount: user.reviewsCount,
        category: _selectedCategory,
        title: _titleController.text,
        description: _descController.text.isEmpty ? _geminiSuggestion : _descController.text,
        weightKg: double.parse(_weightController.text),
        imageUrl: _selectedCategory == 'FOOD'
            ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'
            : _selectedCategory == 'CLOTHES'
                ? 'https://images.unsplash.com/photo-1551854838-212c50b4c184?w=600'
                : 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600',
        cookedOn: DateTime.now(),
        lifespanHours: int.parse(_lifespanController.text),
        pickupWindow: _windowController.text.isEmpty ? '12:00 PM - 5:00 PM' : _windowController.text,
        approximateLandmark: 'Okhla Industrial Area Landmark',
        distanceKm: 0.5,
      );

      ref.read(itemsProvider.notifier).postItem(newItem);

      setState(() {
        _posting = false;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('🎉 Surplus Item Posted Successfully!')),
      );

      // Clean controllers
      _titleController.clear();
      _weightController.clear();
      _lifespanController.clear();
      _windowController.clear();
      _descController.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Post Surplus Item'),
      ),
      body: user == null
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text('🔒 Authentication Required', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 6),
                    const Text('Only authenticated donors can submit listings.', style: TextStyle(color: Colors.grey), textAlign: TextAlign.center),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () => triggerAuthGate(context, ref, () {}),
                      child: const Text('Sign In to Post'),
                    )
                  ],
                ),
              ),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Card(
                    elevation: 4,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Text('POST NEW SURPLUS', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1)),
                          const SizedBox(height: 16),

                          DropdownButtonFormField<String>(
                            value: _selectedCategory,
                            decoration: InputDecoration(
                              labelText: 'Item Category',
                              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                            items: ['FOOD', 'CLOTHES', 'BOOKS'].map((cat) {
                              return DropdownMenuItem(value: cat, child: Text(cat));
                            }).toList(),
                            onChanged: (val) {
                              setState(() {
                                _selectedCategory = val!;
                              });
                            },
                          ),
                          const SizedBox(height: 12),

                          TextField(
                            controller: _titleController,
                            decoration: InputDecoration(
                              labelText: 'Item Title',
                              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                          ),
                          const SizedBox(height: 12),

                          // Gemini suggestion bubble
                          if (_geminiSuggestion.isNotEmpty)
                            GestureDetector(
                              onTap: () {
                                setState(() {
                                  _descController.text = _geminiSuggestion;
                                });
                              },
                              child: Container(
                                margin: const EdgeInsets.only(bottom: 12),
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: primaryColor.withOpacity(0.08),
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(color: primaryColor.withOpacity(0.3)),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Row(
                                      children: [
                                        Icon(Icons.psychology, size: 14, color: primaryColor),
                                        SizedBox(width: 6),
                                        Text('GEMINI SMART SUGGESTION (TAP TO FILL):', style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: primaryColor)),
                                      ],
                                    ),
                                    const SizedBox(height: 4),
                                    Text(_geminiSuggestion, style: const TextStyle(fontSize: 11, fontStyle: FontStyle.italic)),
                                  ],
                                ),
                              ),
                            ),

                          TextField(
                            controller: _descController,
                            maxLines: 3,
                            decoration: InputDecoration(
                              labelText: 'Detailed Description',
                              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                              hintText: 'Enter details or use AI suggestion...',
                            ),
                          ),
                          const SizedBox(height: 12),

                          Row(
                            children: [
                              Expanded(
                                child: TextField(
                                  controller: _weightController,
                                  decoration: InputDecoration(
                                    labelText: 'Weight (Kg)',
                                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                                  ),
                                  keyboardType: TextInputType.number,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: TextField(
                                  controller: _lifespanController,
                                  decoration: InputDecoration(
                                    labelText: 'Lifespan (Hours)',
                                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                                  ),
                                  keyboardType: TextInputType.number,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),

                          TextField(
                            controller: _windowController,
                            decoration: InputDecoration(
                              labelText: 'Pickup Hours Window',
                              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                              hintText: 'e.g. 5:00 PM - 7:00 PM today',
                            ),
                          ),
                          const SizedBox(height: 20),

                          ElevatedButton(
                            onPressed: _handlePost,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: primaryColor,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 14),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                            child: _posting
                                ? const CircularProgressIndicator(color: Colors.white)
                                : const Text('Post Surplus Share', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                          )
                        ],
                      ),
                    ),
                  )
                ],
              ),
            ),
    );
  }
}

// ============================================================================
// 9. TAB D: DONORS MAP (100% INTERACTIVE CANVAS-BASED MAP SIMULATOR)
// ============================================================================

class MapTab extends ConsumerStatefulWidget {
  const MapTab({super.key});

  @override
  ConsumerState<MapTab> createState() => _MapTabState();
}

class _MapTabState extends ConsumerState<MapTab> {
  String? _selectedDonorName;
  String _selectedCategory = 'FOOD';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Interactive Donors Map'),
      ),
      body: Stack(
        children: [
          // Styled Canvas Map representation
          GestureDetector(
            onTapUp: (details) {
              // Click mapping coordinates to markers
              final x = details.localPosition.dx;
              final y = details.localPosition.dy;

              if (x > 120 && x < 200 && y > 150 && y < 230) {
                setState(() => _selectedDonorName = 'Royal Bakery Delhi (Grains)');
              } else if (x > 220 && x < 300 && y > 250 && y < 330) {
                setState(() => _selectedDonorName = 'Urban Wardrobes (Clothes)');
              } else {
                setState(() => _selectedDonorName = null);
              }
            },
            child: CustomPaint(
              size: Size.infinite,
              painter: GridMapPainter(),
            ),
          ),

          // Map top filters search row
          Positioned(
            top: 16,
            left: 16,
            right: 16,
            child: Card(
              elevation: 4,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              child: const Padding(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                child: Row(
                  children: [
                    Icon(Icons.search, color: primaryColor),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text('Map Search: Okhla Delhi coordinate radius...', style: TextStyle(fontSize: 12, color: Colors.grey)),
                    ),
                  ],
                ),
              ),
            ),
          ),

          // Active Pin Overlay details card
          if (_selectedDonorName != null)
            Positioned(
              bottom: 24,
              left: 16,
              right: 16,
              child: Card(
                elevation: 6,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: primaryColor.withOpacity(0.12),
                          shape: BoxShape.circle,
                        ),
                        child: const Center(child: Text('🏨', style: TextStyle(fontSize: 22))),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(_selectedDonorName!, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                            const Text('Approximate Area: Okhla Phase 3', style: TextStyle(fontSize: 11, color: Colors.grey)),
                            const Row(
                              children: [
                                Icon(Icons.star, color: Colors.amber, size: 12),
                                Text(' 4.8 Rating • Verified donor', style: TextStyle(fontSize: 10, color: Colors.grey)),
                              ],
                            )
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, size: 18),
                        onPressed: () => setState(() => _selectedDonorName = null),
                      )
                    ],
                  ),
                ),
              ),
            )
        ],
      ),
    );
  }
}

class GridMapPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFFECEBE5) // light cartography background
      ..style = PaintingStyle.fill;

    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), paint);

    // Draw commercial parks & water bodies
    final zonePaint = Paint()
      ..color = const Color(0xFFE2F2E4)
      ..style = PaintingStyle.fill;
    canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(40, 60, 150, 110), const Radius.circular(8)), zonePaint);

    final waterPaint = Paint()
      ..color = const Color(0xFFE1F5FE)
      ..style = PaintingStyle.fill;
    canvas.drawOval(Rect.fromLTWH(size.width - 90, 100, 180, 400), waterPaint);

    // Draw main street lines
    final roadPaint = Paint()
      ..color = Colors.white
      ..strokeWidth = 24
      ..style = PaintingStyle.stroke;

    canvas.drawLine(Offset(0, size.height * 0.4), Offset(size.width, size.height * 0.4), roadPaint);
    canvas.drawLine(Offset(size.width * 0.5, 0), Offset(size.width * 0.5, size.height), roadPaint);

    // Draw markers/pins with values
    final pinPaint = Paint()
      ..color = primaryColor
      ..style = PaintingStyle.fill;

    // Pin 1: Grains/Royal Bakery
    canvas.drawCircle(const Offset(160, 190), 16, pinPaint);
    final textPainter = TextPainter(
      text: const TextSpan(text: '🍞', style: TextStyle(fontSize: 14)),
      textDirection: TextDirection.ltr,
    );
    textPainter.layout();
    textPainter.paint(canvas, const Offset(152, 180));

    // Pin 2: Clothes/Urban
    canvas.drawCircle(const Offset(260, 290), 16, pinPaint);
    final textPainter2 = TextPainter(
      text: const TextSpan(text: '👕', style: TextStyle(fontSize: 14)),
      textDirection: TextDirection.ltr,
    );
    textPainter2.layout();
    textPainter2.paint(canvas, const Offset(252, 280));
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// ============================================================================
// 10. TAB E: PROFILE (IMPACT COUNTER & ROLE SWITCHERS)
// ============================================================================

class ProfileTab extends ConsumerWidget {
  const ProfileTab({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authProvider);
    final themeMode = ref.watch(themeModeProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('My Profile'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (user == null) ...[
              Card(
                elevation: 4,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                child: Padding(
                  padding: const EdgeInsets.all(20.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Center(child: Text('👤', style: TextStyle(fontSize: 48))),
                      const SizedBox(height: 12),
                      const Text(
                        'Join SurplusShare today!',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Create an account to start sharing surplus food, clothes, and school books.',
                        style: TextStyle(fontSize: 12, color: Colors.grey),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () => triggerAuthGate(context, ref, () {}),
                        style: ElevatedButton.styleFrom(backgroundColor: primaryColor, foregroundColor: Colors.white),
                        child: const Text('Sign In / Sign Up'),
                      )
                    ],
                  ),
                ),
              ),
            ] else ...[
              // Profile Card Details
              Card(
                elevation: 4,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 60,
                            height: 60,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(30),
                              color: primaryColor.withOpacity(0.2),
                            ),
                            child: const Center(child: Text('🏨', style: TextStyle(fontSize: 32))),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(user.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                Text(user.email, style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                if (user.isNgoVerified)
                                  Container(
                                    margin: const EdgeInsets.only(top: 4),
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: Colors.blue.shade50,
                                      borderRadius: BorderRadius.circular(6),
                                      border: Border.all(color: Colors.blue.shade200),
                                    ),
                                    child: const Text('✓ VERIFIED NGO ORG', style: TextStyle(fontSize: 8, fontWeight: FontWeight.bold, color: Colors.blue)),
                                  )
                              ],
                            ),
                          )
                        ],
                      ),
                      const Divider(height: 30),

                      // Waste Saved impact counter (Figma stats block)
                      const Text('YOUR ECOLOGICAL IMPACT', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.grey, letterSpacing: 1)),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: Colors.green.shade50,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Column(
                                children: [
                                  Text('${user.wasteSavedKg} Kg', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.green)),
                                  const Text('Waste Prevented', style: TextStyle(fontSize: 10, color: Colors.green)),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: Colors.blue.shade50,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Column(
                                children: [
                                  Text('${user.totalDonations}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Colors.blue)),
                                  const Text('Total Contributions', style: TextStyle(fontSize: 10, color: Colors.blue)),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // Role Switcher Toggle
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Switch Active Role:', style: TextStyle(fontWeight: FontWeight.bold)),
                          TextButton(
                            onPressed: () {
                              ref.read(authProvider.notifier).switchRole();
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(content: Text('Switched to ${ref.read(authProvider)?.role == UserRole.donor ? 'Donor' : 'Receiver'} role.')),
                              );
                            },
                            child: Text(user.role == UserRole.donor ? 'Switch to NGO' : 'Switch to Donor'),
                          )
                        ],
                      ),

                      const Divider(height: 20),

                      ElevatedButton(
                        onPressed: () {
                          ref.read(authProvider.notifier).logout();
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.red.shade50,
                          foregroundColor: Colors.red,
                          elevation: 0,
                        ),
                        child: const Text('Log Out Account'),
                      )
                    ],
                  ),
                ),
              ),
            ],

            const SizedBox(height: 20),
            
            // App settings card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text('APPLICATION SETTINGS', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.grey, letterSpacing: 1)),
                    const SizedBox(height: 12),
                    
                    // Dark Mode Toggle
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Row(
                          children: [
                            Icon(Icons.dark_mode_outlined, size: 20),
                            SizedBox(width: 12),
                            Text('Dark Theme Support'),
                          ],
                        ),
                        Switch(
                          value: themeMode == ThemeMode.dark,
                          onChanged: (val) {
                            ref.read(themeModeProvider.notifier).state = val ? ThemeMode.dark : ThemeMode.light;
                          },
                        )
                      ],
                    ),
                  ],
                ),
              ),
            )
          ],
        ),
      ),
    );
  }
}

// ============================================================================
// 10. PREMIUM 3D PRELOADER & FLOAT NOTIFICATION SYSTEM
// ============================================================================

void showPremiumInAppNotification(BuildContext context, String donorName) {
  showGeneralDialog(
    context: context,
    barrierDismissible: true,
    barrierLabel: 'Notification',
    barrierColor: Colors.black.withOpacity(0.01),
    transitionDuration: const Duration(milliseconds: 350),
    pageBuilder: (context, anim1, anim2) {
      return Align(
        alignment: Alignment.topCenter,
        child: Padding(
          padding: const EdgeInsets.only(top: 60, left: 16, right: 16),
          child: Material(
            color: Colors.transparent,
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFE8F5E9),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: primaryColor, width: 2),
                boxShadow: const [
                  BoxShadow(
                    color: Colors.black12,
                    blurRadius: 12,
                    offset: Offset(0, 4),
                  )
                ],
              ),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: const BoxDecoration(
                      color: primaryColor,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.notifications_active, color: Colors.white, size: 20),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Claim Applied Successfully!',
                          style: TextStyle(
                            color: Color(0xFF1B5E20),
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Your request has been dispatched to $donorName.',
                          style: const TextStyle(
                            color: Color(0xFF2E7D32),
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    },
    transitionBuilder: (context, anim1, anim2, child) {
      return SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0, -1),
          end: Offset.zero,
        ).animate(CurvedAnimation(
          parent: anim1,
          curve: Curves.easeOutBack,
        )),
        child: child,
      );
    },
  );

  Timer(const Duration(milliseconds: 2500), () {
    Navigator.of(context, rootNavigator: true).pop();
  });
}

class StartupPreloader extends ConsumerStatefulWidget {
  const StartupPreloader({super.key});

  @override
  ConsumerState<StartupPreloader> createState() => _StartupPreloaderState();
}

class _StartupPreloaderState extends ConsumerState<StartupPreloader> with TickerProviderStateMixin {
  late AnimationController _rotationController;
  late AnimationController _pulseController;
  int _statusIndex = 0;
  late Timer _statusTimer;

  final List<String> _statuses = [
    'Connecting to Surplus Firebase...',
    'Rescuing delicious surplus items...',
    'Analyzing batch freshness coefficients...',
    'Locating verified NGO food shelves...',
    'Almost ready to make an impact!'
  ];

  @override
  void initState() {
    super.initState();

    _rotationController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat();

    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1000),
      lowerBound: 0.9,
      upperBound: 1.1,
    )..repeat(reverse: true);

    _statusTimer = Timer.periodic(const Duration(milliseconds: 1200), (timer) {
      if (mounted) {
        setState(() {
          if (_statusIndex < _statuses.length - 1) {
            _statusIndex++;
          } else {
            _statusTimer.cancel();
            ref.read(showPreloaderProvider.notifier).state = false;
          }
        });
      }
    });
  }

  @override
  void dispose() {
    _rotationController.dispose();
    _pulseController.dispose();
    _statusTimer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: backgroundLight,
      body: Stack(
        children: [
          Center(
            child: AnimatedBuilder(
              animation: _pulseController,
              builder: (context, child) {
                return Container(
                  width: 300 * _pulseController.value,
                  height: 300 * _pulseController.value,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: primaryColor.withOpacity(0.04),
                  ),
                );
              },
            ),
          ),
          Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                AnimatedBuilder(
                  animation: _rotationController,
                  builder: (context, child) {
                    final angle = _rotationController.value * 2 * 3.14159;
                    return Transform(
                      transform: Matrix4.identity()
                        ..setEntry(3, 2, 0.0015)
                        ..rotateX(0.4)
                        ..rotateY(angle),
                      alignment: Alignment.center,
                      child: Container(
                        width: 120,
                        height: 120,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [primaryColor, Color(0xFF167F5D)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          borderRadius: BorderRadius.circular(24),
                          boxShadow: [
                            BoxShadow(
                              color: primaryColor.withOpacity(0.4),
                              blurRadius: 20,
                              offset: const Offset(0, 10),
                            )
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(24),
                          child: CachedNetworkImage(
                            imageUrl: 'https://surplus-share-mobile-web.vercel.app/glowing_3d_leaf.png',
                            fit: BoxFit.cover,
                            placeholder: (ctx, url) => const Center(
                              child: CircularProgressIndicator(color: Colors.white),
                            ),
                            errorWidget: (ctx, url, error) => const Center(
                              child: Icon(
                                Icons.eco,
                                color: Colors.white,
                                size: 55,
                              ),
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 40),
                const Text(
                  'SurplusShare',
                  style: TextStyle(
                    fontSize: 32,
                    fontWeight: FontWeight.w900,
                    color: primaryColor,
                    letterSpacing: -0.5,
                  ),
                ),
                const Text(
                  'FEED SHELF NETWORK',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: Colors.grey,
                    letterSpacing: 3,
                  ),
                ),
                const SizedBox(height: 50),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: Colors.grey.shade200),
                    boxShadow: const [
                      BoxShadow(
                        color: Colors.black12,
                        blurRadius: 6,
                        offset: Offset(0, 2),
                      )
                    ],
                  ),
                  child: Text(
                    _statuses[_statusIndex],
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: Colors.grey.shade700,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
