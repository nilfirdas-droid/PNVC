import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Animated,
  Platform,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUserAuth } from '../context/UserAuthContext';

const BLUE = {
  darkest: '#0a2463',
  dark:    '#1d4ed8',
  mid:     '#2563eb',
  light:   '#3b82f6',
  pale:    '#bfdbfe',
  bg:      '#eff6ff',
  card:    '#ffffff',
};

const DEFAULT_AVATAR = 'https://img.pikbest.com/png-images/20241202/boy-profile-photo-cartoon_11152300.png!sw800';

const MenuItem = ({ icon, label, subtitle, onPress, accent }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.menuIconWrap, { backgroundColor: accent + '18' }]}>
      <MaterialIcons name={icon} size={20} color={accent} />
    </View>
    <View style={styles.menuTextWrap}>
      <Text style={styles.menuLabel}>{label}</Text>
      {subtitle ? <Text style={styles.menuSub}>{subtitle}</Text> : null}
    </View>
    <MaterialIcons name="chevron-right" size={20} color={BLUE.pale} />
  </TouchableOpacity>
);

export default function SettingScreen() {
  const navigation = useNavigation();
  const { user, logOut } = useUserAuth();

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  // ───── helpers ─────
  const goTo = (screenName) => {
    try {
      navigation.navigate(screenName);
    } catch {
      Alert.alert('หน้านี้ยังไม่พร้อมใช้งาน', `Screen "${screenName}" ยังไม่ได้ลงทะเบียนใน Navigator`);
    }
  };

  const handleLogout = async () => {
    Alert.alert('ออกจากระบบ', 'คุณต้องการออกจากระบบใช่หรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ออกจากระบบ', style: 'destructive',
        onPress: async () => {
          try {
            await logOut();
            let rootNav = navigation;
            while (rootNav?.getParent?.() != null) rootNav = rootNav.getParent();
            if (rootNav?.reset) {
              rootNav.reset({ index: 0, routes: [{ name: 'Login' }] });
              return;
            }
            rootNav?.navigate?.('Login') || navigation.navigate('Login');
          } catch {
            Alert.alert('Error', 'ไม่สามารถออกจากระบบได้');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLUE.darkest} />

      {/* TOP HEADER */}
      <View style={styles.headerBg}>
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
        <Text style={styles.headerLabel}>Settings</Text>
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {user ? (
          <>
            {/* PROFILE CARD — กดที่ avatar/ชื่อ ไปหน้าแก้ไขโปรไฟล์ */}
            <TouchableOpacity
              style={styles.profileCard}
              activeOpacity={0.9}
              onPress={() => goTo('Profile')}
            >
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: user.photoURL || DEFAULT_AVATAR }}
                  style={styles.avatar}
                  resizeMode="cover"
                />
                <View style={styles.avatarBadge}>
                  <MaterialIcons name="verified" size={14} color={BLUE.mid} />
                </View>
              </View>

              <Text style={styles.name}>{user.displayName || 'ผู้ใช้งาน'}</Text>
              <Text style={styles.email}>{user.email}</Text>

              {/* แถบบอกว่ากดแก้ไขได้ */}
              <View style={styles.editHint}>
                <MaterialIcons name="edit" size={12} color={BLUE.mid} />
                <Text style={styles.editHintText}>แตะเพื่อแก้ไขโปรไฟล์</Text>
              </View>

              <View style={styles.profileDivider} />

              <View style={styles.statsRow}>
                {[
                  { label: 'โหวต',    value: '0' },
                  { label: 'แต้ม',    value: '0' },
                  { label: 'กิจกรรม', value: '0' },
                ].map((s, i) => (
                  <View key={i} style={styles.statItem}>
                    <Text style={styles.statValue}>{s.value}</Text>
                    <Text style={styles.statLabel}>{s.label}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>

            {/* MENU CARD */}
            <View style={styles.menuCard}>
              <MenuItem
                icon="person-outline"
                label="ข้อมูลส่วนตัว"
                subtitle="แก้ไขโปรไฟล์"
                accent={BLUE.mid}
                onPress={() => goTo('Profile')}
              />
              <View style={styles.menuDivider} />
              <MenuItem
                icon="notifications-none"
                label="การแจ้งเตือน"
                subtitle="จัดการการแจ้งเตือน"
                accent="#06b6d4"
                onPress={() => goTo('Notifications')}
              />
              <View style={styles.menuDivider} />
              <MenuItem
                icon="lock-outline"
                label="ความปลอดภัย"
                subtitle="เปลี่ยนรหัสผ่าน"
                accent="#8b5cf6"
                onPress={() => goTo('ChangePassword')}
              />
              <View style={styles.menuDivider} />
              <MenuItem
                icon="help-outline"
                label="ช่วยเหลือ"
                subtitle="FAQ & ติดต่อเรา"
                accent="#10b981"
                onPress={() => goTo('Help')}
              />
               <View style={styles.menuDivider} />
              <MenuItem
                icon="admin-panel-settings"
                label="ผู้ดูแลระบบ"
               subtitle="Admin Portal"
               accent="#f59e0b"
               onPress={() => navigation.navigate('AdminLogin')}
              />
            </View>
          </>
        ) : (
          /* GUEST CARD */
          <View style={styles.guestCard}>
            <Image
              source={{ uri: DEFAULT_AVATAR }}
              style={styles.guestAvatar}
              resizeMode="cover"
            />
            <Text style={styles.guestTitle}>ยังไม่ได้เข้าสู่ระบบ</Text>
            <Text style={styles.guestSub}>เข้าสู่ระบบเพื่อใช้งานฟีเจอร์ทั้งหมด</Text>

            <TouchableOpacity
              style={styles.loginBtn}
              activeOpacity={0.85}
              onPress={() => {
                const parent = navigation.getParent?.();
                parent ? parent.navigate('Login') : navigation.navigate('Login');
              }}
            >
              <MaterialIcons name="login" size={18} color="#fff" />
              <Text style={styles.btnText}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.registerBtn}
              activeOpacity={0.85}
              onPress={() => {
                const parent = navigation.getParent?.();
                parent ? parent.navigate('Register') : navigation.navigate('Register');
              }}
            >
              <MaterialIcons name="person-add" size={18} color={BLUE.mid} />
              <Text style={styles.registerBtnText}>สมัครสมาชิก</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* LOGOUT */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <MaterialIcons name="logout" size={18} color="#ef4444" />
          <Text style={styles.logoutText}>ออกจากระบบ</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>v1.0.0 · วิทยาลัยอาชีวศึกษาปัตตานี</Text>

        <View style={{ height: 32 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BLUE.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // HEADER
  headerBg: {
    height: 130,
    backgroundColor: BLUE.darkest,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  headerCircle1: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(59,130,246,0.15)', top: -60, right: -40,
  },
  headerCircle2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(37,99,235,0.12)', top: 10, right: 80,
  },
  headerLabel: {
    fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 0.3,
  },

  body: {
    padding: 16,
    marginTop: -20,
    paddingBottom: 20,
  },

  // PROFILE CARD
  profileCard: {
    backgroundColor: BLUE.card,
    borderRadius: 20, padding: 20,
    alignItems: 'center', marginBottom: 12,
    shadowColor: BLUE.mid, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1, shadowRadius: 14, elevation: 5,
  },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 3, borderColor: BLUE.pale,
  },
  avatarBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: BLUE.pale,
  },
  name:  { fontSize: 17, fontWeight: '700', color: BLUE.darkest },
  email: { fontSize: 13, color: '#64748b', marginTop: 2 },

  editHint: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: 6, paddingHorizontal: 10, paddingVertical: 3,
    backgroundColor: BLUE.bg, borderRadius: 20,
  },
  editHintText: { fontSize: 11, color: BLUE.mid },

  profileDivider: {
    width: '100%', height: 1,
    backgroundColor: '#f1f5f9', marginVertical: 14,
  },
  statsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: BLUE.darkest },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 2 },

  // MENU CARD
  menuCard: {
    backgroundColor: BLUE.card,
    borderRadius: 20, paddingHorizontal: 16,
    marginBottom: 12,
    shadowColor: BLUE.mid, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  menuIconWrap: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  menuTextWrap: { flex: 1 },
  menuLabel: { fontSize: 14, fontWeight: '600', color: BLUE.darkest },
  menuSub:   { fontSize: 11, color: '#94a3b8', marginTop: 1 },
  menuDivider: { height: 1, backgroundColor: '#f1f5f9' },

  // LOGOUT
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: '#fecaca',
    marginBottom: 12,
    shadowColor: '#ef4444', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
  },
  logoutText: { color: '#ef4444', fontWeight: '700', fontSize: 14 },

  // GUEST CARD
  guestCard: {
    backgroundColor: BLUE.card,
    borderRadius: 20, padding: 28,
    alignItems: 'center', marginBottom: 12,
    shadowColor: BLUE.mid, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1, shadowRadius: 14, elevation: 5,
  },
  guestAvatar: {
    width: 100, height: 100, borderRadius: 50,
    marginBottom: 14,
    borderWidth: 3, borderColor: BLUE.pale,
  },
  guestTitle: { fontSize: 18, fontWeight: '700', color: BLUE.darkest },
  guestSub: {
    fontSize: 13, color: '#94a3b8',
    marginTop: 4, marginBottom: 20, textAlign: 'center',
  },
  loginBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: BLUE.dark, paddingVertical: 14,
    borderRadius: 14, marginBottom: 10,
    shadowColor: BLUE.dark, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 5,
  },
  registerBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: BLUE.bg, paddingVertical: 14,
    borderRadius: 14, borderWidth: 1.5, borderColor: BLUE.pale,
  },
  btnText:         { color: '#fff',   fontWeight: '700', fontSize: 15 },
  registerBtnText: { color: BLUE.mid, fontWeight: '700', fontSize: 15 },

  versionText: {
    textAlign: 'center', color: '#cbd5e1', fontSize: 11, marginTop: 4,
  },
});