import React, { useContext, useState } from 'react';
import { View, Share } from 'react-native';
import { Text, Switch, TextInput, Button, List, useTheme } from 'react-native-paper';
import { AppContext } from '../navigation/AppContext';
import * as tx from '../repositories/transactionRepo';
import { getCurrency } from '../utils/money';

export default function Settings({ navigation }: any) {
  const theme = useTheme();
  const { dark, setDark, setCurrencyCode } = useContext(AppContext);
  const [currency, setCurrency] = useState(getCurrency());

  async function exportCsv() {
    const rows = await tx.list();
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = rows.map(t =>
      [t.date, t.type, esc(t.title), (t.amount / 100).toFixed(2), esc(t.category_name ?? ''), t.payment_method, esc(t.description ?? '')].join(','));
    await Share.share({ message: ['date,type,libelle,montant,categorie,paiement,description', ...lines].join('\n') });
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, padding: 20, gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1 }}>Thème sombre</Text>
        <Switch value={dark} onValueChange={setDark} />
      </View>
      <TextInput mode="outlined" label="Devise affichée" value={currency} autoCapitalize="characters"
        onChangeText={setCurrency} onBlur={() => setCurrencyCode(currency.trim())} />
      <Text variant="bodySmall">Le changement de devise ne convertit pas les montants, il change seulement l'affichage.</Text>
      <List.Item title="Gérer les catégories" left={p => <List.Icon {...p} icon="tag-outline" />}
        onPress={() => navigation.navigate('Categories')} />
      <Button mode="outlined" icon="file-export-outline" onPress={exportCsv}>Exporter en CSV</Button>
    </View>
  );
}
