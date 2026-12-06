import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import { getTheme } from '@/src/core/theme/theme';
import { Screen } from '@/src/shared/components/Screen';
import { Card } from '@/src/shared/components/Card';
import { Input } from '@/src/shared/components/Input';
import { Button } from '@/src/shared/components/Button';

export default function ScanScreen() {
  const theme = getTheme(useColorScheme());
  const [barcode, setBarcode] = useState('');

  return (
    <Screen>
      <Text style={[styles.title, { color: theme.colors.text }]}>Escanear</Text>
      <Text style={{ color: theme.colors.textMuted, marginBottom: 16, lineHeight: 20 }}>
        MVP: digite o código de barras para comparar preços. (Leitura por câmera pode ser adicionada na próxima etapa.)
      </Text>
      <Card>
        <Input label="Código de barras (EAN)" value={barcode} onChangeText={setBarcode} placeholder="Ex.: 7891234567890" keyboardType="numeric" />
        <Button label="Buscar por código" onPress={() => router.push({ pathname: '/(public)/compare', params: { q: barcode } } as never)} disabled={!barcode.trim()} />
        <View style={{ marginTop: 10 }}>
          <Button label="Ir para busca" variant="ghost" onPress={() => router.push('/(public)/search')} />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
});
