import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Platform, StatusBar, Alert, Animated, Vibration,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';

const C = {
  navy: '#1846ec', blue: '#2a5ff1', sky: '#38bdf8',
  mint: '#10b981', rose: '#f43f5e', amber: '#f59e0b',
  bg: '#0a0a0a', white: '#ffffff',
};

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned]           = useState(false);
  const [facing, setFacing]             = useState('back');
  const [torch, setTorch]               = useState(false);
  const [result, setResult]             = useState(null);

  const scanAnim   = useRef(new Animated.Value(0)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;

  // scanning line animation
  useEffect(() => {
    if (!scanned) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(scanAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [scanned]);

  // fade in
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const handleBarCodeScanned = ({ type, data }) => {
    if (scanned) return;
    setScanned(true);
    setResult({ type, data });
    Vibration.vibrate(200);
    Animated.spring(resultAnim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }).start();
  };

  const handleReset = () => {
    setScanned(false);
    setResult(null);
    Animated.timing(resultAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
  };

  const handleCopy = () => {
    if (result?.data) {
      Alert.alert('ข้อมูล QR Code', result.data, [
        { text: 'ตกลง' },
      ]);
    }
  };

  // ยังไม่ได้ขอ permission
  if (!permission) {
    return (
      <View style={styles.centerWrap}>
        <Text style={styles.permText}>กำลังโหลด...</Text>
      </View>
    );
  }

  // ยังไม่ได้อนุญาต
  if (!permission.granted) {
    return (
      <View style={styles.centerWrap}>
        <View style={styles.permCard}>
          <View style={styles.permIconWrap}>
            <MaterialIcons name="photo-camera" size={48} color={C.blue} />
          </View>
          <Text style={styles.permTitle}>ขอสิทธิ์กล้อง</Text>
          <Text style={styles.permSub}>แอปต้องการสิทธิ์เข้าถึงกล้องเพื่อสแกน QR Code</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <MaterialIcons name="camera-alt" size={18} color="#fff" />
            <Text style={styles.permBtnText}>อนุญาตใช้กล้อง</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const scanLineY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 220],
  });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* CAMERA */}
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing={facing}
        enableTorch={torch}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'pdf417', 'code128', 'code39', 'ean13', 'ean8'],
        }}
      />

      {/* DARK OVERLAY ด้านบน */}
      <View style={styles.overlayTop}>
        <Text style={styles.overlayTitle}>สแกน QR Code</Text>
        <Text style={styles.overlaySub}>วางโค้ดให้อยู่ในกรอบสี่เหลี่ยม</Text>
      </View>

      {/* SCAN FRAME */}
      <View style={styles.frameWrap}>
        {/* มุมกรอบ */}
        <View style={[styles.corner, styles.cornerTL]} />
        <View style={[styles.corner, styles.cornerTR]} />
        <View style={[styles.corner, styles.cornerBL]} />
        <View style={[styles.corner, styles.cornerBR]} />

        {/* เส้นสแกน */}
        {!scanned && (
          <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineY }] }]} />
        )}

        {/* สแกนสำเร็จ */}
        {scanned && (
          <View style={styles.successOverlay}>
            <MaterialIcons name="check-circle" size={56} color={C.mint} />
          </View>
        )}
      </View>

      {/* DARK OVERLAY ด้านล่าง */}
      <View style={styles.overlayBottom}>

        {/* ผลลัพธ์ */}
        {result && (
          <Animated.View style={[styles.resultCard, {
            transform: [{ scale: resultAnim }],
            opacity: resultAnim,
          }]}>
            <View style={styles.resultHeader}>
              <MaterialIcons name="qr-code-scanner" size={18} color={C.mint} />
              <Text style={styles.resultType}>{result.type}</Text>
            </View>
            <Text style={styles.resultData} numberOfLines={3}>{result.data}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
              <MaterialIcons name="info-outline" size={14} color={C.blue} />
              <Text style={styles.copyBtnText}>ดูข้อมูลเต็ม</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* CONTROLS */}
        <View style={styles.controls}>
          {/* พลิกกล้อง */}
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}
          >
            <MaterialIcons name="flip-camera-ios" size={24} color="#fff" />
            <Text style={styles.controlLabel}>พลิก</Text>
          </TouchableOpacity>

          {/* ปุ่มสแกนหลัก */}
          <TouchableOpacity
            style={[styles.mainBtn, scanned && { backgroundColor: C.mint }]}
            onPress={scanned ? handleReset : undefined}
            activeOpacity={0.85}
          >
            <MaterialIcons
              name={scanned ? 'refresh' : 'qr-code-scanner'}
              size={32}
              color="#fff"
            />
          </TouchableOpacity>

          {/* ไฟฉาย */}
          <TouchableOpacity
            style={[styles.controlBtn, torch && { backgroundColor: C.amber + '33' }]}
            onPress={() => setTorch(t => !t)}
          >
            <MaterialIcons name={torch ? 'flash-on' : 'flash-off'} size={24} color={torch ? C.amber : '#fff'} />
            <Text style={[styles.controlLabel, torch && { color: C.amber }]}>ไฟ</Text>
          </TouchableOpacity>
        </View>

        {scanned ? (
          <Text style={styles.hintText}>กด 🔄 เพื่อสแกนใหม่</Text>
        ) : (
          <Text style={styles.hintText}>รองรับ QR, Barcode, PDF417</Text>
        )}
      </View>
    </Animated.View>
  );
}

