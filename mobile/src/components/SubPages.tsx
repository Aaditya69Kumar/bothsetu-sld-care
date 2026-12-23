import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronLeft, Mail, Pencil, Phone, Send } from 'lucide-react-native';
import { useStore } from '../store/useStore';
import { showAlert } from '../lib/alerts';
import { COLORS } from '../theme';
import UserAvatar from './UserAvatar';

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} style={styles.backBtn}>
        <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

export function ProfileView() {
  const { user, updateUserProfile, goBack } = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [bio, setBio] = useState(user.bio || '');

  const handleSave = async () => {
    try {
      await updateUserProfile({ name: name.trim(), email: email.trim(), phone: phone.trim(), bio: bio.trim() });
      setEditing(false);
      showAlert('Saved', 'Profile updated successfully.');
    } catch (err: any) {
      showAlert('Error', err?.message || 'Failed to update profile.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <SubHeader title={editing ? 'Edit Profile' : 'My Profile'} onBack={() => (editing ? setEditing(false) : goBack())} />
        {!editing && (
          <Pressable onPress={() => setEditing(true)} style={styles.editBtn}>
            <Pencil size={15} color={COLORS.green} />
            <Text style={styles.editText}>Edit</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.center}>
        <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="xl" />
        <Text style={styles.name}>{user.name || 'Guest Explorer'}</Text>
        <Text style={styles.role}>{user.role || 'Parent'}</Text>
      </View>

      <View style={styles.card}>
        {editing ? (
          <>
            <Text style={styles.label}>Full name</Text>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
            <Text style={styles.label}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} style={styles.input} autoCapitalize="none" />
            <Text style={styles.label}>Phone</Text>
            <TextInput value={phone} onChangeText={setPhone} style={styles.input} />
            <Text style={styles.label}>Bio</Text>
            <TextInput value={bio} onChangeText={setBio} multiline style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]} />
            <Pressable onPress={handleSave} style={styles.primaryBtn}>
              <Text style={styles.primaryText}>Save Changes</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.infoLine}><Text style={styles.label}>Email: </Text>{user.email || 'Not set'}</Text>
            <Text style={styles.infoLine}><Text style={styles.label}>Phone: </Text>{user.phone || 'Not set'}</Text>
            <Text style={styles.infoLine}><Text style={styles.label}>Bio: </Text>{user.bio || 'No bio added yet.'}</Text>
          </>
        )}
      </View>
    </ScrollView>
  );
}

export function AboutUsView() {
  const { goBack } = useStore();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SubHeader title="About Us" onBack={goBack} />
      <View style={styles.card}>
        <Text style={styles.body}>
          SLD Care is a cross-platform companion built to help parents and teachers recognize early signs of Dyslexia, Dysgraphia, and Dyscalculia, practice supportive activities, and connect with specialists.
        </Text>
        <Text style={styles.body}>
          Note: All screening checklists are non-diagnostic observation tools intended to guide next steps with qualified professionals.
        </Text>
      </View>
    </ScrollView>
  );
}

export function AcknowledgementView() {
  const { goBack } = useStore();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SubHeader title="Acknowledgement" onBack={goBack} />
      <View style={styles.card}>
        <Text style={styles.body}>
          Developed as a B.Tech Computer Science &amp; Engineering Final Major Project. We thank our faculty mentors, educators, and families who guided the screening workflow and inclusive design.
        </Text>
      </View>
    </ScrollView>
  );
}

export function ContactUsView() {
  const { goBack } = useStore();
  const [message, setMessage] = useState('');
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SubHeader title="Contact Us" onBack={goBack} />
      <View style={styles.card}>
        <View style={styles.contactRow}>
          <Mail size={18} color={COLORS.green} />
          <Text style={styles.body}>support@sldcare.org</Text>
        </View>
        <View style={styles.contactRow}>
          <Phone size={18} color={COLORS.green} />
          <Text style={styles.body}>+91 98765 43210</Text>
        </View>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Write your message..."
          placeholderTextColor="#9CA3AF"
          multiline
          style={[styles.input, { minHeight: 90, textAlignVertical: 'top', marginTop: 8 }]}
        />
        <Pressable
          onPress={() => {
            showAlert('Message Sent', 'Thank you for reaching out to SLD Care.');
            setMessage('');
          }}
          style={styles.primaryBtn}
        >
          <Send size={16} color="#FFFFFF" />
          <Text style={styles.primaryText}>Send Message</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 32, gap: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.creamBtn, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 21, fontWeight: '700', color: COLORS.text },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.creamBtn, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  editText: { fontSize: 13.5, fontWeight: '600', color: COLORS.green },
  center: { alignItems: 'center', gap: 6, marginVertical: 8 },
  name: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginTop: 6 },
  role: { fontSize: 14, color: COLORS.muted, fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  label: { fontSize: 13.5, fontWeight: '700', color: COLORS.textSecondary },
  input: {
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  infoLine: { fontSize: 15, color: COLORS.text, lineHeight: 22 },
  body: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 14,
    marginTop: 4,
  },
  primaryText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '600' },
});
