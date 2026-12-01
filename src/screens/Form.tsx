import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { TextInput, Button, SegmentedButtons, Chip, Text, HelperText, useTheme } from 'react-native-paper';
import { useLoad } from '../hooks/useLoad';
import * as tx from '../repositories/transactionRepo';
import * as cat from '../repositories/categoryRepo';
import { save } from '../services/transactionService';
import { PAYMENTS, TxType } from '../models/types';
import { today } from '../utils/dates';

export default function Form({ route, navigation }: any) {
  const theme = useTheme();
  const id: number | undefined = route.params?.id;
  const [type, setType] = useState<TxType>('EXPENSE');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [cats] = useLoad(() => cat.all(), []);

  useEffect(() => {
    navigation.setOptions({ title: id ? 'Modifier' : 'Nouvelle transaction' });
    if (!id) return;
    tx.get(id).then(t => {
      if (!t) return;
      setType(t.type); setTitle(t.title); setAmount(String(t.amount / 100)); setDate(t.date);
      setPayment(t.payment_method); setDescription(t.description ?? ''); setCategoryId(t.category_id);
    });
  }, [id]);

  const changeType = (v: string) => { setType(v as TxType); setCategoryId(null); };

  async function submit() {
    try {
      await save({ title, amount, type, categoryId, date, payment, description }, id);
      navigation.goBack();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20, gap: 12 }}>
      <SegmentedButtons value={type} onValueChange={changeType}
        buttons={[{ value: 'EXPENSE', label: 'Dépense' }, { value: 'INCOME', label: 'Revenu' }]} />
      <TextInput mode="outlined" label="Libellé" value={title} onChangeText={setTitle} />
      <TextInput mode="outlined" label="Montant" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      <Text>Catégorie</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {(cats ?? []).filter(c => c.type === type).map(c => (
          <Chip key={c.id} selected={categoryId === c.id} onPress={() => setCategoryId(c.id)}>{c.name}</Chip>
        ))}
      </View>
      <TextInput mode="outlined" label="Date (AAAA-MM-JJ)" value={date} onChangeText={setDate} />
      <Text>Mode de paiement</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {PAYMENTS.map(p => <Chip key={p} selected={payment === p} onPress={() => setPayment(p)}>{p}</Chip>)}
      </View>
      <TextInput mode="outlined" label="Description (facultatif)" value={description}
        onChangeText={setDescription} multiline />
      {!!error && <HelperText type="error" visible>{error}</HelperText>}
      <Button mode="contained" onPress={submit}>Enregistrer</Button>
    </ScrollView>
  );
}