const FRAME_SIZE = 240;
const CORNER_SIZE = 28;
const CORNER_WIDTH = 4;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  centerWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0a0f1e', padding: 24 },
  permCard: { backgroundColor: '#111827', borderRadius: 24, padding: 28, alignItems: 'center', width: '100%' },
  permIconWrap: { width: 90, height: 90, borderRadius: 45, backgroundColor: C.blue + '22', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  permTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 8 },
  permSub: { fontSize: 13, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  permText: { color: '#fff', fontSize: 16 },
  permBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.blue, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 },
  permBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // OVERLAYS
  overlayTop: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 160,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 44,
  },
  overlayTitle: { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  overlaySub:   { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 },

  overlayBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingTop: 20, paddingBottom: 48, paddingHorizontal: 20,
    alignItems: 'center',
  },

  // FRAME
  frameWrap: {
    position: 'absolute',
    top: '50%', left: '50%',
    width: FRAME_SIZE, height: FRAME_SIZE,
    marginTop: -(FRAME_SIZE / 2) - 20,
    marginLeft: -(FRAME_SIZE / 2),
    justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden',
  },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH, borderColor: C.sky, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH, borderColor: C.sky, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH, borderColor: C.sky, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH, borderColor: C.sky, borderBottomRightRadius: 6 },

  scanLine: {
    position: 'absolute', top: 0, left: 4, right: 4, height: 2,
    backgroundColor: C.sky,
    shadowColor: C.sky, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6,
  },

  successOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,185,129,0.15)', alignItems: 'center', justifyContent: 'center', borderRadius: 4 },

  // RESULT
  resultCard: {
    width: '100%', backgroundColor: '#1e293b',
    borderRadius: 16, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: C.mint + '40',
  },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  resultType:   { fontSize: 11, fontWeight: '700', color: C.mint, textTransform: 'uppercase', letterSpacing: 1 },
  resultData:   { fontSize: 14, color: '#e2e8f0', lineHeight: 20, marginBottom: 10 },
  copyBtn:      { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: C.blue + '22', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  copyBtnText:  { fontSize: 12, color: C.blue, fontWeight: '600' },

  // CONTROLS
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingHorizontal: 20, marginBottom: 12 },
  controlBtn: { alignItems: 'center', gap: 4, width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center' },
  controlLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  mainBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', shadowColor: C.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
  hintText: { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 },
});