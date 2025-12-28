import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Modal,
  PanResponder,
  TouchableWithoutFeedback
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { 
  UserPlus, 
  Zap, 
  FileText, 
  MessageCircle, 
  Clock, 
  ShoppingBag, 
  ShoppingCart, 
  BookOpen,
  ScanLine,
  HelpCircle,
  Settings,
  User,
  Bookmark,
  Mail,
  Users,
  Radio,
  MapPin,
  Music,
  Store,
  Wallet
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const SIDEBAR_WIDTH = width * 0.85;

interface SidebarParams {
    visible: boolean;
    onClose: () => void;
}

export default function SidebarMenu({ visible, onClose }: SidebarParams) {
    const navigation = useNavigation<any>();
    const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
    
    useEffect(() => {
        if (visible) {
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: -SIDEBAR_WIDTH,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const handleNavigation = (screen: string, params?: any) => {
        onClose();
        // Add small delay to allow close animation to start
        setTimeout(() => {
             navigation.navigate(screen, params);
        }, 300);
    };

    const MenuItem = ({ icon: Icon, label, screen, params }: { icon: any, label: string, screen: string, params?: any }) => (
        <TouchableOpacity style={styles.menuItem} onPress={() => handleNavigation(screen, params)}>
            <View style={styles.iconContainer}>
                 <Icon size={22} color="white" />
            </View>
            <Text style={styles.menuLabel}>{label}</Text>
        </TouchableOpacity>
    );

    if (!visible) return null;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onClose}
        >
            <View style={styles.overlayContainer}>
                {/* Backdrop - tap to close */}
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.backdrop} />
                </TouchableWithoutFeedback>

                {/* Sidebar */}
                <Animated.View 
                    style={[
                        styles.sidebar, 
                        { transform: [{ translateX: slideAnim }] }
                    ]}
                >
                    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                        <View style={styles.content}>
                            {/* Main Menu Groups */}
                            <View style={styles.menuGroup}>
                                <MenuItem icon={UserPlus} label="Connections" screen="AddFriends" />
                            </View>

                            <View style={styles.menuGroup}>
                                <MenuItem icon={Zap} label="Studio" screen="CreatorDashboard" />
                                <MenuItem icon={Store} label="Seller Center" screen="SellerDashboard" />
                                <MenuItem icon={Radio} label="Stream Now" screen="LiveStream" params={{ isHost: true }} />
                            </View>

                            <View style={styles.menuGroup}>
                                <MenuItem icon={MapPin} label="Explore Local" screen="Local" />
                                <MenuItem icon={Users} label="Communities" screen="Communities" />
                            </View>

                            <View style={styles.menuGroup}>
                                <MenuItem icon={Bookmark} label="Saved" screen="Collections" />
                            </View>

                            <View style={styles.menuGroup}>
                                <MenuItem icon={Store} label="Shop" screen="Shop" />
                                <MenuItem icon={Wallet} label="Wallet" screen="Wallet" />
                                <MenuItem icon={ShoppingBag} label="My Purchases" screen="Orders" />
                                <MenuItem icon={ShoppingCart} label="Shopping Bag" screen="Cart" />
                            </View>
                        </View>

                        {/* Bottom Actions */}
                        <View style={styles.bottomBar}>
                            <TouchableOpacity style={styles.bottomAction} onPress={() => handleNavigation('Scan')}>
                                <View style={styles.bottomIconBubble}>
                                     <ScanLine size={20} color="white" />
                                </View>
                                <Text style={styles.bottomLabel}>Scan</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.bottomAction} onPress={() => handleNavigation('Help')}>
                                 <View style={styles.bottomIconBubble}>
                                     <HelpCircle size={20} color="white" />
                                 </View>
                                <Text style={styles.bottomLabel}>Help Center</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.bottomAction} onPress={() => handleNavigation('Settings')}>
                                 <View style={styles.bottomIconBubble}>
                                     <Settings size={20} color="white" />
                                 </View>
                                <Text style={styles.bottomLabel}>Settings</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.bottomAction} onPress={() => handleNavigation('Profile')}>
                                 <View style={styles.bottomIconBubble}>
                                     <User size={20} color="white" />
                                 </View>
                                <Text style={styles.bottomLabel}>Profile</Text>
                            </TouchableOpacity>
                        </View>

                    </SafeAreaView>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlayContainer: {
        flex: 1,
        // zIndex: 1000, // Modals are top level anyway
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sidebar: {
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: '#1E1E1E', // Dark sidebar background
        position: 'absolute',
        left: 0,
        top: 0,
        borderTopRightRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 5, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    safeArea: {
        flex: 1,
        justifyContent: 'space-between'
    },
    content: {
        padding: 16,
        paddingTop: 20,
        gap: 16
    },
    menuGroup: {
        backgroundColor: '#2A2A2A', // Slightly lighter card bg
        borderRadius: 16,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        // Border separate items if needed, but groups usually adjacent
    },
    iconContainer: {
        width: 30,
        alignItems: 'center',
        marginRight: 12
    },
    menuLabel: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '500'
    },
    bottomBar: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#333',
        marginBottom: 10
    },
    bottomAction: {
        alignItems: 'center',
        gap: 8
    },
    bottomIconBubble: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#333',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    bottomLabel: {
        color: colors.textMuted, // Gray text for bottom labels
        fontSize: 12
    }
});
