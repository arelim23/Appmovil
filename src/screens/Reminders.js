import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, Switch, Alert } from 'react-native';
import { useCollection, saveDoc, removeDoc, money, fmtDate } from '../db';
import { Card, Btn, Field, DateField, Empty, s, C } from '../ui';

export default function Reminders() {
  const list = useCollection('reminders', 'date');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(Date.now() + 86400000);
  const [monthly, setMonthly] = useState(true);

  const save = async () => {
    const a = parseFloat(amount.replace(',', '.'));
    if (!title.trim() || !(a > 0)) return Alert.alert('Completa el nombre y un monto válido');
    await saveDoc('reminders', { title: title.trim(), amount: a, date, monthly });
    setTitle(''); setAmount(''); setOpen(false);
  };
  const confirmDelete = (r) => Alert.alert('Eliminar', `¿Eliminar "${r.title}"?`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: () => removeDoc('reminders', r.id) },
  ]);

  return (
    <View style={s.screen}>
      <FlatList data={[...list].reverse()} keyExtractor={(r) => r.id} contentContainerStyle={s.pad}
        ListHeaderComponent={<Btn title="＋ Agregar recordatorio" onPress={() => setOpen(true)} />}
        ListEmptyComponent={<Empty text="No tienes recordatorios de pago." />}
        renderItem={({ item: r }) => (
          <TouchableOpacity onLongPress={() => confirmDelete(r)}>
            <Card style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700' }}>🗓️ {r.title}</Text>
                <Text style={{ color: '#6B7280' }}>{fmtDate(r.date)}{r.monthly ? ' · mensual' : ''}</Text>
              </View>
              <Text style={{ fontWeight: '700' }}>{money(r.amount)}</Text>
            </Card>
          </TouchableOpacity>
        )} />
      <Text style={{ textAlign: 'center', color: '#6B7280', paddingBottom: 8 }}>Mantén presionado un recordatorio para eliminarlo</Text>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }}>
          <Card>
            <Text style={s.title}>Nuevo recordatorio</Text>
            <Field placeholder="Pago (ej. Luz, Tarjeta)" value={title} onChangeText={setTitle} />
            <Field placeholder="Monto" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
            <DateField value={date} onChange={setDate} />
            <View style={[s.row, { marginVertical: 8 }]}><Text>Se repite cada mes</Text><Switch value={monthly} onValueChange={setMonthly} trackColor={{ true: C.primary }} /></View>
            <Btn title="Guardar" onPress={save} />
            <Btn outline title="Cancelar" onPress={() => setOpen(false)} />
          </Card>
        </View>
      </Modal>
    </View>
  );
}
