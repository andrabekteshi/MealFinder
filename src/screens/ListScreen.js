import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { searchMeals } from '../api';
import { colors } from '../theme';

export default function ListScreen({ navigation }) {
  const [text, setText] = useState('chicken'); // what the user has typed
  const [query, setQuery] = useState('chicken'); // what we actually search for
  const [meals, setMeals] = useState([]);
  const [status, setStatus] = useState('loading'); // 'idle' | 'loading' | 'success' | 'error'
  const [attempt, setAttempt] = useState(0); // changes when the user taps "Try again"

  // Debounce: wait until the user stops typing for 400 ms before searching,
  // so we do not call the API on every key press.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 400);
    return () => clearTimeout(timer);
  }, [text]);

  // Fetch whenever the search term changes (or the user retries).
  useEffect(() => {
    if (query === '') {
      setMeals([]);
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    setStatus('loading');

    searchMeals(query, controller.signal)
      .then((results) => {
        setMeals(results);
        setStatus('success');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error');
        }
      });

    // Cancel the old request if the query changes before it finishes.
    return () => controller.abort();
  }, [query, attempt]);

  const renderItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={() => navigation.navigate('Detail', { id: item.id, name: item.name })}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.rowMeta}>
          {item.category} · {item.area}
        </Text>
      </View>
    </Pressable>
  );

  const renderBody = () => {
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
          <Text style={styles.messageTitle}>Could not load recipes</Text>
          <Text style={styles.messageText}>Check your internet connection and try again.</Text>
          <Pressable style={styles.button} onPress={() => setAttempt((n) => n + 1)}>
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    if (status === 'idle') {
      return (
        <View style={styles.center}>
          <Text style={styles.messageTitle}>Search for a recipe</Text>
          <Text style={styles.messageText}>Type a dish or ingredient, like "pasta" or "beef".</Text>
        </View>
      );
    }

    if (meals.length === 0) {
      return (
        <View style={styles.center}>
          <Text style={styles.messageTitle}>No recipes found for "{query}"</Text>
          <Text style={styles.messageText}>Try a different dish name.</Text>
        </View>
      );
    }

    return (
      <FlatList
        data={meals}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={text}
        onChangeText={setText}
        placeholder="Search recipes"
        placeholderTextColor={colors.muted}
        // Suitable keyboard for a text search: normal letters, a "Search" key,
        // no auto-capitalisation or auto-correct of dish names.
        keyboardType={Platform.OS === 'ios' ? 'web-search' : 'default'}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {renderBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  search: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowPressed: { opacity: 0.6 },
  thumb: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.border },
  rowText: { flex: 1, marginLeft: 14 },
  rowTitle: { fontSize: 17, fontWeight: '600', color: colors.ink },
  rowMeta: { marginTop: 4, fontSize: 14, color: colors.muted },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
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
