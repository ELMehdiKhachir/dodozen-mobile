import React, { useState } from 'react';
import { View, Button, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { login } from '../auth/auth.service';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [message, setMessage] = useState<string>('');

  async function handleLogin() {
    setMessage('');
    const success = await login('test@dodozen.dev', 'password123');

    if (success) {
      setMessage('Login OK');
      navigation.replace('Home');
    } else {
      setMessage('Login Failed');
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title="Login test" onPress={handleLogin} />
      {message ? <Text style={{ marginTop: 10 }}>{message}</Text> : null}
    </View>
  );
}
