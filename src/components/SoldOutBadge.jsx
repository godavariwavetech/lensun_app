import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

/**
 * "SOLD OUT" ribbon overlaid on a product image. Pass `style` to tweak
 * positioning for a specific layout; the default fills its parent.
 */
export const SoldOutBadge = ({compact = false, style, label = 'SOLD OUT'}) => (
  <View
    pointerEvents="none"
    style={[StyleSheet.absoluteFill, styles.overlay, style]}>
    <Text style={[styles.label, compact && styles.labelCompact]}>
      {label}
    </Text>
  </View>
);

/**
 * Disabled "Add" pill for sold-out cards. Reuses the parent screen's button
 * positioning style via `style`; the grey disabled look is applied last so it
 * always wins over the active button's colors.
 */
export const SoldOutAddButton = ({label = 'Add', style}) => (
  <View pointerEvents="none" style={[style, styles.addBtn]}>
    <Text style={styles.addText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    backgroundColor: '#4B4B4B',
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  labelCompact: {
    fontSize: 8,
    letterSpacing: 0.2,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  addBtn: {
    borderWidth: 1.5,
    borderColor: '#CFCFCF',
    borderRadius: 10,
    padding: 6,
    backgroundColor: '#F2F2F2',
  },
  addText: {
    color: '#A0A0A0',
    fontWeight: '700',
  },
});