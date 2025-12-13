import React from "react";
import { Tabs } from "expo-router";
import { TouchableOpacity } from "react-native";
import { Home, ClipboardList, MessageCircle, Store, User, Menu } from "lucide-react-native";
import Colors from "../../constants/colors";
import IconWrapper from "@/components/IconWrapper";

console.log('Loading TabLayout file');

export default function TabLayout() {
  console.log('Rendering TabLayout component');

    return (
      <Tabs
        initialRouteName="home"
        screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#001F3F',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          color: '#fff',
          fontWeight: '600',
        },
          tabBarStyle: {
          backgroundColor: Colors.light.background,
            borderTopWidth: 1,
          borderTopColor: Colors.light.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          },
        tabBarActiveTintColor: Colors.light.primary,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarShowLabel: false,
        tabBarIconStyle: {
          marginTop: 0,
        },
        }}
      >
        <Tabs.Screen
        name="home"
          options={{
          title: 'Home',
          headerStyle: {
            backgroundColor: '#001F3F',
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTitleStyle: {
            color: '#fff',
            fontWeight: '600',
          },
          tabBarIcon: ({ color, focused }) => (
            <IconWrapper 
              icon={Home} 
              size={focused ? 26 : 24} 
              color={color} 
            />
          ),
          }}
        />
        <Tabs.Screen
          name="checklist"
          options={{
          title: 'Checklist',
          tabBarIcon: ({ color, focused }) => (
            <IconWrapper 
              icon={ClipboardList} 
              size={focused ? 26 : 24} 
              color={color} 
            />
          ),
          }}
        />
        <Tabs.Screen
          name="messages"
          options={{
          title: 'Messages',
          tabBarIcon: ({ color, focused }) => (
            <IconWrapper 
              icon={MessageCircle} 
              size={focused ? 26 : 24} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="vendors"
        options={{
          title: 'Vendors',
          tabBarIcon: ({ color, focused }) => (
            <IconWrapper 
              icon={Store} 
              size={focused ? 26 : 24} 
              color={color} 
            />
          ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <IconWrapper 
              icon={User} 
              size={focused ? 26 : 24} 
              color={color} 
            />
          ),
          }}
        />
      </Tabs>
    );
}
