import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Alert,
    FlatList,
    Share,
    Modal,
    TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { API_URL } from '../config/api';
import { Video, ResizeMode } from 'expo-av';
import { ReelCommentSheet } from '../components/Reels/ReelCommentSheet';

const FeedItem = ({ post, navigation, toggleLike, handleSharePost, onCommentPress, onPressImage, onMorePress }: any) => {
    const [isMuted, setIsMuted] = useState(true);
    const isVideo = (post.videoUrl && post.videoUrl.length > 0) || (post.imageUrl && (post.imageUrl.endsWith('.mp4') || post.imageUrl.endsWith('.mov')));

    return (
        <View style={styles.postCard}>
            {/* Post Header */}
            <View style={styles.postHeader}>
                <Image source={{ uri: post.userAvatar }} style={styles.postAvatar} />
                <View>
                    <Text style={styles.postUsername}>{post.user}</Text>
                    <Text style={styles.postTime}>{post.time}</Text>
                </View>
                <TouchableOpacity style={{ marginLeft: 'auto', padding: 8 }} onPress={() => onMorePress(post)}>
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
                </TouchableOpacity>
            </View>

            {/* Post Content */}
            <Text style={styles.postTitle}>{post.title}</Text>

            {/* Image/Video */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => onPressImage(post)}
            >
                {isVideo ? (
                    <View>
                        <Video
                            source={{ uri: post.videoUrl || post.imageUrl }}
                            style={styles.postImage}
                            resizeMode={ResizeMode.COVER}
                            shouldPlay={true}
                            isLooping
                            isMuted={isMuted}
                        />
                        <TouchableOpacity 
                            style={styles.muteButton} 
                            onPress={() => setIsMuted(!isMuted)}
                        >
                            <Ionicons name={isMuted ? "volume-mute" : "volume-high"} size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                ) : (
                     <Image source={{ uri: post.imageUrl }} style={styles.postImage} />
                )}
            </TouchableOpacity>

            {/* Action Bar */}
            <View style={styles.postActions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => toggleLike(post.id)}>
                    <Ionicons 
                        name={post.liked ? "heart" : "heart-outline"} 
                        size={22} 
                        color={post.liked ? colors.primary : colors.text} 
                    />
                    <Text style={[styles.actionText, post.liked && { color: colors.primary }]}>{post.likes}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => onCommentPress(post)}>
                    <Ionicons name="chatbubble-outline" size={20} color={colors.text} />
                    <Text style={styles.actionText}>{post.comments}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleSharePost(post)}>
                    <Ionicons name="share-social-outline" size={20} color={colors.text} />
                    <Text style={styles.actionText}>Share</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const { width } = Dimensions.get('window');

const INITIAL_POSTS = [
    {
        id: '1',
        imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500',
        title: 'Checking out these summer vibes! What do you think?',
        user: 'fashion_daily',
        userAvatar: 'https://randomuser.me/api/portraits/women/44.jpg',
        time: '2h ago',
        likes: 124,
        comments: 18,
        liked: false
    },
    {
        id: '2',
        imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500',
        title: 'Highlights from the latest Fashion Week show in Paris. Absolutely stunning collection this year.',
        user: 'style_icon',
        userAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        time: '5h ago',
        likes: 856,
        comments: 42,
        liked: false
    },
    {
        id: '3',
        imageUrl: 'https://images.unsplash.com/photo-1529139574466-a302c2d56aee?w=500',
        title: 'Street Style 2024 - simple yet elegant. #ootd',
        user: 'urban_vibes',
        userAvatar: 'https://randomuser.me/api/portraits/women/68.jpg',
        time: '1d ago',
        likes: 45,
        comments: 6,
        liked: false
    },
];

const mockMembers = [
    { id: '1', name: 'Alice Smith', role: 'Admin', avatar: 'https://randomuser.me/api/portraits/women/10.jpg' },
    { id: '2', name: 'John Doe', role: 'Member', avatar: 'https://randomuser.me/api/portraits/men/11.jpg' },
    { id: '3', name: 'Emma Wilson', role: 'Moderator', avatar: 'https://randomuser.me/api/portraits/women/12.jpg' },
    { id: '4', name: 'Michael Brown', role: 'Member', avatar: 'https://randomuser.me/api/portraits/men/13.jpg' },
    { id: '5', name: 'Sarah Davis', role: 'Member', avatar: 'https://randomuser.me/api/portraits/women/14.jpg' },
];

