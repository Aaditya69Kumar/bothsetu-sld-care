import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronLeft,
  Heart,
  Leaf,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { SERVICES_CATALOG, ServiceId } from '../lib/servicesData';
import { COLORS } from '../theme';
import BottomNav from './BottomNav';

const SERVICE_ICONS: Record<ServiceId, React.ComponentType<any>> = {
  counselling: Heart,
  'remedial-education': BookOpen,
  toolkit: Briefcase,
  therapy: Leaf,
};

export default function ServicesScreen() {
  const { goBack, setSelectedServiceId, setScreen } = useStore();

  const handleOpenService = (serviceId: ServiceId) => {
    setSelectedServiceId(serviceId);
    setScreen('service-detail');
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Pressable onPress={goBack} style={styles.backBtn}>
          <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
        </Pressable>

        <Text style={styles.title}>Our Services</Text>

        <View style={styles.list}>
          {SERVICES_CATALOG.map((s) => {
            const Icon = SERVICE_ICONS[s.id] || Heart;
            return (
              <Pressable key={s.id} onPress={() => handleOpenService(s.id)} style={styles.card}>
                <View style={[styles.iconCircle, { backgroundColor: s.bgColor }]}>
                  <Icon size={26} color={s.iconColor} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{s.name}</Text>
                  <Text style={styles.cardDesc}>{s.description}</Text>
                </View>
                <ArrowRight size={18} color="#94A3B8" strokeWidth={2} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 24 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: 20 },
  list: { gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  cardDesc: { fontSize: 13.5, color: COLORS.muted, marginTop: 2, lineHeight: 19 },
});
