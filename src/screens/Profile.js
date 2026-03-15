import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Image, SafeAreaView, ScrollView, Alert, ActivityIndicator,
  Platform, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUserAuth } from '../context/UserAuthContext';
import { updateProfile } from 'firebase/auth';
import { auth } from '../firebase';

const BLUE = {
  darkest: '#0a2463', dark: '#1d4ed8', mid: '#2563eb',
  light: '#3b82f6', pale: '#bfdbfe', bg: '#eff6ff', card: '#ffffff',
};

const DEFAULT_AVATAR = 'https://img.pikbest.com/png-images/20241202/boy-profile-photo-cartoon_11152300.png!sw800';

export default function Profile() {
  const navigation = useNavigation();
  const { user } = useUserAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoURL, setPhotoURL]       = useState(user?.photoURL || '');
  const [loading, setLoading]         = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('กรุณากรอกชื่อ', 'ชื่อผู้ใช้ไม่สามารถเว้นว่างได้');
      return;
    }
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: displayName.trim(),
        photoURL: photoURL.trim() || DEFAULT_AVATAR,
      });
      Alert.alert('สำเร็จ', 'อัปเดตโปรไฟล์เรียบร้อยแล้ว', [
        { text: 'ตกลง', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('เกิดข้อผิดพลาด', err.message);
    } finally {
      setLoading(false);
    }
  };

  const avatarUri = (!previewError && photoURL.trim())
    ? photoURL.trim()
    : DEFAULT_AVATAR;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BLUE.darkest} />

      {/* HEADER */}
      <View style={styles.headerBg}>
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerLabel}>ข้อมูลส่วนตัว</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* AVATAR PREVIEW */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatar}
              resizeMode="cover"
              onError={() => setPreviewError(true)}
            />
            <View style={styles.avatarOverlay}>
              <MaterialIcons name="photo-camera" size={20} color="#fff" />
            </View>
          </View>
          <Text style={styles.avatarHint}>วางลิงก์รูปภาพด้านล่าง</Text>
        </View>

        {/* FORM CARD */}
        <View style={styles.card}>

          {/* ชื่อผู้ใช้ */}
          <Text style={styles.fieldLabel}>ชื่อผู้ใช้</Text>
          <View style={styles.inputWrap}>
            <MaterialIcons name="person-outline" size={20} color={BLUE.mid} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="ใส่ชื่อผู้ใช้"
              placeholderTextColor="#94a3b8"
              autoCorrect={false}
            />
          </View>

          {/* อีเมล (read-only) */}
          <Text style={styles.fieldLabel}>อีเมล</Text>
          <View style={[styles.inputWrap, styles.inputDisabled]}>
            <MaterialIcons name="email" size={20} color="#94a3b8" style={styles.inputIcon} />
            <Text style={styles.inputReadOnly}>{user?.email || '-'}</Text>
            <MaterialIcons name="lock-outline" size={16} color="#cbd5e1" />
          </View>
          <Text style={styles.fieldNote}>ไม่สามารถเปลี่ยนอีเมลได้</Text>

          {/* URL รูปโปรไฟล์ */}
          <Text style={styles.fieldLabel}>ลิงก์รูปโปรไฟล์</Text>
          <View style={styles.inputWrap}>
            <MaterialIcons name="link" size={20} color={BLUE.mid} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={photoURL}
              onChangeText={(v) => { setPhotoURL(v); setPreviewError(false); }}
              placeholder="https://example.com/avatar.jpg"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

        </View>

        {/* SAVE BUTTON */}
        <TouchableOpacity
          style={[styles.saveBtn, loading && { opacity: 0.7 }]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <MaterialIcons name="check" size={20} color="#fff" />
                <Text style={styles.saveBtnText}>บันทึกการเปลี่ยนแปลง</Text>
              </>
          }
        </TouchableOpacity>

        {/* CANCEL */}
        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Text style={styles.cancelText}>ยกเลิก</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: BLUE.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // HEADER
  headerBg: {
    height: 130, backgroundColor: BLUE.darkest,
    justifyContent: 'flex-end', paddingBottom: 20, paddingHorizontal: 20,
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
  backBtn: {
    position: 'absolute', top: Platform.OS === 'android' ? 14 : 18, left: 16,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerLabel: {
    fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.3,
  },

  body: { padding: 16, paddingTop: 24 },

  // AVATAR
  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatarWrap: { position: 'relative', marginBottom: 8 },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    borderWidth: 3, borderColor: BLUE.pale,
  },
  avatarOverlay: {
    position: 'absolute', bottom: 0, right: 0,
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: BLUE.mid, borderWidth: 2, borderColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarHint: { fontSize: 12, color: '#94a3b8' },

  // CARD
  card: {
    backgroundColor: BLUE.card, borderRadius: 20,
    padding: 20, marginBottom: 16,
    shadowColor: BLUE.mid, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4,
  },
  fieldLabel: {
    fontSize: 12, fontWeight: '700', color: '#64748b',
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: 6, marginTop: 12,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: BLUE.bg, borderRadius: 12,
    borderWidth: 1.5, borderColor: BLUE.pale,
    paddingHorizontal: 12, height: 48,
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1, fontSize: 14, color: BLUE.darkest,
  },
  inputDisabled: {
    backgroundColor: '#f8fafc', borderColor: '#e2e8f0',
  },
  inputReadOnly: {
    flex: 1, fontSize: 14, color: '#94a3b8',
  },
  fieldNote: {
    fontSize: 11, color: '#94a3b8', marginTop: 4, marginLeft: 4,
  },

  // BUTTONS
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: BLUE.dark, borderRadius: 14,
    paddingVertical: 15, marginBottom: 10,
    shadowColor: BLUE.dark, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  cancelBtn: {
    alignItems: 'center', paddingVertical: 12,
    backgroundColor: '#fff', borderRadius: 14,
    borderWidth: 1.5, borderColor: BLUE.pale,
  },
  cancelText: { color: BLUE.mid, fontWeight: '600', fontSize: 14 },
});