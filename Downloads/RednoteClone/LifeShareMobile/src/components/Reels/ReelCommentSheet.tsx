import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    FlatList,
    Image,
    TouchableOpacity,
    Animated,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    PanResponder,
    ScrollView,
    Keyboard,
    LayoutChangeEvent,
    useWindowDimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    X, Heart, Send, Smile, AtSign, ImageIcon, Mic, Camera, FileText, MapPin, ShoppingBag,
    Keyboard as KeyboardIcon, Plus, Image as LucideImage, Gift, Minimize2, Maximize2
} from 'lucide-react-native';
import { colors } from '../../theme/colors';
import EmojiPicker from '../EmojiPicker';
import GoodsPickerModal from '../GoodsPickerModal';
import GiftPickerModal from '../GiftPickerModal';
import MentionPickerModal from '../MentionPickerModal';
import CameraModal from '../CameraModal';
import LocationPickerModal from '../LocationPickerModal';
import * as ImagePicker from 'expo-image-picker';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const MOCK_COMMENTS = [
    { id: '1', user: 'alice_w', avatar: 'https://i.pravatar.cc/150?u=1', text: 'This is amazing! 🔥', time: '2m', likes: 24 },
    { id: '2', user: 'bob_builder', avatar: 'https://i.pravatar.cc/150?u=2', text: 'Love the energy', time: '5m', likes: 12 },
    { id: '3', user: 'charlie_d', avatar: 'https://i.pravatar.cc/150?u=3', text: 'Where is this?', time: '1h', likes: 5 },
    { id: '4', user: 'diana_p', avatar: 'https://i.pravatar.cc/150?u=4', text: 'Song name??', time: '2h', likes: 8 },
];

const MOCK_GOODS = [
    { id: 'g1', name: 'Summer Vibes Dress', price: '$29.99', image: 'https://picsum.photos/200' },
    { id: 'g2', name: 'Vintage Camera', price: '$150.00', image: 'https://picsum.photos/201' },
    { id: 'g3', name: 'Cool Sunglasses', price: '$15.00', image: 'https://picsum.photos/202' },
];

const MOCK_NOTES = [
    { id: 'n1', title: 'My Bali Trip 🌴', date: '2 days ago' },
    { id: 'n2', title: 'Best Pasta Recipe 🍝', date: '1 week ago' },
];

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../../services/api';
import { translateText } from '../../services/translationService';

interface TaggedUser {
    id: string;
    username: string;
    avatar?: string;
}

interface ReelCommentSheetProps {
    visible: boolean;
    onClose: () => void;
    containerHeight: number;
    reelId: string | null;
    initialFocus?: boolean;
    // Instagram-style description header
    description?: string;
    taggedUsers?: TaggedUser[];
    user?: {
        id?: string;
        username: string;
        avatar: string;
    };
    onUserPress?: (userId: string) => void;
    onHashtagPress?: (hashtag: string) => void;
    playbackSpeed?: number;
    onToggleSpeed?: () => void;
}

