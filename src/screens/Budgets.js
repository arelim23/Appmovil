import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Modal } from 'react-native';
import { useCollection, saveDoc, money, spentByCategory, categories } from '../db';
import { Card, Btn, Field, s, C } from '../ui';

export default function Budgets() {
  const budgets = useCollection('budgets');
  const spent = spentByCategory(useCollection('transactions'));
  const limits = Object.fromEntries(budgets.map((b) => [b.id, b.limit]));
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState('');

  const open = (c) => { setEditing(c); setValue(limits[c] ? String(limits[c]) : ''); };
  const save = async () => {
    const v = parseFloat(value.replace(',', '.'));
    if (v >= 0) await saveDoc('budgets', { limit: v }, editing);
    setEditing(null);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      {categories.map((c) => {
        const lim = limits[c] || 0, sp = spent[c] || 0, pct = lim > 0 ? sp / lim : 0;
        const color = pct >= 1 ? C.red : pct >= 0.8 ? '#F59E0B' : C.primary;
        return (
          <TouchableOpacity key={c} onPress={() => open(c)}>
            <Card>
              <View style={s.row}><Text style={{ fontWeight: '700' }}>{c}</Text><Text>✏️</Text></View>
              {lim > 0 ? (
                <>
                  <View style={{ height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, marginVertical: 6 }}>
                    <View style={{ height: 10, borderRadius: 5, width: `${Math.min(pct, 1) * 100}%`, backgroundColor: color }} />
                  </View>
                  <Text>{money(sp)} de {money(lim)} ({Math.round(pct * 100)}%)</Text>
                </>
              ) : <Text style={{ color: '#6B7280' }}>Sin límite · gastado {money(sp)}. Toca para definir uno.</Text>}
            </Card>
          </TouchableOpacity>
        );
      })}
      <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }}>
          <Card>
            <Text style={s.title}>Límite mensual: {editing}</Text>
            <Field placeholder="Monto" value={value} onChangeText={setValue} keyboardType="decimal-pad" autoFocus />
            <Btn title="Guardar" onPress={save} />
            <Btn outline title="Cancelar" onPress={() => setEditing(null)} />
          </Card>
        </View>
      </Modal>
    </ScrollView>
  );
}
