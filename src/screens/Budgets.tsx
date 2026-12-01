import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Text, ProgressBar, FAB, Portal, Dialog, TextInput, Chip, Button, IconButton, useTheme } from 'react-native-paper';
import { useLoad } from '../hooks/useLoad';
import * as budgets from '../repositories/budgetRepo';
import * as cat from '../repositories/categoryRepo';
import * as tx from '../repositories/transactionRepo';
import { monthRange } from '../services/budgetService';
import { toCents, fmt } from '../utils/money';
import { EXPENSE_COLOR } from '../components/theme';

export default function Budgets() {
  const theme = useTheme();
  const now = new Date();
  const month = now.getMonth() + 1, year = now.getFullYear();
  const { from, to } = monthRange(month, year);

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [catId, setCatId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const [d, reload] = useLoad(async () => {
    const list = await budgets.forMonth(month, year);
    const withSpent = [];
    for (const b of list) withSpent.push({ ...b, used: await tx.spent(b.category_id, from, to) });
    return { list: withSpent, cats: await cat.all('EXPENSE') };
  }, []);

  async function add() {
    const cents = toCents(amount);
    if (cents === null) return setError('Le montant doit être supérieur à 0.');
    await budgets.upsert(catId, cents, month, year);
    setOpen(false); setAmount(''); setCatId(null); setError(''); reload();
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 100 }}>
        {d?.list.length === 0 && <Text>Aucun budget ce mois-ci. Appuie sur + pour en créer un.</Text>}
        {d?.list.map(b => {
          const ratio = b.used / b.amount;
          return (
            <View key={b.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text variant="titleMedium" style={{ flex: 1 }}>{b.name ?? 'Budget global'}</Text>
                <IconButton icon="delete-outline" size={20} onPress={async () => { await budgets.remove(b.id); reload(); }} />
              </View>
              <ProgressBar progress={Math.min(ratio, 1)} color={ratio >= 1 ? EXPENSE_COLOR : theme.colors.primary}
                style={{ height: 8, borderRadius: 4 }} />
              <Text variant="bodySmall" style={{ marginTop: 4 }}>
                {fmt(b.used)} sur {fmt(b.amount)} ·{' '}
                {ratio >= 1 ? `dépassé de ${fmt(b.used - b.amount)}` : `reste ${fmt(b.amount - b.used)}`}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <FAB icon="plus" style={{ position: 'absolute', right: 20, bottom: 20 }} onPress={() => setOpen(true)} />

      <Portal>
        <Dialog visible={open} onDismiss={() => setOpen(false)}>
          <Dialog.Title>Nouveau budget du mois</Dialog.Title>
          <Dialog.Content style={{ gap: 10 }}>
            <TextInput mode="outlined" label="Montant" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Chip selected={catId === null} onPress={() => setCatId(null)}>Global</Chip>
              {(d?.cats ?? []).map(c => (
                <Chip key={c.id} selected={catId === c.id} onPress={() => setCatId(c.id)}>{c.name}</Chip>
              ))}
            </View>
            {!!error && <Text style={{ color: EXPENSE_COLOR }}>{error}</Text>}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setOpen(false)}>Annuler</Button>
            <Button onPress={add}>Enregistrer</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
