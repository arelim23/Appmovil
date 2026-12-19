import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { Btn, Field, C } from '../ui';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      if (register) await createUserWithEmailAndPassword(auth, email.trim(), pass);
      else await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch (e) {
      Alert.alert('Error de autenticación', e.code === 'auth/invalid-credential' ? 'Correo o contraseña incorrectos' : e.message);
    }
    setBusy(false);
  };
  const reset = async () => {
    if (!email.trim()) return Alert.alert('Escribe tu correo primero');
    await sendPasswordResetEmail(auth, email.trim());
    Alert.alert('Listo', 'Te enviamos un correo para restablecer tu contraseña');
  };

  return (
    <View style={st.wrap}>
      <Text style={st.name}>SpendSmart</Text>
      <Field placeholder="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Field placeholder="Contraseña" value={pass} onChangeText={setPass} secureTextEntry />
      <Btn title={busy ? 'Espera...' : register ? 'Crear cuenta' : 'Iniciar sesión'} onPress={submit} />
      <Btn outline title={register ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'} onPress={() => setRegister(!register)} />
      {!register && <Text style={st.link} onPress={reset}>Olvidé mi contraseña</Text>}
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  logo: { fontSize: 64, textAlign: 'center' },
  name: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 24, color: C.primary },
  link: { textAlign: 'center', color: C.primary, marginTop: 12 },
});
