import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, Animated, StatusBar, Platform, ActivityIndicator, KeyboardAvoidingView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getDatabase, ref, get } from 'firebase/database';
import { auth } from '../firebase';

const C = {
  navy: '#0a1628', dark: '#0f2042', blue: '#2a5ff1',
  sky: '#38bdf8', mint: '#10b981', rose: '#f43f5e',
  amber: '#f59e0b', white: '#ffffff',
};

export default function AdminLoginScreen() {
  const navigation = useNavigation();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email.trim() || !password.trim()) {
      shake();
      setErrorMsg('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }
    setLoading(true);
    try {
      // 1. Login Firebase Auth
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const uid  = cred.user.uid;

      // 2. เช็ค role จาก Realtime Database
      const db       = getDatabase();
      const snap     = await get(ref(db, `users/${uid}`));
      const userData = snap.val();

      if (!userData || userData.role !== 'admin') {
        await auth.signOut();
        shake();
        setErrorMsg('บัญชีนี้ไม่มีสิทธิ์เข้าใช้งาน Admin');
        return;
      }

      // 3. เข้าได้ → ไป Dashboard
      navigation.replace('AdminDashboard');

    } catch (err) {
      shake();
      console.log('AdminLogin error:', err.code, err.message);
      const msg =
        err.code === 'auth/user-not-found'     ? 'ไม่พบบัญชีนี้ในระบบ' :
        err.code === 'auth/wrong-password'     ? 'รหัสผ่านไม่ถูกต้อง' :
        err.code === 'auth/invalid-email'      ? 'รูปแบบอีเมลไม่ถูกต้อง' :
        err.code === 'auth/too-many-requests'  ? 'ลองใหม่ภายหลัง (พยายามเข้าหลายครั้งเกินไป)' :
        err.code === 'auth/invalid-credential' ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' :
        'เกิดข้อผิดพลาด กรุณาลองใหม่';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* BG decoration */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <View style={styles.bgCircle3} />

      <Animated.View style={[
        styles.inner,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { translateX: shakeAnim }],
        },
      ]}>

        {/* LOGO */}
        <View style={styles.logoWrap}>
          <View style={styles.logoRing}>
            <View style={styles.logoIcon}>
              <MaterialIcons name="admin-panel-settings" size={36} color={C.sky} />
            </View>
          </View>
          <Text style={styles.logoTitle}>Admin Portal</Text>
          <Text style={styles.logoSub}>วิทยาลัยอาชีวศึกษาปัตตานี</Text>
        </View>

        {/* ERROR BOX */}
        {errorMsg ? (
          <View style={styles.errorBox}>
            <MaterialIcons name="error-outline" size={16} color={C.rose} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* CARD */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>เข้าสู่ระบบผู้ดูแล</Text>

          {/* email */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>อีเมล</Text>
            <View style={[styles.inputWrap, errorMsg && { borderColor: 'rgba(244,63,94,0.4)' }]}>
              <MaterialIcons name="email" size={18} color={C.sky} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={v => { setEmail(v); setErrorMsg(''); }}
                placeholder="admin@pnvc.ac.th"
                placeholderTextColor="#4a5568"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          {/* password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>รหัสผ่าน</Text>
            <View style={[styles.inputWrap, errorMsg && { borderColor: 'rgba(244,63,94,0.4)' }]}>
              <MaterialIcons name="lock" size={18} color={C.sky} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={v => { setPassword(v); setErrorMsg(''); }}
                placeholder="••••••••"
                placeholderTextColor="#4a5568"
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(s => !s)} style={{ padding: 4 }}>
                <MaterialIcons
                  name={showPass ? 'visibility-off' : 'visibility'}
                  size={18}
                  color="#4a5568"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* LOGIN BTN */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <>
                  <MaterialIcons name="login" size={18} color="#fff" />
                  <Text style={styles.loginBtnText}>เข้าสู่ระบบ</Text>
                </>
            }
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
          <MaterialIcons name="arrow-back" size={16} color="#4a5568" />
          <Text style={styles.backText}>กลับหน้าหลัก</Text>
        </TouchableOpacity>

      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },

  bgCircle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(42,95,241,0.08)', top: -80, right: -80 },
  bgCircle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(56,189,248,0.06)', top: 100, left: -60 },
  bgCircle3: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(139,92,246,0.05)', bottom: -60, right: -40 },

  inner: { flex: 1, justifyContent: 'center', padding: 24 },

  logoWrap:  { alignItems: 'center', marginBottom: 28 },
  logoRing:  { width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, borderColor: 'rgba(56,189,248,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoIcon:  { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(42,95,241,0.2)', alignItems: 'center', justifyContent: 'center' },
  logoTitle: { fontSize: 26, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  logoSub:   { fontSize: 12, color: '#4a5568', marginTop: 4 },

  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(244,63,94,0.12)', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(244,63,94,0.25)' },
  errorText: { flex: 1, fontSize: 13, color: C.rose, fontWeight: '500' },

  card:      { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 20 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 20, textAlign: 'center' },

  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: '#4a5568', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  inputWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 12, height: 50 },
  inputIcon:  { marginRight: 10 },
  input:      { flex: 1, fontSize: 14, color: '#fff' },

  loginBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.blue, borderRadius: 14, height: 52, marginTop: 8, shadowColor: C.blue, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 14, elevation: 8 },
  loginBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  backText: { fontSize: 13, color: '#4a5568' },
});