export const ReelCommentSheet = ({ 
    visible, 
    onClose, 
    containerHeight, 
    reelId, 
    initialFocus,
    description,
    taggedUsers,
    user,
    onUserPress,
    onHashtagPress,
    playbackSpeed = 1.0,
    onToggleSpeed
}: ReelCommentSheetProps) => {
    const [comments, setComments] = useState<any[]>([]);
    const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
    const [newComment, setNewComment] = useState('');
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [selectedComment, setSelectedComment] = useState<any | null>(null);
    const [replyingTo, setReplyingTo] = useState<any | null>(null);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [translatingIds, setTranslatingIds] = useState<Record<string, boolean>>({});

    const QUICK_EMOJIS = ['❤️', '🙌', '🔥', '😂', '😍', '✨', '👏', '💯'];

    const queryClient = useQueryClient();
    const insets = useSafeAreaInsets();
    
    // Parse description for @mentions and #hashtags
    const renderDescription = (text: string) => {
        if (!text) return null;
        
        const parts = text.split(/(@\w+|#\w+)/g);
        return parts.map((part, index) => {
            if (part.startsWith('@')) {
                return (
                    <Text 
                        key={index} 
                        style={styles.mentionText}
                        onPress={() => {
                            const username = part.slice(1);
                            onUserPress?.(username);
                        }}
                    >
                        {part}
                    </Text>
                );
            } else if (part.startsWith('#')) {
                return (
                    <Text 
                        key={index} 
                        style={styles.hashtagText}
                        onPress={() => {
                            const hashtag = part.slice(1);
                            onHashtagPress?.(hashtag);
                        }}
                    >
                        {part}
                    </Text>
                );
            }
            return <Text key={index} style={styles.descriptionText}>{part}</Text>;
        });
    };

    const { data: serverComments, isLoading: isLoadingComments } = useQuery({
        queryKey: ['comments', reelId],
        queryFn: () => postsApi.getComments(reelId!),
        enabled: !!reelId && visible,
    });

    const createCommentMutation = useMutation({
        mutationFn: (content: string) => postsApi.addComment(reelId!, content) as Promise<any>,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments', reelId] });
            setNewComment('');
        },
    });

    useEffect(() => {
        if (serverComments && Array.isArray(serverComments)) { // Ensure it's an array
            // Map backend comments to UI structure
            // Assuming backend returns: { id, content, author: { username, avatar }, createdAt, likesCount }
            // Adjust based on actual API response type checking if possible, or defaulting
            const mapped = serverComments.map((c: any) => ({
                id: c.id,
                user: c.author?.username || 'user',
                avatar: c.author?.avatar || 'https://via.placeholder.com/50',
                text: c.content,
                time: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Just now', 
                likes: c.likesCount || 0,
                isLiked: false,
                isTranslated: false,
                translatedText: 'This is a mock translation of the comment.',
                replies: c.replies?.map((r: any) => ({
                    id: r.id,
                    user: r.author?.username || 'user',
                    avatar: r.author?.avatar || 'https://via.placeholder.com/50',
                    text: r.content,
                    time: 'Just now',
                    likes: 0,
                    isLiked: false,
                    isTranslated: false,
                    translatedText: 'This is a mock translation of the reply.'
                })) || []
            }));
            setComments(mapped);
        } else if (visible) {
            // Initial mock data for testing translation and replies
            setComments([
                {
                    id: 'test-1',
                    user: 'rahul_99',
                    avatar: 'https://i.pravatar.cc/150?u=rahul',
                    text: 'Bhai kya video hai! Mast vibe hai.',
                    time: '2m',
                    likes: 124,
                    isLiked: false,
                    replies: [
                        {
                            id: 'test-1-r1',
                            user: 'sneha_v',
                            avatar: 'https://i.pravatar.cc/150?u=sneha',
                            text: 'Sahi baat hai yaar!',
                            time: '1m',
                            likes: 12,
                            isLiked: false
                        }
                    ]
                },
                {
                    id: 'test-2',
                    user: 'traveler_vlog',
                    avatar: 'https://i.pravatar.cc/150?u=travel',
                    text: 'Where is this location? Bohot acha lag raha hai.',
                    time: '1h',
                    likes: 45,
                    isLiked: false,
                    replies: []
                }
            ]);
        }
    }, [serverComments, visible]);

    // UI State

    // UI State
    const [inputFocused, setInputFocused] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showPlusMenu, setShowPlusMenu] = useState(false);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

    // Attachments
    const [attachedMedia, setAttachedMedia] = useState<any>(null);
    const [showGoodsPickerModal, setShowGoodsPickerModal] = useState(false);
    const [showGiftPickerModal, setShowGiftPickerModal] = useState(false);
    const [showMentionPickerModal, setShowMentionPickerModal] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [pickerType, setPickerType] = useState<string | null>(null);

    // Refs
    const inputRef = useRef<TextInput>(null);
    const sheetHeight = useRef(new Animated.Value(0)).current;
    const lastHeight = useRef(0);
    const skipBlurCheck = useRef(false);

    const { height: windowHeight } = useWindowDimensions();
    const activeHeight = containerHeight || windowHeight;
    const TARGET_HEIGHT = activeHeight * 0.60;
    const EXPANDED_HEIGHT = activeHeight * 0.95;

    // Interpolate header padding based on sheet height to avoid status bar overlap
    const headerPaddingTop = sheetHeight.interpolate({
        inputRange: [TARGET_HEIGHT, EXPANDED_HEIGHT],
        outputRange: [20, Math.max(insets.top + 10, 30)],
        extrapolate: 'clamp'
    });

    // Interpolate title opacity/scale slightly if needed, but centering is main goal
    const headerBorderOpacity = sheetHeight.interpolate({
        inputRange: [activeHeight * 0.85, EXPANDED_HEIGHT],
        outputRange: [0, 1],
        extrapolate: 'clamp'
    });

    // Track keyboard visibility
    useEffect(() => {
        const keyboardWillShow = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            () => setIsKeyboardVisible(true)
        );
        const keyboardWillHide = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => setIsKeyboardVisible(false)
        );

        return () => {
            keyboardWillShow.remove();
            keyboardWillHide.remove();
        };
    }, []);

    useEffect(() => {
        if (visible) {
            // Set initial focus state based on how it was opened
            setInputFocused(!!initialFocus);

            Animated.spring(sheetHeight, {
                toValue: TARGET_HEIGHT,
                useNativeDriver: false,
                tension: 65,
                friction: 11
            }).start();
        } else {
            sheetHeight.setValue(0);
            // Reset states when closed
            setNewComment('');
            setAttachedMedia(null);
            setInputFocused(false);
            setShowPlusMenu(false);
            setShowEmojiPicker(false);
            Keyboard.dismiss();
        }
    }, [visible, activeHeight, initialFocus]);

    // Handle Input/Keyboard State changes - ensure we stay at 60%
    useEffect(() => {
        if (!visible) return;

        Animated.spring(sheetHeight, {
            toValue: TARGET_HEIGHT,
            useNativeDriver: false,
            tension: 65,
            friction: 11
        }).start();
    }, [showEmojiPicker, showPlusMenu, inputFocused, visible, activeHeight]);


    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 10,
            onPanResponderGrant: () => {
                lastHeight.current = (sheetHeight as any)._value;
            },
            onPanResponderMove: (_, gestureState) => {
                // dy is negative when scrolling up (increasing height)
                let newHeight = lastHeight.current - gestureState.dy;

                // Limit height - don't let it go beyond expanded height or below 30%
                if (newHeight > EXPANDED_HEIGHT) newHeight = EXPANDED_HEIGHT;
                if (newHeight < activeHeight * 0.3) newHeight = activeHeight * 0.3;

                sheetHeight.setValue(newHeight);
            },
            onPanResponderRelease: (_, gestureState) => {
                const currentHeight = (sheetHeight as any)._value;
                const velocity = gestureState.vy;

                // If moving fast upwards
                if (velocity < -0.5) {
                    Animated.spring(sheetHeight, {
                        toValue: EXPANDED_HEIGHT,
                        useNativeDriver: false,
                        tension: 65,
                        friction: 11
                    }).start();
                } 
                // If moving fast downwards
                else if (velocity > 0.5) {
                    if (currentHeight < TARGET_HEIGHT + 50) {
                        onClose();
                    } else {
                        Animated.spring(sheetHeight, {
                            toValue: TARGET_HEIGHT,
                            useNativeDriver: false,
                            tension: 65,
                            friction: 11
                        }).start();
                    }
                }
                // Snap based on position if moving slowly
                else {
                    if (currentHeight > (TARGET_HEIGHT + EXPANDED_HEIGHT) / 2) {
                        Animated.spring(sheetHeight, {
                            toValue: EXPANDED_HEIGHT,
                            useNativeDriver: false,
                            tension: 65,
                            friction: 11
                        }).start();
                    } else if (currentHeight > activeHeight * 0.45) {
                        Animated.spring(sheetHeight, {
                            toValue: TARGET_HEIGHT,
                            useNativeDriver: false,
                            tension: 65,
                            friction: 11
                        }).start();
                    } else {
                        onClose();
                    }
                }
            }
        })
    ).current;

    const toggleTranslate = async (commentId: string) => {
        // Find the comment in the nested structure
        const findComment = (list: any[]): any | null => {
            for (const c of list) {
                if (c.id === commentId) return c;
                if (c.replies) {
                    const found = findComment(c.replies);
                    if (found) return found;
                }
            }
            return null;
        };

        const target = findComment(comments);
        if (!target) return;

        // If already translated, just toggle back
        if (target.isTranslated) {
            updateComment(commentId, { isTranslated: false });
            return;
        }

        // Set loading
        setTranslatingIds(prev => ({ ...prev, [commentId]: true }));

        try {
            const translated = await translateText(target.text);
            updateComment(commentId, { 
                isTranslated: true, 
                translatedText: translated 
            });
        } catch (error) {
            console.error('Translation failed:', error);
        } finally {
            setTranslatingIds(prev => ({ ...prev, [commentId]: false }));
        }
    };

    const updateComment = (commentId: string, updates: Partial<any>) => {
        const updateNested = (list: any[]): any[] => {
            return list.map(c => {
                if (c.id === commentId) {
                    return { ...c, ...updates };
                }
                if (c.replies && c.replies.length > 0) {
                    return { ...c, replies: updateNested(c.replies) };
                }
                return c;
            });
        };
        setComments(prev => updateNested(prev));
    };

    const handlePostComment = () => {
        if (newComment.trim().length === 0 && !attachedMedia) return;

        if (editingCommentId) {
            // Edit logic
            setComments(prev => prev.map(c =>
                c.id === editingCommentId
                    ? { ...c, text: newComment }
                    : c
            ));
            setEditingCommentId(null);
        } else {
            // Optimistic update
            const newCommentObj = {
                id: Date.now().toString(),
                user: 'You',
                avatar: 'https://via.placeholder.com/50',
                text: newComment,
                time: 'Just now',
                likes: 0,
                isLiked: false,
                isTranslated: false,
                translatedText: `Translated: ${newComment}`,
                replies: [],
                replyingTo: replyingTo?.user
            };

            if (replyingTo) {
                // If it's a reply, add it to the parent's replies array
                setComments(prev => prev.map(c => {
                    if (c.id === replyingTo.id) {
                        return {
                            ...c,
                            replies: [...(c.replies || []), newCommentObj]
                        };
                    }
                    return c;
                }));
                // Auto-expand replies when replying
                setExpandedReplies(prev => ({ ...prev, [replyingTo.id]: true }));
            } else {
                setComments([newCommentObj, ...comments]);
            }

            // Backend Mutation
            if (reelId) {
                createCommentMutation.mutate(newComment);
            }
        }

        setNewComment('');
        setAttachedMedia(null);
        setReplyingTo(null);
        setInputFocused(false);
        setShowPlusMenu(false);
        setShowEmojiPicker(false);
        Keyboard.dismiss();
    };

    const handleReply = (comment: any) => {
        setReplyingTo(comment);
        setInputFocused(true);
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const toggleLike = (commentId: string) => {
        const updateNested = (list: any[]): any[] => {
            return list.map(c => {
                if (c.id === commentId) {
                    const isNowLiked = !c.isLiked;
                    return {
                        ...c,
                        isLiked: isNowLiked,
                        likes: isNowLiked ? c.likes + 1 : c.likes - 1
                    };
                }
                if (c.replies && c.replies.length > 0) {
                    return { ...c, replies: updateNested(c.replies) };
                }
                return c;
            });
        };
        setComments(prev => updateNested(prev));
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert('Sorry, we need camera roll permissions to make this work!');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setAttachedMedia({ type: 'image', value: result.assets[0].uri });
            setInputFocused(true);
        }
    };

    const handleMentionSelect = (user: { username: string }) => {
        setNewComment(prev => {
            const lastAtIndex = prev.lastIndexOf('@');
            if (lastAtIndex !== -1) {
                return prev.substring(0, lastAtIndex) + '@' + user.username + ' ';
            }
            return prev + '@' + user.username + ' ';
        });
        setShowMentionPickerModal(false);
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    // Handle emoji button press - dismiss keyboard first, then show picker
    const handleEmojiPress = () => {
        skipBlurCheck.current = true;
        
        if (showEmojiPicker) {
            // Already showing emoji picker, hide it and show keyboard
            setShowEmojiPicker(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            // Dismiss keyboard first, then show emoji picker after keyboard is hidden
            Keyboard.dismiss();
            setShowPlusMenu(false);
            // Wait for keyboard to dismiss before showing emoji picker
            setTimeout(() => {
                setShowEmojiPicker(true);
            }, Platform.OS === 'ios' ? 100 : 150);
        }
    };

    // Handle plus menu press - dismiss keyboard first, then show menu
    const handlePlusMenuPress = () => {
        skipBlurCheck.current = true;
        
        if (showPlusMenu) {
            // Already showing plus menu, hide it and show keyboard
            setShowPlusMenu(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            // Dismiss keyboard first, then show plus menu
            Keyboard.dismiss();
            setShowEmojiPicker(false);
            setTimeout(() => {
                setShowPlusMenu(true);
            }, Platform.OS === 'ios' ? 100 : 150);
        }
    };

    const renderCommentItem = (item: any, isReply = false) => (
        <View key={item.id} style={[
            styles.commentItem,
            isReply && styles.replyItem,
            editingCommentId === item.id && { backgroundColor: 'rgba(255,43,85,0.1)' }
        ]}>
            {/* Thread Line for Replies */}
            {isReply && <View style={styles.threadLine} />}
            
            <Image source={{ uri: item.avatar }} style={isReply ? styles.replyAvatar : styles.commentAvatar} />
            <View style={styles.commentContent}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.commentUser}>{item.user}</Text>
                    <Text style={styles.commentTime}>
                        {item.time}
                        {item.isTranslated && <Text style={styles.translatedTag}> (Translated)</Text>}
                    </Text>
                </View>
                
                {item.replyingTo && !isReply && (
                    <Text style={styles.replyingToIndicator}>
                        Replying to <Text style={{ color: colors.primary }}>@{item.replyingTo}</Text>
                    </Text>
                )}

                <Text style={styles.commentText}>
                    {item.isTranslated ? item.translatedText : item.text}
                </Text>
                
                <View style={styles.commentActions}>
                    <TouchableOpacity onPress={() => handleReply(item)}>
                        <Text style={styles.actionText}>Reply</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => toggleTranslate(item.id)}
                        disabled={translatingIds[item.id]}
                    >
                        <Text style={[styles.actionText, translatingIds[item.id] && { opacity: 0.5 }]}>
                            {translatingIds[item.id] ? 'Translating...' : (item.isTranslated ? 'See Original' : 'Translate')}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Nested Replies Rendering */}
                {!isReply && item.replies && item.replies.length > 0 && (
                    <View style={styles.repliesContainer}>
                        {!expandedReplies[item.id] ? (
                            <TouchableOpacity 
                                style={styles.viewRepliesButton}
                                onPress={() => setExpandedReplies(prev => ({ ...prev, [item.id]: true }))}
                            >
                                <View style={styles.viewRepliesLine} />
                                <Text style={styles.viewRepliesText}>
                                    View {item.replies.length} {item.replies.length === 1 ? 'reply' : 'replies'}
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <View>
                                {item.replies.map((reply: any) => renderCommentItem(reply, true))}
                                <TouchableOpacity 
                                    style={styles.hideRepliesButton}
                                    onPress={() => setExpandedReplies(prev => ({ ...prev, [item.id]: false }))}
                                >
                                    <View style={styles.viewRepliesLine} />
                                    <Text style={styles.viewRepliesText}>Hide replies</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                )}
            </View>
            <TouchableOpacity 
                style={styles.commentLike}
                onPress={() => toggleLike(item.id)}
            >
                <Heart 
                    size={isReply ? 12 : 14} 
                    color={item.isLiked ? colors.primary : colors.textMuted} 
                    fill={item.isLiked ? colors.primary : 'transparent'}
                />
                <Text style={[
                    styles.commentLikeCount,
                    item.isLiked && { color: colors.primary }
                ]}>
                    {item.likes}
                </Text>
            </TouchableOpacity>
        </View>
    );

    if (!visible) return null;

    return (
        <>
            <Animated.View
                style={[
                    styles.commentSheet, 
                    { 
                        height: sheetHeight,
                        maxHeight: EXPANDED_HEIGHT
                    }
                ]}
            >
                <View style={{ flex: 1 }}>
                    <View {...panResponder.panHandlers}>
                        <View style={styles.dragHandle} />
                        <Animated.View style={[
                            styles.commentsHeader, 
                            { 
                                paddingTop: headerPaddingTop,
                                borderBottomColor: headerBorderOpacity.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ['transparent', '#262626']
                                })
                            }
                        ]}>
                            <View style={{ width: 44 }} />
                            <Text style={styles.commentsTitle}>{comments.length} Comments</Text>
                            
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                    <X size={24} color="white" />
                                </TouchableOpacity>
                            </View>
                        </Animated.View>
                        {(description || (taggedUsers && taggedUsers.length > 0)) && (
                            <View style={styles.descriptionHeader}>
                                {user && (
                                    <TouchableOpacity 
                                        style={styles.descriptionUserRow}
                                        onPress={() => onUserPress?.(user.id || user.username)}
                                        activeOpacity={0.7}
                                    >
                                        <Image source={{ uri: user.avatar }} style={styles.descriptionAvatar} />
                                        <Text style={styles.descriptionUsername}>{user.username}</Text>
                                    </TouchableOpacity>
                                )}
                                {description && (
                                    <TouchableOpacity 
                                        onPress={() => setShowFullDescription(!showFullDescription)}
                                        activeOpacity={0.8}
                                    >
                                        <Text 
                                            style={styles.descriptionContainer}
                                            numberOfLines={showFullDescription ? undefined : 2}
                                        >
                                            {renderDescription(description)}
                                        </Text>
                                        {description.length > 100 && !showFullDescription && (
                                            <Text style={styles.seeMoreText}>more</Text>
                                        )}
                                    </TouchableOpacity>
                                )}
                                {taggedUsers && taggedUsers.length > 0 && (
                                    <View style={styles.taggedUsersContainer}>
                                        <Text style={styles.taggedLabel}>with </Text>
                                        <ScrollView 
                                            horizontal 
                                            showsHorizontalScrollIndicator={false}
                                            style={styles.taggedUsersScroll}
                                        >
                                            {taggedUsers.map((taggedUser, index) => (
                                                <TouchableOpacity
                                                    key={taggedUser.id}
                                                    onPress={() => onUserPress?.(taggedUser.id)}
                                                    activeOpacity={0.7}
                                                >
                                                    <Text style={styles.taggedUsername}>
                                                        @{taggedUser.username}{index < taggedUsers.length - 1 ? ', ' : ''}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                )}
                            </View>
                        )}
                    </View>
                    <FlatList
                        data={comments}
                        keyExtractor={item => item.id}
                        showsVerticalScrollIndicator={false}
                        style={styles.commentsList}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        keyboardShouldPersistTaps="always"
                        renderItem={({ item }) => renderCommentItem(item)}
                    />

                    {inputFocused && (
                        <TouchableWithoutFeedback onPress={() => {
                            setInputFocused(false);
                            setShowEmojiPicker(false);
                            setShowPlusMenu(false);
                            setReplyingTo(null);
                            Keyboard.dismiss();
                        }}>
                            <View style={StyleSheet.absoluteFillObject} />
                        </TouchableWithoutFeedback>
                    )}
                </View>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ zIndex: 999 }}
                >
                    {inputFocused ? (
                        // EXPANDED COMPOSE VIEW
                        <View style={styles.expandedInputContainer}>
                            <View style={styles.inputAreaWrapper}>
                                {replyingTo && (
                                    <View style={styles.inlineReplyTag}>
                                        <Text style={styles.inlineReplyText}>@{replyingTo.user}</Text>
                                        <TouchableOpacity onPress={() => setReplyingTo(null)} style={styles.removeReplyTag}>
                                            <X size={12} color="#888" />
                                        </TouchableOpacity>
                                    </View>
                                )}

                                {attachedMedia && (
                                    <View style={styles.inlineAttachmentPreview}>
                                        <View style={styles.attachmentContent}>
                                                {attachedMedia.type === 'image' && (
                                                    <Image source={{ uri: attachedMedia.value }} style={{ width: 40, height: 40, borderRadius: 4, marginRight: 8 }} />
                                                )}
                                                {attachedMedia.type === 'location' && (
                                                    <View style={styles.previewChip}>
                                                        <MapPin size={12} color="white" style={{ marginRight: 4 }} />
                                                        <Text style={styles.previewTextSmall} numberOfLines={1}>{attachedMedia.value}</Text>
                                                    </View>
                                                )}
                                              {attachedMedia.type === 'gift' && (
                                                  <View style={[styles.previewChip, { backgroundColor: colors.primary }]}>
                                                      <Text style={{ fontSize: 14, marginRight: 6 }}>{attachedMedia.value.emoji}</Text>
                                                      <Text style={styles.previewTextSmall}>{attachedMedia.value.name}</Text>
                                                  </View>
                                              )}
                                              {attachedMedia.type === 'goods' && (
                                                  <View style={[styles.previewChip, { backgroundColor: '#333', borderWidth: 1, borderColor: '#444' }]}>
                                                      <ShoppingBag size={12} color="white" style={{ marginRight: 4 }} />
                                                      <Text style={styles.previewTextSmall} numberOfLines={1}>{attachedMedia.value.name}</Text>
                                                  </View>
                                              )}
                                              {['location', 'gift', 'goods'].indexOf(attachedMedia.type) === -1 && (
                                                  <Text style={styles.previewTextSmall}>Attachment</Text>
                                              )}
                                          </View>
                                        <TouchableOpacity onPress={() => setAttachedMedia(null)} style={styles.removeAttachmentInline}>
                                            <X size={14} color="#888" />
                                        </TouchableOpacity>
                                    </View>
                                )}

                                    <TextInput
                                        ref={inputRef}
                                        style={styles.expandedInput}
                                        placeholder={replyingTo ? "" : "Say something..."}
                                        placeholderTextColor="#666"
                                        value={newComment}
                                        onChangeText={(text) => {
                                            setNewComment(text);
                                            if (text.endsWith('@')) {
                                                setShowMentionPickerModal(true);
                                            }
                                        }}
                                        multiline
                                        autoFocus={initialFocus && !showEmojiPicker && !showPlusMenu}
                                    onFocus={() => {
                                        skipBlurCheck.current = false;
                                        // Hide emoji picker and plus menu when keyboard opens
                                        setShowEmojiPicker(false);
                                        setShowPlusMenu(false);
                                    }}
                                    onBlur={() => {
                                        if (!skipBlurCheck.current && newComment.length === 0 && !attachedMedia && !showEmojiPicker && !showPlusMenu && !replyingTo) {
                                            setInputFocused(false);
                                        }
                                    }}
                                />
                            </View>

                            {/* Quick Emojis - Hide when picker/menu is open */}
                            {!showEmojiPicker && !showPlusMenu && (
                                <View style={styles.quickEmojiContainer}>
                                    {QUICK_EMOJIS.map(emoji => (
                                        <TouchableOpacity 
                                            key={emoji} 
                                            style={styles.quickEmojiButton}
                                            onPress={() => setNewComment(prev => prev + emoji)}
                                        >
                                            <Text style={styles.quickEmojiText}>{emoji}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            <View style={styles.expandedToolbar}>
                                <View style={styles.expandedIcons}>
                                    <TouchableOpacity 
                                        style={styles.toolbarIcon}
                                        onPress={() => setShowMentionPickerModal(true)}
                                    >
                                        <AtSign size={24} color={showMentionPickerModal ? colors.primary : "#CCCCCC"} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.toolbarIcon}
                                        onPress={handleEmojiPress}
                                    >
                                        <Smile size={24} color={showEmojiPicker ? colors.primary : "#CCCCCC"} />
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity 
                                        style={styles.toolbarIcon}
                                        onPress={pickImage}
                                    >
                                        <LucideImage size={24} color={attachedMedia?.type === 'image' ? colors.primary : "#CCCCCC"} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.toolbarIcon}
                                        onPress={onToggleSpeed}
                                    >
                                        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>{playbackSpeed}x</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.toolbarIcon}
                                        onPress={onClose}
                                    >
                                        <Minimize2 size={24} color="white" />
                                    </TouchableOpacity>
                                </View>

                                <TouchableOpacity
                                    style={[styles.expandedSendButton, { opacity: (newComment.length > 0 || attachedMedia) ? 1 : 0.5 }]}
                                    onPress={handlePostComment}
                                    disabled={newComment.length === 0 && !attachedMedia}
                                >
                                    <Text style={styles.expandedSendText}>Send</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Show emoji picker OR plus menu OR nothing (with safe area) */}
                            {showPlusMenu ? (
                                <View style={[styles.plusMenuContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                                    <TouchableOpacity style={styles.plusMenuItem} onPress={() => { setShowCameraModal(true); }}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <Camera size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Camera</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.plusMenuItem} onPress={() => {
                                        setShowLocationModal(true);
                                    }}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <MapPin size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Location</Text>
                                    </TouchableOpacity>
                                      <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowGoodsPickerModal(true)}>
                                          <View style={styles.plusMenuIconContainer}>
                                              <ShoppingBag size={28} color="white" />
                                          </View>
                                          <Text style={styles.plusMenuText}>Goods</Text>
                                      </TouchableOpacity>
                                        <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowGiftPickerModal(true)}>
                                            <View style={styles.plusMenuIconContainer}>
                                                <Gift size={28} color="white" />
                                            </View>
                                            <Text style={styles.plusMenuText}>Gift</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.plusMenuItem} onPress={pickImage}>
                                            <View style={styles.plusMenuIconContainer}>
                                                <LucideImage size={28} color="white" />
                                            </View>
                                            <Text style={styles.plusMenuText}>Image</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowMentionPickerModal(true)}>
                                            <View style={styles.plusMenuIconContainer}>
                                                <AtSign size={28} color="white" />
                                            </View>
                                            <Text style={styles.plusMenuText}>Mention</Text>
                                        </TouchableOpacity>
                                    </View>
                            ) : showEmojiPicker ? (
                                <View style={{ paddingBottom: Math.max(insets.bottom, 20) }}>
                                    <EmojiPicker onSelect={(emoji) => setNewComment(prev => prev + emoji)} />
                                </View>
                            ) : !isKeyboardVisible ? (
                                // Only show safe area spacer when keyboard is NOT visible
                                <View style={{ height: Math.max(insets.bottom, 16) }} />
                            ) : null}
                        </View>
                    ) : (
                        // COMPACT PILL VIEW
                        <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
                            <TouchableWithoutFeedback onPress={() => {
                                setInputFocused(true);
                            }}>
                                <View style={styles.inputWrapper}>
                                    <TextInput
                                        style={styles.inputField}
                                        placeholder="Say something..."
                                        placeholderTextColor={colors.textMuted}
                                        value={newComment}
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                    <View style={styles.inputIconsRow}>
                                        <Text style={styles.atSymbolIcon}>@</Text>
                                        <Smile size={20} color={colors.textMuted} style={styles.inputIcon} />
                                        <ImageIcon size={20} color={colors.textMuted} style={styles.inputIcon} />
                                    </View>
                                </View>
                            </TouchableWithoutFeedback>
                        </View>
                    )}
                </KeyboardAvoidingView>
            </Animated.View>

            {/* Modals */}
            <GoodsPickerModal
                visible={showGoodsPickerModal}
                onClose={() => setShowGoodsPickerModal(false)}
                onSelect={(item) => {
                    setAttachedMedia({ type: 'goods', value: item });
                    setShowGoodsPickerModal(false);
                    setInputFocused(true);
                }}
            />
            <GiftPickerModal
                visible={showGiftPickerModal}
                onClose={() => setShowGiftPickerModal(false)}
                onSelect={(gift) => {
                    setAttachedMedia({ type: 'gift', value: gift });
                    setShowGiftPickerModal(false);
                    setInputFocused(true);
                }}
            />
            <CameraModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onCapture={(uri, type) => {
                    setAttachedMedia({ type, value: uri });
                    setShowCameraModal(false);
                    setInputFocused(true);
                    }}
                />

                <LocationPickerModal
                    visible={showLocationModal}
                    onClose={() => setShowLocationModal(false)}
                    onSelect={(location) => {
                        setAttachedMedia({ type: 'location', value: location });
                        setShowPlusMenu(false);
                        setInputFocused(true);
                    }}
                />

                <MentionPickerModal
                    visible={showMentionPickerModal}
                    onClose={() => setShowMentionPickerModal(false)}
                    onSelect={handleMentionSelect}
                />

                {/* Picker Modal for Notes Only */}

            {pickerType && (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 300, justifyContent: 'flex-end', paddingBottom: 50 }]}>
                    <View style={{ backgroundColor: colors.surface, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                            <Text style={{ color: 'white', fontWeight: 'bold' }}>Select Note</Text>
                            <TouchableOpacity onPress={() => setPickerType(null)}><X size={24} color="white" /></TouchableOpacity>
                        </View>
                        <FlatList
                            data={MOCK_NOTES}
                            keyExtractor={item => item.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: '#333' }}
                                    onPress={() => {
                                        setAttachedMedia({ type: 'note', value: item });
                                        setPickerType(null);
                                        setShowPlusMenu(false);
                                        setInputFocused(true);
                                    }}
                                >
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>{item.title}</Text>
                                    <Text style={{ color: '#888', fontSize: 12 }}>{item.date}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    commentSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#121212',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        zIndex: 200,
        overflow: 'hidden',
        flex: 1, // Added flex: 1
    },
    commentsList: {
        flex: 1,
    },
    dragHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#444',
        borderRadius: 2,
        marginBottom: 10,
        alignSelf: 'center',
        position: 'absolute',
        top: 8,
    },
    commentsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingBottom: 12,
        borderBottomWidth: 1,
        backgroundColor: '#121212',
    },
    commentsTitle: {
        flex: 1,
        fontSize: 14,
        fontWeight: '700',
        color: 'white',
        textAlign: 'center',
    },
    closeButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    commentItem: {
        flexDirection: 'row',
        padding: 16,
        alignItems: 'flex-start',
    },
    commentAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 12,
    },
    commentContent: {
        flex: 1,
    },
    commentUser: {
        fontSize: 13,
        fontWeight: '600',
        color: '#A0A0A0',
    },
    commentTime: {
        fontSize: 11,
        color: colors.textMuted,
        marginLeft: 6
    },
    commentText: {
        fontSize: 14,
        color: 'white',
        lineHeight: 20,
    },
    replyText: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '600',
        marginTop: 4,
    },
    commentLike: {
        alignItems: 'center',
        marginLeft: 12,
    },
    commentLikeCount: {
        fontSize: 10,
        color: colors.textMuted,
        marginTop: 2,
    },
    threadLine: {
        position: 'absolute',
        left: 28, // Center under the parent avatar
        top: -16, // Connect to top of parent
        bottom: 24, // Connect to middle of reply avatar
        width: 1.5,
        backgroundColor: '#262626',
        zIndex: -1,
    },
    translatedTag: {
        fontSize: 10,
        color: colors.primary,
        fontWeight: '700',
    },
    replyItem: {
        paddingLeft: 56,
        paddingTop: 8,
        paddingBottom: 8,
    },
    replyAvatar: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginRight: 10,
    },
    repliesContainer: {
        marginTop: 4,
    },
    viewRepliesButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingLeft: 44, // Indent to match avatar center
    },
    hideRepliesButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingLeft: 44,
    },
    viewRepliesLine: {
        width: 24,
        height: 1,
        backgroundColor: '#444',
        marginRight: 12,
    },
    viewRepliesText: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '600',
    },
    inputContainer: {
        padding: 12,
        borderTopWidth: 1,
        borderTopColor: '#262626',
        backgroundColor: '#121212',
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 18,
        paddingHorizontal: 12,
        paddingVertical: 4,
        minHeight: 36,
        borderWidth: 1,
        borderColor: '#333',
    },
    inputField: {
        flex: 1,
        color: colors.text,
        fontSize: 14,
        paddingVertical: 2,
    },
    sendButtonCompact: {
        marginLeft: 12,
    },
    expandedInputContainer: {
        backgroundColor: '#000000',
        padding: 16,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    expandedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        justifyContent: 'space-between',
    },
    expandedAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 10,
    },
    expandedUsername: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '600',
    },
    inputAreaWrapper: {
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 12,
        minHeight: 50,
        marginBottom: 16,
        justifyContent: 'space-between'
    },
    expandedInput: {
        color: 'white',
        fontSize: 16,
        textAlignVertical: 'top',
        minHeight: 60,
    },
    inlineAttachmentPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        borderRadius: 8,
        padding: 8,
        marginBottom: 8,
        justifyContent: 'space-between',
        alignSelf: 'flex-start',
        maxWidth: '100%',
    },
    attachmentContent: {
        flexDirection: "row",
        alignItems: "center"
    },
    previewChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    previewTextSmall: {
        color: 'white',
        fontSize: 12,
    },
    removeAttachmentInline: {
        marginLeft: 8,
    },
    expandedToolbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    expandedIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    toolbarIcon: {
        padding: 4,
    },
    expandedSendButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
    },
    expandedSendText: {
        color: 'white',
        fontWeight: 'bold',
    },
    plusMenuContainer: {
        flexDirection: 'row',
        paddingTop: 20,
        gap: 20,
    },
    plusMenuItem: {
        alignItems: 'center',
    },
    plusMenuIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    plusMenuText: {
        color: '#ccc',
        fontSize: 12,
    },
    actionButtonsLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
        gap: 8,
    },
    iconButton: {
        padding: 4,
    },
    inputIconsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputIcon: {
        marginLeft: 12,
    },
    atSymbolIcon: {
        color: '#888',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 12,
    },
    replyingToIndicator: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    commentActions: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 8,
    },
    actionText: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '600',
    },
    replyingToBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginBottom: 12,
    },
    replyingToBarText: {
        color: '#ccc',
        fontSize: 13,
    },
    quickEmojiContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        marginBottom: 8,
    },
    quickEmojiButton: {
        padding: 4,
    },
    quickEmojiText: {
        fontSize: 22,
    },
    inlineReplyTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 36, 66, 0.1)', // Subtle primary color background
        borderRadius: 16,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 8,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(255, 36, 66, 0.2)',
    },
    inlineReplyText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '600',
    },
    removeReplyTag: {
        marginLeft: 6,
        padding: 2,
    },
    // Instagram-style Description Header Styles
    descriptionHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#262626',
        backgroundColor: '#121212',
    },
    descriptionUserRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    descriptionAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        marginRight: 10,
    },
    descriptionUsername: {
        color: 'white',
        fontWeight: '600',
        fontSize: 13,
    },
    descriptionContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    descriptionText: {
        color: 'white',
        fontSize: 14,
        lineHeight: 20,
    },
    mentionText: {
        color: '#3897f0',
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
    },
    hashtagText: {
        color: '#3897f0',
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
    },
    seeMoreText: {
        color: '#8e8e8e',
        fontSize: 14,
        marginTop: 2,
    },
    taggedUsersContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    taggedLabel: {
        color: '#8e8e8e',
        fontSize: 13,
    },
    taggedUsersScroll: {
        flexDirection: 'row',
    },
    taggedUsername: {
        color: '#3897f0',
        fontSize: 13,
        fontWeight: '500',
    },
    speedButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    speedText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
});
