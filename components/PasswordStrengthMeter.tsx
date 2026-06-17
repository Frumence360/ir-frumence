import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  getPasswordChecks,
  getPasswordStrengthLabel,
  getPasswordStrengthColor,
  PASSWORD_MESSAGES,
} from '@/lib/password-validator';

interface Props {
  password: string;
  visible?: boolean;
}

export function PasswordStrengthMeter({ password, visible = true }: Props) {
  if (!visible || !password) return null;

  const checks = getPasswordChecks(password);
  const strength = getPasswordStrengthLabel(password);
  const color = getPasswordStrengthColor(password);
  const passedCount = Object.values(checks).filter(Boolean).length;

  const criteria = [
    { key: 'minLength', passed: checks.minLength, message: PASSWORD_MESSAGES.minLength },
    { key: 'uppercase', passed: checks.uppercase, message: PASSWORD_MESSAGES.uppercase },
    { key: 'lowercase', passed: checks.lowercase, message: PASSWORD_MESSAGES.lowercase },
    { key: 'digit', passed: checks.digit, message: PASSWORD_MESSAGES.digits },
    { key: 'specialChar', passed: checks.specialChar, message: PASSWORD_MESSAGES.specialChars },
  ];

  return (
    <View style={styles.container}>
      {/* Strength bar */}
      <View style={styles.strengthSection}>
        <View style={styles.strengthBarBackground}>
          <View
            style={[
              styles.strengthBar,
              {
                width: `${(passedCount / 5) * 100}%`,
                backgroundColor: color,
              },
            ]}
          />
        </View>
        <Text style={[styles.strengthLabel, { color }]}>
          {strength} ({passedCount}/5)
        </Text>
      </View>

      {/* Criteria checklist */}
      <View style={styles.criteriaSection}>
        {criteria.map((item) => (
          <View key={item.key} style={styles.criteriaItem}>
            <Feather
              name={item.passed ? 'check-circle' : 'circle'}
              size={16}
              color={item.passed ? '#22C55E' : '#D1D5DB'}
              style={styles.icon}
            />
            <Text
              style={[
                styles.criteriaText,
                item.passed && styles.criteriaTextPassed,
              ]}
            >
              {item.message}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  strengthSection: {
    marginBottom: 12,
  },
  strengthBarBackground: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  strengthBar: {
    height: '100%',
    borderRadius: 3,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  criteriaSection: {
    gap: 8,
  },
  criteriaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 8,
  },
  criteriaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  criteriaTextPassed: {
    color: '#22C55E',
    fontWeight: '500',
  },
});
