import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/firebase';
import { C } from './src/ui';
import AuthScreen from './src/screens/AuthScreen';
import Dashboard from './src/screens/Dashboard';
import History from './src/screens/History';
import Budgets from './src/screens/Budgets';
import Reminders from './src/screens/Reminders';
import AddTransaction from './src/screens/AddTransaction';
import Profile from './src/screens/Profile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const icons = { Inicio: 'home', Historial: 'receipt', Presupuestos: 'pie-chart', Recordatorios: 'notifications' };

function Main({ navigation }) {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator screenOptions={({ route }) => ({
        tabBarActiveTintColor: C.primary,
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
        headerRight: () => (
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={{ marginRight: 14 }}>
            <Ionicons name="person-circle" size={30} color={C.primary} />
          </TouchableOpacity>
        ),
      })}>
        <Tab.Screen name="Inicio" component={Dashboard} />
        <Tab.Screen name="Historial" component={History} />
        <Tab.Screen name="Presupuestos" component={Budgets} />
        <Tab.Screen name="Recordatorios" component={Reminders} />
      </Tab.Navigator>
      <TouchableOpacity onPress={() => navigation.navigate('AddTransaction')}
        style={{ position: 'absolute', right: 20, bottom: 80, width: 58, height: 58, borderRadius: 29, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', elevation: 6 }}>
        <Text style={{ color: '#fff', fontSize: 32, marginTop: -3 }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user === undefined) {
    return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={C.primary} /></View>;
  }
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen name="Main" component={Main} options={{ headerShown: false }} />
            <Stack.Screen name="AddTransaction" component={AddTransaction} options={{ title: 'Transacción' }} />
            <Stack.Screen name="Profile" component={Profile} options={{ title: 'Perfil y configuración' }} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
