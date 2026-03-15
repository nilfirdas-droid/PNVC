import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  ScrollView,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';

const LOGO_URI = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTO_uK8f1XE5r4GqPRJqhemx59D6k5hDXyoWw&s';

function FloatingLabelInput({ label, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize }) {
  const [focused, setFocused] = useState(false);
  const labelAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(labelAnim, {
      toValue: focused || value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, value]);

  const labelTop   = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [14, -8] });
  const labelSize  = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = labelAnim.interpolate({ inputRange: [0, 1], outputRange: ['#aaa', '#115cd4'] });

  return (
    <View style={inputStyles.wrapper}>
      <Animated.Text style={[inputStyles.label, { top: labelTop, fontSize: labelSize, color: labelColor }]}>
        {label}
      </Animated.Text>
      <TextInput
        style={[inputStyles.input, focused && inputStyles.inputFocused]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize || 'none'}
      />
      <View style={[inputStyles.underline, focused && inputStyles.underlineFocused]} />
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: {
    marginBottom: 28,
    position: 'relative',
    paddingTop: 8,
  },
  label: {
    position: 'absolute',
    left: 0,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    backgroundColor: 'transparent',
  },
  input: {
    fontSize: 15,
    color: '#1a1a2e',
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  inputFocused: {
    color: '#1a1a2e',
  },
  underline: {
    height: 1,
    backgroundColor: '#ddd',
  },
  underlineFocused: {
    height: 2,
    backgroundColor: '#115cd4',
  },
});

function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login }    = useUserAuth();
  const navigation   = useNavigation();

  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(40)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const topOffset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 10;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePressIn  = () => Animated.spring(buttonScale, { toValue: 0.96, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(buttonScale, { toValue: 1,    useNativeDriver: true }).start();

  const handleLogin = async () => {
    setError('');
    if (!email || !password) { setError('กรุณากรอกอีเมลและรหัสผ่าน'); return; }
    try {
      setLoading(true);
      await login(email, password);
      navigation.navigate('Main');
    } catch (err) {
      setError(err?.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.bg}>
      {/* Decorative blobs */}
      <View style={[styles.blob, styles.blob1]} />
      <View style={[styles.blob, styles.blob2]} />
      <View style={[styles.blob, styles.blob3]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Back button */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Main')}
            style={[styles.backButton, { top: topOffset }]}
          >
            <Text style={styles.backText}>‹ ย้อนกลับ</Text>
          </TouchableOpacity>

          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

            {/* LOGO */}
            <View style={styles.iconWrap}>
              <Image
                source={{ uri: LOGO_URI }}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.greeting}>ยินดีต้อนรับกลับ</Text>
            <Text style={styles.title}>เข้าสู่ระบบ</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠ {error}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <FloatingLabelInput
                label="อีเมล"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />
              <FloatingLabelInput
                label="รหัสผ่าน"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.forgotWrap}>
              <Text style={styles.forgotText}>ลืมรหัสผ่าน?</Text>
            </TouchableOpacity>

            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <TouchableOpacity
                style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
                onPress={handleLogin}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={loading}
                activeOpacity={1}
              >
                <Text style={styles.loginBtnText}>
                  {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>หรือ</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.registerBtn}
            >
              <Text style={styles.registerText}>
                ยังไม่มีบัญชี?{' '}
                <Text style={styles.registerHighlight}>สมัครสมาชิก</Text>
              </Text>
            </TouchableOpacity>

          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bg: {
    flex: 1,
    backgroundColor: '#f5f3ff',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 60,
  },

  // Blobs
  blob: { position: 'absolute', borderRadius: 999, opacity: 0.35 },
  blob1: { width: 280, height: 280, backgroundColor: '#93c5fd', top: -80,    right: -80 },
  blob2: { width: 200, height: 200, backgroundColor: '#60a5fa', bottom: 60,  left: -60  },
  blob3: { width: 140, height: 140, backgroundColor: '#bae6fd', top: '45%',  right: -30 },

  // Back
  backButton: {
    position: 'absolute', left: 4, zIndex: 10, padding: 8,
  },
  backText: {
    color: '#1d6ed8', fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  // Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 28, padding: 32,
    shadowColor: '#1d6ed8', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12, shadowRadius: 32, elevation: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)',
  },

  // Logo
  iconWrap: {
    alignSelf: 'center',
    width: 80, height: 80,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#1d6ed8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  logoImage: {
    width: 80, height: 80,
  },

  greeting: {
    textAlign: 'center', fontSize: 13, color: '#9ca3af',
    letterSpacing: 1.5, textTransform: 'uppercase',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  title: {
    fontSize: 28, fontWeight: '700', color: '#1a1a2e',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 24,
  },

  // Error
  errorBox: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 3, borderLeftColor: '#f87171',
    borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14,
    marginBottom: 20,
  },
  errorText: {
    color: '#b91c1c', fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  form: { marginBottom: 4 },

  // Forgot
  forgotWrap: { alignSelf: 'flex-end', marginBottom: 24, marginTop: -8 },
  forgotText: {
    color: '#3b82f6', fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  // Login button
  loginBtn: {
    backgroundColor: '#1d6ed8',
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
    shadowColor: '#1d6ed8', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  loginBtnDisabled: { backgroundColor: '#93c5fd', shadowOpacity: 0.1 },
  loginBtnText: {
    color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  // Divider
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  dividerText: {
    marginHorizontal: 12, color: '#9ca3af', fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  // Register
  registerBtn: { alignItems: 'center' },
  registerText: {
    color: '#6b7280', fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  registerHighlight: { color: '#1d6ed8', fontWeight: '700' },
});

export default Login;