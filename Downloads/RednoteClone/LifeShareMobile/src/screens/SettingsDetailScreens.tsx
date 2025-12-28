import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

// --- Shared Components ---
const ScreenHeader = ({ title }: { title: string }) => {
    const navigation = useNavigation();
    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.title}>{title}</Text>
            <View style={{ width: 24 }} />
        </View>
    );
};

const SettingItem = ({ label, icon, value, onPress, isToggle, onToggle }: any) => (
    <TouchableOpacity 
        style={styles.item} 
        onPress={onPress} 
        disabled={isToggle && !onPress}
        activeOpacity={isToggle ? 1 : 0.7}
    >
        <View style={styles.itemLeft}>
            {icon && <Ionicons name={icon} size={22} color={colors.text} style={{ marginRight: 12 }} />}
            <Text style={styles.itemLabel}>{label}</Text>
        </View>
        {isToggle ? (
            <Switch 
                value={value} 
                onValueChange={onToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
            />
        ) : (
             <View style={styles.itemRight}>
                {value && <Text style={styles.itemValue}>{value}</Text>}
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>
        )}
    </TouchableOpacity>
);

// --- Screens ---

export const SecuritySettingsScreen = () => {
    const [twoFactor, setTwoFactor] = useState(false);
    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Login Protection" />
            <ScrollView contentContainerStyle={styles.content}>
                <SettingItem label="Change Password" icon="key-outline" onPress={() => Alert.alert('Coming Soon')} />
                <SettingItem label="Two-Factor Authentication" icon="shield-checkmark-outline" isToggle value={twoFactor} onToggle={setTwoFactor} />
                <SettingItem label="Login Activity" icon="time-outline" onPress={() => Alert.alert('Info', 'Logged in on iPhone 12, Window PC')} />
                <SettingItem label="Saved Login Info" icon="save-outline" onPress={() => {}} />
            </ScrollView>
        </SafeAreaView>
    );
};

export const PrivacyControlsScreen = () => {
    const [isPrivate, setIsPrivate] = useState(false);
    const [activeStatus, setActiveStatus] = useState(true);
    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Privacy Controls" />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionHeader}>Discoverability</Text>
                <SettingItem label="Private Account" icon="lock-closed-outline" isToggle value={isPrivate} onToggle={setIsPrivate} />
                <Text style={styles.helperText}>When your account is private, only people you approve can see your photos and videos.</Text>
                
                <Text style={styles.sectionHeader}>Activity</Text>
                <SettingItem label="Show Activity Status" icon="ellipse-outline" isToggle value={activeStatus} onToggle={setActiveStatus} />
                
                <Text style={styles.sectionHeader}>Connections</Text>
                <SettingItem label="Blocked Accounts" icon="ban-outline" onPress={() => Alert.alert('Blocked', 'No blocked accounts')} />
                <SettingItem label="Muted Accounts" icon="volume-mute-outline" onPress={() => {}} />
            </ScrollView>
        </SafeAreaView>
    );
};

