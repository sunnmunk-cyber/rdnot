import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    Image,
    Animated,
    PanResponder,
    Keyboard,
    useWindowDimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import {
    Heart,
    Send,
    ChevronDown,
    ChevronUp,
    MoreHorizontal,
    X,
    AtSign,
    Smile,
    Image as LucideImage,
    Plus,
    Keyboard as KeyboardIcon,
    MapPin,
    Hash,
    Gift,
    Bookmark,
    Camera,
    Copy,
    Flag,
    Trash2,
} from 'lucide-react-native';
import { Comment, User } from '../../types';

interface ReelCommentSheetProps {
    visible: boolean;
    onClose: () => void;
    comments: Comment[];
    onPostComment: (text: string, parentId?: string | null, mediaAttachment?: any) => void;
    onLikeComment?: (commentId: string) => void;
    onDeleteComment?: (commentId: string) => void;
    onUserPress?: (userId: string) => void;
    containerHeight?: number;
    initialFocus?: boolean;
    description?: string;
    taggedUsers?: { id: string; username: string }[];
    user?: User;
    currentUserId?: string; // Add current user ID prop
}

interface AttachedMedia {
    type: 'location' | 'topic' | 'gift' | 'image';
    value: string;
    data?: any;
}

const QUICK_EMOJIS = ['😂', '🔥', '❤️', '😍', '👏', '😮', '😢', '🙏'];

const ALL_EMOJIS = [
    '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😊',
    '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '🥲', '😋',
    '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐',
    '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😮', '🤯',
    '😴', '🥱', '😌', '😔', '😪', '🤤', '😷', '🤒', '🤕', '🤢',
    '🤮', '🥵', '🥶', '😱', '😨', '😰', '😥', '😢', '😭', '😤',
    '😠', '😡', '🤬', '💀', '💩', '🤡', '👹', '👺', '👻', '👽',
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
    '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '❣️', '💌',
    '🔥', '⭐', '🌟', '✨', '⚡', '💥', '💫', '🎉', '🎊', '🎁',
    '👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘',
    '👌', '🤌', '🤏', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚',
    '🖐️', '🖖', '👋', '🤙', '💪', '🦾', '🙏', '✍️', '🤳', '💅',
];

const SAMPLE_LOCATION_SUGGESTIONS = [
    'Seoul, South Korea',
    'Tokyo, Japan',
    'New York, USA',
    'London, UK',
    'Paris, France',
];

const SAMPLE_TOPICS = [
    { name: 'fashion', posts: '2.1M' },
    { name: 'travel', posts: '5.3M' },
    { name: 'food', posts: '8.7M' },
    { name: 'photography', posts: '3.2M' },
    { name: 'music', posts: '4.5M' },
];

