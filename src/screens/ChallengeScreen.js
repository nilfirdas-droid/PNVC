import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  StatusBar,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const C = {
  navy:   "#0369a1",
  blue:   "#0ea5e9",
  sky:    "#38bdf8",
  cyan:   "#06b6d4",
  teal:   "#14b8a6",
  violet: "#818cf8",
  amber:  "#fbbf24",
  rose:   "#fb7185",
  mint:   "#34d399",
  pale:   "#bae6fd",
  bg:     "#f0f9ff",
  white:  "#ffffff",
};

const challenges = [
  {
    icon: "school",
    title: "เข้าเรียนครบ",
    desc: "เข้าเรียนครบทุกคาบในวันนี้",
    points: 20,
    color: C.blue,
    bg: "#e0f2fe",
    emoji: "📚",
  },
  {
    icon: "assignment-turned-in",
    title: "ส่งงานตรงเวลา",
    desc: "ส่งการบ้านก่อนกำหนด",
    points: 15,
    color: C.violet,
    bg: "#e0e7ff",
    emoji: "✅",
  },
  {
    icon: "menu-book",
    title: "อ่านหนังสือ",
    desc: "อ่านหนังสืออย่างน้อย 20 นาที",
    points: 10,
    color: C.cyan,
    bg: "#cffafe",
    emoji: "📖",
  },
  {
    icon: "emoji-events",
    title: "เข้าร่วมกิจกรรม",
    desc: "เข้าร่วมกิจกรรมของโรงเรียน",
    points: 25,
    color: C.amber,
    bg: "#fef9c3",
    emoji: "🏆",
  },
  {
    icon: "fitness-center",
    title: "ออกกำลังกาย",
    desc: "ออกกำลังกายอย่างน้อย 30 นาที",
    points: 12,
    color: C.rose,
    bg: "#ffe4e6",
    emoji: "💪",
  },
  {
    icon: "volunteer-activism",
    title: "ช่วยเหลือเพื่อน",
    desc: "ช่วยเหลือเพื่อนในห้องเรียน",
    points: 8,
    color: C.mint,
    bg: "#d1fae5",
    emoji: "🤝",
  },
];

const RAINBOW = [C.blue, C.cyan, C.teal, C.violet, C.amber, C.rose];

function ChallengeCard({ item, index }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 450,
        delay: index * 90, useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0, tension: 65, friction: 11,
        delay: index * 90, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
    >
      {/* Accent bar */}
      <View style={[styles.accentBar, { backgroundColor: item.color }]} />

      <View style={styles.cardInner}>
        {/* Emoji icon */}
        <View style={[styles.iconWrap, { backgroundColor: item.bg, borderColor: item.color + "55" }]}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </View>

        {/* Text */}
        <View style={styles.textWrap}>
          <Text style={[styles.cardTitle, { color: item.color }]}>{item.title}</Text>
          <Text style={styles.cardDesc}>{item.desc}</Text>
        </View>

        {/* Points */}
        <View style={[styles.pointsBadge, { backgroundColor: item.color + "20", borderColor: item.color + "55" }]}>
          <MaterialIcons name="stars" size={13} color={item.color} />
          <Text style={[styles.pointsText, { color: item.color }]}>+{item.points}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

export default function ChallengeScreen() {
  const totalPoints = challenges.reduce((s, c) => s + c.points, 0);
  const headerFade  = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(headerSlide, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        {/* decorative circles */}
        <View style={styles.hCircle1} />
        <View style={styles.hCircle2} />

        {/* rainbow strip */}
        <View style={styles.stripRow}>
          {RAINBOW.map((c, i) => (
            <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
          ))}
        </View>

        <Animated.View
          style={[styles.headerInner, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}
        >
          <View>
            <Text style={styles.headerSub}>ประจำวันนี้</Text>
            <Text style={styles.headerTitle}>🏆 School Challenge</Text>
          </View>
          <View style={styles.totalBadge}>
            <MaterialIcons name="stars" size={14} color={C.amber} />
            <Text style={styles.totalText}>{totalPoints} pts</Text>
          </View>
        </Animated.View>
      </View>

      {/* ── STATS ROW ── */}
      <View style={styles.statsRow}>
        {[
          { label: "ภารกิจ",     value: challenges.length, color: C.blue,   icon: "flag"         },
          { label: "คะแนนรวม",   value: totalPoints,       color: C.amber,  icon: "stars"        },
          { label: "สำเร็จแล้ว", value: 0,                 color: C.mint,   icon: "check-circle" },
        ].map((s, i) => (
          <View key={i} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
              <MaterialIcons name={s.icon} size={16} color={s.color} />
            </View>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* ── LIST ── */}
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>ภารกิจทั้งหมด</Text>
        {challenges.map((item, i) => (
          <ChallengeCard key={i} item={item} index={i} />
        ))}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },

  // HEADER
  header: {
    backgroundColor: C.navy,
    overflow: "hidden",
    paddingBottom: 4,
  },
  hCircle1: {
    position: "absolute", width: 200, height: 200, borderRadius: 100,
    backgroundColor: "rgba(56,189,248,0.15)", top: -80, right: -50,
  },
  hCircle2: {
    position: "absolute", width: 130, height: 130, borderRadius: 65,
    backgroundColor: "rgba(6,182,212,0.12)", top: 10, right: 80,
  },
  stripRow: { flexDirection: "row", height: 5 },
  stripSeg: { flex: 1 },
  headerInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
  },
  headerSub: {
    color: C.pale, fontSize: 11,
    letterSpacing: 1.2, marginBottom: 3,
  },
  headerTitle: {
    color: C.white, fontSize: 20, fontWeight: "800",
  },
  totalBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "rgba(251,191,36,0.2)",
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1, borderColor: "rgba(251,191,36,0.45)",
  },
  totalText: { color: C.amber, fontSize: 13, fontWeight: "800" },

  // STATS
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16, marginTop: 14,
    gap: 10,
  },
  statCard: {
    flex: 1, backgroundColor: C.white,
    borderRadius: 16, padding: 12,
    alignItems: "center",
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  statIcon: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
    marginBottom: 6,
  },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, color: "#94a3b8", marginTop: 2 },

  // LIST
  list: { padding: 16, paddingTop: 14 },
  sectionLabel: {
    fontSize: 12, fontWeight: "700",
    color: "#94a3b8", letterSpacing: 0.8,
    textTransform: "uppercase", marginBottom: 12,
  },

  // CARD
  card: {
    backgroundColor: C.white,
    borderRadius: 18, marginBottom: 10,
    flexDirection: "row", overflow: "hidden",
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09, shadowRadius: 10, elevation: 4,
  },
  accentBar: { width: 5, alignSelf: "stretch" },
  cardInner: {
    flex: 1, flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14, paddingHorizontal: 14, gap: 12,
  },
  iconWrap: {
    width: 50, height: 50, borderRadius: 15,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1.5,
  },
  emoji: { fontSize: 24 },
  textWrap: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: "800", marginBottom: 3 },
  cardDesc:  { fontSize: 12, color: "#64748b", lineHeight: 17 },
  pointsBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    paddingHorizontal: 9, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1.5,
  },
  pointsText: { fontSize: 12, fontWeight: "800" },
});