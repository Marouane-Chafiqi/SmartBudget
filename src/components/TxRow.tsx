import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Transaction } from '../models/types';
import { fmt } from '../utils/money';
import { INCOME_COLOR, EXPENSE_COLOR } from './theme';

interface Props { tx: Transaction; onPress?: () => void; onLongPress?: () => void }

export default function TxRow({ tx, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const income = tx.type === 'INCOME';
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} style={styles.row}>
      <View style={[styles.icon, { backgroundColor: tx.color + '30' }]}>
        <MaterialCommunityIcons name={(tx.icon ?? 'cash') as any} size={22} color={tx.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyLarge" numberOfLines={1}>{tx.title}</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {tx.category_name} · {tx.date} · {tx.payment_method}
        </Text>
      </View>
      <Text style={{ color: income ? INCOME_COLOR : EXPENSE_COLOR, fontWeight: '600' }}>
        {income ? '+' : '−'}{fmt(tx.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  icon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