export const FeedTuningScreen = () => {
    const topics = ['Travel', 'Food', 'Technology', 'Art', 'Fashion', 'Music', 'Sports', 'Gaming'];
    const [selected, setSelected] = useState<string[]>(['Travel', 'Technology']);

    const toggle = (t: string) => {
        if (selected.includes(t)) setSelected(s => s.filter(i => i !== t));
        else setSelected(s => [...s, t]);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Feed Tuning" />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionHeader}>Your Interests</Text>
                <Text style={styles.helperText}>Select topics to tune your home feed recommendations.</Text>
                <View style={styles.chipContainer}>
                    {topics.map(t => (
                        <TouchableOpacity 
                            key={t} 
                            style={[styles.chip, selected.includes(t) && styles.chipActive]}
                            onPress={() => toggle(t)}
                        >
                            <Text style={[styles.chipText, selected.includes(t) && styles.chipTextActive]}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export const AppBasicsScreen = () => {
    const { theme, setTheme } = useTheme();
    const [isDark, setIsDark] = useState(theme === 'dark');

    const toggleTheme = (val: boolean) => {
        setIsDark(val);
        setTheme(val ? 'dark' : 'light');
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="App Basics" />
            <ScrollView contentContainerStyle={styles.content}>
                <SettingItem label="Dark Mode" icon="moon-outline" isToggle value={isDark} onToggle={toggleTheme} />
                <SettingItem label="Language" icon="language-outline" value="English" onPress={() => {}} />
                <SettingItem label="Region" icon="globe-outline" value="United States" onPress={() => {}} />
                <SettingItem label="Accessibility" icon="accessibility-outline" onPress={() => {}} />
            </ScrollView>
        </SafeAreaView>
    );
};

export const NotificationSettingsScreen = () => {
    const { isEnabled, settings, updateSettings } = useNotifications();
    
    const update = (key: string, val: boolean) => {
        updateSettings({ [key]: val });
    };

    return (
         <SafeAreaView style={styles.container}>
            <ScreenHeader title="Alert Manager" />
            <ScrollView contentContainerStyle={styles.content}>
                <SettingItem label="Pause All" icon="pause-outline" isToggle value={!isEnabled} onToggle={() => Alert.alert('Manage Notifications', 'Please use device settings to enable/disable notifications.')} />
                
                <Text style={styles.sectionHeader}>Interactions</Text>
                <SettingItem label="Likes" isToggle value={settings.likes} onToggle={(v: boolean) => update('likes', v)} />
                <SettingItem label="Comments" isToggle value={settings.comments} onToggle={(v: boolean) => update('comments', v)} />
                <SettingItem label="New Followers" isToggle value={settings.follows} onToggle={(v: boolean) => update('follows', v)} />
                <SettingItem label="Mentions" isToggle value={settings.mentions} onToggle={(v: boolean) => update('mentions', v)} />
                
                <Text style={styles.sectionHeader}>Direct Messages</Text>
                <SettingItem label="Messages" isToggle value={settings.messages} onToggle={(v: boolean) => update('messages', v)} />
            </ScrollView>
        </SafeAreaView>
    );
};

export const PlatformInfoScreen = () => {
    const navigation = useNavigation<any>();
    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Platform Info" />
            <View style={[styles.content, { alignItems: 'center', paddingTop: 40 }]}>
                <Image source={{ uri: 'https://via.placeholder.com/100' }} style={{ width: 80, height: 80, borderRadius: 20, marginBottom: 16, backgroundColor: colors.primary }} />
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.text }}>LifeShare</Text>
                <Text style={{ color: colors.textMuted, marginBottom: 32 }}>Version 1.0.0 (Build 102)</Text>
                
                <View style={{ width: '100%' }}>
                     <SettingItem label="Terms of Service" icon="document-text-outline" onPress={() => navigation.navigate('Terms')} />
                     <SettingItem label="Privacy Policy" icon="shield-checkmark-outline" onPress={() => navigation.navigate('PrivacyPolicy')} />
                     <SettingItem label="Open Source Libraries" icon="code-slash-outline" onPress={() => {}} />
                </View>
            </View>
        </SafeAreaView>
    );
};

export const SwitchAccountScreen = () => {
    const { user, login } = useAuth();
    const navigation = useNavigation();

    const mockAccounts = [
        { id: '1', username: 'Ramie', avatar: 'https://picsum.photos/200/200?random=999' },
        { id: '2', username: 'Business_Account', avatar: 'https://picsum.photos/200/200?random=888' },
    ];

    const handleSwitch = (acc: any) => {
        // In real app, this would switch auth token
        Alert.alert('Switched', `Switched to ${acc.username}`);
        navigation.goBack();
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Accounts" />
            <ScrollView contentContainerStyle={styles.content}>
                {mockAccounts.map(acc => (
                    <TouchableOpacity key={acc.id} style={styles.accountItem} onPress={() => handleSwitch(acc)}>
                        <Image source={{ uri: acc.avatar }} style={styles.accountAvatar} />
                        <Text style={[styles.accountName, user?.username === acc.username && { color: colors.primary }]}>{acc.username}</Text>
                        {user?.username === acc.username && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
                    </TouchableOpacity>
                ))}
                
                <TouchableOpacity style={[styles.accountItem, { marginTop: 16 }]} onPress={() => Alert.alert('Add Account')}>
                    <View style={[styles.accountAvatar, { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }]}>
                        <Ionicons name="add" size={24} color={colors.text} />
                    </View>
                    <Text style={styles.accountName}>Add Account</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.borderLight, backgroundColor: colors.card },
    title: { fontSize: 18, fontWeight: '600', color: colors.text },
    content: { padding: 16 },
    item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
    itemLeft: { flexDirection: 'row', alignItems: 'center' },
    itemRight: { flexDirection: 'row', alignItems: 'center' },
    itemLabel: { fontSize: 16, color: colors.text },
    itemValue: { fontSize: 14, color: colors.textMuted, marginRight: 8 },
    sectionHeader: { fontSize: 14, fontWeight: '600', color: colors.textMuted, marginTop: 24, marginBottom: 8, textTransform: 'uppercase' },
    helperText: { fontSize: 12, color: colors.textMuted, marginBottom: 16 },
    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { color: colors.text },
    chipTextActive: { color: 'white', fontWeight: '600' },
    accountItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.card, borderRadius: 12, marginBottom: 8 },
    accountAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
    accountName: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text }
});
