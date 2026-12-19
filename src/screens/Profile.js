import React from 'react';
import { View, Text } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { Card, Btn, s, C } from '../ui';

export default function Profile() {
  return (
    <View style={[s.screen, { padding: 16 }]}>
      <Text style={{ fontSize: 56, textAlign: 'center' }}>👤</Text>
      <Text style={{ textAlign: 'center', fontSize: 18, marginBottom: 16 }}>{auth.currentUser?.email}</Text>
      <Card><Text style={{ fontWeight: '700' }}>Moneda</Text><Text>Peso mexicano (MXN)</Text></Card>
      <Card><Text style={{ fontWeight: '700' }}>Categorías</Text><Text>Alimentación, Transporte, Servicios, Entretenimiento, Otros</Text></Card>
      <Btn title="Cerrar sesión" color={C.red} onPress={() => signOut(auth)} />
    </View>
  );
}
