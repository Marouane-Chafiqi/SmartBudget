import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';
import Dashboard from '../screens/Dashboard';
import Transactions from '../screens/Transactions';
import Stats from '../screens/Stats';
import Budgets from '../screens/Budgets';
import Settings from '../screens/Settings';
import Form from '../screens/Form';
import Categories from '../screens/Categories';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabs: [string, any, string, string][] = [
  ['Accueil', Dashboard, 'home-outline', 'Accueil'],
  ['Historique', Transactions, 'format-list-bulleted', 'Historique'],
  ['Stats', Stats, 'chart-pie', 'Statistiques'],
  ['Budgets', Budgets, 'wallet-outline', 'Budgets'],
  ['Réglages', Settings, 'cog-outline', 'Réglages'],
];

function Tabs() {
  return (
    <Tab.Navigator>
      {tabs.map(([name, comp, icon, title]) => (
        <Tab.Screen key={name} name={name} component={comp} options={{
          title, tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={icon as any} color={color} size={size} />,
        }} />
      ))}
    </Tab.Navigator>
  );
}

export default function Navigation({ dark }: { dark: boolean }) {
  const paper = useTheme();
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer theme={{ ...base, colors: { ...base.colors, primary: paper.colors.primary, background: paper.colors.background, card: paper.colors.surface } }}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Form" component={Form} />
        <Stack.Screen name="Categories" component={Categories} options={{ title: 'Catégories' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
