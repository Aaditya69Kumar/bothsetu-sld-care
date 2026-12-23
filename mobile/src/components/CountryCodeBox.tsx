import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check, ChevronDown, X } from 'lucide-react-native';
import {
  COUNTRY_CODE_OPTIONS,
  CountryCodeOption,
} from '../lib/phone';
import { COLORS } from '../theme';

interface CountryCodeBoxProps {
  selected: CountryCodeOption;
  onSelect: (option: CountryCodeOption) => void;
}

export default function CountryCodeBox({
  selected,
  onSelect,
}: CountryCodeBoxProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Country code ${selected.country} ${selected.code}`}
        style={({ pressed }) => [
          styles.triggerBox,
          pressed && styles.triggerBoxPressed,
        ]}
      >
        <Text style={styles.flag}>{selected.flag}</Text>
        <Text style={styles.codeText}>{selected.code}</Text>
        <ChevronDown size={15} color="#4B5E52" strokeWidth={2.2} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select country code</Text>
              <Pressable onPress={() => setOpen(false)} style={styles.closeBtn}>
                <X size={18} color={COLORS.muted} />
              </Pressable>
            </View>

            <View style={styles.optionsList}>
              {COUNTRY_CODE_OPTIONS.map((option) => {
                const isSelected = option.code === selected.code;
                return (
                  <Pressable
                    key={option.code}
                    onPress={() => {
                      onSelect(option);
                      setOpen(false);
                    }}
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowActive,
                    ]}
                  >
                    <Text style={styles.optionFlag}>{option.flag}</Text>
                    <View style={styles.optionInfo}>
                      <Text style={styles.optionCountry}>{option.country}</Text>
                      <Text style={styles.optionCode}>{option.code}</Text>
                    </View>
                    {isSelected ? (
                      <View style={styles.checkBadge}>
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.regionNote}>
              Currently only +91 (India) mobile numbers are supported.
            </Text>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  triggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 13.5,
    minWidth: 92,
  },
  triggerBoxPressed: {
    backgroundColor: '#F5F9F4',
  },
  flag: {
    fontSize: 16,
  },
  codeText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F7F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: 10,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: '#FAFDF9',
  },
  optionRowActive: {
    backgroundColor: '#EBF7EE',
    borderColor: COLORS.green,
  },
  optionFlag: {
    fontSize: 22,
  },
  optionInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  optionCountry: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  optionCode: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.green,
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionNote: {
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 14,
    textAlign: 'center',
    lineHeight: 18,
  },
});
