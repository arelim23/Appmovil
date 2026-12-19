import React, { useState } from 'react';
import { View, Text, FlatList, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useCollection, removeDoc, categories } from '../db';
import { Field, Empty, s, C } from '../ui';
import { TxRow } from './Dashboard';

const Chips = ({ options, value, onChange }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
    {options.map((o) => (
      <TouchableOpacity key={o} onPress={() => onChange(o)} style={[s.chip, value === o && { backgroundColor: C.primary, borderColor: C.primary }]}>
        <Text style={{ color: value === o ? '#fff' : C.text }}>{o}</Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
);

export default function History({ navigation }) {
  const all = useCollection('transactions', 'date');
  const [cat, setCat] = useState('Todas');
  const [type, setType] = useState('Todos');
  const [q, setQ] = useState('');
  const list = all.filter((t) =>
    (cat === 'Todas' || t.category === cat) && (type === 'Todos' || t.type === type) &&
    (!q || (t.note || '').toLowerCase().includes(q.toLowerCase())));

  const confirmDelete = (t) => Alert.alert('Eliminar', '¿Eliminar esta transacción?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: () => removeDoc('transactions', t.id) },
  ]);

  return (
    <View style={s.screen}>
      <View style={{ padding: 12 }}>
        <Field placeholder="🔍 Buscar por nota" value={q} onChangeText={setQ} />
        <Chips options={['Todas', ...categories]} value={cat} onChange={setCat} />
        <Chips options={['Todos', 'ingreso', 'egreso']} value={type} onChange={setType} />
        <Text style={{ color: '#6B7280', marginTop: 4 }}>Toca para editar · mantén presionado para eliminar</Text>
      </View>
      <FlatList data={list} keyExtractor={(t) => t.id} contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
        ListEmptyComponent={<Empty text="No hay transacciones." />}
        renderItem={({ item }) => <TxRow t={item} onPress={() => navigation.navigate('AddTransaction', { tx: item })} onLongPress={() => confirmDelete(item)} />} />
    </View>
  );
}
