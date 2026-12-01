import React from 'react';
import { View, ScrollView } from 'react-native';
import { Text, FAB, useTheme } from 'react-native-paper';
import { BarChart } from 'react-native-gifted-charts';
import { useLoad } from '../hooks/useLoad';
import * as tx from '../repositories/transactionRepo';
import { rangeOf } from '../utils/dates';
import { fmt } from '../utils/money';
import TxRow from '../components/TxRow';
import { INCOME_COLOR, EXPENSE_COLOR } from '../components/theme';

export default function Dashboard({ navigation }: any) {
  const theme = useTheme();
  const { from, to } = rangeOf('month');
  const [d] = useLoad(async () => ({
    all: await tx.totals('0000-01-01', '9999-12-31'),
    month: await tx.totals(from, to),
    last: await tx.list({}, 5),
  }), []);
  if (!d) return null;

  const { income, expense } = d.month;
  const rate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text variant="bodyMedium">Solde disponible</Text>
        <Text variant="displaySmall" style={{ fontWeight: '700', marginBottom: 16 }}>
          {fmt(d.all.income - d.all.expense)}
        </Text>

        <View style={{ flexDirection: 'row', gap: 24, marginBottom: 8 }}>
          <View>
            <Text variant="bodySmall">Revenus du mois</Text>
            <Text variant="titleMedium" style={{ color: INCOME_COLOR }}>{fmt(income)}</Text>
          </View>
          <View>
            <Text variant="bodySmall">Dépenses du mois</Text>
            <Text variant="titleMedium" style={{ color: EXPENSE_COLOR }}>{fmt(expense)}</Text>
          </View>
        </View>
        <Text variant="bodyMedium" style={{ marginBottom: 20 }}>
          Solde du mois : {fmt(income - expense)} · Épargne : {rate === null ? 'pas de revenus' : rate + ' %'}
        </Text>

        <BarChart
          data={[
            { value: income / 100, label: 'Revenus', frontColor: INCOME_COLOR },
            { value: expense / 100, label: 'Dépenses', frontColor: EXPENSE_COLOR },
          ]}
          barWidth={70} spacing={50} noOfSections={3} yAxisThickness={0} hideRules
          xAxisLabelTextStyle={{ color: theme.colors.onSurface }}
          yAxisTextStyle={{ color: theme.colors.onSurface }}
        />

        <Text variant="titleMedium" style={{ marginTop: 24, marginBottom: 4 }}>Dernières transactions</Text>
        {d.last.length === 0 && <Text>Aucune transaction pour l'instant. Appuie sur + pour commencer.</Text>}
        {d.last.map(t => (
          <TxRow key={t.id} tx={t} onPress={() => navigation.navigate('Form', { id: t.id })} />
        ))}
      </ScrollView>
      <FAB icon="plus" label="Ajouter" style={{ position: 'absolute', right: 20, bottom: 20 }}
        onPress={() => navigation.navigate('Form')} />
    </View>
  );
}
