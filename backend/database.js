import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const sqlitePath = path.join(DB_DIR, 'surplus.db');
const jsonDbPath = path.join(DB_DIR, 'db_fallback.json');

// Resilient database adapter
class DatabaseAdapter {
  constructor() {
    this.type = 'json';
    this.db = null;
    this.jsonData = {
      users: [],
      donations: [],
      claims: []
    };
    this.init();
  }

  async init() {
    try {
      // Try to load sqlite3
      const sqlite3 = (await import('sqlite3')).default;
      console.log('Successfully imported sqlite3. Using SQLite database...');
      this.type = 'sqlite';
      this.db = new sqlite3.Database(sqlitePath, (err) => {
        if (err) {
          console.error('Failed to connect to SQLite. Falling back to JSON database.', err);
          this.setupJsonDb();
        } else {
          this.setupSqliteDb();
        }
      });
    } catch (e) {
      console.log('SQLite driver not available. Falling back to JSON database...', e.message);
      this.setupJsonDb();
    }
  }

  setupJsonDb() {
    this.type = 'json';
    if (fs.existsSync(jsonDbPath)) {
      try {
        const raw = fs.readFileSync(jsonDbPath, 'utf8');
        this.jsonData = JSON.parse(raw);
        console.log('Loaded JSON database successfully.');
      } catch (err) {
        console.error('Error parsing JSON db, starting clean.', err);
        this.saveJsonDb();
      }
    } else {
      this.saveJsonDb();
    }
    this.seedDataIfEmpty();
  }

  saveJsonDb() {
    fs.writeFileSync(jsonDbPath, JSON.stringify(this.jsonData, null, 2), 'utf8');
  }

