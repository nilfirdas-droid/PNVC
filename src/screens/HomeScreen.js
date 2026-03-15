import React, { useEffect, useState, useRef } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  Alert,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUserAuth } from '../context/UserAuthContext';
import { getDatabase, ref, onValue } from 'firebase/database';
import app from '../firebase';

const { width } = Dimensions.get('window');

const LOGO_URI = 'https://img.pikbest.com/png-images/20241202/boy-profile-photo-cartoon_11152300.png!sw800';

const C = {
  navy:   '#0670d4',
  blue:   '#1d4ed8',
  sky:    '#38bdf8',
  cyan:   '#06b6d4',
  teal:   '#0d9488',
  indigo: '#6366f1',
  violet: '#8b5cf6',
  amber:  '#f59e0b',
  rose:   '#f43f5e',
  mint:   '#10b981',
  pale:   '#e0f2fe',
  bg:     '#f0f9ff',
  white:  '#ffffff',
};

const ColorBar = ({ colors }) => (
  <View style={{ flexDirection: 'row', height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 6 }}>
    {colors.map((c, i) => <View key={i} style={{ flex: 1, backgroundColor: c }} />)}
  </View>
);

export default function HomeScreen({ navigation }) {
  const [votesCount, setVotesCount] = useState(0);
  const { logOut, user } = useUserAuth();

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    const db = getDatabase(app);
    const votesRef = ref(db, 'votes');
    const unsub = onValue(votesRef, (snap) => {
      const data = snap.val() || {};
      const count = Object.keys(data).reduce((sum, k) => {
        const v = data[k];
        return sum + (v && v.votesCount ? Number(v.votesCount) : 0);
      }, 0);
      setVotesCount(count);
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    try {
      await logOut();
      let rootNav = navigation;
      while (rootNav?.getParent?.() != null) rootNav = rootNav.getParent();
      rootNav.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch {
      Alert.alert('Error', 'ไม่สามารถออกจากระบบได้');
    }
  };

  const services = [
    { name: 'Fill',     icon: 'edit',          color: C.blue,   bg: '#eff6ff' },
    { name: 'Vote',     icon: 'how-to-vote',    color: C.violet, bg: '#f5f3ff' },
    { name: 'Redeem',   icon: 'card-giftcard',  color: C.rose,   bg: '#fff1f2' },
    { name: 'Calendar', icon: 'calendar-today', color: C.amber,  bg: '#fffbeb' },
    { name: 'Place',    icon: 'place',          color: C.mint,   bg: '#f0fdf4' },
    { name: 'Reserve',  icon: 'event',          color: C.cyan,   bg: '#ecfeff' },
  ];

  const quickStats = [
    { label: 'โหวตทั้งหมด', value: votesCount.toLocaleString(), icon: 'how-to-vote', color: C.violet },
    { label: 'กิจกรรม',     value: '3',   icon: 'event',  color: C.cyan  },
    { label: 'แต้มสะสม',    value: '120', icon: 'stars',  color: C.amber },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View style={styles.headerStrip}>
          {[C.blue, C.indigo, C.violet, C.cyan, C.teal].map((c, i) => (
            <View key={i} style={[styles.stripSegment, { backgroundColor: c }]} />
          ))}
        </View>

        <View style={styles.headerInner}>
          {/* โลโก้ + โปรไฟล์ซ้อน */}
          <View style={styles.avatarWrap}>
            <Image source={{ uri: LOGO_URI }} style={styles.logoImg} resizeMode="contain" />
            {user?.photoURL && (
              <Image source={{ uri: user.photoURL }} style={styles.avatarSmall} />
            )}
          </View>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerSub}>ยินดีต้อนรับ 👋</Text>
            <Text style={styles.headerTitle}>วิทยาลัยอาชีวศึกษาปัตตานี</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <MaterialIcons name="search" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: 'rgba(251,191,36,0.25)' }]}>
              <MaterialIcons name="notifications-none" size={20} color={C.amber} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <MaterialIcons name="logout" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Animated.ScrollView
        contentContainerStyle={styles.content}
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HERO BANNER ── */}
        <View style={styles.heroBanner}>
          <View style={[styles.hCircle, { width: 220, height: 220, top: -80,   right: -60, backgroundColor: 'rgba(99,102,241,0.3)'  }]} />
          <View style={[styles.hCircle, { width: 140, height: 140, top: 20,    right: 60,  backgroundColor: 'rgba(6,182,212,0.25)'  }]} />
          <View style={[styles.hCircle, { width: 80,  height: 80,  bottom: -20,left: 30,   backgroundColor: 'rgba(139,92,246,0.2)'  }]} />

          <View style={styles.heroTextWrap}>
            <View style={styles.heroYearBadge}>
              <Text style={styles.heroYearText}>📅 ปีการศึกษา 2567</Text>
            </View>
            <Text style={styles.heroTitle}>ระบบบริการ{'\n'}นักศึกษา</Text>
            <Text style={styles.heroSub}>วิทยาลัยอาชีวศึกษาปัตตานี</Text>
          </View>
          <MaterialIcons name="school" size={72} color="rgba(255,255,255,0.12)" style={styles.heroIcon} />
        </View>

        {/* ── QUICK STATS ── */}
        <View style={styles.statsRow}>
          {quickStats.map((s, i) => (
            <View key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.color + '22' }]}>
                <MaterialIcons name={s.icon} size={18} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── WHAT'S NEW ── */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>What's New</Text>
          <TouchableOpacity><Text style={styles.seeAll}>ดูทั้งหมด →</Text></TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 22 }}>
          {[
            { uri: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f', label: 'กิจกรรมการศึกษา', tag: '🎓 การเรียน', tagColor: C.blue   },
            { uri: 'https://images.unsplash.com/photo-1515169067868-5387ec356754', label: 'ข่าวสารวิทยาลัย',  tag: '📢 ข่าวสาร',  tagColor: C.violet },
          ].map((item, i) => (
            <View key={i} style={styles.newsCardWrap}>
              <Image source={{ uri: item.uri }} style={styles.newsCard} />
              <View style={styles.newsOverlay} />
              <View style={[styles.newsTagBadge, { backgroundColor: item.tagColor }]}>
                <Text style={styles.newsTagText}>{item.tag}</Text>
              </View>
              <Text style={styles.newsLabel}>{item.label}</Text>
            </View>
          ))}
        </ScrollView>

        {/* ── SERVICES ── */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Services</Text>
          <TouchableOpacity><Text style={styles.seeAll}>ทั้งหมด →</Text></TouchableOpacity>
        </View>

        <View style={styles.servicesGrid}>
          {services.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.serviceItem}
              onPress={() => { if (s.name === 'Vote') navigation.navigate('Vote'); }}
              activeOpacity={0.75}
            >
              <View style={[styles.serviceIcon, { backgroundColor: s.bg, borderColor: s.color + '44' }]}>
                <MaterialIcons name={s.icon} size={24} color={s.color} />
              </View>
              <Text style={[styles.serviceText, { color: s.color }]}>{s.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── APPOINTMENT ── */}
        <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Upcoming Appointment</Text>
        <View style={styles.appointmentCard}>
          <View style={[styles.appointLeft, { backgroundColor: C.cyan }]}>
            <MaterialIcons name="event" size={20} color="#fff" />
          </View>
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={styles.appointTitle}>No appointment</Text>
            <Text style={styles.appointSubtitle}>You have no upcoming appointments</Text>
          </View>
          <View style={styles.appointArrow}>
            <MaterialIcons name="chevron-right" size={18} color={C.cyan} />
          </View>
        </View>

        {/* ── VOTE CARD ── */}
        <View style={styles.voteCard}>
          <View style={[styles.vBlob, { width: 200, height: 200, top: -80,   right: -60, backgroundColor: 'rgba(99,102,241,0.3)'  }]} />
          <View style={[styles.vBlob, { width: 120, height: 120, bottom: -40,left: -20,  backgroundColor: 'rgba(6,182,212,0.25)'  }]} />
          <View style={[styles.vBlob, { width: 80,  height: 80,  top: 20,    left: 60,   backgroundColor: 'rgba(244,63,94,0.15)'  }]} />

          <ColorBar colors={[C.violet, C.blue, C.cyan, C.teal]} />

          <View style={styles.voteIconWrap}>
            <MaterialIcons name="how-to-vote" size={30} color={C.sky} />
          </View>
          <Text style={styles.voteLabel}>TOTAL VOTES</Text>

          <Animated.Text style={[styles.voteCount, { transform: [{ scale: pulseAnim }] }]}>
            {votesCount.toLocaleString()}
          </Animated.Text>

          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 16 }}>
            {[C.sky, C.violet, C.rose, C.amber, C.mint].map((c, i) => (
              <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} />
            ))}
          </View>

          <TouchableOpacity style={styles.voteBtn} onPress={() => navigation.navigate('Vote')}>
            <MaterialIcons name="how-to-vote" size={16} color={C.navy} />
            <Text style={styles.voteBtnText}>ไปที่หน้าโหวต</Text>
            <MaterialIcons name="arrow-forward" size={16} color={C.navy} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // HEADER
  header: { overflow: 'hidden', backgroundColor: C.navy },
  headerStrip: { flexDirection: 'row', height: 3 },
  stripSegment: { flex: 1 },
  headerInner: {
    height: 68, flexDirection: 'row',
    alignItems: 'center', paddingHorizontal: 16,
  },

  // LOGO + AVATAR
  avatarWrap: { width: 48, height: 48, position: 'relative' },
  logoImg: {
    width: 48, height: 48, borderRadius: 12,
    borderWidth: 1.5, borderColor: C.sky,
    backgroundColor: '#fff',
  },
  avatarSmall: {
    position: 'absolute', bottom: -3, right: -3,
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.navy,
  },

  headerTitleWrap: { flex: 1, marginLeft: 12 },
  headerSub:   { color: C.pale, fontSize: 11, letterSpacing: 0.5 },
  headerTitle: { color: '#fff', fontSize: 13, fontWeight: '700', letterSpacing: 0.2 },
  headerRight: { flexDirection: 'row', gap: 4 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },

  content: { padding: 16 },

  // HERO
  heroBanner: {
    borderRadius: 22, padding: 24,
    marginBottom: 16, overflow: 'hidden',
    minHeight: 150, justifyContent: 'center',
    backgroundColor: C.navy,
  },
  hCircle: { position: 'absolute', borderRadius: 999 },
  heroTextWrap: { zIndex: 2 },
  heroYearBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, marginBottom: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  heroYearText: { color: C.pale, fontSize: 11, fontWeight: '600' },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '900', lineHeight: 32 },
  heroSub:   { color: C.pale, fontSize: 12, marginTop: 6, opacity: 0.8 },
  heroIcon:  { position: 'absolute', right: 16, bottom: 12 },

  // STATS
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: {
    flex: 1, backgroundColor: C.white,
    borderRadius: 16, padding: 12, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  statIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 10, color: '#94a3b8', marginTop: 2, textAlign: 'center' },

  // SECTION
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: C.navy, letterSpacing: 0.2 },
  seeAll: { fontSize: 12, color: C.blue, fontWeight: '600' },

  // NEWS
  newsCardWrap: {
    marginRight: 12, borderRadius: 18, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 5,
  },
  newsCard: { width: width * 0.68, height: 155, borderRadius: 18 },
  newsOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,31,110,0.4)' },
  newsTagBadge: {
    position: 'absolute', top: 12, left: 12,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  newsTagText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  newsLabel: {
    position: 'absolute', bottom: 12, left: 12, right: 12,
    color: '#fff', fontSize: 13, fontWeight: '700',
  },

  // SERVICES
  servicesGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    backgroundColor: C.white, borderRadius: 22,
    padding: 12, marginBottom: 22,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 4,
  },
  serviceItem: { width: '30%', alignItems: 'center', paddingVertical: 14 },
  serviceIcon: {
    width: 54, height: 54, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
  },
  serviceText: { marginTop: 8, fontSize: 12, fontWeight: '700' },

  // APPOINTMENT
  appointmentCard: {
    backgroundColor: C.white,
    borderRadius: 16, padding: 14,
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 22,
    shadowColor: C.cyan, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  appointLeft: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  appointTitle:    { fontSize: 15, fontWeight: '700', color: C.navy },
  appointSubtitle: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  appointArrow: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#ecfeff',
    alignItems: 'center', justifyContent: 'center',
  },

  // VOTE CARD
  voteCard: {
    backgroundColor: C.navy,
    borderRadius: 24, padding: 24,
    alignItems: 'center', overflow: 'hidden',
    shadowColor: C.indigo, shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35, shadowRadius: 24, elevation: 12,
  },
  vBlob: { position: 'absolute', borderRadius: 999 },
  voteIconWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(56,189,248,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1.5, borderColor: 'rgba(56,189,248,0.3)',
  },
  voteLabel: {
    color: C.pale, fontSize: 11,
    letterSpacing: 2, fontWeight: '700', marginBottom: 4,
  },
  voteCount: {
    color: '#fff', fontSize: 52,
    fontWeight: '900', letterSpacing: -2, marginVertical: 4,
  },
  voteBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: C.sky,
    paddingHorizontal: 28, paddingVertical: 13, borderRadius: 14,
  },
  voteBtnText: { color: C.navy, fontWeight: '800', fontSize: 14 },
});