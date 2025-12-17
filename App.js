import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);

  const API_URL = Constants.expoConfig.extra.API_URL;

  // Cargar sesión si existe
  useEffect(() => {
    const loadSession = async () => {
      const storedToken = await SecureStore.getItemAsync('token');
      const storedUser = await SecureStore.getItemAsync('user');

      if (storedToken) setToken(storedToken);
      if (storedUser) setUser(JSON.parse(storedUser));
    };

    loadSession();
  }, []);

  // LOGIN - ACTIVIDAD 1
  const login = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }

    const fakeToken = 'token_temporal_123';
    const userData = { email };

    await SecureStore.setItemAsync('token', fakeToken);
    await SecureStore.setItemAsync('user', JSON.stringify(userData));

    setToken(fakeToken);
    setUser(userData);

    setEmail('');
    setPassword('');
  };

  // CONSUMO SEGURO DE API - ACTIVIDAD 2
  const fetchData = async () => {
    const storedToken = await SecureStore.getItemAsync('token');

    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${storedToken}`,
      },
    });

    const json = await response.json();

    const combinedData = {
      mensaje: 'Datos cargados correctamente',
      usuario: user.email,
      apiData: json[0],
    };

    setData(combinedData);
  };

  // LOGOUT SEGURO - ACTIVIDAD 4
  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');

    setToken(null);
    setUser(null);
    setData(null);
  };

  // ---------------- UI ----------------

  if (!token) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Iniciar Sesión</Text>

        <TextInput
          placeholder="Correo electrónico"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Contraseña"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>Ingresar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido</Text>
      <Text style={styles.subtitle}>{user.email}</Text>

      <TouchableOpacity style={styles.button} onPress={fetchData}>
        <Text style={styles.buttonText}>Consumir API</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      {data && (
        <Text style={styles.data}>
          {JSON.stringify(data, null, 2)}
        </Text>
      )}
    </View>
  );
}

// ---------------- STYLES ----------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 30,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  logout: {
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#dc2626',
  },
  logoutText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  data: {
    marginTop: 20,
    fontSize: 12,
  },
});
