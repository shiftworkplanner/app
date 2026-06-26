// src/components/CustomHeader.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';

export default function CustomHeader({ title, subtitle, rightAction }) {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={styles.menuButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <View style={styles.hamburger}>
            <View style={styles.line} />
            <View style={[styles.line, styles.lineShort]} />
            <View style={styles.line} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.right}>
        {rightAction ? (
          <TouchableOpacity
            onPress={rightAction.onPress}
            style={styles.rightButton}
          >
            <Text style={styles.rightIcon}>{rightAction.icon}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.rightButton} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? verticalScale(36) : verticalScale(52),
    paddingBottom: verticalScale(14),
    paddingHorizontal: scale(16),
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  left: {
    width: scale(40),
  },
  menuButton: {
    padding: moderateScale(4),
  },
  hamburger: {
    gap: verticalScale(4),
  },
  line: {
    width: scale(20),
    height: verticalScale(2),
    backgroundColor: COLORS.textInverse,
    borderRadius: 2,
  },
  lineShort: {
    width: scale(14),
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: COLORS.textInverse,
    fontSize: moderateScale(17),
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: moderateScale(11),
    marginTop: verticalScale(1),
  },
  right: {
    width: scale(40),
    alignItems: 'flex-end',
  },
  rightButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightIcon: {
    fontSize: moderateScale(18),
  },
});
