import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useCollection, money, thisMonth, spentByCategory, categories, catColors, fmtDate } from '../db';
import { monthlyAdvice } from '../ai';
import { Card, Empty, s, C } from '../ui';

export function TxRow({ t, onPress, onLongPress }) {
  const inc = t.type === 'ingreso';
  return (
    <TouchableOpacity onPress={onPress} onLongPress={onLongPress}>
      <Card style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '600' }}>{t.category}</Text>
          <Text style={{ color: '#6B7280' }}>{fmtDate(t.date)}{t.note ? ' · ' + t.note : ''}</Text>
        </View>
        <Text style={{ fontWeight: '700', color: inc ? C.green : C.red }}>{inc ? '+' : '-'}{money(t.amount)}</Text>
      </Card>
    </TouchableOpacity>
  );
}

export default function Dashboard({ navigation }) {
  const all = useCollection('transactions', 'date');
  const budgets = useCollection('budgets');
  const [advice, setAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const month = all.filter(thisMonth);
  const sum = (type) => month.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);
  const inc = sum('ingreso'), exp = sum('egreso');
  const spent = spentByCategory(all);
  const total = Object.values(spent).reduce((a, b) => a + b, 0);
  const alerts = budgets.filter((b) => b.limit > 0 && (spent[b.id] || 0) >= b.limit * 0.8);

  const askAdvice = async () => {
    if (month.length === 0) return Alert.alert('Aún no hay movimientos este mes');
    try {
      setAiLoading(true);
      setAdvice(await monthlyAdvice(month));
    } catch (e) {
      Alert.alert('No se pudo usar la IA', 'Intenta de nuevo en unos segundos.');
      console.warn('AI:', e.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Card style={{ alignItems: 'center' }}>
        <Text>Saldo del mes</Text>
        <Text style={{ fontSize: 32, fontWeight: '800' }}>{money(inc - exp)}</Text>
        <View style={[s.row, { alignSelf: 'stretch', marginTop: 8 }]}>
          <Text style={{ color: C.green, fontWeight: '700' }}>Ingresos {money(inc)}</Text>
          <Text style={{ color: C.red, fontWeight: '700' }}>Egresos {money(exp)}</Text>
        </View>
      </Card>

      {alerts.map((b) => {
        const over = spent[b.id] >= b.limit;
        return (
          <Card key={b.id} style={{ backgroundColor: over ? '#FEE2E2' : '#FEF3C7' }}>
            <Text style={{ fontWeight: '700' }}>⚠️ {b.id}: {over ? 'presupuesto excedido' : 'cerca del límite'}</Text>
            <Text>{money(spent[b.id])} de {money(b.limit)}</Text>
          </Card>
        );
      })}

      <TouchableOpacity onPress={askAdvice} disabled={aiLoading}>
        <Card style={{ backgroundColor: '#EDE9FE', alignItems: 'center' }}>
          <Text style={{ fontWeight: '700' }}>{aiLoading ? 'Analizando tus gastos…' : '✨ Consejos con IA'}</Text>
        </Card>
      </TouchableOpacity>
      {advice !== '' && <Card><Text>{advice}</Text></Card>}

      <Text style={s.title}>Gastos por categoría</Text>
      {total === 0 ? <Empty text="Aún no hay gastos este mes. Toca + para registrar uno." /> : (
        <Card>
          {categories.map((c, i) => spent[c] > 0 && (
            <View key={c} style={{ marginBottom: 10 }}>
              <View style={s.row}><Text>{c}</Text><Text>{money(spent[c])} ({Math.round((spent[c] / total) * 100)}%)</Text></View>
              <View style={{ height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, marginTop: 4 }}>
                <View style={{ height: 10, borderRadius: 5, width: `${(spent[c] / total) * 100}%`, backgroundColor: catColors[i] }} />
              </View>
            </View>
          ))}
        </Card>
      )}

      <Text style={s.title}>Últimas transacciones</Text>
      {all.length === 0 && <Empty text="Sin transacciones todavía." />}
      {all.slice(0, 5).map((t) => <TxRow key={t.id} t={t} onPress={() => navigation.navigate('AddTransaction', { tx: t })} />)}
    </ScrollView>
  );
}