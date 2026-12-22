import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from './database.js';

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'SURPLUS_SECRET_KEY_2026';

// Middleware
app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token missing' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
};

// --- AUTHENTICATION ROUTES ---

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, address, latitude, longitude } = req.body;

    if (!name || !email || !password || !role || !phone || !address) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (role !== 'donor' && role !== 'ngo') {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const existingUser = await db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const newUser = await db.createUser({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      address,
      latitude: latitude || 28.5355, // default to Delhi coordinates if not supplied
      longitude: longitude || 77.2638
    });

    // Create token
    const token = jwt.sign(
      { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        address: newUser.address
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Create token
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      latitude: user.latitude,
      longitude: user.longitude
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// --- DONATION ROUTES ---

// Get active donations for NGO feed
app.get('/api/donations', authenticateToken, async (req, res) => {
  try {
    const { category, status } = req.query;
    
    // NGOs can search active/approved donations, donors can view lists.
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    else if (req.user.role === 'ngo') filter.status = 'pending'; // NGO only searches active pending requests by default

    const donations = await db.getDonations(filter);
    res.json(donations);
  } catch (err) {
    console.error('Fetch donations error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current donor's self-posted donations
app.get('/api/donations/my-donations', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({ error: 'Only donors can access self postings' });
    }
    const donations = await db.getDonations({ donor_id: req.user.id });
    res.json(donations);
  } catch (err) {
    console.error('Fetch my donations error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single donation details
app.get('/api/donations/:id', authenticateToken, async (req, res) => {
  try {
    const donation = await db.getDonationById(req.params.id);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }
    res.json(donation);
  } catch (err) {
    console.error('Fetch donation by ID error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new donation (One-time or Scheduled recurrence)
app.post('/api/donations', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({ error: 'Only food donors can create donations' });
    }

    const { category, weight, fresh_for, packaging, image_url, pickup_date, pickup_time, gate_instructions, recurrence } = req.body;

    if (!category || !weight || !fresh_for || !pickup_date || !pickup_time) {
      return res.status(400).json({ error: 'Required fields missing: category, weight, fresh_for, pickup_date, pickup_time' });
    }

    const newDonation = await db.createDonation({
      donor_id: req.user.id,
      category,
      weight: parseFloat(weight),
      fresh_for: parseInt(fresh_for),
      packaging: packaging ? 1 : 0,
      image_url: image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600', // default aesthetic food image
      pickup_date,
      pickup_time,
      gate_instructions: gate_instructions || '',
      recurrence: recurrence || 'none',
      status: 'pending'
    });

    res.status(201).json(newDonation);
  } catch (err) {
    console.error('Create donation error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update donation status (Approved / Rejected)
app.patch('/api/donations/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const donation = await db.getDonationById(req.params.id);
    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    // Security: Only the donor of this item can update the status directly
    if (req.user.role === 'donor' && donation.donor_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to change this listing status' });
    }

    await db.updateDonationStatus(req.params.id, status);
    res.json({ success: true, status });
  } catch (err) {
    console.error('Update donation status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// --- CLAIMS ROUTES ---

// Get active NGO claims / Donor received claims
app.get('/api/claims/my-claims', authenticateToken, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'ngo') {
      filter.ngo_id = req.user.id;
    } else {
      filter.donor_id = req.user.id;
    }

    const claims = await db.getClaims(filter);
    res.json(claims);
  } catch (err) {
    console.error('Fetch my claims error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit claim request (NGO)
app.post('/api/claims', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ngo') {
      return res.status(403).json({ error: 'Only NGOs can submit claim requests' });
    }

    const { donation_id } = req.body;
    if (!donation_id) {
      return res.status(400).json({ error: 'donation_id is required' });
    }

    const donation = await db.getDonationById(donation_id);
    if (!donation) {
      return res.status(404).json({ error: 'Donation listing not found' });
    }

    if (donation.status === 'completed' || donation.status === 'rejected') {
      return res.status(400).json({ error: 'This donation listing is no longer active' });
    }

    const newClaim = await db.createClaim({
      donation_id,
      ngo_id: req.user.id,
      status: 'pending'
    });

    res.status(201).json(newClaim);
  } catch (err) {
    console.error('Submit claim error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// Update claim status (Approve / Reject)
app.patch('/api/claims/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid claim status' });
    }

    const claim = await db.getClaimById(req.params.id);
    if (!claim) {
      return res.status(404).json({ error: 'Claim request not found' });
    }

    // Security: Only the donor of the food or claiming NGO can update
    const donation = await db.getDonationById(claim.donation_id);
    const isDonor = req.user.role === 'donor' && donation.donor_id === req.user.id;
    const isNgo = req.user.role === 'ngo' && claim.ngo_id === req.user.id;

    if (!isDonor && !isNgo) {
      return res.status(403).json({ error: 'Unauthorized to change this claim status' });
    }

    await db.updateClaimStatus(req.params.id, status);
    res.json({ success: true, status });
  } catch (err) {
    console.error('Update claim status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n=============================================`);
  console.log(`Surplus Food Redistribution Backend Running`);
  console.log(`Port: ${PORT}`);
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`=============================================\n`);
});
