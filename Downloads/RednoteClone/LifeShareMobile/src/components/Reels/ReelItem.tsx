
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableWithoutFeedback, Animated, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Volume2, VolumeX, Smile, Image as ImageIcon, Heart, Maximize2, Minimize2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ReelInfo } from './ReelInfo';
import { ReelRightActions } from './ReelRightActions';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface ReelItemProps {
    item: any;
    isCommentsOpen: boolean;
    toggleComments: (id: string | null, shouldFocus?: boolean) => void;
    containerHeight: number;
    isMuted: boolean;
    toggleMute: () => void;
    onMoreOptions: (setUIHidden: any) => void;
    shouldPlay: boolean;
    onLike: (id: string) => void;
    onShare: (id: string) => void;
    onBookmark: (id: string) => void;
    onUserPress: (userId: string) => void;
    onMusicPress?: (music: string) => void;
}

export const ReelItem = React.memo(({
    item,
    isCommentsOpen,
    toggleComments,
    containerHeight,
    isMuted,
    toggleMute,
    onMoreOptions,
    shouldPlay,
    onLike,
    onShare,
    onBookmark,
    onUserPress,
    onMusicPress
}: ReelItemProps) => {
    const video = useRef<Video>(null);
    const progress = useRef(new Animated.Value(0)).current;
    const [liked, setLiked] = useState(item.isLiked);
    const [isLoading, setIsLoading] = useState(true);
    const [isUIHidden, setIsUIHidden] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
    
    // Double tap to like
    const lastTap = useRef<number>(0);
    const [showHeartAnimation, setShowHeartAnimation] = useState(false);
    const heartScale = useRef(new Animated.Value(0)).current;
    const heartOpacity = useRef(new Animated.Value(0)).current;

    const toggleSpeed = () => {
        const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
        const currentIndex = speeds.indexOf(playbackSpeed);
        const nextIndex = (currentIndex + 1) % speeds.length;
        setPlaybackSpeed(speeds[nextIndex]);
    };

    // Sync local like state if props change (though we rely on parent mainly, local for instant feedback)
    useEffect(() => setLiked(item.isLiked), [item.isLiked]);
    
    // Double tap handler
    const handleDoubleTap = () => {
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 300;
        
        if (now - lastTap.current < DOUBLE_TAP_DELAY) {
            // Double tap detected - like the video
            if (!liked) {
                setLiked(true);
                onLike(item.id);
            }
            // Show heart animation
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            triggerHeartAnimation();
        }
        lastTap.current = now;
    };
    
    const triggerHeartAnimation = () => {
        setShowHeartAnimation(true);
        heartScale.setValue(0);
        heartOpacity.setValue(1);
        
        Animated.sequence([
            Animated.spring(heartScale, {
                toValue: 1,
                friction: 3,
                tension: 150,
                useNativeDriver: true,
            }),
            Animated.delay(200),
            Animated.timing(heartOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setShowHeartAnimation(false);
        });
    };

    useEffect(() => {
        if (!shouldPlay) {
            progress.setValue(0);
            if (video.current) {
                video.current.stopAsync();
            }
        } else {
            if (video.current) {
                video.current.playFromPositionAsync(0);
            }
        }
    }, [shouldPlay]);

    const progressWidth = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%']
    });

    const videoHeight = isCommentsOpen ? '45%' : '100%';

    const handleLikePress = () => {
        setLiked(!liked); // instant feedback
        onLike(item.id);
    };

    const insets = useSafeAreaInsets();
    const bottomTabHeight = 0; // Assuming full screen without tabs
    const bottomBarHeight = 60;
    // Lower again per request - removing almost all padding
    const paddingBottom = 4;
    const infoBottomSpacing = paddingBottom + bottomBarHeight;

    return (
        <View style={[styles.reelContainer, { height: containerHeight, backgroundColor: 'black' }]}>
            <TouchableWithoutFeedback onPress={isCommentsOpen ? () => toggleComments(null) : handleDoubleTap}>
                <View style={{ flex: 1, backgroundColor: 'black' }}>
                    <View style={{ height: videoHeight, width: '100%', overflow: 'hidden' }}>
                        <Video
                            ref={video}
                            style={[
                                styles.backgroundImage,
                                isCommentsOpen && { width: '100%', height: '100%' }
                            ]}
                            source={{ uri: item.videoUrl }}
                            useNativeControls={false}
                            resizeMode={isCommentsOpen ? ResizeMode.CONTAIN : ResizeMode.COVER}
                            isLooping
                            shouldPlay={shouldPlay}
                            isMuted={isMuted}
                            rate={playbackSpeed}
                            onLoadStart={() => setIsLoading(true)}
                            onLoad={() => setIsLoading(false)}
                            onPlaybackStatusUpdate={status => {
                                if (status.isLoaded) {
                                    setIsLoading(status.isBuffering);
                                    if (status.durationMillis) {
                                        progress.setValue(status.positionMillis / status.durationMillis);
                                    }
                                }
                            }}
                        />

                        {/* Double Tap Heart Animation */}
                        {showHeartAnimation && (
                            <Animated.View style={[styles.heartAnimationContainer, {
                                transform: [{ scale: heartScale }],
                                opacity: heartOpacity,
                            }]}>
                                <Heart size={100} color="#ff2b55" fill="#ff2b55" />
                            </Animated.View>
                        )}

                        {/* Loading Indicator */}
                        {isLoading && (
                            <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'center', zIndex: 1 }]}>
                                <ActivityIndicator size="large" color="white" />
                            </View>
                        )}

                        <View style={[styles.contentContainer, { opacity: (isCommentsOpen || isUIHidden) ? 0 : 1 }]}>
                            {!isCommentsOpen && (
                                <LinearGradient
                                    colors={['rgba(0,0,0,0.3)', 'transparent', 'transparent', 'rgba(0,0,0,0.8)']}
                                    style={styles.gradientOverlay}
                                />
                            )}

                            {/* Left Info */}
                            {/* Left Info */}
                            <View style={[styles.leftInfoContainer, { bottom: infoBottomSpacing }]}>
                                <ReelInfo item={item} onFollow={() => { }} onUserPress={() => onUserPress(item.user.id || '1')} />
                            </View>

                            {/* Right Actions - Pushed Up */}
                            <View style={[styles.rightActionsContainer, { bottom: infoBottomSpacing + 20 }]}>
                                <ReelRightActions
                                    item={{ ...item, isLiked: liked }}
                                    spinValue={progress}
                                    onLike={handleLikePress}
                                    onFavorite={() => onBookmark(item.id)}
                                    onComment={() => toggleComments(item.id)}
                                    onShare={() => onShare(item.id)}
                                    onMore={() => onMoreOptions(setIsUIHidden)}
                                    onMusicPress={() => onMusicPress?.(item.music)}
                                />
                            </View>

                            {/* New Bottom Interaction Bar */}
                            <View style={[styles.bottomBarContainer, { bottom: paddingBottom }]}>
                                {/* Fake Input Pill */}
                                <TouchableOpacity
                                    style={styles.inputPill}
                                    onPress={() => toggleComments(item.id, true)}
                                    activeOpacity={0.9}
                                >
                                    <Text style={styles.inputPlaceholder}>Say something...</Text>
                                    <View style={styles.inputIcons}>
                                        <Text style={{ color: 'rgba(255,255,255,0.7)', marginRight: 12, fontSize: 18, fontWeight: '600' }}>@</Text>
                                        <Smile size={20} color="rgba(255,255,255,0.7)" style={{ marginRight: 12 }} />
                                        <ImageIcon size={20} color="rgba(255,255,255,0.7)" />
                                    </View>
                                </TouchableOpacity>

                                </View>

                            {/* Progress bar positioned ABOVE the bottom interaction bar */}
                            <View style={[styles.progressBarContainer, { bottom: paddingBottom + 50 }]}>
                                <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
                            </View>
                        </View>
                    </View>

                    {/* Speaker Icon - Only Show if comments OPEN */}
                    {isCommentsOpen && (
                        <TouchableOpacity
                            style={styles.speakerButton}
                            onPress={(e) => {
                                e.stopPropagation();
                                toggleMute();
                            }}
                        >
                            {isMuted ? <VolumeX size={20} color="white" /> : <Volume2 size={20} color="white" />}
                        </TouchableOpacity>
                    )}

                    {/* Persistent Bottom Controls - Always visible (Enlarge + Speed) */}
                    {!isCommentsOpen && (
                        <View style={[styles.persistentControls, { bottom: paddingBottom }]}>
                            {/* Enlarge/Minimize Button - arrows point inward by default */}
                            <TouchableOpacity 
                                style={styles.enlargeButton} 
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setIsUIHidden(!isUIHidden);
                                }}
                            >
                                {isUIHidden ? (
                                    <Maximize2 size={20} color="white" />
                                ) : (
                                    <Minimize2 size={20} color="white" />
                                )}
                            </TouchableOpacity>

                            {/* Speed Control Button */}
                            <TouchableOpacity style={styles.speedButton} onPress={toggleSpeed}>
                                <View style={{ alignItems: 'center' }}>
                                    <Text style={styles.speedText}>{playbackSpeed}x</Text>
                                    <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 8, marginTop: 2 }}>SPEED</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Clear Mode Tap to Restore */}
                    {isUIHidden && (
                        <TouchableWithoutFeedback onPress={() => setIsUIHidden(false)}>
                            <View style={[StyleSheet.absoluteFill, { zIndex: 5 }]} />
                        </TouchableWithoutFeedback>
                    )}
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
});

const styles = StyleSheet.create({
    reelContainer: {
        width: width,
        // Height is set dynamically via style prop
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    gradientOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    contentContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10,
    },
    leftInfoContainer: {
        position: 'absolute',
        left: 16,
        right: 80,
    },
    rightActionsContainer: {
        position: 'absolute',
        right: 16,
        zIndex: 20,
    },
    bottomBarContainer: {
        position: 'absolute',
        left: 16,
        right: 16,
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 30,
    },
    inputPill: {
        flex: 1,
        height: 36,
        backgroundColor: 'rgba(50,50,50,0.6)',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        marginRight: 90, // Leave space for enlarge + speed buttons
        justifyContent: 'space-between'
    },
    inputPlaceholder: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 13,
    },
    inputIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    persistentControls: {
        position: 'absolute',
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 100,
    },
    enlargeButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 4,
    },
    speedButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    speedText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    progressBarContainer: {
        position: 'absolute',
        bottom: 0, // This is overridden by inline style, but good default
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'transparent', // REMOVED visual line
        zIndex: 10,
    },
    progressBar: {
        height: '100%',
        backgroundColor: 'white',
    },
    speakerButton: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 20
    },
    heartAnimationContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 50,
    },
});