export const ReelCommentSheet: React.FC<ReelCommentSheetProps> = ({
    visible,
    onClose,
    comments = [],
    onPostComment,
    onLikeComment,
    onDeleteComment,
    onUserPress,
    containerHeight,
    initialFocus = false,
    description,
    taggedUsers,
    user,
    currentUserId,
}) => {
    const insets = useSafeAreaInsets();
    const [newComment, setNewComment] = useState('');
    const [replyingTo, setReplyingTo] = useState<{ id: string; user: string } | null>(null);
    const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
    const [inputFocused, setInputFocused] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showPlusMenu, setShowPlusMenu] = useState(false);
    const [attachedMedia, setAttachedMedia] = useState<AttachedMedia | null>(null);
    
    // Plus menu sub-views
    const [showLocationSearch, setShowLocationSearch] = useState(false);
    const [showTopicSearch, setShowTopicSearch] = useState(false);
    const [locationQuery, setLocationQuery] = useState('');
    const [topicQuery, setTopicQuery] = useState('');

    // Description expanded state
    const [showFullDescription, setShowFullDescription] = useState(false);

    // Modal states
    const [showCameraModal, setShowCameraModal] = useState(false);
    const [showGiftModal, setShowGiftModal] = useState(false);
    const [showCommentOptions, setShowCommentOptions] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
    
    const sheetHeight = useRef(new Animated.Value(0)).current;
    const inputRef = useRef<TextInput>(null);
    const skipBlurCheck = useRef(false);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

    const { height: windowHeight } = useWindowDimensions();
    const activeHeight = containerHeight || windowHeight;
    const TARGET_HEIGHT = activeHeight * 0.60;
    const VIDEO_TOP_AREA = activeHeight * 0.40; // 40% for video

    const [keyboardHeight, setKeyboardHeight] = useState(0);

    // Track keyboard visibility and height
    useEffect(() => {
        const keyboardWillShow = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            (e) => {
                setIsKeyboardVisible(true);
                setKeyboardHeight(e.endCoordinates.height);
            }
        );
        const keyboardWillHide = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setIsKeyboardVisible(false);
                setKeyboardHeight(0);
            }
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
    }, [inputFocused, showEmojiPicker, showPlusMenu]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dy) > 5;
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    // Only allow dragging down
                    const newHeight = TARGET_HEIGHT - gestureState.dy;
                    if (newHeight > 0) {
                        sheetHeight.setValue(newHeight);
                    }
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100 || gestureState.vy > 0.5) {
                    // Close the sheet
                    Animated.timing(sheetHeight, {
                        toValue: 0,
                        duration: 200,
                        useNativeDriver: false,
                    }).start(() => {
                        onClose();
                    });
                } else {
                    // Snap back to target height
                    Animated.spring(sheetHeight, {
                        toValue: TARGET_HEIGHT,
                        useNativeDriver: false,
                        tension: 65,
                        friction: 11
                    }).start();
                }
            },
        })
    ).current;

    const handlePostComment = () => {
        if (newComment.trim() || attachedMedia) {
            onPostComment(newComment.trim(), replyingTo?.id || null, attachedMedia);
            setNewComment('');
            setReplyingTo(null);
            setAttachedMedia(null);
            setShowEmojiPicker(false);
            setShowPlusMenu(false);
            Keyboard.dismiss();
        }
    };

    const handleReply = (comment: Comment) => {
        setReplyingTo({ id: comment.id, user: comment.user.username });
        setInputFocused(true);
        inputRef.current?.focus();
    };

    const toggleReplies = (commentId: string) => {
        const newExpanded = new Set(expandedComments);
        if (newExpanded.has(commentId)) {
            newExpanded.delete(commentId);
        } else {
            newExpanded.add(commentId);
        }
        setExpandedComments(newExpanded);
    };

    const handleEmojiPress = () => {
        skipBlurCheck.current = true;
        Keyboard.dismiss();
        setTimeout(() => {
            setShowPlusMenu(false);
            setShowEmojiPicker(true);
            skipBlurCheck.current = false;
        }, 100);
    };

    const handlePlusMenuPress = () => {
        skipBlurCheck.current = true;
        Keyboard.dismiss();
        setTimeout(() => {
            setShowEmojiPicker(false);
            setShowLocationSearch(false);
            setShowTopicSearch(false);
            setShowPlusMenu(!showPlusMenu);
            skipBlurCheck.current = false;
        }, 100);
    };

    const handleLocationSelect = (location: string) => {
        setAttachedMedia({ type: 'location', value: location });
        setShowLocationSearch(false);
        setShowPlusMenu(false);
        inputRef.current?.focus();
    };

    const handleTopicSelect = (topic: string) => {
        setAttachedMedia({ type: 'topic', value: `#${topic}` });
        setShowTopicSearch(false);
        setShowPlusMenu(false);
        inputRef.current?.focus();
    };

    const handleCommentLongPress = (commentId: string) => {
        setShowCommentOptions(commentId);
    };

    const handleCopyComment = (text: string) => {
        // In a real app, use Clipboard.setString(text)
        console.log('Copy:', text);
        setShowCommentOptions(null);
    };

    const handleReportComment = (commentId: string) => {
        console.log('Report comment:', commentId);
        setShowCommentOptions(null);
        // Show report confirmation or navigate to report screen
    };

    const handleDeleteComment = (commentId: string) => {
        setShowCommentOptions(null);
        setShowDeleteConfirm(commentId);
    };

    const confirmDeleteComment = (commentId: string) => {
        onDeleteComment?.(commentId);
        setShowDeleteConfirm(null);
    };

    // Render functions for Plus Menu sub-views
    const renderLocationSearch = () => (
        <View style={styles.subMenuContainer}>
            <View style={styles.subMenuHeader}>
                <TouchableOpacity onPress={() => setShowLocationSearch(false)}>
                    <ChevronDown size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.subMenuTitle}>Add Location</Text>
                <View style={{ width: 24 }} />
            </View>
            <View style={styles.searchInputContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search location..."
                    placeholderTextColor="#888"
                    value={locationQuery}
                    onChangeText={setLocationQuery}
                    autoFocus
                />
            </View>
            <ScrollView style={styles.suggestionsList}>
                {SAMPLE_LOCATION_SUGGESTIONS
                    .filter(loc => loc.toLowerCase().includes(locationQuery.toLowerCase()))
                    .map((location, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.suggestionItem}
                            onPress={() => handleLocationSelect(location)}
                        >
                            <MapPin size={20} color="#888" />
                            <Text style={styles.suggestionText}>{location}</Text>
                        </TouchableOpacity>
                    ))}
            </ScrollView>
        </View>
    );

    const renderTopicSearch = () => (
        <View style={styles.subMenuContainer}>
            <View style={styles.subMenuHeader}>
                <TouchableOpacity onPress={() => setShowTopicSearch(false)}>
                    <ChevronDown size={24} color="white" />
                </TouchableOpacity>
                <Text style={styles.subMenuTitle}>Add Topic</Text>
                <View style={{ width: 24 }} />
            </View>
            <View style={styles.searchInputContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search topics..."
                    placeholderTextColor="#888"
                    value={topicQuery}
                    onChangeText={setTopicQuery}
                    autoFocus
                />
            </View>
            <ScrollView style={styles.suggestionsList}>
                {SAMPLE_TOPICS
                    .filter(topic => topic.name.toLowerCase().includes(topicQuery.toLowerCase()))
                    .map((topic, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.suggestionItem}
                            onPress={() => handleTopicSelect(topic.name)}
                        >
                            <Hash size={20} color="#888" />
                            <View style={styles.topicInfo}>
                                <Text style={styles.suggestionText}>#{topic.name}</Text>
                                <Text style={styles.topicPosts}>{topic.posts} posts</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
            </ScrollView>
        </View>
    );

    const renderPlusMenu = () => {
        if (showLocationSearch) return renderLocationSearch();
        if (showTopicSearch) return renderTopicSearch();

        return (
            <View style={[styles.plusMenuContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <TouchableOpacity style={styles.plusMenuItem} onPress={() => { setShowCameraModal(true); }}>
                    <View style={styles.plusMenuIconContainer}>
                        <Camera size={28} color="white" />
                    </View>
                    <Text style={styles.plusMenuText}>Camera</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowLocationSearch(true)}>
                    <View style={styles.plusMenuIconContainer}>
                        <MapPin size={28} color="white" />
                    </View>
                    <Text style={styles.plusMenuText}>Location</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowTopicSearch(true)}>
                    <View style={styles.plusMenuIconContainer}>
                        <Hash size={28} color="white" />
                    </View>
                    <Text style={styles.plusMenuText}>Topic</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.plusMenuItem} onPress={() => { setShowGiftModal(true); }}>
                    <View style={styles.plusMenuIconContainer}>
                        <Gift size={28} color="white" />
                    </View>
                    <Text style={styles.plusMenuText}>Gift</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.plusMenuItem}>
                    <View style={styles.plusMenuIconContainer}>
                        <Bookmark size={28} color="white" />
                    </View>
                    <Text style={styles.plusMenuText}>Collect</Text>
                </TouchableOpacity>
            </View>
        );
    };

    // Render description with clickable hashtags
    const renderDescription = (text: string) => {
        const parts = text.split(/(#\w+)/g);
        return parts.map((part, index) => {
            if (part.startsWith('#')) {
                return (
                    <Text key={index} style={styles.hashtag}>
                        {part}
                    </Text>
                );
            }
            return <Text key={index}>{part}</Text>;
        });
    };

    // FIXED: Render single comment using current styles
    const renderCommentItem = (comment: Comment, isReply = false) => {
        const hasReplies = comment.replies && comment.replies.length > 0;
        const isExpanded = expandedComments.has(comment.id);
        const isOwnComment = currentUserId && comment.user?.id === currentUserId;
        
        return (
            <View key={comment.id}>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onLongPress={() => handleCommentLongPress(comment.id)}
                    delayLongPress={500}
                >
                    <View style={[styles.commentItem, isReply && styles.replyItem]}>
                        <TouchableOpacity
                            onPress={() => onUserPress?.(comment.user?.id || comment.user?.username || '')}
                            activeOpacity={0.7}
                        >
                            <Image source={{ uri: comment.user?.avatar }} style={styles.avatar} />
                        </TouchableOpacity>
                        <View style={styles.commentContent}>
                            <TouchableOpacity
                                onPress={() => onUserPress?.(comment.user?.id || comment.user?.username || '')}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.username}>{comment.user?.username}</Text>
                            </TouchableOpacity>
                            <Text style={styles.commentText}>{comment.text}</Text>
                            <View style={styles.commentActions}>
                                <Text style={styles.timestamp}>{comment.timestamp}</Text>
                                <TouchableOpacity onPress={() => onLikeComment?.(comment.id)} style={styles.actionButton}>
                                    <Heart 
                                        size={14} 
                                        color={comment.isLiked ? colors.error : '#888'} 
                                        fill={comment.isLiked ? colors.error : 'transparent'}
                                    />
                                    <Text style={[styles.actionText, comment.isLiked && { color: colors.error }]}>
                                        {comment.likes || 0}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleReply(comment)} style={styles.actionButton}>
                                    <Text style={styles.replyButton}>Reply</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <TouchableOpacity 
                            style={styles.moreButton}
                            onPress={() => handleCommentLongPress(comment.id)}
                        >
                            <MoreHorizontal size={16} color="#888" />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>

                {/* Replies */}
                {hasReplies && !isReply && (
                    <View style={styles.repliesContainer}>
                        <TouchableOpacity
                            style={styles.viewRepliesButton}
                            onPress={() => toggleReplies(comment.id)}
                        >
                            <View style={styles.repliesLine} />
                            {isExpanded ? (
                                <ChevronUp size={14} color="#888" style={{ marginHorizontal: 8 }} />
                            ) : (
                                <ChevronDown size={14} color="#888" style={{ marginHorizontal: 8 }} />
                            )}
                            <Text style={styles.viewRepliesText}>
                                {isExpanded ? 'Hide replies' : `View ${comment.replies?.length} replies`}
                            </Text>
                        </TouchableOpacity>
                        {isExpanded && comment.replies?.map((reply) => renderCommentItem(reply, true))}
                    </View>
                )}

                {/* Comment Options Modal */}
                {showCommentOptions === comment.id && (
                    <Modal
                        transparent
                        visible={true}
                        animationType="fade"
                        onRequestClose={() => setShowCommentOptions(null)}
                    >
                        <TouchableOpacity 
                            style={styles.modalOverlay}
                            activeOpacity={1}
                            onPress={() => setShowCommentOptions(null)}
                        >
                            <View style={styles.optionsModal}>
                                <TouchableOpacity 
                                    style={styles.optionItem}
                                    onPress={() => handleCopyComment(comment.text)}
                                >
                                    <Copy size={20} color="white" />
                                    <Text style={styles.optionText}>Copy</Text>
                                </TouchableOpacity>
                                
                                {isOwnComment ? (
                                    <TouchableOpacity 
                                        style={[styles.optionItem, styles.deleteOption]}
                                        onPress={() => handleDeleteComment(comment.id)}
                                    >
                                        <Trash2 size={20} color={colors.error} />
                                        <Text style={[styles.optionText, { color: colors.error }]}>Delete</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity 
                                        style={styles.optionItem}
                                        onPress={() => handleReportComment(comment.id)}
                                    >
                                        <Flag size={20} color="white" />
                                        <Text style={styles.optionText}>Report</Text>
                                    </TouchableOpacity>
                                )}
                                
                                <TouchableOpacity 
                                    style={[styles.optionItem, styles.cancelOption]}
                                    onPress={() => setShowCommentOptions(null)}
                                >
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </Modal>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm === comment.id && (
                    <Modal
                        transparent
                        visible={true}
                        animationType="fade"
                        onRequestClose={() => setShowDeleteConfirm(null)}
                    >
                        <TouchableOpacity 
                            style={styles.modalOverlay}
                            activeOpacity={1}
                            onPress={() => setShowDeleteConfirm(null)}
                        >
                            <View style={styles.confirmModal}>
                                <Text style={styles.confirmTitle}>Delete Comment?</Text>
                                <Text style={styles.confirmMessage}>
                                    This action cannot be undone.
                                </Text>
                                <View style={styles.confirmButtons}>
                                    <TouchableOpacity 
                                        style={styles.confirmCancel}
                                        onPress={() => setShowDeleteConfirm(null)}
                                    >
                                        <Text style={styles.confirmCancelText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={styles.confirmDelete}
                                        onPress={() => confirmDeleteComment(comment.id)}
                                    >
                                        <Text style={styles.confirmDeleteText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </Modal>
                )}
            </View>
        );
    };

    if (!visible) return null;

    // Calculate the top position - move sheet UP when keyboard is open
    const sheetTop = keyboardHeight > 0 
        ? Math.max(0, VIDEO_TOP_AREA - keyboardHeight) 
        : VIDEO_TOP_AREA;

    return (
        <>
                <Animated.View
                    style={[
                        styles.commentSheet, 
                        { 
                            height: TARGET_HEIGHT,
                            top: sheetTop,
                            maxHeight: activeHeight * 0.60,
                        }
                    ]}
                    {...panResponder.panHandlers}
                >
                {/* Drag Handle */}
                <View style={styles.dragHandle} />

                {/* Header */}
                <View style={styles.commentsHeader}>
                    <Text style={styles.commentsTitle}>{comments.length} Comments</Text>
                    <TouchableOpacity onPress={onClose}>
                        <X size={24} color="white" />
                    </TouchableOpacity>
                </View>

                {/* Instagram-style Description Header */}
                {(description || (taggedUsers && taggedUsers.length > 0)) && (
                    <View style={styles.descriptionHeader}>
                        {/* User Info Row */}
                        {user && (
                            <TouchableOpacity 
                                style={styles.descriptionUserRow}
                                onPress={() => onUserPress?.(user.id || user.username)}
                                activeOpacity={0.7}
                            >
                                <Image 
                                    source={{ uri: user.avatar }} 
                                    style={styles.descriptionAvatar} 
                                />
                                <Text style={styles.descriptionUsername}>{user.username}</Text>
                            </TouchableOpacity>
                        )}
                        
                        {/* Description Text */}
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
                                {description.length > 100 && (
                                    <Text style={styles.seeMoreText}>
                                        {showFullDescription ? 'See less' : 'See more'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}

                        {/* Tagged Users */}
                        {taggedUsers && taggedUsers.length > 0 && (
                            <View style={styles.taggedUsersContainer}>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    {taggedUsers.map((taggedUser, index) => (
                                        <TouchableOpacity
                                            key={taggedUser.id || index}
                                            style={styles.taggedUserChip}
                                            onPress={() => onUserPress?.(taggedUser.id)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={styles.taggedUserText}>@{taggedUser.username}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>
                )}

                {/* Comments List */}
                <FlatList
                    data={comments}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    style={{ flex: 1 }}
                    contentContainerStyle={{ paddingBottom: 16 }}
                    keyboardShouldPersistTaps="always"
                    keyboardDismissMode="interactive"
                    renderItem={({ item }) => renderCommentItem(item)}
                />

                <View>
                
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
                                            {attachedMedia.type === 'location' && (
                                                <View style={styles.previewChip}>
                                                    <MapPin size={12} color="white" style={{ marginRight: 4 }} />
                                                    <Text style={styles.previewTextSmall} numberOfLines={1}>{attachedMedia.value}</Text>
                                                </View>
                                            )}
                                            {attachedMedia.type !== 'location' && (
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
                                    onChangeText={setNewComment}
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
                                        onPress={() => {
                                            setInputFocused(false);
                                            setShowEmojiPicker(false);
                                            setShowPlusMenu(false);
                                            Keyboard.dismiss();
                                        }}
                                    >
                                        <X size={24} color="#CCCCCC" />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.toolbarIcon}>
                                        <AtSign size={24} color="#CCCCCC" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.toolbarIcon}
                                        onPress={handleEmojiPress}
                                    >
                                        <Smile size={24} color={showEmojiPicker ? colors.primary : "#CCCCCC"} />
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity 
                                        style={styles.toolbarIcon}
                                        onPress={() => {
                                            // Handle image upload logic here
                                            console.log('Image upload pressed');
                                        }}
                                    >
                                        <LucideImage size={24} color="#CCCCCC" />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.toolbarIcon}
                                        onPress={handlePlusMenuPress}
                                    >
                                        {showPlusMenu ? (
                                            <KeyboardIcon size={24} color={colors.primary} />
                                        ) : (
                                            <Plus size={24} color="#CCCCCC" />
                                        )}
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
                                    
                                    <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowLocationSearch(true)}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <MapPin size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Location</Text>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity style={styles.plusMenuItem} onPress={() => setShowTopicSearch(true)}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <Hash size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Topic</Text>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity style={styles.plusMenuItem} onPress={() => { setShowGiftModal(true); }}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <Gift size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Gift</Text>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity style={styles.plusMenuItem}>
                                        <View style={styles.plusMenuIconContainer}>
                                            <Bookmark size={28} color="white" />
                                        </View>
                                        <Text style={styles.plusMenuText}>Collect</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : showEmojiPicker ? (
                                <View style={[styles.emojiPickerWrapper, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                                    <ScrollView showsVerticalScrollIndicator={false}>
                                        <View style={styles.emojiGrid}>
                                            {ALL_EMOJIS.map((emoji, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    style={styles.emojiGridItem}
                                                    onPress={() => setNewComment(prev => prev + emoji)}
                                                >
                                                    <Text style={styles.emojiGridText}>{emoji}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </ScrollView>
                                </View>
                            ) : (
                                // Safe area when keyboard is open (no picker/menu)
                                <View style={{ height: Math.max(insets.bottom, 8) }} />
                            )}
                        </View>
                    ) : (
                        // COLLAPSED VIEW
                        <View style={[styles.compactInputContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                            <View style={styles.compactIcons}>
                                <TouchableOpacity
                                    onPress={() => {
                                        setInputFocused(true);
                                        setShowEmojiPicker(true);
                                    }}
                                >
                                    <Smile size={24} color="#888" />
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity
                                style={styles.compactInputWrapper}
                                onPress={() => {
                                    setInputFocused(true);
                                    setTimeout(() => inputRef.current?.focus(), 100);
                                }}
                            >
                                <Text style={styles.compactPlaceholder}>Say something...</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </Animated.View>

            {/* Camera Modal Placeholder */}
            <Modal
                visible={showCameraModal}
                animationType="slide"
                onRequestClose={() => setShowCameraModal(false)}
            >
                <View style={styles.placeholderModal}>
                    <Text style={styles.placeholderTitle}>Camera</Text>
                    <Text style={styles.placeholderText}>Camera functionality coming soon</Text>
                    <TouchableOpacity 
                        style={styles.placeholderButton}
                        onPress={() => setShowCameraModal(false)}
                    >
                        <Text style={styles.placeholderButtonText}>Close</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Gift Modal Placeholder */}
            <Modal
                visible={showGiftModal}
                animationType="slide"
                transparent
                onRequestClose={() => setShowGiftModal(false)}
            >
                <View style={styles.giftModalOverlay}>
                    <View style={styles.giftModalContent}>
                        <View style={styles.giftModalHeader}>
                            <Text style={styles.giftModalTitle}>Send a Gift</Text>
                            <TouchableOpacity onPress={() => setShowGiftModal(false)}>
                                <X size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.placeholderText}>Gift functionality coming soon</Text>
                    </View>
                </View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    commentSheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#1a1a1a',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'hidden',
    },
    dragHandle: {
        width: 36,
        height: 4,
        backgroundColor: '#666',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 8,
        marginBottom: 8,
    },
    commentsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
    },
    commentsTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    // Description Header Styles
    descriptionHeader: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
    },
    descriptionUserRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    descriptionAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 10,
    },
    descriptionUsername: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    descriptionContainer: {
        color: '#ccc',
        fontSize: 14,
        lineHeight: 20,
    },
    hashtag: {
        color: '#4A90D9',
    },
    seeMoreText: {
        color: '#888',
        fontSize: 14,
        marginTop: 4,
    },
    taggedUsersContainer: {
        marginTop: 10,
    },
    taggedUserChip: {
        backgroundColor: '#333',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 8,
    },
    taggedUserText: {
        color: '#4A90D9',
        fontSize: 13,
    },
    // Comment Item Styles
    commentItem: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    replyItem: {
        marginLeft: 40,
        paddingLeft: 16,
        borderLeftWidth: 1,
        borderLeftColor: '#333',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 12,
    },
    commentContent: {
        flex: 1,
    },
    username: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
        marginBottom: 2,
    },
    commentText: {
        color: '#eee',
        fontSize: 14,
        lineHeight: 20,
    },
    commentActions: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    timestamp: {
        color: '#888',
        fontSize: 12,
        marginRight: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    actionText: {
        color: '#888',
        fontSize: 12,
        marginLeft: 4,
    },
    replyButton: {
        color: '#888',
        fontSize: 12,
        fontWeight: '500',
    },
    moreButton: {
        padding: 4,
    },
    // Replies
    repliesContainer: {
        marginLeft: 48,
    },
    viewRepliesButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    repliesLine: {
        width: 24,
        height: 1,
        backgroundColor: '#444',
    },
    viewRepliesText: {
        color: '#888',
        fontSize: 13,
    },
    // Compact Input
    compactInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 12,
        borderTopWidth: 0.5,
        borderTopColor: '#333',
        backgroundColor: '#1a1a1a',
    },
    compactIcons: {
        marginRight: 12,
    },
    compactInputWrapper: {
        flex: 1,
        backgroundColor: '#2a2a2a',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    compactPlaceholder: {
        color: '#888',
        fontSize: 14,
    },
    // Expanded Input
    expandedInputContainer: {
        borderTopWidth: 0.5,
        borderTopColor: '#333',
        backgroundColor: '#1a1a1a',
    },
    inputAreaWrapper: {
        paddingHorizontal: 16,
        paddingTop: 12,
    },
    expandedInput: {
        color: 'white',
        fontSize: 15,
        minHeight: 40,
        maxHeight: 100,
    },
    inlineReplyTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 8,
    },
    inlineReplyText: {
        color: colors.primary,
        fontSize: 13,
    },
    removeReplyTag: {
        marginLeft: 6,
    },
    inlineAttachmentPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        marginBottom: 8,
    },
    attachmentContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    previewChip: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    previewTextSmall: {
        color: 'white',
        fontSize: 12,
    },
    removeAttachmentInline: {
        marginLeft: 8,
    },
    // Quick Emojis
    quickEmojiContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderTopWidth: 0.5,
        borderTopColor: '#333',
    },
    quickEmojiButton: {
        padding: 8,
    },
    quickEmojiText: {
        fontSize: 22,
    },
    // Toolbar
    expandedToolbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderTopWidth: 0.5,
        borderTopColor: '#333',
    },
    expandedIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toolbarIcon: {
        marginRight: 20,
    },
    expandedSendButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 18,
    },
    expandedSendText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    // Emoji Picker
    emojiPickerWrapper: {
        height: 280,
        backgroundColor: '#2a2a2a',
    },
    // Plus Menu
    plusMenuContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 20,
        backgroundColor: '#2a2a2a',
    },
    plusMenuItem: {
        alignItems: 'center',
    },
    plusMenuIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#444',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    plusMenuText: {
        color: '#888',
        fontSize: 12,
    },
    // Sub Menu (Location, Topic search)
    subMenuContainer: {
        backgroundColor: '#2a2a2a',
        minHeight: 280,
    },
    subMenuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#444',
    },
    subMenuTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    searchInputContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchInput: {
        backgroundColor: '#444',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        color: 'white',
        fontSize: 14,
    },
    suggestionsList: {
        paddingHorizontal: 16,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
    },
    suggestionText: {
        color: 'white',
        fontSize: 14,
        marginLeft: 12,
    },
    topicInfo: {
        marginLeft: 12,
    },
    topicPosts: {
        color: '#888',
        fontSize: 12,
        marginTop: 2,
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionsModal: {
        backgroundColor: '#2a2a2a',
        borderRadius: 16,
        width: '80%',
        overflow: 'hidden',
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 0.5,
        borderBottomColor: '#444',
    },
    deleteOption: {
        borderBottomWidth: 0,
    },
    optionText: {
        color: 'white',
        fontSize: 16,
        marginLeft: 16,
    },
    cancelOption: {
        justifyContent: 'center',
        borderTopWidth: 0.5,
        borderTopColor: '#444',
    },
    cancelText: {
        color: '#888',
        fontSize: 16,
        textAlign: 'center',
    },
    confirmModal: {
        backgroundColor: '#2a2a2a',
        borderRadius: 16,
        width: '80%',
        padding: 20,
    },
    confirmTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 8,
    },
    confirmMessage: {
        color: '#888',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
    },
    confirmButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    confirmCancel: {
        flex: 1,
        paddingVertical: 12,
        marginRight: 8,
        backgroundColor: '#444',
        borderRadius: 8,
    },
    confirmCancelText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: '500',
    },
    confirmDelete: {
        flex: 1,
        paddingVertical: 12,
        marginLeft: 8,
        backgroundColor: colors.error,
        borderRadius: 8,
    },
    confirmDeleteText: {
        color: 'white',
        textAlign: 'center',
        fontWeight: '500',
    },
    placeholderModal: {
        flex: 1,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderTitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: '600',
        marginBottom: 12,
    },
    placeholderText: {
        color: '#888',
        fontSize: 16,
        marginBottom: 24,
    },
    placeholderButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 24,
    },
    placeholderButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    giftModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    giftModalContent: {
        backgroundColor: '#2a2a2a',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        minHeight: 300,
        padding: 16,
    },
    giftModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    giftModalTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
    emojiGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 8,
    },
    emojiGridItem: {
        width: '12.5%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emojiGridText: {
        fontSize: 24,
    },
});

export default ReelCommentSheet;
