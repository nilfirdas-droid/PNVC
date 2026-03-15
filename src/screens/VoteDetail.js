import React, { useState, useRef, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  Modal,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, onValue, runTransaction, get } from 'firebase/database';
import app from '../firebase';

const BLUE = {
  darkest: '#0a2463',
  dark:    '#1d4ed8',
  mid:     '#2563eb',
  light:   '#3b82f6',
  pale:    '#bfdbfe',
  bg:      '#eff6ff',
  card:    '#ffffff',
};

export default function VoteDetail({ navigation, route }) {
  const [choice, setChoice] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const modalTimeoutRef = useRef(null);
  const [item, setItem] = useState(null);
  const [modalCount, setModalCount] = useState(null);
  const [modalProject, setModalProject] = useState('');
  const [modalPoints, setModalPoints] = useState(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const scaleModal = useRef(new Animated.Value(0.85)).current;
  const fadeModal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (modalVisible) {
      Animated.parallel([
        Animated.timing(fadeModal, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(scaleModal, { toValue: 1, tension: 70, friction: 10, useNativeDriver: true }),
      ]).start();
    }
  }, [modalVisible]);

  useEffect(() => {
    return () => { if (modalTimeoutRef.current) clearTimeout(modalTimeoutRef.current); };
  }, []);

  useEffect(() => {
    const id = route?.params?.id;
    if (!id) { setLoading(false); return; }
    const db = getDatabase(app);
    const itemRef = ref(db, `votes/${id}`);
    const unsub = onValue(itemRef, (snap) => {
      setItem(snap.val() || null);
      setLoading(false);
    });
    return () => unsub();
  }, [route?.params?.id]);

  const handleCloseModal = () => {
    if (modalTimeoutRef.current) { clearTimeout(modalTimeoutRef.current); modalTimeoutRef.current = null; }
    setModalVisible(false);
    setModalCount(null); setModalProject(''); setModalPoints(null);
    navigation.navigate('Vote');
  };

 const handleVote = async () => {
  if (!choice) return;
  const id         = route?.params?.id;
  const recordVote = route?.params?.recordVote; // ✅ รับจาก VoteScreen

  try {
    // ✅ เรียก recordVote เพื่อบันทึกลง Firebase
    if (recordVote) {
      const success = await recordVote(id, item?.title || '', choice);
      if (!success) return; // ถ้า login ไม่ได้หรือ error → หยุด
    }

    // แสดง modal สำเร็จ
    const db       = getDatabase(app);
    const countRef = ref(db, `votes/${id}/votesCount`);
    let newCount   = null;
    try {
      const result = await runTransaction(countRef, (cur) => (cur || 0) + 1);
      newCount = result?.snapshot?.val?.() ?? null;
    } catch {
      newCount = null;
    }

    setModalCount(newCount);
    setModalProject(item?.title || '');
    setModalPoints(Math.floor(Math.random() * 5) + 1);
    scaleModal.setValue(0.85);
    fadeModal.setValue(0);
    setModalVisible(true);
    modalTimeoutRef.current = setTimeout(handleCloseModal, 2200);

  } catch (err) {
    Alert.alert('เกิดข้อผิดพลาด', err.message);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLUE.darkest} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerLeft}>
          <View style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={20} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vote</Text>
        <View style={{ width: 44 }} />
      </View>

      <Animated.ScrollView
        contentContainerStyle={styles.content}
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
      >
        {/* BANNER */}
        <View style={styles.bannerWrap}>
          <Image
            source={{ uri: item?.image || 'https://png.pngtree.com/thumb_back/fh260/background/20210906/pngtree-young-male-and-female-college-students-studying-and-communicating-in-campus-image_805420.jpg' }}
            style={styles.banner}
            resizeMode="cover"
          />
          <View style={styles.bannerOverlay} />
          <View style={styles.bannerBadge}>
            <MaterialIcons name="how-to-vote" size={12} color="#fff" />
            <Text style={styles.bannerBadgeText}>เปิดรับโหวต</Text>
          </View>
        </View>

        {/* TITLE CARD */}
        <View style={styles.titleCard}>
          <Text style={styles.title}>{item?.title || 'โครงการช่วยเปิดปิดนักศึกษาฝึกงาน ปีการศึกษา 2568'}</Text>
          <View style={styles.dateRow}>
            <MaterialIcons name="schedule" size={14} color={BLUE.light} />
            <Text style={styles.date}>{item?.date || '02 Mar 2026 (00:00) - 15 Mar 2026 (23:59)'}</Text>
          </View>
        </View>

        {/* DETAIL CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardDot} />
            <Text style={styles.sectionHeader}>รายละเอียด</Text>
          </View>
          <Text style={styles.description}>
            {item?.description || 'รายละเอียดของโครงการตัวอย่างนี้เป็นข้อความตัวอย่าง เพื่อแสดงเลย์เอาต์ของหน้ารายละเอียดการโหวต — คุณสามารถแทนที่ด้วยข้อมูลจริงได้ตามต้องการ'}
          </Text>
        </View>

        {/* VOTE OPTIONS CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardDot} />
            <Text style={styles.sectionHeader}>เข้าร่วมการโหวต</Text>
          </View>

          <View style={styles.optionsRow}>
            {[
              { key: 'join', label: 'เข้าร่วม', icon: 'check-circle' },
              { key: 'not',  label: 'ไม่เข้าร่วม', icon: 'cancel' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.optionCard, choice === opt.key && styles.optionCardActive]}
                onPress={() => setChoice(opt.key)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={opt.icon}
                  size={22}
                  color={choice === opt.key ? '#fff' : BLUE.light}
                />
                <Text style={[styles.optionText, choice === opt.key && styles.optionTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.voteButton, !choice && styles.voteButtonDisabled]}
          onPress={handleVote}
          activeOpacity={choice ? 0.85 : 1}
        >
          <MaterialIcons name="how-to-vote" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.voteButtonText}>ยืนยันการโหวต</Text>
        </TouchableOpacity>
      </View>

      {/* MODAL */}
      <Modal transparent visible={modalVisible} animationType="none">
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalCard, { opacity: fadeModal, transform: [{ scale: scaleModal }] }]}>
            <TouchableOpacity style={styles.modalClose} onPress={handleCloseModal}>
              <MaterialIcons name="close" size={18} color="#94a3b8" />
            </TouchableOpacity>

            {/* Confetti dots decoration */}
            <View style={styles.modalDecorRow}>
              {['#60a5fa','#34d399','#fbbf24','#f472b6','#a78bfa'].map((c, i) => (
                <View key={i} style={[styles.confettiDot, { backgroundColor: c }]} />
              ))}
            </View>

            <View style={styles.modalIconWrap}>
              <MaterialIcons name="how-to-vote" size={36} color={BLUE.mid} />
            </View>

            <Text style={styles.modalTitle}>Congrats! 🎉</Text>
            <Text style={styles.modalSubtitle}>โหวตสำเร็จแล้ว</Text>

            {/* Points badge */}
            <View style={styles.pointsBadge}>
              <MaterialIcons name="stars" size={16} color="#f59e0b" />
              <Text style={styles.pointsText}>
                +{modalPoints ?? 0} Points
              </Text>
            </View>

            <View style={styles.modalDivider} />

            <Text style={styles.modalProjectText} numberOfLines={2}>
              {modalProject || item?.title || 'โครงการตัวอย่าง'}
            </Text>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BLUE.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // HEADER
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: BLUE.darkest,
  },
  headerLeft: { width: 44, alignItems: 'flex-start', justifyContent: 'center' },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },

  content: { padding: 16, paddingBottom: 100 },

  // BANNER
  bannerWrap: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 14,
    height: 180,
  },
  banner: { width: '100%', height: '100%' },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,36,99,0.3)',
  },
  bannerBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BLUE.mid,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  bannerBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  // TITLE CARD
  titleCard: {
    backgroundColor: BLUE.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: BLUE.mid,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: BLUE.mid,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: BLUE.darkest,
    lineHeight: 22,
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  date: { fontSize: 12, color: '#64748b' },

  // CARD
  card: {
    backgroundColor: BLUE.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: BLUE.mid,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BLUE.mid,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: BLUE.darkest,
    letterSpacing: 0.2,
  },
  description: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 21,
  },

  // OPTIONS
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BLUE.pale,
    backgroundColor: BLUE.bg,
  },
  optionCardActive: {
    backgroundColor: BLUE.mid,
    borderColor: BLUE.mid,
    shadowColor: BLUE.mid,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: BLUE.mid,
  },
  optionTextActive: {
    color: '#fff',
  },

  // FOOTER
  footer: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    backgroundColor: 'rgba(239,246,255,0.95)',
    borderTopWidth: 1,
    borderTopColor: BLUE.pale,
  },
  voteButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: BLUE.dark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BLUE.dark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  voteButtonDisabled: {
    backgroundColor: BLUE.pale,
    shadowOpacity: 0,
    elevation: 0,
  },
  voteButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10,36,99,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: BLUE.darkest,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    elevation: 20,
  },
  modalClose: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDecorRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  confettiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  modalIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BLUE.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: BLUE.pale,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: BLUE.darkest,
    letterSpacing: -0.5,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 14,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef3c7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  pointsText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400e',
  },
  modalDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 14,
  },
  modalProjectText: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
});