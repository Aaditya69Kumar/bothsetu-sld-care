import React from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';

interface AppModalProps {
  visible: boolean;
  onRequestClose: () => void;
  animationType?: 'none' | 'slide' | 'fade';
  children: React.ReactNode;
}

export default function AppModal({
  visible,
  onRequestClose,
  animationType = 'fade',
  children,
}: AppModalProps) {
  if (Platform.OS === 'web') {
    if (!visible) return null;
    return <View style={styles.webOverlay}>{children}</View>;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType={animationType}
      onRequestClose={onRequestClose}
    >
      {children}
    </Modal>
  );
}

const styles = StyleSheet.create({
  webOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
});
