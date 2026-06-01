import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { AuthContext } from '../services/context/AuthContext';
import { addChild, getChildren } from '../services/auth';
import { AvatarPicker } from '../components/AvatarPicker';
import { validateNickname, validateAge } from '../utils/validators';
import { MAX_CHILDREN } from '../utils/constants';
import i18n from '../locales/i18n';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';

export default function AddChildProfile({ navigation }) {
  const { children, setChildren } = useContext(AuthContext);
  const [nickname, setNickname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAdd() {
    setError('');
    if (children.length >= MAX_CHILDREN) {
      setError(i18n.t('parent.maxChildrenReached'));
      return;
    }
    const nickValidation = validateNickname(nickname);
    if (!nickValidation.valid) { setError(nickValidation.error); return; }
    const ageValidation = validateAge(birthDate);
    if (!ageValidation.valid) { setError(ageValidation.error); return; }
    if (!avatar) {
      setError('Hitamo ishusho y\'umwana');
      return;
    }
    setLoading(true);
    try {
      await addChild(nickname.trim(), birthDate, avatar);
      const data = await getChildren();
      setChildren(data.children || []);
      navigation.goBack();
    } catch (err) {
      setError(err.response?.data?.message || i18n.t('errors.server'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ImigongoHeader style={styles.header} />

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {i18n.t('common.back')}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{i18n.t('parent.addChild')}</Text>
        <Text style={styles.count}>{children.length}/{MAX_CHILDREN}</Text>

        <ImigongoDivider style={{ marginVertical: 16 }} />

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <ImigongoCard>
          <View style={styles.cardInner}>
            <Text style={styles.label}>{i18n.t('parent.childNickname')}</Text>
            <Text style={styles.hint}>Ntago ugomba gukoresha izina nyakuri ry'umwana</Text>
            <TextInput
              style={styles.input}
              placeholder={i18n.t('parent.childNicknamePlaceholder')}
              placeholderTextColor={COLORS.imigongoGray}
              value={nickname}
              onChangeText={setNickname}
              maxLength={20}
              autoCapitalize="none"
            />

            <Text style={[styles.label, { marginTop: 20 }]}>{i18n.t('parent.childBirthDate')}</Text>
            <TextInput
              style={styles.input}
              placeholder={i18n.t('parent.childBirthDatePlaceholder')}
              placeholderTextColor={COLORS.imigongoGray}
              value={birthDate}
              onChangeText={setBirthDate}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />

            <Text style={[styles.label, { marginTop: 20 }]}>{i18n.t('chat.avatarLabel')}</Text>
            <AvatarPicker selected={avatar} onSelect={setAvatar} />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleAdd}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.imigongoWhite} />
              ) : (
                <Text style={styles.buttonText}>{i18n.t('parent.addChild')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </ImigongoCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.imigongoBlack,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 8,
  },
  backButton: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 16,
    color: COLORS.imigongoGold,
    fontWeight: '500',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.imigongoCream,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  count: {
    fontSize: 14,
    color: COLORS.imigongoGray,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  cardInner: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.imigongoCharcoal,
    marginBottom: 6,
  },
  hint: {
    fontSize: 12,
    color: COLORS.imigongoEarth,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.imigongoCharcoal,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: COLORS.imigongoCream,
    borderWidth: 1,
    borderColor: COLORS.imigongoEarth,
  },
  button: {
    backgroundColor: COLORS.imigongoRed,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.imigongoGold,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.imigongoGold,
    fontSize: 17,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: COLORS.imigongoRedDark,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.imigongoGold,
  },
  errorText: {
    color: COLORS.imigongoCream,
    fontSize: 13,
    textAlign: 'center',
  },
});
