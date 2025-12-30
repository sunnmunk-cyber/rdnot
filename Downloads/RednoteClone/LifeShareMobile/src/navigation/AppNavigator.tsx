import React from 'react';
import { View, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { AuthProvider } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';

// Screens
import HomeScreen from '../screens/HomeScreen';
import CreateScreen from '../screens/CreateScreen';
import MarketScreen from '../screens/MarketScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import MessagesScreen from '../screens/MessagesScreen';
import MessagesSearchScreen from '../screens/MessagesSearchScreen';
import CreateCommunityScreen from '../screens/CreateCommunityScreen';
import ScanScreen from '../screens/ScanScreen';
import AddFriendsScreen from '../screens/AddFriendsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import NotificationSubPage from '../screens/NotificationSubPage';
import SearchScreen from '../screens/SearchScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CartScreen from '../screens/CartScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ChatScreen from '../screens/ChatScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import CollectionsScreen from '../screens/CollectionsScreen';
import CommunitiesScreen from '../screens/CommunitiesScreen';
import CreatorDashboardScreen from '../screens/CreatorDashboardScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import ConnectionsScreen from '../screens/ConnectionsScreen';
import LocalScreen from '../screens/LocalScreen';
import ShopScreen from '../screens/ShopScreen';
import ReelsScreen from '../screens/ReelsScreen';
import AudioScreen from '../screens/AudioScreen';
import StoriesScreen from '../screens/StoriesScreen';
import VideoDetailScreen from '../screens/VideoDetailScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsScreen from '../screens/TermsScreen';
import LiveStreamScreen from '../screens/LiveStreamScreen';
import CaptureScreen from '../screens/CaptureScreen';
import ChooseAlbumScreen from '../screens/ChooseAlbumScreen';
import CreateTextScreen from '../screens/CreateTextScreen';
import SubcategoryScreen from '../screens/SubcategoryScreen';
import CommunityDetailScreen from '../screens/CommunityDetailScreen';
import PlaceDetailScreen from '../screens/PlaceDetailScreen';
import MapScreen from '../screens/MapScreen';
import NewMessageScreen from '../screens/NewMessageScreen';
import ChatOptionsScreen from '../screens/ChatOptionsScreen';
import SellerDashboardScreen from '../screens/SellerDashboardScreen';
import MyProductsScreen from '../screens/MyProductsScreen';
import AddProductScreen from '../screens/AddProductScreen';
import AddressBookScreen from '../screens/AddressBookScreen';
import { 
  SecuritySettingsScreen, 
  PrivacyControlsScreen, 
  FeedTuningScreen, 
  AppBasicsScreen, 
  NotificationSettingsScreen, 
  PlatformInfoScreen, 
  SwitchAccountScreen 
} from '../screens/SettingsDetailScreens';
import {
  DraftsScreen,
  CommentsScreen,
  HistoryScreen,
  OrdersScreen,
  GuidelinesScreen,
  HelpCenterScreen
} from '../screens/SidebarScreens';
import WalletScreen from '../screens/WalletScreen';
import CallScreen from '../screens/CallScreen';

import { Home, ShoppingBag, PlusSquare, MessageCircle, User } from 'lucide-react-native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 10);
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 8,
        },
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        }
      }}
    >
      <Tab.Screen
        name="Discover"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} strokeWidth={2} />,
          tabBarLabel: 'Discover'
        }}
      />
      <Tab.Screen
        name="Shop"
        component={MarketScreen}
        options={{
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} strokeWidth={2} />,
          tabBarLabel: 'Shop'
        }}
      />
      <Tab.Screen
        name="Create"
        component={CreateScreen}
        options={{
          tabBarIcon: () => (
            <View style={{
              top: -4,
              backgroundColor: colors.primary,
              borderRadius: 12,
              padding: 6,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 4,
            }}>
              <PlusSquare size={28} color={colors.white} strokeWidth={2.5} />
            </View>
          ),
          tabBarLabel: '',
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} strokeWidth={2} />,
          tabBarLabel: 'Messages',
          tabBarBadge: 3,
          tabBarBadgeStyle: { backgroundColor: colors.primary, fontSize: 10 }
        }}
      />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarIcon: ({ color, size }) => <User size={size} color={color} strokeWidth={2} />,
            tabBarLabel: 'Profile'
          }}
        />

    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <AuthProvider>
        <NotificationProvider>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Auth Screens */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />

        {/* Main App */}
        <Stack.Screen name="Main" component={HomeTabs} />

        {/* Detail Screens */}
        <Stack.Screen name="PostDetail" component={PostDetailScreen} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="CreateCommunity" component={CreateCommunityScreen} />

        {/* Communication */}
        <Stack.Screen name="Messages" component={MessagesScreen} />
        <Stack.Screen name="MessagesSearch" component={MessagesSearchScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Call" component={CallScreen} />
        <Stack.Screen name="ChatOptions" component={ChatOptionsScreen} />
        <Stack.Screen name="NewMessage" component={NewMessageScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="NotificationSubPage" component={NotificationSubPage} />

        {/* Profile & Settings */}
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Collections" component={CollectionsScreen} />

        {/* Features */}
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Communities" component={CommunitiesScreen} />
        <Stack.Screen name="CreatorDashboard" component={CreatorDashboardScreen} />
        <Stack.Screen name="UserProfile" component={UserProfileScreen} />
        <Stack.Screen name="Connections" component={ConnectionsScreen} />
        <Stack.Screen name="AddressBook" component={AddressBookScreen} />
        <Stack.Screen name="Local" component={LocalScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Reels" component={ReelsScreen} />
        <Stack.Screen name="Audio" component={AudioScreen} />
        <Stack.Screen name="Stories" component={StoriesScreen} />
        <Stack.Screen name="VideoDetail" component={VideoDetailScreen} />
        <Stack.Screen name="LiveStream" component={LiveStreamScreen} />
        
        {/* Sidebar Screens */}
        <Stack.Screen name="AddFriends" component={AddFriendsScreen} />
        <Stack.Screen name="Drafts" component={DraftsScreen} />
        <Stack.Screen name="Comments" component={CommentsScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen name="Wallet" component={WalletScreen} />
        <Stack.Screen name="Guidelines" component={GuidelinesScreen} />
        <Stack.Screen name="Scan" component={ScanScreen} />
        <Stack.Screen name="Help" component={HelpCenterScreen} />

        {/* Legal */}
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />

        {/* Settings Sub-screens */}
        <Stack.Screen name="SecuritySettings" component={SecuritySettingsScreen} />
        <Stack.Screen name="PrivacyControls" component={PrivacyControlsScreen} />
        <Stack.Screen name="FeedTuning" component={FeedTuningScreen} />
        <Stack.Screen name="AppBasics" component={AppBasicsScreen} />
        <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
        <Stack.Screen name="PlatformInfo" component={PlatformInfoScreen} />
        <Stack.Screen name="SwitchAccount" component={SwitchAccountScreen} />

        {/* Create Flow */}
        <Stack.Screen name="Capture" component={CaptureScreen} />
        <Stack.Screen name="ChooseAlbum" component={ChooseAlbumScreen} />
        <Stack.Screen name="CreateText" component={CreateTextScreen} />
        <Stack.Screen name="Subcategory" component={SubcategoryScreen} />
        <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} />
        <Stack.Screen name="PlaceDetail" component={PlaceDetailScreen} />
        
        {/* Seller / Business */}
        <Stack.Screen name="SellerDashboard" component={SellerDashboardScreen} />
        <Stack.Screen name="MyProducts" component={MyProductsScreen} />
        <Stack.Screen name="AddProduct" component={AddProductScreen} />
      </Stack.Navigator>
        </NotificationProvider>
      </AuthProvider>
    </NavigationContainer>
  );
}
