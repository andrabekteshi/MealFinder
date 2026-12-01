import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getMeal } from '../api';
import { colors } from '../theme';

export default function DetailScreen({ route }) {
  // The list screen passes { id, name } through navigation params.
  const { id } = route.params;

  const [meal, setMeal] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    getMeal(id, controller.signal)
      .then((result) => {
        setMeal(result);
        setStatus('success');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error');
        }
      });

    return () => controller.abort();
  }, [id, attempt]);

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.messageTitle}>Could not load this recipe</Text>
        <Text style={styles.messageText}>Check your internet connection and try again.</Text>
        <Pressable style={styles.button} onPress={() => setAttempt((n) => n + 1)}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  // Instructions come as one long string with line breaks, so split into steps.
  const steps = meal.instructions
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Image source={{ uri: meal.image }} style={styles.image} />

      <View style={styles.tags}>
        <Text style={styles.tag}>{meal.category}</Text>
        <Text style={styles.tag}>{meal.area}</Text>
      </View>

      <Text style={styles.heading}>Ingredients</Text>
      {meal.ingredients.map((item, index) => (
        <View key={`${item.name}-${index}`} style={styles.ingredientRow}>
          <Text style={styles.ingredientName}>{item.name}</Text>
          <Text style={styles.ingredientMeasure}>{item.measure}</Text>
        </View>
      ))}

      <Text style={styles.heading}>Instructions</Text>
      {steps.map((step, index) => (
        <Text key={index} style={styles.step}>
          {step}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 40 },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  tags: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 16 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 14,
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    overflow: 'hidden',
  },
  heading: {
    marginTop: 24,
    marginBottom: 8,
    paddingHorizontal: 16,
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  ingredientName: { flex: 1, fontSize: 16, color: colors.ink },
  ingredientMeasure: { fontSize: 16, color: colors.muted },
  step: { paddingHorizontal: 16, marginBottom: 10, fontSize: 16, lineHeight: 24, color: colors.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: colors.background },
  messageTitle: { fontSize: 18, fontWeight: '600', color: colors.ink, textAlign: 'center' },
  messageText: { marginTop: 8, fontSize: 15, color: colors.muted, textAlign: 'center' },
  button: {
    marginTop: 20,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
