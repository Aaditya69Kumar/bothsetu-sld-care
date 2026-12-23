import React, { useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowRight, Bell, ChevronLeft, ExternalLink, Menu, Play, X } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { showAlert } from '../lib/alerts';
import { COLORS } from '../theme';
import AppModal from './AppModal';
import BottomNav from './BottomNav';
import UserAvatar from './UserAvatar';

const NativeWebView: React.ComponentType<any> | null =
  Platform.OS === 'web' ? null : require('react-native-webview').WebView;

const APP_REFERER_ORIGIN = 'https://com.bodhsetu.app';

function buildYouTubeEmbedHtml(videoId: string): string {
  const safeId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
  const embedSrc =
    `https://www.youtube-nocookie.com/embed/${safeId}` +
    `?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(APP_REFERER_ORIGIN)}`;
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <style>
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #000000; overflow: hidden; }
      iframe { width: 100%; height: 100%; border: 0; display: block; }
    </style>
  </head>
  <body>
    <iframe
      src="${embedSrc}"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    ></iframe>
  </body>
</html>`;
}

export interface VideoItem {
  id: string;
  title: string;
  channel: string;
  category: string;
  duration: string;
  thumbnail: string;
  description: string;
}

export const HOME_VIDEOS: VideoItem[] = [
  {
    id: '7FMAoVNPTtk',
    title: 'Types of Learning Disabilities',
    channel: 'Learning Success',
    category: 'Overview & Signs',
    duration: '07:45',
    thumbnail: 'https://img.youtube.com/vi/7FMAoVNPTtk/hqdefault.jpg',
    description:
      'A comprehensive guide to understanding common Specific Learning Difficulties (Dyslexia, Dysgraphia, Dyscalculia), recognising early indicators, and actionable support techniques.',
  },
  {
    id: 'K7dnFi_fVes',
    title: 'What is a Learning Disorder, and Do You Have One?',
    channel: 'Arije-Aike de Haas',
    category: 'Awareness & Assessment',
    duration: '05:34',
    thumbnail: 'https://img.youtube.com/vi/K7dnFi_fVes/hqdefault.jpg',
    description:
      'Explore how neurodivergent brains process language, math, and information differently, with clear guidance on professional evaluation and accommodations.',
  },
  {
    id: 'reRSfIML9iA',
    title: 'Learning Disabilities and Disorders: Types in Students',
    channel: 'Teachings in Education',
    category: 'Classroom Support',
    duration: '03:26',
    thumbnail: 'https://img.youtube.com/vi/reRSfIML9iA/hqdefault.jpg',
    description:
      'An educational breakdown for parents and teachers on recognizing learning hurdles in students and adapting instructional methods for inclusive learning.',
  },
  {
    id: '65psPXWzNic',
    title: 'DYSLEXIA | What Is Dyslexia? | The Dr Binocs Show',
    channel: 'Peekaboo Kidz',
    category: 'Kid-Friendly Phonics',
    duration: '06:32',
    thumbnail: 'https://img.youtube.com/vi/65psPXWzNic/hqdefault.jpg',
    description:
      'An engaging, kid-friendly animated explanation of dyslexia, how dyslexic individuals see and process words, and why different thinking styles are superpowers.',
  },
  {
    id: '4wjO9JoAFIA',
    title: 'What is Dyscalculia? - Animation',
    channel: 'Numeralis',
    category: 'Dyscalculia & Numbers',
    duration: '07:09',
    thumbnail: 'https://img.youtube.com/vi/4wjO9JoAFIA/hqdefault.jpg',
    description:
      'An illustrated deep dive into dyscalculia, math anxiety, spatial number reasoning, and multisensory math exercises that make arithmetic tangible.',
  },
  {
    id: 'rmNdTmZQc18',
    title: 'A Short Film on Learning Disabilities',
    channel: 'Progressive Education',
    category: 'Empowerment & Stories',
    duration: '08:56',
    thumbnail: 'https://img.youtube.com/vi/rmNdTmZQc18/hqdefault.jpg',
    description:
      'An inspiring story showing how individualized support, parental belief, and empathetic teaching unlock a child’s true potential beyond traditional scores.',
  },
];

export default function HomeScreen() {
  const { user, setScreen, setActiveNavTab, goBack, showOnboardingTour, onboardingStep } = useStore();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const isTeacher = user.role === 'Teacher';
  const firstName = user.name ? user.name.trim().split(' ')[0] : 'there';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View style={styles.topLeft}>
            <Pressable onPress={goBack} style={styles.backBtn}>
              <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
            </Pressable>
            <Text style={styles.brand}>SLD Care</Text>
          </View>
          <View style={styles.topRight}>
            <Pressable
              onPress={() => showAlert('Notifications', 'No new notifications')}
              style={styles.iconBtn}
            >
              <Bell size={20} color={COLORS.green} strokeWidth={2.2} />
              <View style={styles.notifDot} />
            </Pressable>
            <Pressable onPress={() => setActiveNavTab('more')} style={styles.iconBtn}>
              <Menu size={20} color={COLORS.green} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>

        {user.isGuest && (
          <View style={styles.guestBanner}>
            <View style={styles.guestLeft}>
              <View style={styles.guestIcon}>
                <Text style={{ fontSize: 12 }}>✨</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.guestTitle}>Guest Demo Mode</Text>
                <Text style={styles.guestSub}>Exploring with demo children (Aarav &amp; Anaya)</Text>
              </View>
            </View>
            <Pressable onPress={() => setScreen('signup')} style={styles.signUpPill}>
              <Text style={styles.signUpText}>Sign Up</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.greeting}>
          <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="lg" />
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>Hello, {firstName}!</Text>
            <Text style={styles.helloSub}>
              {isTeacher
                ? "Let's support your students'\nlearning journey today."
                : "Let's support your child's\nlearning journey today."}
            </Text>
          </View>
        </View>

        <View style={[styles.section, showOnboardingTour && onboardingStep === 0 && styles.tourHighlight]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionLeft}>
              <Text style={styles.sectionTitle}>Video Links</Text>
              {showOnboardingTour && onboardingStep === 0 && (
                <View style={styles.hubPill}>
                  <Text style={styles.hubPillText}>Home Hub</Text>
                </View>
              )}
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{HOME_VIDEOS.length} videos</Text>
            </View>
          </View>

          <View style={styles.videoList}>
            {HOME_VIDEOS.map((video) => (
              <Pressable
                key={video.id}
                onPress={() => setActiveVideo(video)}
                style={styles.videoCard}
              >
                <View style={styles.thumbWrap}>
                  <Image
                    source={{ uri: video.thumbnail }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                  <View style={styles.playOverlay}>
                    <View style={styles.playCircle}>
                      <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
                    </View>
                  </View>
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{video.duration}</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.catPill}>
                      <Text style={styles.catText}>{video.category}</Text>
                    </View>
                    <Text style={styles.videoTitle} numberOfLines={2}>
                      {video.title}
                    </Text>
                    <Text style={styles.videoMeta}>
                      <Text style={{ color: COLORS.green, fontWeight: '600' }}>YouTube</Text>
                      {'  •  '}
                      {video.channel}
                    </Text>
                  </View>
                  <View style={styles.arrowCircle}>
                    <ArrowRight size={16} color={COLORS.green} strokeWidth={2.2} />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <AppModal
        visible={Boolean(activeVideo)}
        animationType="fade"
        onRequestClose={() => setActiveVideo(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalLabel}>NOW PLAYING</Text>
              <Pressable onPress={() => setActiveVideo(null)} style={styles.closeBtn}>
                <X size={18} color={COLORS.text} strokeWidth={2.4} />
              </Pressable>
            </View>
            {activeVideo && (
              <View style={styles.modalBody}>
                <View style={styles.playerWrap}>
                  {Platform.OS === 'web' ? (
                    React.createElement('iframe', {
                      src: `https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&playsinline=1&rel=0`,
                      title: activeVideo.title,
                      referrerPolicy: 'strict-origin-when-cross-origin',
                      allow:
                        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
                      allowFullScreen: true,
                      style: { width: '100%', height: '100%', border: 0 },
                    })
                  ) : NativeWebView ? (
                    <NativeWebView
                      key={activeVideo.id}
                      originWhitelist={['*']}
                      source={{
                        html: buildYouTubeEmbedHtml(activeVideo.id),
                        baseUrl: APP_REFERER_ORIGIN,
                      }}
                      allowsFullscreenVideo
                      allowsInlineMediaPlayback
                      mediaPlaybackRequiresUserAction={false}
                      javaScriptEnabled
                      domStorageEnabled
                      mixedContentMode="compatibility"
                      setSupportMultipleWindows={false}
                      style={{ flex: 1, backgroundColor: '#000000' }}
                    />
                  ) : null}
                </View>
                <Text style={styles.modalTitle}>{activeVideo.title}</Text>
                <Text style={styles.modalDesc}>{activeVideo.description}</Text>
                <Pressable
                  onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${activeVideo.id}`)}
                  style={styles.ytBtn}
                >
                  <ExternalLink size={16} color="#FFFFFF" />
                  <Text style={styles.ytBtnText}>Open in YouTube</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </AppModal>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { padding: 6, position: 'relative' },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.terracotta,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  guestBanner: {
    marginTop: 8,
    marginBottom: 14,
    backgroundColor: COLORS.green,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  guestLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  guestIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  guestSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11 },
  signUpPill: { backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  signUpText: { color: COLORS.green, fontSize: 12, fontWeight: '700' },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, marginBottom: 22 },
  hello: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  helloSub: { fontSize: 15, color: COLORS.textSecondary, marginTop: 2, lineHeight: 20 },
  section: { gap: 14 },
  tourHighlight: {
    borderWidth: 2,
    borderColor: 'rgba(45,90,67,0.35)',
    backgroundColor: 'rgba(247,251,248,0.8)',
    borderRadius: 24,
    padding: 10,
    marginHorizontal: -6,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  hubPill: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  hubPillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  countPill: { backgroundColor: COLORS.greenLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  countText: { color: COLORS.green, fontSize: 13, fontWeight: '600' },
  videoList: { gap: 14 },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    shadowColor: COLORS.green,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  thumbWrap: { width: '100%', aspectRatio: 16 / 9, borderRadius: 20, overflow: 'hidden', backgroundColor: '#111827' },
  thumb: { width: '100%', height: '100%' },
  playOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  cardFooter: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, paddingHorizontal: 2 },
  catPill: { alignSelf: 'flex-start', backgroundColor: COLORS.greenLight, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginBottom: 6 },
  catText: { color: COLORS.green, fontSize: 11.5, fontWeight: '600' },
  videoTitle: { fontSize: 16.5, fontWeight: '700', color: COLORS.text, lineHeight: 22 },
  videoMeta: { fontSize: 13.5, color: COLORS.muted, marginTop: 4 },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.creamBtn,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#FAF8F5',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5EF',
  },
  modalLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.green, letterSpacing: 0.8 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  modalBody: { padding: 16, gap: 12 },
  playerWrap: { width: '100%', aspectRatio: 16 / 9, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  modalDesc: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 20 },
  ytBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    paddingVertical: 12,
    borderRadius: 999,
  },
  ytBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '600' },
});