  setupSqliteDb() {
    // Create tables in SQLite
    this.db.serialize(() => {
      this.db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          latitude REAL NOT NULL,
          longitude REAL NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);

      this.db.run(`
        CREATE TABLE IF NOT EXISTS donations (
          id TEXT PRIMARY KEY,
          donor_id TEXT NOT NULL,
          category TEXT NOT NULL,
          weight REAL NOT NULL,
          fresh_for INTEGER NOT NULL,
          packaging INTEGER NOT NULL,
          image_url TEXT,
          pickup_date TEXT NOT NULL,
          pickup_time TEXT NOT NULL,
          gate_instructions TEXT,
          recurrence TEXT DEFAULT 'none',
          status TEXT DEFAULT 'pending',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (donor_id) REFERENCES users(id)
        )
      `);

      this.db.run(`
        CREATE TABLE IF NOT EXISTS claims (
          id TEXT PRIMARY KEY,
          donation_id TEXT NOT NULL,
          ngo_id TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (donation_id) REFERENCES donations(id),
          FOREIGN KEY (ngo_id) REFERENCES users(id)
        )
      `, () => {
        this.seedDataIfEmpty();
      });
    });
  }

  seedDataIfEmpty() {
    if (this.type === 'sqlite') {
      this.db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (!err && row.count === 0) {
          this.insertSeedData();
        }
      });
    } else {
      if (this.jsonData.users.length === 0) {
        this.insertSeedData();
      }
    }
  }

  insertSeedData() {
    console.log('Inserting seed data into the database...');
    // Seed Users
    const seedUsers = [
      {
        id: 'user-donor-1',
        name: 'ABC Bakery',
        email: 'donor@surplus.com',
        password: '$2a$10$S9G/Nve2N7k993Z8B57dMecO/E/dDdf5lY8e0b6h6.s0P/y/P25yG', // password123
        role: 'donor',
        phone: '9876543210',
        address: 'Okhla Industrial Area Phase 2, New Delhi, 110020',
        latitude: 28.5355,
        longitude: 77.2638
      },
      {
        id: 'user-donor-2',
        name: 'XYZ Cafe & Bistro',
        email: 'donor2@surplus.com',
        password: '$2a$10$S9G/Nve2N7k993Z8B57dMecO/E/dDdf5lY8e0b6h6.s0P/y/P25yG', // password123
        role: 'donor',
        phone: '9866488290',
        address: 'Connaught Place, Block H, New Delhi, 110001',
        latitude: 28.6299,
        longitude: 77.2183
      },
      {
        id: 'user-ngo-1',
        name: 'Feed The Need NGO',
        email: 'ngo@surplus.com',
        password: '$2a$10$S9G/Nve2N7k993Z8B57dMecO/E/dDdf5lY8e0b6h6.s0P/y/P25yG', // password123
        role: 'ngo',
        phone: '9999888877',
        address: 'Okhla Extension, New Delhi, 110025',
        latitude: 28.5484,
        longitude: 77.2882
      }
    ];

    // Seed Donations
    const seedDonations = [
      {
        id: 'don-1',
        donor_id: 'user-donor-1',
        category: 'BAKERY/GRAINS',
        weight: 12.0,
        fresh_for: 1,
        packaging: 1,
        image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
        pickup_date: '2026-05-22',
        pickup_time: '13:00-14:00',
        gate_instructions: 'Ring bell at Gate 3. Ask for Manager Roy.',
        recurrence: 'none',
        status: 'approved'
      },
      {
        id: 'don-2',
        donor_id: 'user-donor-2',
        category: 'MEAT/PROTEIN',
        weight: 2.0,
        fresh_for: 2,
        packaging: 1,
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
        pickup_date: '2026-05-22',
        pickup_time: '15:00-16:30',
        gate_instructions: 'Delivery entrance in the alley behind the main cafe.',
        recurrence: 'none',
        status: 'pending'
      },
      {
        id: 'don-3',
        donor_id: 'user-donor-1',
        category: 'DAIRY',
        weight: 8.5,
        fresh_for: 1,
        packaging: 1,
        image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600',
        pickup_date: '2026-05-23',
        pickup_time: '10:00-12:00',
        gate_instructions: 'Use secondary entry gate.',
        recurrence: 'weekly',
        status: 'approved'
      }
    ];

    // Seed Claims
    const seedClaims = [
      {
        id: 'claim-1',
        donation_id: 'don-1',
        ngo_id: 'user-ngo-1',
        status: 'approved'
      },
      {
        id: 'claim-2',
        donation_id: 'don-2',
        ngo_id: 'user-ngo-1',
        status: 'pending'
      }
    ];

    if (this.type === 'sqlite') {
      const stmtUser = this.db.prepare('INSERT INTO users (id, name, email, password, role, phone, address, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
      seedUsers.forEach(u => stmtUser.run(u.id, u.name, u.email, u.password, u.role, u.phone, u.address, u.latitude, u.longitude));
      stmtUser.finalize();

      const stmtDonation = this.db.prepare('INSERT INTO donations (id, donor_id, category, weight, fresh_for, packaging, image_url, pickup_date, pickup_time, gate_instructions, recurrence, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
      seedDonations.forEach(d => stmtDonation.run(d.id, d.donor_id, d.category, d.weight, d.fresh_for, d.packaging, d.image_url, d.pickup_date, d.pickup_time, d.gate_instructions, d.recurrence, d.status));
      stmtDonation.finalize();

      const stmtClaim = this.db.prepare('INSERT INTO claims (id, donation_id, ngo_id, status) VALUES (?, ?, ?, ?)');
      seedClaims.forEach(c => stmtClaim.run(c.id, c.donation_id, c.ngo_id, c.status));
      stmtClaim.finalize();
      console.log('Seed data loaded successfully into SQLite.');
    } else {
      this.jsonData.users = seedUsers;
      this.jsonData.donations = seedDonations;
      this.jsonData.claims = seedClaims;
      this.saveJsonDb();
      console.log('Seed data loaded successfully into JSON.');
    }
  }

  // --- QUERY ABSTRACTION METHODS ---

  run(query, params = []) {
    return new Promise((resolve, reject) => {
      if (this.type === 'sqlite') {
        this.db.run(query, params, function (err) {
          if (err) reject(err);
          else resolve({ changes: this.changes, lastID: this.lastID });
        });
      } else {
        // Fallback execution of commands
        // This is handled in route logic or below via generic helper
        resolve({ changes: 1 });
      }
    });
  }

  all(query, params = []) {
    return new Promise((resolve, reject) => {
      if (this.type === 'sqlite') {
        this.db.all(query, params, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      } else {
        resolve([]); // Fallback handled by direct helper logic
      }
    });
  }

  get(query, params = []) {
    return new Promise((resolve, reject) => {
      if (this.type === 'sqlite') {
        this.db.get(query, params, (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      } else {
        resolve(null);
      }
    });
  }

  // Pure data methods that work transparently across SQLite or JSON
  async getUsers() {
    if (this.type === 'sqlite') {
      return this.all('SELECT * FROM users');
    }
    return this.jsonData.users;
  }

  async getUserByEmail(email) {
    if (this.type === 'sqlite') {
      return this.get('SELECT * FROM users WHERE email = ?', [email]);
    }
    return this.jsonData.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async getUserById(id) {
    if (this.type === 'sqlite') {
      return this.get('SELECT * FROM users WHERE id = ?', [id]);
    }
    return this.jsonData.users.find(u => u.id === id) || null;
  }

  async createUser(user) {
    user.id = user.id || 'u_' + Math.random().toString(36).substr(2, 9);
    user.created_at = new Date().toISOString();
    if (this.type === 'sqlite') {
      await this.run(
        'INSERT INTO users (id, name, email, password, role, phone, address, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [user.id, user.name, user.email, user.password, user.role, user.phone, user.address, user.latitude, user.longitude]
      );
    } else {
      this.jsonData.users.push(user);
      this.saveJsonDb();
    }
    return user;
  }

  async getDonations(filter = {}) {
    if (this.type === 'sqlite') {
      let query = 'SELECT donations.*, users.name as donor_name, users.phone as donor_phone, users.address as donor_address, users.latitude as donor_latitude, users.longitude as donor_longitude FROM donations JOIN users ON donations.donor_id = users.id';
      const params = [];
      const clauses = [];
      
      if (filter.status) {
        clauses.push('donations.status = ?');
        params.push(filter.status);
      }
      if (filter.donor_id) {
        clauses.push('donations.donor_id = ?');
        params.push(filter.donor_id);
      }
      if (filter.category) {
        clauses.push('donations.category = ?');
        params.push(filter.category);
      }

      if (clauses.length > 0) {
        query += ' WHERE ' + clauses.join(' AND ');
      }
      query += ' ORDER BY donations.created_at DESC';
      return this.all(query, params);
    }

    // JSON DB implementation
    let list = this.jsonData.donations.map(d => {
      const donor = this.jsonData.users.find(u => u.id === d.donor_id) || {};
      return {
        ...d,
        donor_name: donor.name || 'Unknown Donor',
        donor_phone: donor.phone || '',
        donor_address: donor.address || '',
        donor_latitude: donor.latitude || 0,
        donor_longitude: donor.longitude || 0
      };
    });

    if (filter.status) {
      list = list.filter(d => d.status === filter.status);
    }
    if (filter.donor_id) {
      list = list.filter(d => d.donor_id === filter.donor_id);
    }
    if (filter.category) {
      list = list.filter(d => d.category.toUpperCase() === filter.category.toUpperCase());
    }
    
    return list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }

  async getDonationById(id) {
    if (this.type === 'sqlite') {
      return this.get(
        'SELECT donations.*, users.name as donor_name, users.phone as donor_phone, users.email as donor_email, users.address as donor_address, users.latitude as donor_latitude, users.longitude as donor_longitude FROM donations JOIN users ON donations.donor_id = users.id WHERE donations.id = ?',
        [id]
      );
    }
    const donation = this.jsonData.donations.find(d => d.id === id);
    if (!donation) return null;
    const donor = this.jsonData.users.find(u => u.id === donation.donor_id) || {};
    return {
      ...donation,
      donor_name: donor.name || 'Unknown Donor',
      donor_phone: donor.phone || '',
      donor_email: donor.email || '',
      donor_address: donor.address || '',
      donor_latitude: donor.latitude || 0,
      donor_longitude: donor.longitude || 0
    };
  }

  async createDonation(d) {
    d.id = d.id || 'don_' + Math.random().toString(36).substr(2, 9);
    d.created_at = new Date().toISOString();
    d.status = d.status || 'pending';
    if (this.type === 'sqlite') {
      await this.run(
        'INSERT INTO donations (id, donor_id, category, weight, fresh_for, packaging, image_url, pickup_date, pickup_time, gate_instructions, recurrence, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [d.id, d.donor_id, d.category, d.weight, d.fresh_for, d.packaging, d.image_url, d.pickup_date, d.pickup_time, d.gate_instructions, d.recurrence, d.status]
      );
    } else {
      this.jsonData.donations.push(d);
      this.saveJsonDb();
    }
    return d;
  }

  async updateDonationStatus(id, status) {
    if (this.type === 'sqlite') {
      await this.run('UPDATE donations SET status = ? WHERE id = ?', [status, id]);
    } else {
      const idx = this.jsonData.donations.findIndex(d => d.id === id);
      if (idx !== -1) {
        this.jsonData.donations[idx].status = status;
        this.saveJsonDb();
      }
    }
  }

  async getClaims(filter = {}) {
    if (this.type === 'sqlite') {
      let query = `
        SELECT claims.*, 
               donations.category, donations.weight, donations.fresh_for, donations.pickup_date, donations.pickup_time, donations.gate_instructions, donations.status as donation_status, donations.image_url,
               donor.name as donor_name, donor.address as donor_address, donor.phone as donor_phone,
               ngo.name as ngo_name, ngo.phone as ngo_phone
        FROM claims
        JOIN donations ON claims.donation_id = donations.id
        JOIN users donor ON donations.donor_id = donor.id
        JOIN users ngo ON claims.ngo_id = ngo.id
      `;
      const params = [];
      const clauses = [];

      if (filter.ngo_id) {
        clauses.push('claims.ngo_id = ?');
        params.push(filter.ngo_id);
      }
      if (filter.donor_id) {
        clauses.push('donations.donor_id = ?');
        params.push(filter.donor_id);
      }
      if (filter.status) {
        clauses.push('claims.status = ?');
        params.push(filter.status);
      }

      if (clauses.length > 0) {
        query += ' WHERE ' + clauses.join(' AND ');
      }
      query += ' ORDER BY claims.created_at DESC';
      return this.all(query, params);
    }

    // JSON DB implementation
    let list = this.jsonData.claims.map(c => {
      const donation = this.jsonData.donations.find(d => d.id === c.donation_id) || {};
      const donor = this.jsonData.users.find(u => u.id === donation.donor_id) || {};
      const ngo = this.jsonData.users.find(u => u.id === c.ngo_id) || {};
      return {
        ...c,
        category: donation.category || '',
        weight: donation.weight || 0,
        fresh_for: donation.fresh_for || 0,
        pickup_date: donation.pickup_date || '',
        pickup_time: donation.pickup_time || '',
        gate_instructions: donation.gate_instructions || '',
        donation_status: donation.status || '',
        image_url: donation.image_url || '',
        donor_name: donor.name || 'Unknown Donor',
        donor_address: donor.address || '',
        donor_phone: donor.phone || '',
        ngo_name: ngo.name || 'Unknown NGO',
        ngo_phone: ngo.phone || ''
      };
    });

    if (filter.ngo_id) {
      list = list.filter(c => c.ngo_id === filter.ngo_id);
    }
    if (filter.donor_id) {
      // Find donations belonging to this donor first
      const donationIds = this.jsonData.donations.filter(d => d.donor_id === filter.donor_id).map(d => d.id);
      list = list.filter(c => donationIds.includes(c.donation_id));
    }
    if (filter.status) {
      list = list.filter(c => c.status === filter.status);
    }

    return list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }

  async getClaimById(id) {
    if (this.type === 'sqlite') {
      return this.get('SELECT * FROM claims WHERE id = ?', [id]);
    }
    return this.jsonData.claims.find(c => c.id === id) || null;
  }

  async createClaim(claim) {
    claim.id = claim.id || 'claim_' + Math.random().toString(36).substr(2, 9);
    claim.created_at = new Date().toISOString();
    claim.status = claim.status || 'pending';

    // Verify if claim already exists to prevent duplicate claims
    const existing = this.type === 'sqlite'
      ? await this.get('SELECT * FROM claims WHERE donation_id = ? AND ngo_id = ?', [claim.donation_id, claim.ngo_id])
      : this.jsonData.claims.find(c => c.donation_id === claim.donation_id && c.ngo_id === claim.ngo_id);

    if (existing) {
      throw new Error('You have already submitted a claim request for this donation.');
    }

    if (this.type === 'sqlite') {
      await this.run(
        'INSERT INTO claims (id, donation_id, ngo_id, status) VALUES (?, ?, ?, ?)',
        [claim.id, claim.donation_id, claim.ngo_id, claim.status]
      );
    } else {
      this.jsonData.claims.push(claim);
      this.saveJsonDb();
    }
    return claim;
  }

  async updateClaimStatus(id, status) {
    if (this.type === 'sqlite') {
      await this.run('UPDATE claims SET status = ? WHERE id = ?', [status, id]);
      
      // If approved, update underlying donation status if needed
      if (status === 'approved') {
        const claim = await this.getClaimById(id);
        if (claim) {
          await this.updateDonationStatus(claim.donation_id, 'approved');
        }
      }
    } else {
      const idx = this.jsonData.claims.findIndex(c => c.id === id);
      if (idx !== -1) {
        this.jsonData.claims[idx].status = status;
        
        if (status === 'approved') {
          const c = this.jsonData.claims[idx];
          const donIdx = this.jsonData.donations.findIndex(d => d.id === c.donation_id);
          if (donIdx !== -1) {
            this.jsonData.donations[donIdx].status = 'approved';
          }
        }
        this.saveJsonDb();
      }
    }
  }
}

const dbAdapter = new DatabaseAdapter();
export default dbAdapter;
