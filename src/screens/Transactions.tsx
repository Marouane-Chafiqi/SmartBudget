import React, { useState } from 'react';
import { View, ScrollView, FlatList, Alert } from 'react-native';
import { Searchbar, SegmentedButtons, Chip, TextInput, Text, useTheme } from 'react-native-paper';
import { useLoad } from '../hooks/useLoad';
import * as tx from '../repositories/transactionRepo';
import * as cat from '../repositories/categoryRepo';
import { PAYMENTS, TxType } from '../models/types';
import { isValidDate } from '../utils/dates';
import TxRow from '../components/TxRow';

export default function Transactions({ navigation }: any) {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [type, setType] = useState<string>('ALL');
  const [catId, setCatId] = useState<number | undefined>();
  const [payment, setPayment] = useState<string | undefined>();
  const [sort, setSort] = useState<'date' | 'amount'>('date');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [data, reload] = useLoad(async () => ({
    cats: await cat.all(),
    items: await tx.list({
      search: search || undefined, type: type === 'ALL' ? undefined : (type as TxType),
      categoryId: catId, payment, sort,
      from: isValidDate(from) ? from : undefined, to: isValidDate(to) ? to : undefined,
    }),
  }), [search, type, catId, payment, sort, from, to]);

  const confirmDelete = (id: number) =>
    Alert.alert('Supprimer', 'Supprimer cette transaction ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await tx.remove(id); reload(); } },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, padding: 16 }}>
      <Searchbar placeholder="Rechercher" value={search} onChangeText={setSearch} style={{ marginBottom: 10 }} />
      <SegmentedButtons value={type} onValueChange={setType} style={{ marginBottom: 8 }}
        buttons={[{ value: 'ALL', label: 'Tout' }, { value: 'EXPENSE', label: 'Dépenses' }, { value: 'INCOME', label: 'Revenus' }]} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginVertical: 4 }}>
        {(data?.cats ?? []).filter(c => type === 'ALL' || c.type === type).map(c => (
          <Chip key={c.id} selected={catId === c.id} style={{ marginRight: 6 }}
            onPress={() => setCatId(catId === c.id ? undefined : c.id)}>{c.name}</Chip>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 6, marginVertical: 4 }}>
        {PAYMENTS.map(p => (
          <Chip key={p} selected={payment === p} onPress={() => setPayment(payment === p ? undefined : p)}>{p}</Chip>
        ))}
        <Chip icon="sort" onPress={() => setSort(sort === 'date' ? 'amount' : 'date')}>
          {sort === 'date' ? 'Par date' : 'Par montant'}
        </Chip>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
        <TextInput dense mode="outlined" label="Du (AAAA-MM-JJ)" value={from} onChangeText={setFrom} style={{ flex: 1 }} />
        <TextInput dense mode="outlined" label="Au" value={to} onChangeText={setTo} style={{ flex: 1 }} />
      </View>

      <FlatList
        data={data?.items ?? []}
        keyExtractor={t => String(t.id)}
        ListEmptyComponent={<Text style={{ marginTop: 20 }}>Aucune transaction ne correspond.</Text>}
        renderItem={({ item }) => (
          <TxRow tx={item} onPress={() => navigation.navigate('Form', { id: item.id })}
            onLongPress={() => confirmDelete(item.id)} />
        )}
      />
      <Text variant="bodySmall" style={{ textAlign: 'center', paddingTop: 6 }}>
        Appui long sur une ligne pour la supprimer
      </Text>
    </View>
  );
}
