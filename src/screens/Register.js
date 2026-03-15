import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Platform, StatusBar, Animated, ActivityIndicator,
  KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, set } from 'firebase/database';
import { updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

const C = {
  navy: '#0a1628', blue: '#2a5ff1', sky: '#38bdf8',
  mint: '#10b981', rose: '#f43f5e', amber: '#f59e0b',
  white: '#ffffff', bg: '#eff6ff',
};

export default function Register() {
  const navigation = useNavigation();
  const { signUp } = useUserAuth();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleRegister = async () => {
    setErrorMsg('');

    if (!name.trim())         return setErrorMsg('กรุณากรอกชื่อผู้ใช้');
    if (!email.trim())        return setErrorMsg('กรุณากรอกอีเมล');
    if (password.length < 6)  return setErrorMsg('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    if (password !== confirm)  return setErrorMsg('รหัสผ่านไม่ตรงกัน');

    setLoading(true);
    try {
      // 1. สร้าง account ใน Firebase Auth
      const cred = await signUp(email.trim(), password);
      const user = cred.user;

      // 2. อัปเดต displayName ใน Firebase Auth
      await updateProfile(user, {
        displayName: name.trim(),
      });

      // 3. ✅ บันทึกข้อมูลลง Realtime Database
      const db = getDatabase();
      await set(ref(db, `users/${user.uid}`), {
        uid:         user.uid,
        displayName: name.trim(),
        email:       email.trim().toLowerCase(),
        photoURL:    '',
        role:        'user',
        createdAt:   Date.now(),
        votesCount:  0,
        points:      0,
      });

      // 4. สำเร็จ → ไปหน้า Login
      setErrorMsg('');
      navigation.navigate('Login');

    } catch (err) {
      console.log('Register error:', err.code, err.message);
      const msg =
        err.code === 'auth/email-already-in-use' ? 'อีเมลนี้ถูกใช้งานแล้ว' :
        err.code === 'auth/invalid-email'        ? 'รูปแบบอีเมลไม่ถูกต้อง' :
        err.code === 'auth/weak-password'        ? 'รหัสผ่านไม่ปลอดภัยพอ' :
        err.code === 'auth/network-request-failed' ? 'ไม่มีการเชื่อมต่ออินเทอร์เน็ต' :
        'เกิดข้อผิดพลาด กรุณาลองใหม่';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const strengthLevel = password.length === 0 ? 0
    : password.length < 6  ? 1
    : password.length < 10 ? 2
    : 3;

  const strengthColor = [C.sky, C.rose, C.amber, C.mint][strengthLevel];
  const strengthLabel = ['', 'อ่อน', 'ปานกลาง', 'แข็งแกร่ง'][strengthLevel];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerStrip}>
          {[C.blue, '#6366f1', '#8b5cf6', C.sky, C.mint].map((c, i) => (
            <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
          ))}
        </View>
        <View style={styles.headerInner}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>สมัครสมาชิก</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* LOGO */}
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <MaterialIcons name="person-add" size={36} color={C.sky} />
            </View>
            <Text style={styles.logoTitle}>สร้างบัญชีใหม่</Text>
            <Text style={styles.logoSub}>วิทยาลัยอาชีวศึกษาปัตตานี</Text>
          </View>

          {/* ERROR */}
          {errorMsg ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color={C.rose} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* FORM */}
          <View style={styles.card}>

            {/* ชื่อ */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>ชื่อ-นามสกุล</Text>
              <View style={styles.inputWrap}>
                <MaterialIcons name="person-outline" size={18} color={C.sky} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={v => { setName(v); setErrorMsg(''); }}
                  placeholder="ชื่อ-นามสกุล"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            {/* อีเมล */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>อีเมล</Text>
              <View style={styles.inputWrap}>
                <MaterialIcons name="email" size={18} color={C.sky} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={v => { setEmail(v); setErrorMsg(''); }}
                  placeholder="example@email.com"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            {/* รหัสผ่าน */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>รหัสผ่าน</Text>
              <View style={styles.inputWrap}>
                <MaterialIcons name="lock" size={18} color={C.sky} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={password}
                  onChangeText={v => { setPassword(v); setErrorMsg(''); }}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass(s => !s)} style={{ padding: 4 }}>
                  <MaterialIcons name={showPass ? 'visibility-off' : 'visibility'} size={18} color="#94a3b8" />
                </TouchableOpacity>
              </View>

              {/* password strength */}
              {password.length > 0 && (
                <View style={styles.strengthWrap}>
                  {[1, 2, 3].map(i => (
                    <View
                      key={i}
                      style={[
                        styles.strengthBar,
                        { backgroundColor: strengthLevel >= i ? strengthColor : '#e2e8f0' },
                      ]}
                    />
                  ))}
                  <Text style={[styles.strengthText, { color: strengthColor }]}>
                    {strengthLabel}
                  </Text>
                </View>
              )}
            </View>

            {/* ยืนยันรหัสผ่าน */}
            <View style={[styles.fieldWrap, { marginBottom: 0 }]}>
              <Text style={styles.fieldLabel}>ยืนยันรหัสผ่าน</Text>
              <View style={[
                styles.inputWrap,
                confirm.length > 0 && {
                  borderColor: confirm === password ? C.mint + '80' : C.rose + '80',
                },
              ]}>
                <MaterialIcons name="lock-outline" size={18} color={C.sky} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={confirm}
                  onChangeText={v => { setConfirm(v); setErrorMsg(''); }}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showConf}
                />
                <TouchableOpacity onPress={() => setShowConf(s => !s)} style={{ padding: 4 }}>
                  <MaterialIcons name={showConf ? 'visibility-off' : 'visibility'} size={18} color="#94a3b8" />
                </TouchableOpacity>
              </View>
              {confirm.length > 0 && (
                <Text style={[styles.matchText, { color: confirm === password ? C.mint : C.rose }]}>
                  {confirm === password ? '✓ รหัสผ่านตรงกัน' : '✗ รหัสผ่านไม่ตรงกัน'}
                </Text>
              )}
            </View>
          </View>

          {/* สรุปข้อมูลที่จะบันทึก */}
          <View style={styles.infoBox}>
            <MaterialIcons name="info-outline" size={14} color={C.sky} />
            <Text style={styles.infoText}>
              ข้อมูลที่บันทึก: ชื่อ, อีเมล, role (user), วันที่สมัคร
            </Text>
          </View>

          {/* REGISTER BTN */}
          <TouchableOpacity
            style={[styles.registerBtn, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <>
                  <MaterialIcons name="person-add" size={18} color="#fff" />
                  <Text style={styles.registerBtnText}>สมัครสมาชิก</Text>
                </>
            }
          </TouchableOpacity>

          {/* LOGIN LINK */}
          <View style={styles.loginRow}>
            <Text style={styles.loginRowText}>มีบัญชีอยู่แล้ว? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginRowLink}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
          </View>

        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  header: { backgroundColor: C.navy, overflow: 'hidden', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  headerStrip: { flexDirection: 'row', height: 3 },
  stripSeg: { flex: 1 },
  headerInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 14 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#fff' },

  body: { padding: 20, paddingBottom: 40 },

  logoWrap:   { alignItems: 'center', marginBottom: 20, marginTop: 8 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(42,95,241,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: 'rgba(56,189,248,0.3)' },
  logoTitle:  { fontSize: 20, fontWeight: '800', color: C.navy },
  logoSub:    { fontSize: 12, color: '#94a3b8', marginTop: 4 },

  errorBox:  { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff1f2', borderRadius: 10, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#fecaca' },
  errorText: { flex: 1, fontSize: 13, color: C.rose },

  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 14, shadowColor: C.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },

  fieldWrap:  { marginBottom: 16 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  inputWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', paddingHorizontal: 12, height: 48 },
  inputIcon:  { marginRight: 8 },
  input:      { flex: 1, fontSize: 14, color: C.navy },

  strengthWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  strengthBar:  { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: 11, marginLeft: 4, fontWeight: '600', width: 70 },

  matchText: { fontSize: 11, marginTop: 5, fontWeight: '600' },

  infoBox:  { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(56,189,248,0.08)', borderRadius: 10, padding: 10, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(56,189,248,0.2)' },
  infoText: { flex: 1, fontSize: 11, color: '#64748b' },

  registerBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.blue, borderRadius: 14, height: 52, marginBottom: 16, shadowColor: C.blue, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 },
  registerBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  loginRow:     { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  loginRowText: { fontSize: 14, color: '#64748b' },
  loginRowLink: { fontSize: 14, color: C.blue, fontWeight: '700' },
});