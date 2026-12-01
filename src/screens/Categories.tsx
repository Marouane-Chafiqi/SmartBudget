import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, IconButton, Portal, Dialog, Chip, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLoad } from '../hooks/useLoad';
import * as cat from '../repositories/categoryRepo';
import { Category, TxType } from '../models/types';

const COLORS = ['#E76F51', '#F4A261', '#2A9D8F', '#457B9D', '#8D6CAB', '#E56B8F', '#6A994E', '#7F8C8D'];
const ICONS = ['food', 'car', 'home', 'heart-pulse', 'school', 'gamepad-variant', 'shopping', 'cash', 'laptop', 'gift', 'paw', 'airplane'];

export default function Categories() {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [type, setType] = useState<TxType>('EXPENSE');
  const [color, setColor] = useState(COLORS[0]);
  const [icon, setIcon] = useState(ICONS[0]);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [data, reload] = useLoad(() => cat.all(), []);

  async function add() {
    if (!name.trim()) return;
    await cat.insert({ name: name.trim(), type, color, icon });
    setName(''); reload();
  }

  async function askDelete(c: Category) {
    if ((await cat.countUsed(c.id)) === 0) { await cat.removeAndReassign(c.id, null); reload(); }
    else setToDelete(c); // catégorie utilisée : on demande où déplacer les transactions
  }

  async function reassign(newId: number) {
    if (!toDelete) return;
    await cat.removeAndReassign(toDelete.id, newId);
    setToDelete(null); reload();
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ padding: 20, gap: 12 }}>
      <Text variant="titleMedium">Nouvelle catégorie</Text>
      <TextInput mode="outlined" label="Nom" value={name} onChangeText={setName} />
      <SegmentedButtons value={type} onValueChange={v => setType(v as TxType)}
        buttons={[{ value: 'EXPENSE', label: 'Dépense' }, { value: 'INCOME', label: 'Revenu' }]} />
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {COLORS.map(c => (
          <Pressable key={c} onPress={() => setColor(c)}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: theme.colors.onSurface }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {ICONS.map(i => (
          <Pressable key={i} onPress={() => setIcon(i)} style={{ opacity: icon === i ? 1 : 0.35 }}>
            <MaterialCommunityIcons name={i as any} size={28} color={color} />
          </Pressable>
        ))}
      </View>
      <Button mode="contained" onPress={add}>Ajouter</Button>

      <Text variant="titleMedium" style={{ marginTop: 16 }}>Mes catégories</Text>
      {(data ?? []).map(c => (
        <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <MaterialCommunityIcons name={c.icon as any} size={24} color={c.color} />
          <Text style={{ flex: 1 }}>{c.name} ({c.type === 'INCOME' ? 'revenu' : 'dépense'})</Text>
          <IconButton icon="delete-outline" onPress={() => askDelete(c)} />
        </View>
      ))}

      <Portal>
        <Dialog visible={!!toDelete} onDismiss={() => setToDelete(null)}>
          <Dialog.Title>Catégorie utilisée</Dialog.Title>
          <Dialog.Content>
            <Text style={{ marginBottom: 10 }}>
              « {toDelete?.name} » contient des transactions. Choisis la catégorie qui les récupère :
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(data ?? []).filter(c => c.type === toDelete?.type && c.id !== toDelete?.id).map(c => (
                <Chip key={c.id} onPress={() => reassign(c.id)}>{c.name}</Chip>
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions><Button onPress={() => setToDelete(null)}>Annuler</Button></Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}
