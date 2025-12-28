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
    title: '1. Acceptance of Terms',
    content: `By accessing or using LifeShare, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.`
  },
  {
    title: '2. User Accounts',
    content: `• You must be at least 13 years old to use LifeShare
• You are responsible for maintaining the security of your account
• You must provide accurate and complete information
• One person may not maintain more than one account
• You are responsible for all activities under your account`
  },
  {
    title: '3. User Content',
    content: `You retain ownership of content you post. By posting content, you grant LifeShare a non-exclusive, worldwide, royalty-free license to use, display, and distribute your content.

You agree not to post content that:
• Is illegal, harmful, or offensive
• Infringes on intellectual property rights
• Contains spam or misleading information
• Violates others' privacy
• Promotes violence or discrimination`
  },
  {
    title: '4. Prohibited Activities',
    content: `You may not:
• Use the service for illegal purposes
• Harass, bully, or intimidate other users
• Impersonate others or misrepresent your identity
• Attempt to gain unauthorized access
• Use automated systems to access the service
• Interfere with the proper functioning of the service`
  },
  {
    title: '5. Intellectual Property',
    content: `LifeShare and its original content, features, and functionality are owned by LifeShare and are protected by international copyright, trademark, and other intellectual property laws.`
  },
  {
    title: '6. Purchases and Payments',
    content: `• All purchases are final unless otherwise stated
• Prices are in Indian Rupees (₹) unless specified
• You agree to pay all charges at the prices in effect
• We reserve the right to modify prices at any time
• Refunds are subject to our refund policy`
  },
  {
    title: '7. Termination',
    content: `We may terminate or suspend your account at any time, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.`
  },
  {
    title: '8. Disclaimer of Warranties',
    content: `LifeShare is provided "as is" without warranties of any kind. We do not guarantee that the service will be uninterrupted, secure, or error-free.`
  },
  {
    title: '9. Limitation of Liability',
    content: `LifeShare shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service.`
  },
  {
    title: '10. Changes to Terms',
    content: `We reserve the right to modify these terms at any time. We will notify users of significant changes. Continued use after changes constitutes acceptance.`
  },
  {
    title: '11. Contact',
    content: `For questions about these Terms, contact us at:
• Email: legal@lifeshare.app
• Address: 123 App Street, Tech City, TC 12345`
  },
];

export default function TermsScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Terms of Service</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Last updated: December 2024</Text>
        
        <Text style={styles.intro}>
          Welcome to LifeShare! These Terms of Service govern your use of our application and services. Please read them carefully.
        </Text>

        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionContent}>{section.content}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By using LifeShare, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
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
