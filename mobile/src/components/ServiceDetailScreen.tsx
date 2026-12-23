import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BookOpen,
  Briefcase,
  Check,
  ChevronLeft,
  Clock,
  Heart,
  Leaf,
  Users,
} from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { getServiceById, ServiceId } from '../lib/servicesData';
import { COLORS } from '../theme';
import BottomNav from './BottomNav';

const SERVICE_ICONS: Record<ServiceId, React.ComponentType<any>> = {
  counselling: Heart,
  'remedial-education': BookOpen,
  toolkit: Briefcase,
  therapy: Leaf,
};

export default function ServiceDetailScreen() {
  const { selectedServiceId, children, selectedChildId, goBack } = useStore();
  const [booked, setBooked] = useState(false);

  const service = getServiceById(selectedServiceId);
  const Icon = SERVICE_ICONS[service.id] || Heart;
  const activeChild = children.find((c) => c.id === selectedChildId) || children[0];

  useEffect(() => {
    setBooked(false);
  }, [selectedServiceId]);

  const handleRequestConsultation = () => {
    setBooked(true);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Top Bar */}
        <View style={styles.topRow}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <Text style={styles.headerLabel}>Our Services</Text>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={[styles.iconCircle, { backgroundColor: service.bgColor }]}>
            <Icon size={28} color={service.iconColor} strokeWidth={2.1} />
          </View>
          <View style={styles.taglinePill}>
            <Text style={styles.taglineText}>{service.tagline}</Text>
          </View>
          <Text style={styles.title}>{service.name}</Text>
          <Text style={styles.shortDesc}>{service.description}</Text>
        </View>

        {/* Full Overview */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.bodyText}>{service.fullDesc}</Text>
        </View>

        {/* Key Support Highlights */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Support Highlights</Text>
          <View style={styles.benefitsList}>
            {service.benefits.map((item) => (
              <View key={item} style={styles.benefitRow}>
                <View style={styles.checkBadge}>
                  <Check size={14} color={COLORS.green} strokeWidth={2.8} />
                </View>
                <Text style={styles.benefitText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Who It Helps & Format */}
        <View style={styles.card}>
          <View style={styles.infoBlock}>
            <View style={styles.infoIcon}>
              <Users size={16} color={COLORS.green} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Who It Helps</Text>
              <Text style={styles.infoText}>{service.whoItHelps}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoBlock}>
            <View style={styles.infoIcon}>
              <Clock size={16} color={COLORS.green} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>Session &amp; Support Format</Text>
              <Text style={styles.infoText}>{service.formatInfo}</Text>
            </View>
          </View>
        </View>

        {/* Action Card */}
        <View style={styles.actionWrap}>
          {booked ? (
            <View style={styles.confirmedBanner}>
              <View style={styles.confirmedIcon}>
                <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmedTitle}>Consultation Requested</Text>
                <Text style={styles.confirmedDesc}>
                  {activeChild
                    ? `We noted your ${service.name} request for ${activeChild.full_name}. A specialist will connect with you shortly.`
                    : `We noted your ${service.name} request. A specialist from Bodh Setu will connect with you shortly.`}
                </Text>
              </View>
            </View>
          ) : null}

          <Pressable
            onPress={handleRequestConsultation}
            style={[styles.primaryBtn, booked && styles.primaryBtnDone]}
          >
            <Text style={styles.primaryBtnText}>
              {booked ? 'Request Sent ✓' : service.ctaLabel}
            </Text>
          </Pressable>

          <Pressable onPress={goBack} style={styles.secondaryBtn}>
            <Text style={styles.secondaryBtnText}>← Back to All Services</Text>
          </Pressable>
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 28, gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 2 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  taglinePill: {
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  taglineText: { fontSize: 10.5, fontWeight: '800', color: COLORS.green, letterSpacing: 0.7 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  shortDesc: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  sectionTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  bodyText: { fontSize: 14.5, color: COLORS.textSecondary, lineHeight: 22 },
  benefitsList: { gap: 10 },
  benefitRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  benefitText: { flex: 1, fontSize: 14.5, color: COLORS.text, lineHeight: 20 },
  infoBlock: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  infoText: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 19 },
  divider: { height: 1, backgroundColor: COLORS.border },
  actionWrap: { gap: 10, marginTop: 4 },
  confirmedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#EBF7EE',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CBE6D1',
  },
  confirmedIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.green },
  confirmedDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, lineHeight: 18 },
  primaryBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnDone: { backgroundColor: '#234937' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: COLORS.creamBtn,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: { color: COLORS.green, fontSize: 14, fontWeight: '700' },
});
