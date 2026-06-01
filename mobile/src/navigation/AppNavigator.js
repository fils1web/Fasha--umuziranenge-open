import React, { useContext } from 'react';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthContext } from '../services/context/AuthContext';
import { COLORS } from '../utils/theme';
import { ImigongoLoadingIcon } from '../components/ImigongoPatterns';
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

function TabIcon({ icon, focused }) {
  return (
    <View style={[styles.tabIconWrap, focused && styles.tabIconWrapActive]}>
      <Text style={[styles.tabIconText, focused && styles.tabIconTextActive]}>{icon}</Text>
    </View>
  );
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
        tabBarActiveTintColor: COLORS.imigongoGold,
        tabBarInactiveTintColor: COLORS.imigongoGrayLight,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tab.Screen
        name="ChildHome"
        component={ChildHome}
        options={{ tabBarLabel: 'Muri', tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} /> }}
      />
      <Tab.Screen
        name="IshuriRyanjye"
        component={IshuriRyanjye}
        options={{ tabBarLabel: 'Ishuri', tabBarIcon: ({ focused }) => <TabIcon icon="📚" focused={focused} /> }}
      />
      <Tab.Screen
        name="NgiraInama"
        component={NgiraInama}
        options={{ tabBarLabel: 'Inama', tabBarIcon: ({ focused }) => <TabIcon icon="💚" focused={focused} /> }}
      />
      <Tab.Screen
        name="Nsobanurira"
        component={Nsobanurira}
        options={{ tabBarLabel: 'Sobanura', tabBarIcon: ({ focused }) => <TabIcon icon="🧠" focused={focused} /> }}
      />
      <Tab.Screen
        name="SafeEntertainmentHub"
        component={SafeEntertainmentHub}
        options={{ tabBarLabel: 'Imideli', tabBarIcon: ({ focused }) => <TabIcon icon="🎮" focused={focused} /> }}
      />
      <Tab.Screen
        name="SafeChat"
        component={SafeChat}
        options={{ tabBarLabel: 'Ganira', tabBarIcon: ({ focused }) => <TabIcon icon="💬" focused={focused} /> }}
      />
      <Tab.Screen
        name="RewardsScreen"
        component={RewardsScreen}
        options={{ tabBarLabel: 'Ibihembo', tabBarIcon: ({ focused }) => <TabIcon icon="⭐" focused={focused} /> }}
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
        <ImigongoLoadingIcon />
        <Text style={styles.loadingText}>{i18n.t('common.loading')}</Text>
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
    backgroundColor: COLORS.imigongoBlack,
    borderTopWidth: 2,
    borderTopColor: COLORS.imigongoRed,
    paddingBottom: 4,
    paddingTop: 4,
    height: 62,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  tabIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.imigongoRed + '25',
    borderWidth: 1,
    borderColor: COLORS.imigongoGold,
  },
  tabIconText: {
    fontSize: 18,
    opacity: 0.6,
  },
  tabIconTextActive: {
    opacity: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.imigongoBlack,
    gap: 16,
  },
  loadingText: {
    color: COLORS.imigongoGold,
    fontSize: 16,
    fontWeight: '500',
  },
  settingsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.imigongoCream,
  },
  settingsText: {
    fontSize: 18,
    color: COLORS.imigongoGray,
  },
});
