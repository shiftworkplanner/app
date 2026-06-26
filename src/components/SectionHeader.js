// src/components/SectionHeader.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';

export default function SectionHeader({
  title,
  count,
  color = COLORS.primary,
  bgColor = COLORS.primarySurface,
  collapsible = true,
  expanded: externalExpanded,
  onToggle,
}) {
  const [internalExpanded, setInternalExpanded] = useState(true);
  const expanded = externalExpanded !== undefined ? externalExpanded : internalExpanded;

  const handleToggle = () => {
    if (onToggle) onToggle(!expanded);
    else setInternalExpanded((prev) => !prev);
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: bgColor }]}
      onPress={collapsible ? handleToggle : undefined}
      activeOpacity={collapsible ? 0.7 : 1}
    >
      <View style={[styles.pill, { backgroundColor: color }]} />
      <Text style={[styles.title, { color }]}>{title}</Text>
      {count !== undefined && count !== null && (
        <View style={[styles.countBadge, { backgroundColor: color + '22' }]}>
          <Text style={[styles.count, { color }]}>{count}</Text>
        </View>
      )}
      {collapsible && (
        <Text style={[styles.chevron, { color }]}>
          {expanded ? '▾' : '▸'}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(9),
    paddingHorizontal: scale(12),
    marginBottom: verticalScale(8),
    gap: scale(8),
  },
  pill: {
    width: scale(4),
    height: verticalScale(14),
    borderRadius: 2,
  },
  title: {
    flex: 1,
    fontSize: moderateScale(13),
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  countBadge: {
    borderRadius: moderateScale(8),
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    minWidth: scale(24),
    alignItems: 'center',
  },
  count: {
    fontSize: moderateScale(11),
    fontWeight: '700',
  },
  chevron: {
    fontSize: moderateScale(14),
    fontWeight: '700',
  },
});
