import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Platform,
  StatusBar,
  Dimensions,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const C = {
  primary:  "#38bdf8",
  dark:     "#2fa8e0",
  light:    "#7dd3fc",
  cyan:     "#67e8f9",
  teal:     "#5eead4",
  violet:   "#c4b5fd",
  amber:    "#fcd34d",
  rose:     "#fda4af",
  mint:     "#6ee7b7",
  pale:     "#e0f2fe",
  bg:       "#f0f9ff",
  white:    "#ffffff",
};

const RAINBOW = [C.primary, C.cyan, C.teal, C.violet, C.amber, C.rose];

export default function CardScreen() {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -6, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue:  0, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* Background blobs */}
      <View style={[styles.blob, { width: 340, height: 340, top: -120,   right: -100, backgroundColor: "#bae6fd", opacity: 0.5  }]} />
      <View style={[styles.blob, { width: 240, height: 240, bottom: 40,  left:  -70,  backgroundColor: "#a5f3fc", opacity: 0.4  }]} />
      <View style={[styles.blob, { width: 160, height: 160, top:  "35%", right:  -40, backgroundColor: "#ddd6fe", opacity: 0.3  }]} />
      <View style={[styles.blob, { width: 100, height: 100, top:  "55%", left:   20,  backgroundColor: "#fde68a", opacity: 0.3  }]} />

      <Animated.View style={[
        styles.card,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { translateY: floatAnim }] }
      ]}>

        {/* ── HEADER ── */}
        <View style={styles.cardHeader}>
          <View style={styles.stripRow}>
            {RAINBOW.map((c, i) => (
              <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
            ))}
          </View>

          <View style={styles.headerContent}>
            <View style={{ flex: 1 }}>
              <Text style={styles.schoolNameTh}>วิทยาลัยอาชีวศึกษาปัตตานี</Text>
              <Text style={styles.schoolNameEn}>Pattani Vocational College</Text>
            </View>
            <Image
              source={{ uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTO_uK8f1XE5r4GqPRJqhemx59D6k5hDXyoWw&s" }}
              style={styles.schoolLogo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.cardTypeBadge}>
            <MaterialIcons name="school" size={12} color={C.amber} />
            <Text style={styles.cardTypeText}>บัตรประจำตัวนักศึกษา</Text>
          </View>
        </View>

        {/* ── BODY ── */}
        <View style={styles.cardBody}>
          <View style={styles.profileSection}>

            {/* Photo */}
            <View style={styles.profileFrame}>
              <Image
                source={{ uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEwu-zj47iSzSao0QngKstEOQp4_ckxSGXOQ&s" }}
                style={styles.profileImg}
                resizeMode="cover"
              />
              <View style={styles.profileGlow} />
            </View>

            {/* Info */}
            <View style={styles.infoSection}>
              <Text style={styles.name}>Nilfirda Samae</Text>
              <Text style={styles.nameTh}>นิลฟิรดา สาแม</Text>

              <View style={styles.idBadge}>
                <MaterialIcons name="badge" size={13} color={C.white} />
                <Text style={styles.idText}>68319010006</Text>
              </View>

              <View style={styles.infoRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: C.cyan + "44" }]}>
                  <MaterialIcons name="computer" size={11} color={C.cyan} />
                </View>
                <Text style={styles.infoText}>เทคโนโลยีสารสนเทศ</Text>
              </View>

              <View style={styles.infoRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: C.violet + "44" }]}>
                  <MaterialIcons name="calendar-today" size={11} color={C.violet} />
                </View>
                <Text style={styles.infoText}>ระดับ ปวส. ปีที่ 1</Text>
              </View>
            </View>
          </View>

          {/* Color dots */}
          <View style={styles.dotsRow}>
            {RAINBOW.map((c, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: c }]} />
            ))}
          </View>

          <View style={styles.divider} />

          {/* ── FOOTER ── */}
          <View style={styles.cardFooter}>
            <View style={styles.footerItem}>
              <Text style={styles.footerLabel}>ปีการศึกษา</Text>
              <Text style={styles.footerValue}>2568</Text>
            </View>

            <View style={styles.barcodeWrap}>
              {Array.from({ length: 22 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.barcodeLine,
                    {
                      height: i % 3 === 0 ? 24 : i % 2 === 0 ? 18 : 12,
                      backgroundColor: RAINBOW[i % RAINBOW.length],
                      opacity: 0.5 + (i % 3) * 0.15,
                    }
                  ]}
                />
              ))}
            </View>

            <View style={[styles.footerItem, { alignItems: "flex-end" }]}>
              <Text style={styles.footerLabel}>สถานะ</Text>
              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeText}>Active</Text>
              </View>
            </View>
          </View>
        </View>

      </Animated.View>

      <Animated.View style={[styles.cardShadow, { transform: [{ translateY: floatAnim }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: C.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },

  blob: { position: "absolute", borderRadius: 999 },

  // CARD
  card: {
    width: width * 0.9,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: "#1e5f8f",
    shadowColor: C.dark,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 36,
    elevation: 16,
    zIndex: 2,
    borderWidth: 1.5,
    borderColor: "rgba(125,211,252,0.4)",
  },

  cardShadow: {
    position: "absolute",
    width: width * 0.75,
    height: 20,
    backgroundColor: C.primary,
    borderRadius: 10,
    bottom: "27%",
    opacity: 0.18,
    zIndex: 1,
  },

  // HEADER
  cardHeader: {
    backgroundColor: "#1e5f8f",
    paddingBottom: 10,
  },
  stripRow: { flexDirection: "row", height: 5 },
  stripSeg: { flex: 1 },

  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 8,
  },
  schoolNameTh: {
    color: C.white,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  schoolNameEn: {
    color: "#bae6fd",
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 3,
    opacity: 1,
    fontWeight: "500",
  },
  schoolLogo: {
    width: 46, height: 46, borderRadius: 12,
    backgroundColor: C.white,
    borderWidth: 2, borderColor: C.light,
  },

  cardTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginHorizontal: 18, marginBottom: 6,
  },
  cardTypeText: {
    color: "#fcd34d",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  // BODY
  cardBody: {
    backgroundColor: "rgba(255,255,255,0.1)",
    margin: 12, marginTop: 0,
    borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.15)",
  },

  profileSection: {
    flexDirection: "row", gap: 14, alignItems: "flex-start",
  },

  profileFrame: {
    width: 92, height: 112, borderRadius: 16,
    overflow: "hidden",
    borderWidth: 3, borderColor: C.light,
    shadowColor: C.cyan,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 10, elevation: 8,
  },
  profileImg: { width: "100%", height: "100%" },
  profileGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "rgba(125,211,252,0.35)",
  },

  infoSection: { flex: 1, paddingTop: 2 },
  name: {
    color: C.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
    textShadowColor: "rgba(0,150,255,0.4)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  nameTh: {
    color: "#bae6fd",
    fontSize: 13,
    marginBottom: 10,
    opacity: 1,
    fontWeight: "600",
  },

  idBadge: {
    flexDirection: "row",
    alignItems: "center", gap: 5,
    backgroundColor: "rgba(56,189,248,0.25)",
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 8, marginBottom: 10,
    alignSelf: "flex-start",
    borderWidth: 1, borderColor: "rgba(125,211,252,0.5)",
  },
  idText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  infoRow: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 6 },
  infoIconWrap: {
    width: 22, height: 22, borderRadius: 6,
    alignItems: "center", justifyContent: "center",
  },
  infoText: {
    color: "#e0f2fe",
    fontSize: 13,
    opacity: 1,
    fontWeight: "500",
  },

  dotsRow: {
    flexDirection: "row", gap: 5,
    marginTop: 14, marginBottom: 2,
    justifyContent: "center",
  },
  dot: { width: 7, height: 7, borderRadius: 4 },

  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginVertical: 12,
  },

  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerItem: {},
  footerLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  footerValue: {
    color: C.white,
    fontSize: 20,
    fontWeight: "800",
    textShadowColor: "rgba(56,189,248,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },

  barcodeWrap: { flexDirection: "row", gap: 2, alignItems: "flex-end" },
  barcodeLine: { width: 3, borderRadius: 2 },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center", gap: 5,
    backgroundColor: "rgba(110,231,183,0.18)",
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1, borderColor: "rgba(110,231,183,0.35)",
  },
  activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.mint },
  activeText: { color: C.mint, fontSize: 11, fontWeight: "700" },
});