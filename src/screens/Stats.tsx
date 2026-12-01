import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { PieChart, BarChart, LineChart } from 'react-native-gifted-charts';
import { useLoad } from '../hooks/useLoad';
import * as tx from '../repositories/transactionRepo';
import { Period, rangeOf, daysBetween } from '../utils/dates';
import { fmt } from '../utils/money';
import { INCOME_COLOR, EXPENSE_COLOR } from '../components/theme';

export default function Stats() {
  const theme = useTheme();
  const [period, setPeriod] = useState<Period>('month');
  const { from, to } = rangeOf(period);

  const [d] = useLoad(async () => {
    const days = await tx.dailyNet(from, to);
    let running = await tx.netBefore(from);
    return {
      totals: await tx.totals(from, to),
      cats: await tx.byCategory(from, to),
      curve: days.map(x => ({ value: (running += x.net) / 100 })),
    };
  }, [period]);
  if (!d) return null;

  const { income, expense } = d.totals;
  const rate = income > 0 ? Math.round(((income - expense) / income) * 100) : null;
  const text = { color: theme.colors.onSurface };

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20, gap: 16 }}>
      <SegmentedButtons value={period} onValueChange={v => setPeriod(v as Period)}
        buttons={[{ value: 'day', label: 'Jour' }, { value: 'week', label: 'Semaine' },
                  { value: 'month', label: 'Mois' }, { value: 'year', label: 'Année' }]} />

      <View style={{ gap: 2 }}>
        <Text>Revenus : {fmt(income)}</Text>
        <Text>Dépenses : {fmt(expense)}</Text>
        <Text>Solde : {fmt(income - expense)}</Text>
        <Text>Dépense moyenne par jour : {fmt(Math.round(expense / daysBetween(from, to)))}</Text>
        <Text>Catégorie la plus coûteuse : {d.cats[0]?.name ?? '—'}</Text>
        <Text>Taux d'épargne : {rate === null ? '—' : rate + ' %'}</Text>
      </View>

      <Text variant="titleMedium">Dépenses par catégorie</Text>
      {d.cats.length === 0 ? <Text>Pas de dépenses sur cette période.</Text> : (
        <View style={{ alignItems: 'center', gap: 8 }}>
          <PieChart donut radius={90} innerRadius={50} innerCircleColor={theme.colors.background}
            data={d.cats.map(c => ({ value: c.total / 100, color: c.color }))} />
          <View style={{ alignSelf: 'stretch' }}>
            {d.cats.map(c => (
              <Text key={c.name} style={{ color: c.color }}>● {c.name} : {fmt(c.total)}</Text>
            ))}
          </View>
        </View>
      )}

      <Text variant="titleMedium">Revenus et dépenses</Text>
      <BarChart barWidth={70} spacing={50} noOfSections={3} yAxisThickness={0} hideRules
        xAxisLabelTextStyle={text} yAxisTextStyle={text}
        data={[{ value: income / 100, label: 'Revenus', frontColor: INCOME_COLOR },
               { value: expense / 100, label: 'Dépenses', frontColor: EXPENSE_COLOR }]} />

      <Text variant="titleMedium">Évolution du solde</Text>
      {d.curve.length < 2 ? <Text>Il faut au moins deux jours de données.</Text> : (
        <LineChart data={d.curve} color={theme.colors.primary} thickness={3} hideDataPoints
          yAxisTextStyle={text} yAxisThickness={0} hideRules curved />
      )}
    </ScrollView>
  );
}
