import React, { useContext } from 'react';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthContext } from '../services/context/AuthContext';
import i18n from '../locales/i18n';

import ParentLogin from '../screens/ParentLogin';
import ParentRegister from '../screens/ParentRegister';
import VerifyOTP from '../screens/VerifyOTP';
import ParentDashboard from '../screens/ParentDashboard';
import AddChildProfile from '../screens/AddChildProfile';
import ChildHome from '../screens/ChildHome';
import IshuriRyanjye from '../screens/IshuriRyanjye';
import NgiraInama from '../screens/NgiraInama';
import Nsobanurira from '../screens/Nsobanurira';
import SafeEntertainmentHub from '../screens/SafeEntertainmentHub';
import SafeChat from '../screens/SafeChat';
import RewardsScreen from '../screens/RewardsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const AuthStack = createStackNavigator();

function TabIcon({ emoji }) {
  return <Text style={styles.tabIcon}>{emoji}</Text>;
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="ParentLogin" component={ParentLogin} />
      <AuthStack.Screen name="ParentRegister" component={ParentRegister} />
      <AuthStack.Screen name="VerifyOTP" component={VerifyOTP} />
    </AuthStack.Navigator>
  );
}

function FamilyNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ParentDashboard" component={ParentDashboard} />
      <Stack.Screen name="AddChildProfile" component={AddChildProfile} />
    </Stack.Navigator>
  );
}

function ChildTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#E85D3A',
        tabBarInactiveTintColor: '#999',
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tab.Screen
        name="ChildHome"
        component={ChildHome}
        options={{ tabBarLabel: 'Muri', tabBarIcon: () => <TabIcon emoji="🏠" /> }}
      />
      <Tab.Screen
        name="IshuriRyanjye"
        component={IshuriRyanjye}
        options={{ tabBarLabel: 'Ishuri', tabBarIcon: () => <TabIcon emoji="📚" /> }}
      />
      <Tab.Screen
        name="NgiraInama"
        component={NgiraInama}
        options={{ tabBarLabel: 'Inama', tabBarIcon: () => <TabIcon emoji="💚" /> }}
      />
      <Tab.Screen
        name="Nsobanurira"
        component={Nsobanurira}
        options={{ tabBarLabel: 'Sobanura', tabBarIcon: () => <TabIcon emoji="🧠" /> }}
      />
      <Tab.Screen
        name="SafeEntertainmentHub"
        component={SafeEntertainmentHub}
        options={{ tabBarLabel: 'Imideli', tabBarIcon: () => <TabIcon emoji="🎮" /> }}
      />
      <Tab.Screen
        name="SafeChat"
        component={SafeChat}
        options={{ tabBarLabel: 'Ganira', tabBarIcon: () => <TabIcon emoji="💬" /> }}
      />
      <Tab.Screen
        name="RewardsScreen"
        component={RewardsScreen}
        options={{ tabBarLabel: 'Ibihembo', tabBarIcon: () => <TabIcon emoji="⭐" /> }}
      />
    </Tab.Navigator>
  );
}

function ChildFlowNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChildTabs" component={ChildTabNavigator} />
    </Stack.Navigator>
  );
}

function SettingsPlaceholder() {
  return (
    <View style={styles.settingsContainer}>
      <Text style={styles.settingsText}>{i18n.t('parent.settings')}</Text>
    </View>
  );
}

function RootNavigator() {
  const { isAuthenticated, isLoading, activeChild } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E85D3A" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : (
        <>
          <Stack.Screen name="Family" component={FamilyNavigator} />
          <Stack.Screen name="ChildFlow" component={ChildFlowNavigator} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingBottom: 4,
    paddingTop: 4,
    height: 60,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tabIcon: {
    fontSize: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FDF8F5',
  },
  settingsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FDF8F5',
  },
  settingsText: {
    fontSize: 18,
    color: '#888',
  },
});
