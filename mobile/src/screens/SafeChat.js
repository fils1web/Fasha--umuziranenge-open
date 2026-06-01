import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetwork } from '../hooks/useNetwork';
import { useAgeTier } from '../hooks/useAgeTier';
import { useTimeRewards } from '../hooks/useTimeRewards';
import { connect, disconnect, sendMessage, onMessage, onConnectionStateChange, reportMessage as reportChatMessage } from '../services/chat';
import { formatTimeRemaining } from '../utils/formatTime';
import { CHAT_AGE_GATES } from '../utils/constants';
import { COLORS } from '../utils/theme';
import { ImigongoHeader, ImigongoDivider, ImigongoCard } from '../components/ImigongoPatterns';
import i18n from '../locales/i18n';

export default function SafeChat({ route, navigation }) {
  const child = route.params?.child;
  const { isConnected: networkConnected } = useNetwork();
  const { tier, age, features } = useAgeTier(child?.birthDate);
  const { capRemaining, dailyUsage } = useTimeRewards();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [connected, setConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  const chatTimeLimit = tier ? CHAT_AGE_GATES[tier] || 0 : 0;
  const chatUsed = dailyUsage.social || 0;
  const chatRemaining = Math.max(0, chatTimeLimit - chatUsed);

  useEffect(() => {
    if (!features.chat) {
      navigation.goBack();
      return;
    }
    connect();
    const unsubMessage = onMessage(handleMessage);
    const unsubConnection = onConnectionStateChange(handleConnectionChange);
    setLoading(false);
    return () => {
      disconnect();
      unsubMessage();
      unsubConnection();
    };
  }, []);

  function handleMessage(data) {
    if (data.type === 'message') {
      setMessages(prev => [...prev, {
        id: data.id || Math.random().toString(),
        text: data.text,
        sender: data.sender || 'other',
        senderNickname: data.senderNickname || '',
        senderAvatar: data.senderAvatar || '',
        timestamp: data.timestamp || new Date().toISOString(),
      }]);
    } else if (data.type === 'typing') {
      if (data.isTyping) {
        setTypingUsers(prev => prev.includes(data.sender) ? prev : [...prev, data.sender]);
      } else {
        setTypingUsers(prev => prev.filter(u => u !== data.sender));
      }
    } else if (data.type === 'history') {
      setMessages(data.messages || []);
    }
  }

  function handleConnectionChange(conn) {
    setConnected(conn);
  }

  function handleSend() {
    if (!inputText.trim() || !connected) return;
    const text = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, {
      id: `pending_${Date.now()}`,
      text,
      sender: 'me',
      senderNickname: child?.nickname || 'Me',
      senderAvatar: child?.avatar || '',
      timestamp: new Date().toISOString(),
      pending: true,
    }]);
    sendMessage(text);
  }

  function handleReport(messageId) {
    Alert.alert(
      i18n.t('chat.report'),
      i18n.t('chat.reportConfirm'),
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        {
          text: i18n.t('chat.report'),
          style: 'destructive',
          onPress: () => {
            reportChatMessage(messageId);
            Alert.alert('', i18n.t('chat.reported'));
          },
        },
      ],
    );
  }

  const AVATAR_MAP = {
    lion: '🦁', giraffe: '🦒', elephant: '🐘', monkey: '🐒',
    zebra: '🦓', hippo: '🦛', rhino: '🦏', gazelle: '🦌',
    snake: '🐍', turtle: '🐢', bird: '🐦', fish: '🐟',
  };

  if (!features.chat) {
    return (
      <View style={styles.container}>
        <Text style={styles.notAvailable}>{i18n.t('errors.notAvailable')}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <OfflineBanner isOffline={!networkConnected} />

      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{i18n.t('chat.safeChat')}</Text>
          <View style={[styles.statusDot, connected ? styles.online : styles.offline]} />
          <Text style={styles.statusText}>
            {connected ? i18n.t('common.online') : i18n.t('chat.connectionLost')}
          </Text>
        </View>
        {chatTimeLimit > 0 && (
          <Text style={[styles.timeLimit, chatRemaining < 60000 && styles.timeLimitLow]}>
            {formatTimeRemaining(chatRemaining)}
          </Text>
        )}
      </View>

      <View style={styles.safetyNote}>
        <Text style={styles.safetyNoteText}>{i18n.t('chat.nicknameOnly')}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.imigongoRedLight} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.messagesContainer}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd()}>
          {messages.length === 0 && (
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatIcon}>💬</Text>
              <Text style={styles.emptyChatText}>{i18n.t('chat.noMessages')}</Text>
            </View>
          )}
          {messages.map(msg => {
            const isMe = msg.sender === 'me';
            const avatar = isMe ? AVATAR_MAP[child?.avatar] || '🐱' : AVATAR_MAP[msg.senderAvatar] || '🐱';
            return (
              <TouchableOpacity
                key={msg.id}
                style={[styles.messageRow, isMe && styles.messageRowMe]}
                onLongPress={() => !isMe && handleReport(msg.id)}>
                {!isMe && <Text style={styles.messageAvatar}>{avatar}</Text>}
                <View style={[styles.messageBubble, isMe ? styles.myBubble : styles.otherBubble]}>
                  {!isMe && (
                    <Text style={styles.senderName}>{msg.senderNickname}</Text>
                  )}
                  <Text style={[styles.messageText, isMe && styles.myMessageText]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.messageTime, isMe && styles.myMessageTime]}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                {isMe && <Text style={styles.messageAvatar}>{avatar}</Text>}
              </TouchableOpacity>
            );
          })}
          {typingUsers.length > 0 && (
            <View style={styles.typingIndicator}>
              <Text style={styles.typingText}>{i18n.t('chat.typing')}</Text>
            </View>
          )}
        </ScrollView>
      )}

      <View style={styles.timeBar}>
        <View style={[styles.timeBarFill, { width: `${chatTimeLimit > 0 ? (chatUsed / chatTimeLimit) * 100 : 0}%` }]} />
        <View style={styles.timeBarMarkers}>
          <View style={styles.timeMarker} />
          <View style={styles.timeMarker} />
          <View style={styles.timeMarker} />
        </View>
      </View>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder={i18n.t('chat.messagePlaceholder')}
          placeholderTextColor={COLORS.imigongoGray}
          multiline
          maxLength={500}
          editable={connected}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || !connected) && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || !connected}>
          <Text style={styles.sendText}>{i18n.t('chat.send')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.imigongoCream },
  notAvailable: { textAlign: 'center', padding: 40, fontSize: 16, color: COLORS.imigongoGray },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.imigongoGrayLight, backgroundColor: COLORS.imigongoCharcoal },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.imigongoGold },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  online: { backgroundColor: COLORS.success },
  offline: { backgroundColor: COLORS.imigongoGrayLight },
  statusText: { fontSize: 12, color: COLORS.imigongoWhite },
  timeLimit: { fontSize: 13, color: COLORS.imigongoGold, fontWeight: '500' },
  timeLimitLow: { color: COLORS.imigongoRedLight },
  safetyNote: { backgroundColor: COLORS.imigongoEarth, padding: 8, paddingHorizontal: 16 },
  safetyNoteText: { fontSize: 11, color: COLORS.imigongoGold, textAlign: 'center' },
  messagesContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  emptyChat: { alignItems: 'center', paddingVertical: 60 },
  emptyChatIcon: { fontSize: 48, marginBottom: 12 },
  emptyChatText: { fontSize: 15, color: COLORS.imigongoGray },
  messageRow: { flexDirection: 'row', marginVertical: 4, alignItems: 'flex-end', gap: 8 },
  messageRowMe: { justifyContent: 'flex-end' },
  messageAvatar: { fontSize: 24, width: 28, textAlign: 'center' },
  messageBubble: { maxWidth: '75%', padding: 10, borderRadius: 14 },
  myBubble: { backgroundColor: COLORS.imigongoRed, borderBottomRightRadius: 4 },
  otherBubble: { backgroundColor: COLORS.imigongoCream, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: COLORS.imigongoRedLight, shadowColor: COLORS.imigongoBlack, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  senderName: { fontSize: 11, fontWeight: '600', color: COLORS.imigongoGold, marginBottom: 2 },
  messageText: { fontSize: 15, color: COLORS.imigongoCharcoal, lineHeight: 20 },
  myMessageText: { color: COLORS.imigongoWhite },
  messageTime: { fontSize: 10, color: COLORS.imigongoGray, marginTop: 4, alignSelf: 'flex-end' },
  myMessageTime: { color: 'rgba(255,255,255,0.7)' },
  typingIndicator: { padding: 8 },
  typingText: { fontSize: 12, color: COLORS.imigongoGray, fontStyle: 'italic' },
  timeBar: { height: 6, backgroundColor: COLORS.imigongoBlack, position: 'relative' },
  timeBarFill: { height: 6, backgroundColor: COLORS.imigongoGold, borderRadius: 3 },
  timeBarMarkers: { flexDirection: 'row', justifyContent: 'space-around', position: 'absolute', top: 0, left: 0, right: 0, height: 6 },
  timeMarker: { width: 2, height: 6, backgroundColor: COLORS.imigongoRed },
  inputBar: { flexDirection: 'row', padding: 12, gap: 8, borderTopWidth: 1, borderTopColor: COLORS.imigongoGrayLight, backgroundColor: COLORS.imigongoCharcoal },
  input: { flex: 1, backgroundColor: COLORS.imigongoCream, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, maxHeight: 80 },
  sendButton: { backgroundColor: COLORS.imigongoGold, borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.5 },
  sendText: { color: COLORS.imigongoCharcoal, fontWeight: '600' },
  footer: { height: 20 },
});
