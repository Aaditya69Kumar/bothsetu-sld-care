import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { User as UserIcon } from 'lucide-react-native';
import { COLORS } from '../theme';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
}

export function getInitials(name?: string): string {
  if (!name || !name.trim()) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const SIZE_MAP = {
  sm: { box: 36, font: 12 },
  md: { box: 48, font: 14 },
  lg: { box: 64, font: 18 },
  xl: { box: 80, font: 22 },
};

export default function UserAvatar({ name, avatarUrl, size = 'md', style }: UserAvatarProps) {
  const dim = SIZE_MAP[size] || SIZE_MAP.md;
  const hasPhoto = Boolean(
    avatarUrl &&
      avatarUrl.trim() &&
      avatarUrl !== '/assets/priya.png' &&
      (avatarUrl.startsWith('http') || avatarUrl.startsWith('data:'))
  );

  return (
    <View
      style={[
        styles.container,
        {
          width: dim.box,
          height: dim.box,
          borderRadius: dim.box / 2,
          backgroundColor: hasPhoto ? 'transparent' : COLORS.green,
        },
        style,
      ]}
    >
      {hasPhoto ? (
        <Image
          source={{ uri: avatarUrl as string }}
          style={{ width: dim.box, height: dim.box, borderRadius: dim.box / 2 }}
          resizeMode="cover"
        />
      ) : name ? (
        <Text style={[styles.initials, { fontSize: dim.font }]}>{getInitials(name)}</Text>
      ) : (
        <UserIcon size={dim.box * 0.5} color="#FFFFFF" strokeWidth={2.2} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
