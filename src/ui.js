import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { fmtDate } from './db';

export const C = { primary: '#021513', bg: '#F3F4F6', red: '#DC2626', green: '#16A34A', text: '#111827' };

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
export const Btn = ({ title, onPress, color = C.primary, outline }) => (
  <TouchableOpacity onPress={onPress} style={[s.btn, outline ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: color } : { backgroundColor: color }]}>
    <Text style={{ color: outline ? color : '#fff', fontWeight: '700' }}>{title}</Text>
  </TouchableOpacity>
);
export const Field = (props) => <TextInput placeholderTextColor="#9CA3AF" {...props} style={[s.input, props.style]} />;
export const Empty = ({ text }) => <Text style={s.empty}>{text}</Text>;

export function DateField({ value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <TouchableOpacity style={s.input} onPress={() => setShow(true)}>
        <Text>📅 {fmtDate(value)}</Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker value={new Date(value)} mode="date" onChange={(e, d) => { setShow(Platform.OS === 'ios'); if (d) onChange(d.getTime()); }} />
      )}
    </>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, elevation: 1 },
  btn: { padding: 14, borderRadius: 10, alignItems: 'center', marginVertical: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12, marginVertical: 6 },
  title: { fontSize: 16, fontWeight: '700', marginVertical: 8, color: C.text },
  empty: { textAlign: 'center', color: '#6B7280', padding: 24 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#D1D5DB', marginRight: 6, marginVertical: 3, backgroundColor: '#fff' },
});