export default function CommunityDetailScreen() {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const params = route.params || {};
    // Normalize params: handle 'community' object OR 'communityId' + 'name'
    const community = params.community || { 
        id: params.communityId, 
        name: params.name,
        // ... any defaults for when just ID is passed
    };
    const [activeTab, setActiveTab] = useState<'Feed' | 'About' | 'Members'>('Feed');
    const [activeCommentPost, setActiveCommentPost] = useState<any | null>(null);
    const [communityData, setCommunityData] = useState<any>(community || {});
    const [isJoined, setIsJoined] = useState(community?.joined || false);
    const [isLoading, setIsLoading] = useState(true);

    // Options Modal State
    const [optionsModalVisible, setOptionsModalVisible] = useState(false);
    const [optionsType, setOptionsType] = useState<'community' | 'post'>('community');
    const [selectedPost, setSelectedPost] = useState<any | null>(null);

    // Initial fallback data if partial
    const item = {
        name: 'Fashion Lovers',
        members: 12500, // Normalized to number
        cover: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500',
        description: 'Share your OOTD and fashion tips. A community for everyone who loves to express themselves through style.',
        ...communityData
    };

    useEffect(() => {
        const fetchCommunity = async () => {
             if (community?.id) {
                 try {
                     // Replace with your actual API URL config
                     const res = await fetch(`${API_URL}/api/communities/${community.id}`);
                     if (res.ok) {
                         const data = await res.json();
                         setCommunityData(data);
                         if (data.joined !== undefined) setIsJoined(!!data.joined);
                     }
                 } catch (e) {
                     console.log("Failed to fetch community details", e);
                 } finally {
                     setIsLoading(false);
                 }
             }
        };
        fetchCommunity();
    }, [community?.id]);

    const handleJoin = async () => {
        // Optimistic update
        const newState = !isJoined;
        setIsJoined(newState);
        
        if (community?.id) {
             try {
                 const endpoint = newState ? 'join' : 'leave';
                 await fetch(`${API_URL}/api/communities/${community.id}/${endpoint}`, { method: 'POST' });
             } catch (e) {
                 // Revert on error
                 setIsJoined(!newState);
                 Alert.alert("Error", "Could not update membership");
                 return;
             }
        }
        
        Alert.alert(newState ? 'Joined Community' : 'Left Community', newState ? `Welcome to ${item.name}!` : `You have left ${item.name}`);
    };

    const [posts, setPosts] = useState(INITIAL_POSTS);

    const handleShareCommunity = async () => {
        try {
            await Share.share({
                message: `Check out the ${item.name} community on LifeShare!`,
                title: `Join ${item.name}`,
            });
        } catch (error) {
            console.log(error);
        }
    };

    const handleSharePost = async (post: any) => {
         try {
            await Share.share({
                message: `Check out this post by ${post.user}: ${post.title}`,
                title: 'Share Post',
            });
        } catch (error) {
            console.log(error);
        }
    };

    const handlePostOptions = (post: any) => {
        setSelectedPost(post);
        setOptionsType('post');
        setOptionsModalVisible(true);
    };

    const toggleLike = (postId: string) => {
        setPosts(currentPosts => 
            currentPosts.map(p => {
                if (p.id === postId) {
                    return {
                        ...p,
                        liked: !p.liked,
                        likes: p.liked ? p.likes - 1 : p.likes + 1
                    };
                }
                return p;
            })
        );
    };

    const handleMenu = () => {
        setOptionsType('community');
        setOptionsModalVisible(true);
    };

    const renderFeed = () => (
        <View style={styles.feedContainer}>
            {posts.map((post) => (
                <FeedItem 
                    key={post.id} 
                    post={post} 
                    navigation={navigation} 
                    toggleLike={toggleLike}
                    handleSharePost={handleSharePost}
                    onCommentPress={setActiveCommentPost}
                    onPressImage={(postItem: any) => {
                        const isVideo = (postItem.videoUrl && postItem.videoUrl.length > 0) || (postItem.imageUrl && (postItem.imageUrl.endsWith('.mp4') || postItem.imageUrl.endsWith('.mov')));
                        
                        if (isVideo) {
                             const videoPosts = posts.filter(p => (p.videoUrl && p.videoUrl.length > 0) || (p.imageUrl && (p.imageUrl.endsWith('.mp4') || p.imageUrl.endsWith('.mov'))));
                             const index = videoPosts.findIndex(p => p.id === postItem.id);
                             navigation.navigate('Reels', {
                                 initialIndex: index !== -1 ? index : 0,
                                 reelsData: videoPosts,
                                 title: item.name
                             });
                        } else {
                            navigation.navigate('PostDetail', {
                                post: postItem,
                                postsList: posts,
                                initialIndex: posts.findIndex(p => p.id === postItem.id),
                                headerTitle: item.name
                            });
                        }
                    }}
                    onMorePress={handlePostOptions}
                />
            ))}
        </View>
    );

    const renderAbout = () => (
        <View style={styles.aboutContainer}>
            <Text style={styles.sectionHeader}>About Us</Text>
            <Text style={styles.aboutText}>{item.description}</Text>

            <Text style={[styles.sectionHeader, { marginTop: 20 }]}>Rules</Text>
            <View style={styles.ruleItem}>
                <Text style={styles.ruleNumber}>1.</Text>
                <Text style={styles.ruleText}>Be respectful to all members.</Text>
            </View>
            <View style={styles.ruleItem}>
                <Text style={styles.ruleNumber}>2.</Text>
                <Text style={styles.ruleText}>No spam or self-promotion.</Text>
            </View>
            <View style={styles.ruleItem}>
                <Text style={styles.ruleNumber}>3.</Text>
                <Text style={styles.ruleText}>Keep content relevant to fashion.</Text>
            </View>
        </View>
    );

    const renderMembers = () => (
        <View style={styles.membersContainer}>
            <Text style={styles.sectionHeader}>Admins & Moderators</Text>
            {mockMembers.filter(m => m.role !== 'Member').map(member => (
                <View key={member.id} style={styles.memberRow}>
                    <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
                    <View>
                        <Text style={styles.memberName}>{member.name}</Text>
                        <Text style={styles.memberRole}>{member.role}</Text>
                    </View>
                </View>
            ))}

            <Text style={[styles.sectionHeader, { marginTop: 20 }]}>Members</Text>
            {mockMembers.filter(m => m.role === 'Member').map(member => (
                <View key={member.id} style={styles.memberRow}>
                    <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
                    <View>
                        <Text style={styles.memberName}>{member.name}</Text>
                        <Text style={styles.memberRole}>{member.role}</Text>
                    </View>
                </View>
            ))}
        </View>
    );

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header Cover */}
                <View style={styles.headerContainer}>
                    <Image source={{ uri: item.cover }} style={styles.coverImage} />
                    <LinearGradient
                        colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.6)']}
                        style={styles.gradientOverlay}
                    >
                        <SafeAreaView style={styles.safeAreaHeader}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                                <Ionicons name="arrow-back" size={24} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuButton} onPress={handleMenu}>
                                <Ionicons name="ellipsis-horizontal" size={24} color="white" />
                            </TouchableOpacity>
                        </SafeAreaView>
                    </LinearGradient>

                    <View style={styles.headerInfo}>
                        <Text style={styles.communityName}>{item.name}</Text>
                        <Text style={styles.memberCount}>{item.members} Members</Text>
                    </View>
                </View>

                {/* Content Body */}
                <View style={styles.body}>
                    {/* Action Bar */}
                    <View style={styles.actionBar}>
                        <TouchableOpacity style={[styles.joinButton, isJoined && styles.joinedButton]} onPress={handleJoin}>
                            <Text style={[styles.joinButtonText, isJoined && styles.joinedButtonText]}>
                                {isJoined ? 'Joined' : 'Join Community'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.inviteButton}>
                            <Ionicons name="share-outline" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        {(['Feed', 'About', 'Members'] as const).map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tab, activeTab === tab && styles.activeTab]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                                {activeTab === tab && <View style={styles.activeIndicator} />}
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Main Content Area */}
                    <View style={styles.contentArea}>
                        {activeTab === 'Feed' && renderFeed()}
                        {activeTab === 'About' && renderAbout()}
                        {activeTab === 'Members' && renderMembers()}
                    </View>
                </View>
            </ScrollView>

            {/* Create Post FAB - Only visible on Feed tab */}
            {activeTab === 'Feed' && (
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => navigation.navigate('Create', { communityId: item.id } as any)}
                >
                    <Ionicons name="add" size={30} color="white" />
                </TouchableOpacity>
            )}

            <ReelCommentSheet
                visible={!!activeCommentPost}
                onClose={() => setActiveCommentPost(null)}
                containerHeight={Dimensions.get('window').height}
                reelId={activeCommentPost?.id}
                description={activeCommentPost?.title} // Use title as description for context
            />

            {/* Options Modal */}
            <Modal
                visible={optionsModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setOptionsModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setOptionsModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <View style={styles.modalHandle} />
                            </View>

                            {optionsType === 'community' && (
                                <>
                                    <TouchableOpacity style={styles.modalOption} onPress={() => {
                                        setOptionsModalVisible(false);
                                        handleShareCommunity();
                                    }}>
                                        <Ionicons name="share-social-outline" size={24} color={colors.text} />
                                        <Text style={styles.modalOptionText}>Share Community</Text>
                                    </TouchableOpacity>
                                    
                                    <View style={styles.divider} />

                                    <TouchableOpacity style={styles.modalOption} onPress={() => {
                                        setOptionsModalVisible(false);
                                        Alert.alert('Reported', 'Thank you for your feedback.');
                                    }}>
                                        <Ionicons name="flag-outline" size={24} color={colors.error || 'red'} />
                                        <Text style={[styles.modalOptionText, { color: colors.error || 'red' }]}>Report Community</Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            {optionsType === 'post' && (
                                <>
                                    <TouchableOpacity style={styles.modalOption} onPress={() => {
                                        setOptionsModalVisible(false);
                                        if (selectedPost) handleSharePost(selectedPost);
                                    }}>
                                        <Ionicons name="share-social-outline" size={24} color={colors.text} />
                                        <Text style={styles.modalOptionText}>Share Post</Text>
                                    </TouchableOpacity>

                                    <View style={styles.divider} />

                                    <TouchableOpacity style={styles.modalOption} onPress={() => {
                                        setOptionsModalVisible(false);
                                        Alert.alert('Reported', 'Thank you for your feedback.');
                                    }}>
                                        <Ionicons name="flag-outline" size={24} color={colors.error || 'red'} />
                                        <Text style={[styles.modalOptionText, { color: colors.error || 'red' }]}>Report Post</Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            <View style={styles.divider} />

                            <TouchableOpacity style={styles.modalOption} onPress={() => setOptionsModalVisible(false)}>
                                <Text style={[styles.modalOptionText, { color: colors.text, marginLeft: 0, textAlign: 'center', width: '100%' }]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerContainer: {
        height: 250,
        width: '100%',
        position: 'relative',
    },
    coverImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    gradientOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    safeAreaHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    menuButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    headerInfo: {
        position: 'absolute',
        bottom: 40, // Increased from 20 to avoid overlap with body
        left: 20,
        right: 20,
        zIndex: 10, // Ensure text is above overlay if needed
    },
    communityName: {
        fontSize: 28,
        fontWeight: '800',
        color: 'white',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 6,
    },
    memberCount: {
        fontSize: 14,
        color: 'white',
        fontWeight: '700',
        marginTop: 4,
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    body: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        backgroundColor: colors.background,
        marginTop: -24, // Overlap effect
        minHeight: 500,
    },
    actionBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    joinButton: {
        flex: 1,
        backgroundColor: colors.primary,
        paddingVertical: 12,
        borderRadius: 25,
        alignItems: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    joinedButton: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        shadowOpacity: 0,
        elevation: 0,
    },
    joinButtonText: {
        color: 'white', // Will need adjustment for joined state if strictly white background
        fontSize: 16,
        fontWeight: '700',
    },
    inviteButton: {
        padding: 12,
        borderRadius: 25,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    tabs: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
        paddingHorizontal: 16,
    },
    tab: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginRight: 8,
        position: 'relative',
    },
    activeTab: {
    },
    tabText: {
        color: colors.textMuted,
        fontWeight: '600',
        fontSize: 15,
    },
    activeTabText: {
        color: colors.text,
        fontWeight: '700',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 12,
        right: 12,
        height: 3,
        backgroundColor: colors.primary,
        borderRadius: 2,
    },
    contentArea: {
        padding: 16,
    },
    // Feed Styles
    feedContainer: {
        gap: 20,
    },
    postCard: {
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.borderLight,
    },
    postHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    postAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 10,
    },
    postUsername: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    postTime: {
        fontSize: 12,
        color: colors.textMuted,
    },
    postTitle: {
        fontSize: 15,
        color: colors.text,
        marginBottom: 12,
        lineHeight: 22,
    },
    muteButton: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        padding: 6,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 18,
    },
    postImage: {
        width: '100%',
        height: 250,
        borderRadius: 8,
        marginBottom: 12,
        resizeMode: 'cover',
    },
    postActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24,
        paddingTop: 4,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    actionText: {
        fontSize: 13,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    // About Styles
    aboutContainer: {
        paddingVertical: 8,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 12,
    },
    aboutText: {
        fontSize: 15,
        color: colors.textSecondary,
        lineHeight: 24,
    },
    ruleItem: {
        flexDirection: 'row',
        marginBottom: 8,
        alignItems: 'flex-start',
    },
    ruleNumber: {
        width: 24,
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.primary,
    },
    ruleText: {
        flex: 1,
        fontSize: 15,
        color: colors.text,
    },
    // Members Styles
    membersContainer: {
        paddingVertical: 8,
    },
    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: colors.surface,
        padding: 8,
        borderRadius: 12,
    },
    memberAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 12,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    memberRole: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '500',
    },
    joinedButtonText: {
        color: colors.textSecondary,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.card,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: 40,
    },
    modalHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    modalHandle: {
        width: 40,
        height: 5,
        borderRadius: 2.5,
        backgroundColor: colors.border,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
    },
    modalOptionText: {
        fontSize: 16,
        color: colors.text,
        marginLeft: 15,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: colors.borderLight,
        marginVertical: 10,
    },
});
