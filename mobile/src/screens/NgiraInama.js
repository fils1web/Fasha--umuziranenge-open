import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { FeelingSelector } from '../components/FeelingSelector';
import { SafetyEscalationNotice, AITransparencyNotice } from '../components/SafetyEscalationNotice';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { useAgeTier } from '../hooks/useAgeTier';
import { postCheckin, getCheckinHistory } from '../services/progress';
import i18n from '../locales/i18n';

const COPING_STRATEGIES = [
  { id: 'breathe', icon: '🫁', label: i18n.t('emotional.deepBreathing') },
  { id: 'count', icon: '🔢', label: i18n.t('emotional.countToTen') },
  { id: 'talk', icon: '🗣️', label: i18n.t('emotional.talkToSomeone') },
  { id: 'draw', icon: '🎨', label: i18n.t('emotional.drawItOut') },
  { id: 'walk', icon: '🚶', label: i18n.t('emotional.takeWalk') },
  { id: 'music', icon: '🎵', label: i18n.t('emotional.listenMusic') },
];

export default function NgiraInama({ route, navigation }) {
  const child = route.params?.child;
  const { isConnected } = useNetwork();
  const { tier, isEarlyChildhood, isMiddleChildhood } = useAgeTier(child?.birthDate);
  const [step, setStep] = useState('welcome');
  const [feeling, setFeeling] = useState(null);
  const [note, setNote] = useState('');
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showCoping, setShowCoping] = useState(false);
  const [showEscalation, setShowEscalation] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    if (!child?.id) return;
    try {
      const data = await getCheckinHistory(child.id);
      setHistory(data?.checkins || []);
    } catch (e) {}
  }

  function getWelcomeText() {
    if (isEarlyChildhood) {
      return 'Muraho! Umeze ute uyu munsi? Reka tubike hamwe!';
    }
    if (isMiddleChildhood) {
      return 'Umeze ute? Ndi hano ngo nkumve.';
    }
    return 'Umeze ute uyu munsi? Niba ushaka kuganira, ndi hano.';
  }

  async function handleFeelingSelect(feelingId) {
    setFeeling(feelingId);
    setConversation(prev => [...prev, { role: 'user', text: `I feel ${feelingId}` }]);
    setStep('conversation');
    if (child?.id) {
      try {
        await postCheckin(child.id, feelingId, '');
      } catch (e) {}
    }
    setTimeout(() => {
      setConversation(prev => [...prev, {
        role: 'ai',
        text: getAIResponse(feelingId),
        transparent: true,
      }]);
    }, 500);
  }

  function getAIResponse(feelingId) {
    const responses = {
      happy: 'Nishimiye kumva! Ni byiza guhura n\'ibyishimo.',
      sad: 'Narumva. Rimwe na rimwe biragorana. Niba ushaka kuganira byinshi, ndi hano.',
      angry: 'Narumva uburakari. Gushyura umutima birashoboka. Ese wagerageje guhumeka byimbitse?',
      worried: 'Guhangayika birasanzwe. Reka tubike hamwe.',
      calm: 'Ni byiza kumva utuje. Ubu ni ubuhe buryo bwo kwishimisha?',
      excited: 'Birasanzwe! Ni iki kigushimishije?',
      tired: 'Narumva. Waba ukeneye kuruhuka?',
      scared: 'Narumva ubwoba. Niba hari ikigohe, wabwira umuntu wizeye.',
    };
    return responses[feelingId] || 'Urakoze kumbwira. Ndi hano ngo nkumve.';
  }

  function handleSendMessage() {
    if (!note.trim()) return;
    const text = note.trim();
    setNote('');
    setConversation(prev => [...prev, { role: 'user', text }]);
    setTimeout(() => {
      const aiText = 'Urakoze kuganira. Niba hari ikindi ushaka kuvuga, komeza.';
      setConversation(prev => [...prev, { role: 'ai', text: aiText, transparent: true }]);
    }, 800);
  }

  function handleEscalate() {
    setShowEscalation(true);
    setConversation(prev => [...prev, {
      role: 'ai',
      text: i18n.t('emotional.escalationNotice'),
      isEscalation: true,
    }]);
  }

  function getWelcomeStyle() {
    if (isEarlyChildhood) return styles.welcomePlayful;
    if (isMiddleChildhood) return styles.welcomeWarm;
    return styles.welcomeDirect;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <OfflineBanner isOffline={!isConnected} />

      {step === 'welcome' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>{i18n.t('emotional.howAreYou')}</Text>
          <View style={getWelcomeStyle()}>
            <Text style={styles.welcomeText}>{getWelcomeText()}</Text>
          </View>

          <FeelingSelector
            onSelect={handleFeelingSelect}
            selected={feeling}
            ageTier={tier}
          />

          <AITransparencyNotice visible />

          <TouchableOpacity style={styles.historyButton} onPress={() => setStep('history')}>
            <Text style={styles.historyButtonText}>{i18n.t('emotional.sessionHistory')}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {step === 'conversation' && (
        <View style={styles.conversationContainer}>
          <TouchableOpacity style={styles.backToFeelings} onPress={() => { setStep('welcome'); setFeeling(null); }}>
            <Text style={styles.backToFeelingsText}>← {i18n.t('emotional.howAreYou')}</Text>
          </TouchableOpacity>

          <ScrollView ref={scrollRef} style={styles.messagesContainer} onContentSizeChange={() => scrollRef.current?.scrollToEnd()}>
            {conversation.map((msg, i) => (
              <View key={i} style={[styles.messageBubble, msg.role === 'user' ? styles.userMessage : styles.aiMessage]}>
                <Text style={[styles.messageText, msg.role === 'user' ? styles.userMessageText : styles.aiMessageText]}>
                  {msg.text}
                </Text>
                {msg.transparent && msg.role === 'ai' && (
                  <Text style={styles.transparentNote}>{i18n.t('emotional.transparentAI')}</Text>
                )}
                {msg.isEscalation && (
                  <SafetyEscalationNotice visible />
                )}
              </View>
            ))}
          </ScrollView>

          <View style={styles.inputBar}>
            <TextInput
              style={styles.chatInput}
              value={note}
              onChangeText={setNote}
              placeholder={i18n.t('chat.messagePlaceholder')}
              placeholderTextColor="#999"
              multiline
              maxLength={500}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
              <Text style={styles.sendText}>{i18n.t('chat.send')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.conversationActions}>
            <TouchableOpacity style={styles.copingButton} onPress={() => setShowCoping(!showCoping)}>
              <Text style={styles.copingButtonText}>{i18n.t('emotional.copingStrategies')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.escalateButton} onPress={handleEscalate}>
              <Text style={styles.escalateText}>{i18n.t('emotional.counselorAvailable')}</Text>
            </TouchableOpacity>
          </View>

          {showCoping && (
            <ScrollView horizontal style={styles.copingStrip}>
              {COPING_STRATEGIES.map(strategy => (
                <TouchableOpacity key={strategy.id} style={styles.copingChip}>
                  <Text style={styles.copingIcon}>{strategy.icon}</Text>
                  <Text style={styles.copingLabel}>{strategy.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {step === 'history' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity onPress={() => setStep('welcome')}>
            <Text style={styles.backText}>← {i18n.t('emotional.sessionHistory')}</Text>
          </TouchableOpacity>
          {history.length === 0 ? (
            <Text style={styles.emptyText}>{i18n.t('parent.noSessionData')}</Text>
          ) : (
            history.map((item, i) => (
              <View key={i} style={styles.historyItem}>
                <Text style={styles.historyFeeling}>{item.feelingId}</Text>
                <Text style={styles.historyDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                {item.note && <Text style={styles.historyNote}>{item.note}</Text>}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F5' },
  scrollContent: { padding: 24, flexGrow: 1 },
  title: { fontSize: 24, fontWeight: '700', color: '#2D2D2D', textAlign: 'center', marginTop: 20, marginBottom: 16 },
  welcomePlayful: { backgroundColor: '#FFF8E1', borderRadius: 20, padding: 20, marginBottom: 16 },
  welcomeWarm: { backgroundColor: '#E8F5E9', borderRadius: 20, padding: 20, marginBottom: 16 },
  welcomeDirect: { backgroundColor: '#E3F2FD', borderRadius: 20, padding: 20, marginBottom: 16 },
  welcomeText: { fontSize: 16, color: '#2D2D2D', lineHeight: 24, textAlign: 'center' },
  conversationContainer: { flex: 1 },
  backToFeelings: { padding: 16 },
  backToFeelingsText: { fontSize: 15, color: '#E85D3A', fontWeight: '500' },
  messagesContainer: { flex: 1, paddingHorizontal: 16 },
  messageBubble: { maxWidth: '85%', padding: 12, borderRadius: 16, marginVertical: 4 },
  userMessage: { backgroundColor: '#E85D3A', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiMessage: { backgroundColor: '#FFF', alignSelf: 'flex-start', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  messageText: { fontSize: 15, lineHeight: 22 },
  userMessageText: { color: '#FFF' },
  aiMessageText: { color: '#2D2D2D' },
  transparentNote: { fontSize: 10, color: '#999', fontStyle: 'italic', marginTop: 4 },
  inputBar: { flexDirection: 'row', padding: 12, gap: 8, borderTopWidth: 1, borderTopColor: '#E8E8E8', backgroundColor: '#FFF' },
  chatInput: { flex: 1, backgroundColor: '#F9F9F9', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, maxHeight: 100 },
  sendButton: { backgroundColor: '#E85D3A', borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center' },
  sendText: { color: '#FFF', fontWeight: '600' },
  conversationActions: { flexDirection: 'row', padding: 12, gap: 8 },
  copingButton: { flex: 1, backgroundColor: '#E8F5E9', borderRadius: 12, padding: 12, alignItems: 'center' },
  copingButtonText: { color: '#2E7D32', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  escalateButton: { backgroundColor: '#FFF3E0', borderRadius: 12, padding: 12, alignItems: 'center' },
  escalateText: { color: '#E65100', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  copingStrip: { paddingHorizontal: 12, paddingBottom: 12 },
  copingChip: { alignItems: 'center', marginRight: 12, padding: 8, backgroundColor: '#FFF', borderRadius: 12, minWidth: 80 },
  copingIcon: { fontSize: 24 },
  copingLabel: { fontSize: 10, color: '#666', textAlign: 'center', marginTop: 4 },
  backText: { fontSize: 15, color: '#E85D3A', fontWeight: '500', marginBottom: 16 },
  emptyText: { fontSize: 15, color: '#888', textAlign: 'center', marginTop: 40 },
  historyItem: { backgroundColor: '#FFF', borderRadius: 12, padding: 12, marginBottom: 8 },
  historyFeeling: { fontSize: 18, fontWeight: '600', color: '#2D2D2D' },
  historyDate: { fontSize: 12, color: '#888', marginTop: 4 },
  historyNote: { fontSize: 13, color: '#666', marginTop: 4 },
  historyButton: { alignItems: 'center', padding: 16, marginTop: 8 },
  historyButtonText: { fontSize: 14, color: '#E85D3A', fontWeight: '500' },
});
