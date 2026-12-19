import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { saveDoc, categories } from '../db';
import { suggestCategory } from '../ai';
import { Btn, Field, DateField, s, C } from '../ui';

export default function AddTransaction({ route, navigation }) {
  const tx = route.params?.tx;
  const [type, setType] = useState(tx?.type || 'egreso');
  const [amount, setAmount] = useState(tx ? String(tx.amount) : '');
  const [category, setCategory] = useState(tx?.category || categories[0]);
  const [date, setDate] = useState(tx?.date || Date.now());
  const [note, setNote] = useState(tx?.note || '');
  const [aiLoading, setAiLoading] = useState(false);

  const save = async () => {
    const a = parseFloat(amount.replace(',', '.'));
    if (!(a > 0)) return Alert.alert('Escribe un monto válido');
    await saveDoc('transactions', { type, amount: a, category, date, note: note.trim() }, tx?.id);
    navigation.goBack();
  };

  const askAI = async () => {
    if (!note.trim()) return Alert.alert('Escribe primero una nota', 'Por ejemplo: "Uber a la escuela"');
    try {
      setAiLoading(true);
      setCategory(await suggestCategory(note.trim()));
    } catch (e) {
      Alert.alert('No se pudo usar la IA', 'Intenta de nuevo en unos segundos.');
      console.warn('AI:', e.message);
    } finally {
      setAiLoading(false);
    }
  };

  const Seg = ({ v, label }) => (
    <TouchableOpacity onPress={() => setType(v)} style={{ flex: 1, padding: 12, alignItems: 'center', backgroundColor: type === v ? C.primary : '#fff' }}>
      <Text style={{ color: type === v ? '#fff' : C.text, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: C.primary }}>
        <Seg v="egreso" label="Gasto" /><Seg v="ingreso" label="Ingreso" />
      </View>
      <Field placeholder="Monto" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" autoFocus />
      <Text style={s.title}>Categoría</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {categories.map((c) => (
          <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[s.chip, category === c && { backgroundColor: C.primary, borderColor: C.primary }]}>
            <Text style={{ color: category === c ? '#fff' : C.text }}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={s.title}>Fecha</Text>
      <DateField value={date} onChange={setDate} />
      <Field placeholder="Nota (opcional)" value={note} onChangeText={setNote} />
      <TouchableOpacity onPress={askAI} disabled={aiLoading} style={[s.chip, { alignSelf: 'flex-start', marginBottom: 12 }]}>
        <Text style={{ color: C.text }}>{aiLoading ? 'Consultando a Gemini…' : '✨ Sugerir categoría con IA'}</Text>
      </TouchableOpacity>
      <Btn title="Guardar" onPress={save} />
    </ScrollView>
  );
}