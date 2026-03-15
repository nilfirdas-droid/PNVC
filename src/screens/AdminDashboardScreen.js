import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Image, ActivityIndicator, Animated,
  Platform, StatusBar, TextInput, Modal, FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, onValue, remove, push, update } from 'firebase/database';
import app, { auth } from '../firebase';

const C = {
  navy: '#0a1628', dark: '#0f2042', blue: '#2a5ff1',
  sky: '#38bdf8', mint: '#10b981', rose: '#f43f5e',
  amber: '#f59e0b', violet: '#8b5cf6', white: '#ffffff', bg: '#f0f6ff',
};

const TABS = [
  { key: 'dashboard', label: 'หน้าหลัก',  icon: 'dashboard' },
  { key: 'users',     label: 'สมาชิก',     icon: 'people' },
  { key: 'votes',     label: 'โหวต',       icon: 'how-to-vote' },
  { key: 'results',   label: 'ผลโหวต',     icon: 'bar-chart' },
];

const DEFAULT_AVATAR = 'https://img.pikbest.com/png-images/20241202/boy-profile-photo-cartoon_11152300.png!sw800';
const ACCENTS = [C.blue, C.violet, C.rose, C.amber, C.mint];

export default function AdminDashboardScreen() {
  const navigation = useNavigation();
  const db = getDatabase(app);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [users,     setUsers]     = useState([]);
  const [votes,     setVotes]     = useState([]);
  const [voteHistory, setVoteHistory] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [searchUser, setSearchUser] = useState('');

  // vote modal state
  const [voteModal,    setVoteModal]    = useState(false);
  const [voteTitle,    setVoteTitle]    = useState('');
  const [voteDate,     setVoteDate]     = useState('');
  const [voteDesc,     setVoteDesc]     = useState('');
  const [voteOptions,  setVoteOptions]  = useState(['', '']);
  const [editingVote,  setEditingVote]  = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    onValue(ref(db, 'users'), snap => {
      const data = snap.val() || {};
      setUsers(Object.entries(data).map(([uid, v]) => ({ uid, ...v })));
      setLoading(false);
    });

    onValue(ref(db, 'votes'), snap => {
      const data = snap.val() || {};
      setVotes(Object.entries(data).map(([id, v]) => ({ id, ...v }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    // ดึงประวัติการโหวตทุก user
    onValue(ref(db, 'voteHistory'), snap => {
      const data = snap.val() || {};
      const list = [];
      Object.entries(data).forEach(([uid, topics]) => {
        Object.entries(topics).forEach(([topicId, val]) => {
          list.push({ uid, topicId, ...val });
        });
      });
      list.sort((a, b) => (b.votedAt || 0) - (a.votedAt || 0));
      setVoteHistory(list);
    });
  }, []);

  // ── helpers ──
  const totalVotesCount = votes.reduce((s, v) => {
    return s + Object.values(v.options || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }, 0);

  const votedTopics = votes.filter(v => {
    const total = Object.values(v.options || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    return total > 0;
  });

  const handleDeleteVote = (id) => {
    Alert.alert('ลบโหวต', 'ต้องการลบรายการโหวตนี้?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ลบ', style: 'destructive', onPress: () => remove(ref(db, `votes/${id}`)) },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('ออกจากระบบ', 'ต้องการออกจากระบบหรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ออก', style: 'destructive', onPress: () => {
        auth.signOut();
        navigation.replace('AdminLogin');
      }},
    ]);
  };

  // ── vote modal ──
  const openAddVote = () => {
    setEditingVote(null);
    setVoteTitle(''); setVoteDate(''); setVoteDesc('');
    setVoteOptions(['', '']);
    setVoteModal(true);
  };

  const openEditVote = (v) => {
    setEditingVote(v);
    setVoteTitle(v.title || '');
    setVoteDate(v.date || '');
    setVoteDesc(v.description || '');
    setVoteOptions(v.options ? Object.keys(v.options) : ['', '']);
    setVoteModal(true);
  };

  const handleSaveVote = async () => {
    if (!voteTitle.trim()) return Alert.alert('กรุณาใส่ชื่อโหวต');
    const cleanOpts = voteOptions.filter(o => o.trim());
    if (cleanOpts.length < 2) return Alert.alert('ต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก');

    const optionsObj = {};
    cleanOpts.forEach(o => { optionsObj[o.trim()] = 0; });

    const payload = {
      title: voteTitle.trim(),
      date: voteDate.trim(),
      description: voteDesc.trim(),
      options: optionsObj,
      createdAt: Date.now(),
    };

    try {
      if (editingVote) {
        await update(ref(db, `votes/${editingVote.id}`), { ...payload, createdAt: editingVote.createdAt });
      } else {
        await push(ref(db, 'votes'), payload);
      }
      setVoteModal(false);
    } catch (err) {
      Alert.alert('เกิดข้อผิดพลาด', err.message);
    }
  };

  const addOption = () => setVoteOptions(o => [...o, '']);
  const removeOption = (i) => setVoteOptions(o => o.filter((_, idx) => idx !== i));
  const updateOption = (i, val) => setVoteOptions(o => o.map((v, idx) => idx === i ? val : v));

  // ── RENDERS ──

  const renderDashboard = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>ภาพรวมระบบ</Text>
      <View style={styles.statGrid}>
        {[
          { label: 'สมาชิกทั้งหมด', value: users.length,       icon: 'people',       color: C.blue },
          { label: 'หัวข้อโหวต',    value: votes.length,       icon: 'how-to-vote',  color: C.violet },
          { label: 'โหวตสะสม',      value: totalVotesCount,    icon: 'bar-chart',    color: C.mint },
          { label: 'ถูกโหวตแล้ว',   value: votedTopics.length, icon: 'check-circle', color: C.amber },
        ].map((s, i) => (
          <View key={i} style={[styles.statCard, { borderTopColor: s.color }]}>
            <View style={[styles.statIconWrap, { backgroundColor: s.color + '18' }]}>
              <MaterialIcons name={s.icon} size={22} color={s.color} />
            </View>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>สมาชิกล่าสุด</Text>
      {users.slice(0, 3).map((u, i) => (
        <View key={i} style={styles.recentCard}>
          <Image source={{ uri: u.photoURL || DEFAULT_AVATAR }} style={styles.miniAvatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.recentTitle}>{u.displayName || 'ไม่มีชื่อ'}</Text>
            <Text style={styles.recentSub}>{u.email}</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: u.role === 'admin' ? C.blue + '20' : C.mint + '20' }]}>
            <Text style={[styles.roleText, { color: u.role === 'admin' ? C.blue : C.mint }]}>
              {u.role === 'admin' ? 'Admin' : 'User'}
            </Text>
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>โหวตล่าสุด</Text>
      {votes.slice(0, 3).map((v, i) => {
        const total = Object.values(v.options || {}).reduce((a, b) => a + (Number(b) || 0), 0);
        return (
          <View key={i} style={styles.recentCard}>
            <View style={[styles.recentBar, { backgroundColor: ACCENTS[i % 5] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recentTitle} numberOfLines={1}>{v.title}</Text>
              <Text style={styles.recentSub}>{total} โหวต · {v.date || 'ไม่ระบุวันที่'}</Text>
            </View>
            <View style={[styles.roleBadge, { backgroundColor: total > 0 ? C.mint + '20' : '#f1f5f9' }]}>
              <Text style={[styles.roleText, { color: total > 0 ? C.mint : '#94a3b8' }]}>
                {total > 0 ? 'มีโหวต' : 'ยังไม่มี'}
              </Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

 const renderUsers = () => {
  const filtered = users.filter(u =>
    (u.displayName || '').toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <View style={{ flex: 1 }}>
      {/* SUMMARY BAR */}
      <View style={styles.userSummaryBar}>
        {[
          { label: 'ทั้งหมด', value: users.length,                                          color: C.blue },
          { label: 'Admin',   value: users.filter(u => u.role === 'admin').length,           color: C.violet },
          { label: 'User',    value: users.filter(u => u.role !== 'admin').length,           color: C.mint },
        ].map((s, i) => (
          <View key={i} style={styles.userSumItem}>
            <Text style={[styles.userSumNum, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.userSumLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* SEARCH */}
      <View style={styles.searchWrap}>
        <MaterialIcons name="search" size={18} color="#94a3b8" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          value={searchUser}
          onChangeText={setSearchUser}
          placeholder="ค้นหาชื่อหรืออีเมล..."
          placeholderTextColor="#94a3b8"
        />
        {searchUser ? (
          <TouchableOpacity onPress={() => setSearchUser('')}>
            <MaterialIcons name="close" size={16} color="#94a3b8" />
          </TouchableOpacity>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator color={C.blue} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item, i) => item.uid || String(i)}
          contentContainerStyle={styles.tabContent}
          ListHeaderComponent={
            <Text style={styles.sectionTitle}>
              สมาชิก ({filtered.length} คน)
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <MaterialIcons name="people-outline" size={48} color="#cbd5e1" />
              <Text style={styles.emptyText}>ไม่พบสมาชิก</Text>
            </View>
          }
          renderItem={({ item: u }) => {
            // นับจำนวนโหวตของ user นี้
            const userVoteCount = voteHistory.filter(h => h.uid === u.uid).length;
            const isAdmin = u.role === 'admin';

            return (
              <View style={styles.userCard}>
                {/* Avatar + role bar */}
                <View>
                  <Image
                    source={{ uri: u.photoURL || DEFAULT_AVATAR }}
                    style={styles.userAvatar}
                  />
                  <View style={[
                    styles.userRoleDot,
                    { backgroundColor: isAdmin ? C.blue : C.mint }
                  ]} />
                </View>

                {/* Info */}
                <View style={{ flex: 1, gap: 2 }}>
                  {/* ชื่อ + badge */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {u.displayName || 'ไม่มีชื่อ'}
                    </Text>
                    <View style={[
                      styles.roleBadge,
                      { backgroundColor: isAdmin ? C.blue + '20' : C.mint + '20' }
                    ]}>
                      <Text style={[styles.roleText, { color: isAdmin ? C.blue : C.mint }]}>
                        {isAdmin ? 'Admin' : 'User'}
                      </Text>
                    </View>
                  </View>

                  {/* อีเมล */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <MaterialIcons name="email" size={11} color="#94a3b8" />
                    <Text style={styles.userEmail} numberOfLines={1}>{u.email || '-'}</Text>
                  </View>

                  {/* วันที่สมัคร */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <MaterialIcons name="calendar-today" size={11} color="#94a3b8" />
                    <Text style={styles.userJoined}>
                      {u.createdAt
                        ? `สมัคร ${new Date(u.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : 'ไม่ทราบวันที่สมัคร'}
                    </Text>
                  </View>

                  {/* stats row */}
                  <View style={styles.userStatsRow}>
                    <View style={styles.userStatChip}>
                      <MaterialIcons name="how-to-vote" size={11} color={C.violet} />
                      <Text style={[styles.userStatText, { color: C.violet }]}>
                        โหวต {userVoteCount} ครั้ง
                      </Text>
                    </View>
                    <View style={styles.userStatChip}>
                      <MaterialIcons name="stars" size={11} color={C.amber} />
                      <Text style={[styles.userStatText, { color: C.amber }]}>
                        {u.points || 0} pts
                      </Text>
                    </View>
                    {u.uid && (
                      <View style={styles.userStatChip}>
                        <MaterialIcons name="fingerprint" size={11} color="#94a3b8" />
                        <Text style={[styles.userStatText, { color: '#94a3b8' }]} numberOfLines={1}>
                          {u.uid.slice(0, 8)}...
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

  const renderVotes = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>จัดการโหวต ({votes.length})</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddVote}>
          <MaterialIcons name="add" size={18} color="#fff" />
          <Text style={styles.addBtnText}>เพิ่มโหวต</Text>
        </TouchableOpacity>
      </View>

      {votes.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons name="how-to-vote" size={48} color="#cbd5e1" />
          <Text style={styles.emptyText}>ยังไม่มีรายการโหวต</Text>
          <TouchableOpacity style={[styles.addBtn, { marginTop: 16 }]} onPress={openAddVote}>
            <MaterialIcons name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>เพิ่มโหวตแรก</Text>
          </TouchableOpacity>
        </View>
      ) : votes.map((v, i) => {
        const opts = v.options || {};
        const total = Object.values(opts).reduce((a, b) => a + (Number(b) || 0), 0);
        const accent = ACCENTS[i % 5];
        return (
          <View key={v.id} style={styles.voteCard}>
            <View style={[styles.voteBar, { backgroundColor: accent }]} />
            <View style={{ flex: 1 }}>
              {/* title row */}
              <View style={styles.voteTitleRow}>
                <Text style={styles.voteTitle} numberOfLines={1}>{v.title}</Text>
                <View style={[styles.roleBadge, { backgroundColor: total > 0 ? C.mint + '20' : '#f1f5f9' }]}>
                  <Text style={[styles.roleText, { color: total > 0 ? C.mint : '#94a3b8' }]}>
                    {total} โหวต
                  </Text>
                </View>
              </View>
              <Text style={styles.voteSub}>{v.date || 'ไม่ระบุวันที่'}</Text>

              {/* options */}
              {Object.entries(opts).map(([opt, count]) => {
                const pct = total > 0 ? Math.round((Number(count) / total) * 100) : 0;
                return (
                  <View key={opt} style={styles.optRow}>
                    <Text style={styles.optLabel} numberOfLines={1}>{opt}</Text>
                    <View style={styles.optBarTrack}>
                      <View style={[styles.optBarFill, { width: `${pct}%`, backgroundColor: accent }]} />
                    </View>
                    <Text style={styles.optPct}>{pct}%</Text>
                  </View>
                );
              })}

              {/* action row */}
              <View style={styles.voteActionRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEditVote(v)}>
                  <MaterialIcons name="edit" size={14} color={C.blue} />
                  <Text style={styles.editBtnText}>แก้ไข</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDeleteVote(v.id)}>
                  <MaterialIcons name="delete" size={14} color={C.rose} />
                  <Text style={styles.delBtnText}>ลบ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );

  const renderResults = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>รายการที่ถูกโหวตแล้ว ({votedTopics.length})</Text>

      {votedTopics.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons name="bar-chart" size={48} color="#cbd5e1" />
          <Text style={styles.emptyText}>ยังไม่มีการโหวต</Text>
        </View>
      ) : votedTopics.map((v, i) => {
        const opts  = v.options || {};
        const total = Object.values(opts).reduce((a, b) => a + (Number(b) || 0), 0);
        const accent = ACCENTS[i % 5];
        const sorted = Object.entries(opts).sort(([, a], [, b]) => b - a);
        const winner = sorted[0];

        return (
          <View key={v.id} style={styles.resultCard}>
            {/* header */}
            <View style={styles.resultHeader}>
              <View style={[styles.resultIconWrap, { backgroundColor: accent + '18' }]}>
                <MaterialIcons name="how-to-vote" size={18} color={accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resultTitle} numberOfLines={1}>{v.title}</Text>
                <Text style={styles.resultSub}>{v.date || ''} · {total} โหวต</Text>
              </View>
            </View>

            {/* winner badge */}
            {winner && (
              <View style={[styles.winnerBadge, { backgroundColor: accent + '15', borderColor: accent + '40' }]}>
                <MaterialIcons name="emoji-events" size={14} color={accent} />
                <Text style={[styles.winnerText, { color: accent }]}>
                  ชนะ: {winner[0]} ({Math.round((Number(winner[1]) / total) * 100)}%)
                </Text>
              </View>
            )}

            {/* bars */}
            {sorted.map(([opt, count]) => {
              const pct = Math.round((Number(count) / total) * 100);
              const isWinner = opt === winner?.[0];
              return (
                <View key={opt} style={styles.resultRow}>
                  <View style={styles.resultLabelRow}>
                    <Text style={[styles.resultOptLabel, isWinner && { color: accent, fontWeight: '700' }]}>
                      {isWinner ? '▶ ' : '    '}{opt}
                    </Text>
                    <Text style={[styles.resultCount, isWinner && { color: accent }]}>
                      {count} คน
                    </Text>
                  </View>
                  <View style={styles.resultBarTrack}>
                    <View style={[
                      styles.resultBarFill,
                      { width: `${pct}%`, backgroundColor: isWinner ? accent : accent + '50' }
                    ]} />
                  </View>
                  <Text style={[styles.resultPct, isWinner && { color: accent, fontWeight: '700' }]}>
                    {pct}%
                  </Text>
                </View>
              );
            })}

            <Text style={styles.resultTotal}>ผู้ร่วมโหวตทั้งหมด {total} คน</Text>
          </View>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerStrip}>
          {[C.blue, '#6366f1', '#8b5cf6', C.sky, C.mint].map((c, i) => (
            <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
          ))}
        </View>
        <View style={styles.headerInner}>
          <View style={styles.headerIconWrap}>
            <MaterialIcons name="admin-panel-settings" size={22} color={C.sky} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Admin Panel</Text>
            <Text style={styles.headerSub}>{auth.currentUser?.email}</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <MaterialIcons name="logout" size={18} color={C.rose} />
          </TouchableOpacity>
        </View>
      </View>

      {/* TABS */}
      <View style={styles.tabBar}>
        {TABS.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tabBtn, activeTab === t.key && styles.tabBtnActive]}
            onPress={() => setActiveTab(t.key)}
          >
            <MaterialIcons name={t.icon} size={18} color={activeTab === t.key ? C.blue : '#94a3b8'} />
            <Text style={[styles.tabLabel, activeTab === t.key && { color: C.blue }]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* CONTENT */}
      <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'users'     && renderUsers()}
        {activeTab === 'votes'     && renderVotes()}
        {activeTab === 'results'   && renderResults()}
      </Animated.View>

      {/* VOTE MODAL */}
      <Modal visible={voteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                {editingVote ? 'แก้ไขรายการโหวต' : 'เพิ่มรายการโหวตใหม่'}
              </Text>
              <TouchableOpacity onPress={() => setVoteModal(false)}>
                <MaterialIcons name="close" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>ชื่อหัวข้อโหวต *</Text>
              <TextInput
                style={styles.modalInput}
                value={voteTitle}
                onChangeText={setVoteTitle}
                placeholder="เช่น เลือกเสื้อรุ่นปีนี้..."
                placeholderTextColor="#94a3b8"
              />

              <Text style={styles.modalLabel}>วันที่ / ช่วงเวลา</Text>
              <TextInput
                style={styles.modalInput}
                value={voteDate}
                onChangeText={setVoteDate}
                placeholder="เช่น 1-31 ม.ค. 2568"
                placeholderTextColor="#94a3b8"
              />

              <Text style={styles.modalLabel}>รายละเอียด</Text>
              <TextInput
                style={[styles.modalInput, { height: 70, textAlignVertical: 'top' }]}
                value={voteDesc}
                onChangeText={setVoteDesc}
                placeholder="รายละเอียดเพิ่มเติม..."
                placeholderTextColor="#94a3b8"
                multiline
              />

              <Text style={styles.modalLabel}>ตัวเลือก (อย่างน้อย 2)</Text>
              {voteOptions.map((opt, i) => (
                <View key={i} style={styles.optionInputRow}>
                  <TextInput
                    style={[styles.modalInput, { flex: 1, marginBottom: 0 }]}
                    value={opt}
                    onChangeText={v => updateOption(i, v)}
                    placeholder={`ตัวเลือกที่ ${i + 1}`}
                    placeholderTextColor="#94a3b8"
                  />
                  {voteOptions.length > 2 && (
                    <TouchableOpacity onPress={() => removeOption(i)} style={styles.removeOptBtn}>
                      <MaterialIcons name="remove-circle" size={20} color={C.rose} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <TouchableOpacity style={styles.addOptBtn} onPress={addOption}>
                <MaterialIcons name="add-circle-outline" size={18} color={C.blue} />
                <Text style={styles.addOptText}>เพิ่มตัวเลือก</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setVoteModal(false)}>
                <Text style={styles.modalCancelText}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveVote}>
                <MaterialIcons name="check" size={16} color="#fff" />
                <Text style={styles.modalSaveText}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },

  header: { backgroundColor: C.navy, overflow: 'hidden' },
  headerStrip: { flexDirection: 'row', height: 3 },
  stripSeg: { flex: 1 },
  headerInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  headerIconWrap: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
  headerSub:   { fontSize: 11, color: '#4a5568', marginTop: 1 },
  logoutBtn:   { width: 38, height: 38, borderRadius: 10, backgroundColor: 'rgba(244,63,94,0.12)', alignItems: 'center', justifyContent: 'center' },

  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2 },
  tabBtnActive: { borderBottomWidth: 2, borderBottomColor: C.blue },
  tabLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '600' },

  tabContent: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: C.navy, marginBottom: 12, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },

  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  statCard: { width: '47%', backgroundColor: '#fff', borderRadius: 16, padding: 16, borderTopWidth: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  statIconWrap: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 26, fontWeight: '900', color: C.navy },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 2 },

  recentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, marginBottom: 8, overflow: 'hidden', padding: 12, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  recentBar:   { width: 4, height: 40, borderRadius: 2 },
  recentTitle: { fontSize: 13, fontWeight: '700', color: C.navy },
  recentSub:   { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  miniAvatar:  { width: 38, height: 38, borderRadius: 19 },

  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: 16, marginBottom: 0, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  searchInput: { flex: 1, fontSize: 14, color: C.navy },

  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  userAvatar:  { width: 46, height: 46, borderRadius: 23 },
  userName:    { fontSize: 14, fontWeight: '700', color: C.navy },
  userEmail:   { fontSize: 11, color: '#94a3b8', marginTop: 1 },
  userJoined:  { fontSize: 10, color: '#cbd5e1', marginTop: 2 },
  roleBadge:   { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  roleText:    { fontSize: 11, fontWeight: '700' },

  voteCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, marginBottom: 10, overflow: 'hidden', padding: 14, gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  voteBar:  { width: 4, borderRadius: 2 },
  voteTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  voteTitle: { flex: 1, fontSize: 13, fontWeight: '700', color: C.navy, marginRight: 8 },
  voteSub:   { fontSize: 11, color: '#94a3b8', marginBottom: 8 },
  optRow:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 },
  optLabel:  { fontSize: 10, color: '#64748b', width: 80 },
  optBarTrack: { flex: 1, height: 5, backgroundColor: '#f1f5f9', borderRadius: 3, overflow: 'hidden' },
  optBarFill:  { height: 5, borderRadius: 3 },
  optPct:    { fontSize: 10, color: '#94a3b8', width: 28, textAlign: 'right' },
  voteActionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.blue + '15', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  editBtnText: { fontSize: 11, color: C.blue, fontWeight: '600' },
  delBtn:  { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.rose + '15', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  delBtnText: { fontSize: 11, color: C.rose, fontWeight: '600' },

  // results
  resultCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  resultIconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { fontSize: 14, fontWeight: '700', color: C.navy },
  resultSub:   { fontSize: 11, color: '#94a3b8', marginTop: 1 },
  winnerBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 12, alignSelf: 'flex-start' },
  winnerText:  { fontSize: 12, fontWeight: '700' },
  resultRow:   { marginBottom: 8 },
  resultLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  resultOptLabel: { fontSize: 12, color: '#64748b' },
  resultCount:    { fontSize: 11, color: '#94a3b8' },
  resultBarTrack: { height: 8, backgroundColor: '#f1f5f9', borderRadius: 4, overflow: 'hidden', marginBottom: 2 },
  resultBarFill:  { height: 8, borderRadius: 4 },
  resultPct:      { fontSize: 11, color: '#94a3b8', textAlign: 'right' },
  resultTotal:    { fontSize: 11, color: '#94a3b8', textAlign: 'right', marginTop: 8, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8 },

  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.blue, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  emptyWrap: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyText: { fontSize: 14, color: '#94a3b8', fontWeight: '600' },

  // modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 36, maxHeight: '90%' },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: C.navy },
  modalLabel: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  modalInput: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 12, fontSize: 14, color: C.navy, backgroundColor: '#f8fafc', marginBottom: 14 },
  optionInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  removeOptBtn: { padding: 4 },
  addOptBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, marginBottom: 8 },
  addOptText: { fontSize: 13, color: C.blue, fontWeight: '600' },
  modalBtnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancelBtn: { flex: 1, height: 46, borderRadius: 12, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { color: '#64748b', fontWeight: '600' },
  modalSaveBtn: { flex: 2, height: 46, borderRadius: 12, backgroundColor: C.blue, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  modalSaveText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});