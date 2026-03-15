import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Platform, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, onValue } from 'firebase/database';
import app from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

const C = {
  navy: '#1846ec', blue: '#2a5ff1', sky: '#38bdf8', indigo: '#6366f1',
  violet: '#8b5cf6', amber: '#f59e0b', rose: '#f43f5e', mint: '#10b981',
  pale: '#e0f2fe', bg: '#f0f9ff', white: '#ffffff',
};

function formatDate(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('th-TH', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function HistoryCard({ item, index }) {
  const accent = [C.blue, C.violet, C.rose, C.amber, C.mint, C.indigo][index % 6];
  const results = item.results || {};
  const total = Object.values(results).reduce((s, v) => s + (Number(v) || 0), 0);

  return (
    <View style={styles.card}>
      {/* side bar */}
      <View style={[styles.cardBar, { backgroundColor: accent }]} />

      <View style={styles.cardBody}>
        {/* header row */}
        <View style={styles.cardHeaderRow}>
          <View style={[styles.iconWrap, { backgroundColor: accent + '18' }]}>
            <MaterialIcons name="how-to-vote" size={18} color={accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle} numberOfLines={2}>{item.topicTitle}</Text>
            <Text style={styles.cardDate}>{formatDate(item.votedAt)}</Text>
          </View>
        </View>

        {/* ตัวเลือกที่เลือก */}
        <View style={[styles.chosenRow, { backgroundColor: C.mint + '15', borderColor: C.mint + '40' }]}>
          <MaterialIcons name="check-circle" size={16} color={C.mint} />
          <Text style={styles.chosenLabel}>ที่เลือก: </Text>
          <Text style={styles.chosenValue} numberOfLines={1}>{item.chosenOption}</Text>
        </View>

        {/* ผลโหวต */}
        {Object.keys(results).length > 0 && (
          <View style={styles.resultsBox}>
            <Text style={styles.resultsTitle}>📊 ผลโหวต</Text>
            {Object.entries(results)
              .sort(([, a], [, b]) => b - a)
              .map(([opt, count]) => {
                const pct = total > 0 ? Math.round((Number(count) / total) * 100) : 0;
                const isChosen = opt === item.chosenOption;
                return (
                  <View key={opt} style={styles.resultRow}>
                    <Text style={[styles.resultOpt, isChosen && { color: accent, fontWeight: '700' }]} numberOfLines={1}>
                      {isChosen ? '▶ ' : '    '}{opt}
                    </Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: isChosen ? accent : C.pale }]} />
                    </View>
                    <Text style={[styles.pct, isChosen && { color: accent, fontWeight: '700' }]}>{pct}%</Text>
                  </View>
                );
              })}
            <Text style={styles.totalVotes}>ผู้ร่วมโหวต {total} คน</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function VoteHistoryScreen() {
  const navigation = useNavigation();
  const { user }   = useUserAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const db      = getDatabase(app);
    const histRef = ref(db, `voteHistory/${user.uid}`);
    const unsub   = onValue(histRef, (snap) => {
      const data = snap.val();
      if (data) {
        const list = Object.entries(data)
          .map(([id, val]) => ({ id, ...val }))
          .sort((a, b) => (b.votedAt || 0) - (a.votedAt || 0));
        setHistory(list);
      } else {
        setHistory([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerStrip}>
          {[C.blue, C.indigo, C.violet, C.sky, C.mint].map((c, i) => (
            <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
          ))}
        </View>
        <View style={styles.headerInner}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>ประวัติการโหวต</Text>
            {!loading && (
              <Text style={styles.headerSub}>
                {history.length > 0 ? `${history.length} รายการ` : 'ยังไม่มีประวัติ'}
              </Text>
            )}
          </View>
          <View style={[styles.headerBadge, { backgroundColor: C.violet + '33' }]}>
            <MaterialIcons name="history" size={20} color={C.violet} />
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.blue} />
          <Text style={styles.loadingText}>กำลังโหลด...</Text>
        </View>
      ) : !user ? (
        <View style={styles.center}>
          <MaterialIcons name="lock-outline" size={64} color={C.pale} />
          <Text style={styles.emptyTitle}>กรุณาเข้าสู่ระบบ</Text>
          <Text style={styles.emptySub}>เพื่อดูประวัติการโหวต</Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.center}>
          <View style={styles.emptyIconWrap}>
            <MaterialIcons name="how-to-vote" size={48} color={C.pale} />
          </View>
          <Text style={styles.emptyTitle}>ยังไม่มีประวัติการโหวต</Text>
          <Text style={styles.emptySub}>เมื่อคุณโหวตแล้วจะแสดงที่นี่</Text>
          <TouchableOpacity style={styles.goVoteBtn} onPress={() => navigation.goBack()}>
            <MaterialIcons name="how-to-vote" size={16} color="#fff" />
            <Text style={styles.goVoteText}>ไปโหวตเลย</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <HistoryCard item={item} index={index} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { backgroundColor: C.navy, overflow: 'hidden' },
  headerStrip: { flexDirection: 'row', height: 3 },
  stripSeg: { flex: 1 },
  headerInner: { height: 70, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 1 },
  headerBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  list: { padding: 16, paddingBottom: 32 },

  card: { flexDirection: 'row', backgroundColor: C.white, borderRadius: 18, marginBottom: 12, overflow: 'hidden', shadowColor: C.blue, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  cardBar: { width: 5 },
  cardBody: { flex: 1, padding: 14 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  iconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: C.navy, lineHeight: 20 },
  cardDate: { fontSize: 11, color: '#94a3b8', marginTop: 2 },

  chosenRow: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 10 },
  chosenLabel: { fontSize: 12, color: '#64748b' },
  chosenValue: { flex: 1, fontSize: 13, fontWeight: '700', color: C.mint },

  resultsBox: { backgroundColor: C.bg, borderRadius: 12, padding: 10 },
  resultsTitle: { fontSize: 11, fontWeight: '700', color: '#64748b', marginBottom: 8 },
  resultRow: { marginBottom: 7 },
  resultOpt: { fontSize: 12, color: '#64748b', marginBottom: 3 },
  barTrack: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  pct: { fontSize: 11, color: '#94a3b8', marginTop: 2, textAlign: 'right' },
  totalVotes: { fontSize: 11, color: '#94a3b8', marginTop: 6, textAlign: 'right' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  loadingText: { color: '#94a3b8', marginTop: 12, fontSize: 14 },
  emptyIconWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 2, borderColor: C.pale },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: C.navy },
  emptySub: { fontSize: 13, color: '#94a3b8', marginTop: 4, textAlign: 'center' },
  goVoteBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 20, backgroundColor: C.blue, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  goVoteText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});