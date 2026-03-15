import React, { useEffect, useState, useRef } from 'react';
import {
  SafeAreaView, View, Text, StyleSheet, TouchableOpacity,
  Platform, StatusBar, FlatList, Modal, TextInput, Alert, Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, onValue, push, update, remove, increment } from 'firebase/database';
import app from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

const C = {
  navy: '#1846ec', blue: '#2a5ff1', sky: '#38bdf8', indigo: '#6366f1',
  violet: '#8b5cf6', amber: '#f59e0b', rose: '#f43f5e', mint: '#10b981',
  pale: '#e0f2fe', bg: '#f0f9ff', white: '#ffffff',
};

const ITEM_ACCENTS = [C.blue, C.violet, C.rose, C.amber, C.mint, C.indigo];

export default function VoteScreen({ navigation }) {
  const { user } = useUserAuth();
  const [votes, setVotes]               = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [titleInput, setTitleInput]     = useState('');
  const [dateInput, setDateInput]       = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [imageInput, setImageInput]     = useState('');
  const [editingItem, setEditingItem]   = useState(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  const db       = getDatabase(app);
  const votesRef = ref(db, 'votes');

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();

    const unsub = onValue(votesRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.keys(data).map((key) => ({ id: key, ...data[key] }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setVotes(list);
    });
    return () => unsub();
  }, []);

  // ✅ ฟังก์ชันบันทึกประวัติการโหวต
  const recordVote = async (topicId, topicTitle, chosenOption) => {
    if (!user) {
      Alert.alert('กรุณาเข้าสู่ระบบ', 'ต้องเข้าสู่ระบบก่อนโหวต');
      return false;
    }
    try {
      // บันทึกประวัติของ user
      const histRef = ref(db, `voteHistory/${user.uid}/${topicId}`);
      await update(histRef, {
        topicTitle,
        chosenOption,
        votedAt: Date.now(),
      });

      // เพิ่มคะแนนโหวตรวม
      await update(ref(db, `votes/${topicId}/options`), {
        [chosenOption]: increment(1),
      });

      // อัปเดต results ใน history
      const optSnap = await new Promise((res) => {
        onValue(ref(db, `votes/${topicId}/options`), res, { onlyOnce: true });
      });
      const results = optSnap.val() || {};
      await update(histRef, { results });

      return true;
    } catch (err) {
      Alert.alert('เกิดข้อผิดพลาด', err.message);
      return false;
    }
  };

  const openAdd = () => {
    setEditingItem(null);
    setTitleInput(''); setDateInput('');
    setDescriptionInput(''); setImageInput('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setTitleInput(item.title || ''); setDateInput(item.date || '');
    setDescriptionInput(item.description || ''); setImageInput(item.image || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!titleInput.trim()) return Alert.alert('ข้อผิดพลาด', 'กรุณาใส่ชื่อรายการ');
    try {
      const payload = {
        title: titleInput, date: dateInput,
        description: descriptionInput || '',
        image: imageInput || '', createdAt: Date.now(),
      };
      if (editingItem) {
        delete payload.createdAt;
        await update(ref(db, `votes/${editingItem.id}`), payload);
      } else {
        await push(votesRef, payload);
      }
      setModalVisible(false);
      setTitleInput(''); setDateInput(''); setEditingItem(null);
      setDescriptionInput(''); setImageInput('');
    } catch (err) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id) => {
    Alert.alert('ลบรายการ', 'ต้องการลบรายการนี้หรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ลบ', style: 'destructive', onPress: async () => {
          try { await remove(ref(db, `votes/${id}`)); }
          catch (err) { Alert.alert('Error', err.message); }
        }
      },
    ]);
  };

  const renderItem = ({ item, index }) => {
    const accent = ITEM_ACCENTS[index % ITEM_ACCENTS.length];
    return (
      <View style={styles.cardRow}>
        <View style={[styles.cardAccentBar, { backgroundColor: accent }]} />
        <TouchableOpacity
          style={styles.cardTouchable}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('VoteDetail', {
            id: item.id,
            recordVote, // ✅ ส่ง recordVote ไปด้วย
          })}
        >
          <View style={[styles.cardIconWrap, { backgroundColor: accent + '18' }]}>
            <MaterialIcons name="how-to-vote" size={20} color={accent} />
          </View>
          <View style={styles.cardTextWrap}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            {item.date ? (
              <View style={styles.cardDateRow}>
                <MaterialIcons name="schedule" size={11} color="#94a3b8" />
                <Text style={styles.cardDate}>{item.date}</Text>
              </View>
            ) : null}
          </View>
          <MaterialIcons name="chevron-right" size={20} color={accent} />
        </TouchableOpacity>
        <View style={styles.actionsCol}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: C.blue + '15' }]}
            onPress={() => openEdit(item)}
          >
            <MaterialIcons name="edit" size={15} color={C.blue} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: C.rose + '15', marginTop: 6 }]}
            onPress={() => handleDelete(item.id)}
          >
            <MaterialIcons name="delete" size={15} color={C.rose} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerStrip}>
          {[C.blue, C.indigo, C.violet, C.sky, C.mint].map((c, i) => (
            <View key={i} style={[styles.stripSeg, { backgroundColor: c }]} />
          ))}
        </View>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>🗳️ Vote</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {/* ✅ ปุ่มประวัติการโหวต */}
            <TouchableOpacity
              style={[styles.headerIconBtn, { backgroundColor: C.mint + '33' }]}
              onPress={() => navigation.navigate('VoteHistory')}
            >
              <MaterialIcons name="history" size={20} color={C.mint} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.headerIconBtn, { backgroundColor: C.sky }]}
              onPress={openAdd}
            >
              <MaterialIcons name="add" size={20} color={C.navy} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* STATS BANNER */}
      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{votes.length}</Text>
          <Text style={styles.statLbl}>รายการทั้งหมด</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: C.mint }]}>
            {votes.reduce((s, v) => s + (Number(v.votesCount) || 0), 0).toLocaleString()}
          </Text>
          <Text style={styles.statLbl}>โหวตสะสม</Text>
        </View>
        <View style={styles.statDivider} />
        {/* ✅ ปุ่มดูประวัติใน stats banner */}
        <TouchableOpacity
          style={styles.statItem}
          onPress={() => navigation.navigate('VoteHistory')}
        >
          <MaterialIcons name="history" size={22} color={C.violet} />
          <Text style={[styles.statLbl, { color: C.violet }]}>ประวัติของฉัน</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <FlatList
          data={votes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconWrap}>
                <MaterialIcons name="how-to-vote" size={40} color={C.pale} />
              </View>
              <Text style={styles.emptyText}>ยังไม่มีรายการโหวต</Text>
              <Text style={styles.emptySub}>กด + เพื่อเพิ่มรายการใหม่</Text>
            </View>
          }
        />
      </Animated.View>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={[styles.modalIconWrap, { backgroundColor: editingItem ? C.amber + '22' : C.blue + '22' }]}>
                <MaterialIcons name={editingItem ? 'edit' : 'add-circle'} size={22} color={editingItem ? C.amber : C.blue} />
              </View>
              <Text style={styles.modalTitle}>{editingItem ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalCloseBtn}>
                <MaterialIcons name="close" size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalDivider} />
            {[
              { label: 'ชื่อรายการ *', icon: 'title',    value: titleInput,    setter: setTitleInput,    ph: 'เช่น เลือกเสื้อรุ่น...' },
              { label: 'วันที่ / เวลา', icon: 'schedule', value: dateInput,     setter: setDateInput,     ph: 'เช่น 01 Jan 2026...' },
              { label: 'Image URL',     icon: 'image',    value: imageInput,    setter: setImageInput,    ph: 'https://...' },
            ].map((f, i) => (
              <View key={i} style={styles.inputWrap}>
                <Text style={styles.inputLabel}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  value={f.value}
                  onChangeText={f.setter}
                  placeholder={f.ph}
                  placeholderTextColor="#cbd5e1"
                />
              </View>
            ))}
            <View style={styles.inputWrap}>
              <Text style={styles.inputLabel}>รายละเอียด</Text>
              <TextInput
                style={[styles.input, { height: 72, textAlignVertical: 'top' }]}
                value={descriptionInput}
                onChangeText={setDescriptionInput}
                placeholder="รายละเอียดเพิ่มเติม..."
                placeholderTextColor="#cbd5e1"
                multiline
              />
            </View>
            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <MaterialIcons name="check" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { backgroundColor: C.navy, overflow: 'hidden' },
  headerStrip: { flexDirection: 'row', height: 3 },
  stripSeg: { flex: 1 },
  headerInner: { height: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '800', color: '#fff' },
  headerIconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  statsBanner: { flexDirection: 'row', backgroundColor: C.white, marginHorizontal: 16, marginTop: 14, borderRadius: 16, paddingVertical: 14, shadowColor: C.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 4 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: C.navy },
  statLbl: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#f1f5f9', marginVertical: 4 },
  listContent: { padding: 16, paddingTop: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 16, marginBottom: 10, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  cardAccentBar: { width: 4, alignSelf: 'stretch' },
  cardTouchable: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 12, marginRight: 72 },
  cardIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardTextWrap: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: C.navy },
  cardDateRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  cardDate: { fontSize: 11, color: '#94a3b8' },
  actionsCol: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  actionBtn: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  emptyWrap: { alignItems: 'center', paddingTop: 60 },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', marginBottom: 14, borderWidth: 2, borderColor: C.pale },
  emptyText: { fontSize: 16, fontWeight: '700', color: C.navy },
  emptySub: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10,31,110,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 32 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  modalIconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: C.navy },
  modalCloseBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  modalDivider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 14 },
  inputWrap: { marginBottom: 10 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: C.navy, marginBottom: 5 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 10, fontSize: 14, color: C.navy, backgroundColor: C.bg },
  modalBtnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  cancelBtn: { flex: 1, height: 46, borderRadius: 12, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { color: '#64748b', fontWeight: '600' },
  saveBtn: { flex: 2, height: 46, borderRadius: 12, backgroundColor: C.blue, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, shadowColor: C.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});