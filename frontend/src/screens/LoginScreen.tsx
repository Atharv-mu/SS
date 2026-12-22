import React, { useState } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useApp } from '../context/AppContext';

export const LoginScreen: React.FC = () => {
  const { login, register, isLoading } = useApp();
  const [isLoginMode, setIsLoginMode] = useState<boolean>(true);
  const [role, setRole] = useState<'donor' | 'ngo'>('donor');
  
  // Fields state
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleSubmit = async () => {
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Please fill in email and password.');
      return;
    }

    if (isLoginMode) {
      const res = await login(email, password);
      if (!res.success) {
        setErrorMessage(res.error || 'Authentication failed.');
      }
    } else {
      if (!name || !phone || !address) {
        setErrorMessage('Please fill in all details for registration.');
        return;
      }
      const res = await register({
        name,
        email,
        password,
        role,
        phone,
        address,
        latitude: 28.5355,
        longitude: 77.2638
      });
      if (!res.success) {
        setErrorMessage(res.error || 'Registration failed.');
      }
    }
  };

  const fillQuickLogin = (type: 'donor' | 'ngo') => {
    setErrorMessage('');
    setIsLoginMode(true);
    if (type === 'donor') {
      setEmail('donor@surplus.com');
      setPassword('password123');
    } else {
      setEmail('ngo@surplus.com');
      setPassword('password123');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Header Visual Icon */}
      <View style={styles.logoContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoIcon}>🍃</Text>
        </View>
        <Text style={styles.logoTitle}>Surplus</Text>
        <Text style={styles.logoSub}>Redistributing food, reducing waste</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.toggleRow}>
          <TouchableOpacity 
            style={[styles.toggleBtn, isLoginMode && styles.toggleBtnActive]}
            onPress={() => { setIsLoginMode(true); setErrorMessage(''); }}
          >
            <Text style={[styles.toggleText, isLoginMode && styles.toggleTextActive]}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleBtn, !isLoginMode && styles.toggleBtnActive]}
            onPress={() => { setIsLoginMode(false); setErrorMessage(''); }}
          >
            <Text style={[styles.toggleText, !isLoginMode && styles.toggleTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
          </View>
        ) : null}

        {/* Form Fields */}
        {!isLoginMode && (
          <>
            <Text style={styles.label}>Profile Role</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity 
                style={[styles.roleSelect, role === 'donor' && styles.roleSelectActive]}
                onPress={() => setRole('donor')}
              >
                <Text style={[styles.roleSelectText, role === 'donor' && styles.roleSelectTextActive]}>Food Donor (Business)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.roleSelect, role === 'ngo' && styles.roleSelectActive]}
                onPress={() => setRole('ngo')}
              >
                <Text style={[styles.roleSelectText, role === 'ngo' && styles.roleSelectTextActive]}>NGO / Charity Shelf</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Full Name / Business Name</Text>
            <TextInput 
              style={styles.input}
              placeholder="e.g. ABC Bakery"
              value={name}
              onChangeText={setName}
            />
          </>
        )}

        <Text style={styles.label}>Email Address</Text>
        <TextInput 
          style={styles.input}
          placeholder="email@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput 
          style={styles.input}
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {!isLoginMode && (
          <>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput 
              style={styles.input}
              placeholder="Phone number"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.label}>Establishment Address</Text>
            <TextInput 
              style={[styles.input, { height: 60 }]}
              placeholder="Full address details"
              multiline
              value={address}
              onChangeText={setAddress}
            />
          </>
        )}

        <TouchableOpacity 
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitBtnText}>
              {isLoginMode ? 'Let\'s Make an Impact!' : 'Create Account'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Quick Access Credentials Panel */}
      <View style={styles.quickAccess}>
        <Text style={styles.quickAccessTitle}>🔑 Fast Track Developer Login</Text>
        <Text style={styles.quickAccessSub}>Tap below to test either user experience instantly:</Text>
        <View style={styles.quickAccessRow}>
          <TouchableOpacity 
            style={[styles.quickBtn, { backgroundColor: '#E8F5E9' }]}
            onPress={() => fillQuickLogin('donor')}
          >
            <Text style={[styles.quickBtnText, { color: '#2E7D32' }]}>ABC Bakery (Donor)</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.quickBtn, { backgroundColor: '#E1F5FE' }]}
            onPress={() => fillQuickLogin('ngo')}
          >
            <Text style={[styles.quickBtnText, { color: '#0288D1' }]}>Feed Need NGO (NGO)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.md,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  logoIcon: {
    fontSize: 32,
  },
  logoTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: SPACING.md,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    padding: 4,
    marginBottom: SPACING.md,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.light,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: COLORS.primary,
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
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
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
  roleContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  roleSelect: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    alignItems: 'center',
  },
  roleSelectActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#E8F5E9',
  },
  roleSelectText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  roleSelectTextActive: {
    color: COLORS.primary,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.sm,
    ...SHADOWS.light,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  quickAccess: {
    marginTop: SPACING.lg,
    backgroundColor: '#F5F5F0',
    borderRadius: 16,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#EAEAE0',
  },
  quickAccessTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  quickAccessSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  quickAccessRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: '700',
  }
});
