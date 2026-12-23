import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  Info,
  Leaf,
  LogOut,
  Phone,
  User,
  X,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { confirmAction } from '../lib/alerts';
import { COLORS } from '../theme';
import AppModal from './AppModal';
import BottomNav from './BottomNav';
import UserAvatar from './UserAvatar';

export default function MoreScreen() {
  const { user, setScreen, goBack, setActiveNavTab, logoutUser } = useStore();
  const [showDonate, setShowDonate] = useState(false);

  const items = [
    { id: 'profile', label: 'My Profile', Icon: User, onPress: () => setScreen('profile-view') },
    { id: 'about', label: 'About Us', Icon: Info, onPress: () => setScreen('about-us') },
    {
      id: 'services',
      label: 'Our Services',
      Icon: Leaf,
      onPress: () => {
        setActiveNavTab('services');
        setScreen('services');
      },
    },
    {
      id: 'ack',
      label: 'Acknowledgement',
      Icon: FileText,
      onPress: () => setScreen('acknowledgement'),
    },
    { id: 'contact', label: 'Contact Us', Icon: Phone, onPress: () => setScreen('contact-us') },
    {
      id: 'logout',
      label: 'Logout',
      Icon: LogOut,
      onPress: () =>
        confirmAction('Logout', 'Are you sure you want to log out?', logoutUser, 'Logout'),
    },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <Text style={styles.title}>More</Text>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <X size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
        </View>

        <Pressable onPress={() => setScreen('profile-view')} style={styles.userCard}>
          <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="lg" />
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user.name || 'Guest Explorer'}</Text>
            <Text style={styles.userRole}>{user.role || 'Parent'}</Text>
          </View>
          <ChevronRight size={20} color={COLORS.subtle} />
        </Pressable>

        <View style={styles.menuCard}>
          {items.map(({ id, label, Icon, onPress }, idx) => (
            <Pressable
              key={id}
              onPress={onPress}
              style={[styles.menuRow, idx < items.length - 1 && styles.menuBorder]}
            >
              <View style={styles.menuIcon}>
                <Icon size={18} color={COLORS.green} strokeWidth={2} />
              </View>
              <Text style={styles.menuLabel}>{label}</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        <Pressable onPress={() => setShowDonate(true)} style={styles.donateCard}>
          <Heart size={20} color={COLORS.terracotta} />
          <Text style={styles.donateText}>Support SLD Care</Text>
        </Pressable>
      </ScrollView>

      <AppModal visible={showDonate} animationType="fade" onRequestClose={() => setShowDonate(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Thank You!</Text>
            <Text style={styles.modalDesc}>
              SLD Care is a B.Tech CSE Final Major Project supporting awareness and early screening for Dyslexia, Dysgraphia, and Dyscalculia.
            </Text>
            <Pressable onPress={() => setShowDonate(false)} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </AppModal>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 24, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.creamBtn, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userName: { fontSize: 19, fontWeight: '700', color: COLORS.text },
  userRole: { fontSize: 13.5, color: COLORS.muted, marginTop: 2 },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: '#F0F5EF' },
  menuIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15.5, fontWeight: '600', color: COLORS.text },
  donateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FCEEEB',
    borderRadius: 999,
    paddingVertical: 14,
  },
  donateText: { color: COLORS.terracotta, fontSize: 15, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 22 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 26, padding: 24, gap: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  modalDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 21 },
  closeBtn: { backgroundColor: COLORS.green, borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  closeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
