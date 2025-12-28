import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

const sections = [
  {
    title: 'Information We Collect',
    content: `We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support.

This includes:
• Account information (name, email, username)
• Profile information (bio, profile picture)
• Content you create (posts, comments, messages)
• Transaction information (purchases, payment details)
• Device information (IP address, device type, OS)`
  },
  {
    title: 'How We Use Your Information',
    content: `We use the information we collect to:
• Provide, maintain, and improve our services
• Process transactions and send related information
• Send you technical notices and support messages
• Respond to your comments and questions
• Personalize your experience and content
• Monitor and analyze trends and usage`
  },
  {
    title: 'Information Sharing',
    content: `We do not sell your personal information. We may share information:
• With your consent
• With service providers who assist our operations
• To comply with legal obligations
• To protect rights and safety
• In connection with a merger or acquisition`
  },
  {
    title: 'Data Security',
    content: `We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.`
  },
  {
    title: 'Your Rights',
    content: `You have the right to:
• Access your personal data
• Correct inaccurate data
• Delete your account and data
• Export your data
• Opt-out of marketing communications
• Withdraw consent at any time`
  },
  {
    title: 'Cookies and Tracking',
    content: `We use cookies and similar technologies to collect information about your browsing activities. You can control cookies through your browser settings.`
  },
  {
    title: 'Children\'s Privacy',
    content: `Our services are not intended for children under 13. We do not knowingly collect personal information from children under 13.`
  },
  {
    title: 'Contact Us',
    content: `If you have questions about this Privacy Policy, please contact us at:
• Email: privacy@lifeshare.app
• Address: 123 App Street, Tech City, TC 12345`
  },
];

export default function PrivacyPolicyScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Privacy Policy</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Last updated: December 2024</Text>
        
        <Text style={styles.intro}>
          At LifeShare, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
        </Text>

        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionContent}>{section.content}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By using LifeShare, you agree to the collection and use of information in accordance with this policy.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  lastUpdated: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 16,
  },
  intro: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  footer: {
    paddingVertical: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 16,
  },
  footerText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
