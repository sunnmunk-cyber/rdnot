import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableWithoutFeedback, Animated, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Volume2, VolumeX, Heart, Maximize2 } from 'lucide-react-native';
import { ReelInfo } from './ReelInfo';
import { ReelRightActions } from './ReelRightActions';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface ReelItemProps {
    item: any;
    isCommentsOpen: boolean;
    toggleComments: (id: string | null, shouldFocus?: boolean, showDesc?: boolean) => void;
    containerHeight: number;
    isMuted: boolean;
    toggleMute: () => void;
    onMoreOptions: () => void;
    shouldPlay: boolean;
    onLike: (id: string) => void;
    onShare: (id: string) => void;
    onBookmark: (id: string) => void;
    onUserPress: (userId: string) => void;
    onMusicPress?: (music: string) => void;
    playbackSpeed?: number;
    onToggleSpeed?: () => void;
    isUIHidden?: boolean;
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
    onMusicPress,
    playbackSpeed = 1.0,
    onToggleSpeed,
    isUIHidden = false
}: ReelItemProps) => {
    const video = useRef<Video>(null);
    const progress = useRef(new Animated.Value(0)).current;
    const [liked, setLiked] = useState(item.isLiked);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    const [currentImageIndex] = useState(0);
    
    // Double tap to like
    const lastTap = useRef<number>(0);
    const [showHeartAnimation, setShowHeartAnimation] = useState(false);
    const heartScale = useRef(new Animated.Value(0)).current;
    const heartOpacity = useRef(new Animated.Value(0)).current;
    
    // Check if post has multiple images (carousel)
    const hasCarousel = item.images && item.images.length > 1;

    // Sync local like state if props change
    useEffect(() => setLiked(item.isLiked), [item.isLiked]);
    
    // Toggle play/pause
    const togglePlayPause = async () => {
        if (video.current) {
            if (isPaused) {
                await video.current.playAsync();
            } else {
                await video.current.pauseAsync();
            }
            setIsPaused(!isPaused);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };
    
    // Single tap timeout ref
    const singleTapTimeout = useRef<NodeJS.Timeout | null>(null);
    
    // Double tap handler with single tap for pause
    const handleTap = () => {
        if (isPaused) return;
        
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 300;
        
        if (now - lastTap.current < DOUBLE_TAP_DELAY) {
            if (singleTapTimeout.current) {
                clearTimeout(singleTapTimeout.current);
                singleTapTimeout.current = null;
            }
            if (!liked) {
                setLiked(true);
                onLike(item.id);
            }
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            triggerHeartAnimation();
        } else {
            singleTapTimeout.current = setTimeout(() => {
                togglePlayPause();
                singleTapTimeout.current = null;
            }, DOUBLE_TAP_DELAY);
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



    const handleLikePress = () => {
        setLiked(!liked);
        onLike(item.id);
    };

    const insets = useSafeAreaInsets();
    const bottomBarHeight = 60;
    const paddingBottom = insets.bottom > 0 ? insets.bottom + 12 : 20;
    const infoBottomSpacing = paddingBottom + bottomBarHeight - 16;

    return (
        <View style={[styles.reelContainer, { height: containerHeight, backgroundColor: 'black', overflow: 'hidden' }]}>
            <TouchableWithoutFeedback onPress={isCommentsOpen ? () => toggleComments(null) : handleTap}>
                <View style={{ flex: 1, backgroundColor: 'black' }}>
                    <View style={{ 
                        height: isCommentsOpen ? '40%' : '100%',
                        width: '100%',
                        flexDirection: 'column',
                        backgroundColor: 'black',
                        overflow: 'hidden' 
                    }}>
                        <View style={{ 
                            flex: 1,
                            width: '100%',
                            backgroundColor: 'black',
                            overflow: 'hidden',
                            justifyContent: 'flex-start',
                            alignItems: 'center'
                        }}>
                            <View style={{
                                width: '100%',
                                height: isCommentsOpen ? '100%' : containerHeight - (insets.bottom + 48),
                                overflow: 'hidden',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Video
                                    ref={video}
                                    style={[
                                        isCommentsOpen ? { width: '100%', height: '100%' } : styles.backgroundImage
                                    ]}
                                    source={{ uri: item.videoUrl }}
                                    useNativeControls={false}
                                    resizeMode={ResizeMode.CONTAIN}
                                    isLooping
                                    shouldPlay={shouldPlay && !isPaused}
                                    isMuted={isMuted}
                                    volume={1.0}
                                    rate={playbackSpeed}
                                    onLoadStart={() => setIsLoading(true)}
                                    onLoad={() => setIsLoading(false)}
                                    onPlaybackStatusUpdate={(status: AVPlaybackStatus) => {
                                        if (status.isLoaded) {
                                            setIsLoading(status.isBuffering);
                                            if (status.durationMillis) {
                                                progress.setValue(status.positionMillis / status.durationMillis);
                                            }
                                        }
                                    }}
                                />
                            </View>

                            {/* Paused State Controls */}
                            {isPaused && !isCommentsOpen && (
                                <TouchableOpacity 
                                    style={styles.pausedControlsContainer}
                                    activeOpacity={1}
                                    onPress={() => {
                                        if (video.current) {
                                            video.current.playAsync();
                                            setIsPaused(false);
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        }
                                    }}
                                >
                                    <TouchableOpacity 
                                        style={styles.pausedSpeakerButton}
                                        onPress={(e) => { 
                                            e.stopPropagation(); 
                                            toggleMute(); 
                                        }}
                                        activeOpacity={0.7}
                                    >
                                        {isMuted ? <VolumeX size={22} color="white" /> : <Volume2 size={22} color="white" />}
                                    </TouchableOpacity>
                                    
                                    <View style={styles.playIconCircle}>
                                        <View style={styles.playTriangle} />
                                    </View>
                                </TouchableOpacity>
                            )}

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
                            
                            {/* Carousel Dots */}
                            {hasCarousel && (
                                <View style={styles.carouselDotsContainer}>
                                    {item.images.map((_: any, index: number) => (
                                        <View
                                            key={index}
                                            style={[
                                                styles.carouselDot,
                                                index === currentImageIndex && styles.carouselDotActive
                                            ]}
                                        />
                                    ))}
                                </View>
                            )}

                            {!isCommentsOpen && !isUIHidden && (
                                <View style={styles.contentContainer}>
                                    <LinearGradient
                                        colors={['rgba(0,0,0,0.3)', 'transparent', 'transparent', 'rgba(0,0,0,0.8)']}
                                        style={styles.gradientOverlay}
                                    />

                                    {/* Left Info */}
                                    <View style={[styles.leftInfoContainer, { bottom: infoBottomSpacing }]}>
                                        <ReelInfo 
                                            item={item} 
                                            onFollow={() => { }} 
                                            onUserPress={() => onUserPress(item.user.id || '1')} 
                                            onMusicPress={() => onMusicPress?.(item.music)}
                                            onDescriptionPress={() => toggleComments(item.id, false, true)}
                                        />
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
                                            onMore={onMoreOptions}
                                            onMusicPress={() => onMusicPress?.(item.music)}
                                        />
                                    </View>
                                </View>
                            )}
                        </View>
                        
                        {/* Progress Bar - Strictly below the video content */}
                        {shouldPlay && (
                             <View style={ isCommentsOpen ? 
                                { height: 4, width: '100%', backgroundColor: 'black', zIndex: 100 } : 
                                { 
                                    position: 'absolute',
                                    bottom: insets.bottom + 48,
                                    left: 0, 
                                    right: 0,
                                    height: 3, 
                                    backgroundColor: 'rgba(255,255,255,0.3)',
                                    zIndex: 100
                                }
                             }>
                                <Animated.View style={[styles.progressBar, { width: progressWidth, height: isCommentsOpen ? 4 : 3 }]} />
                            </View>
                        )}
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
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
});

const styles = StyleSheet.create({
    reelContainer: {
        width: width,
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
    progressBarContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: 'rgba(255,255,255,0.3)',
        zIndex: 50,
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
    pausedControlsContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 45,
    },
    pausedSpeakerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    playIconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playTriangle: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 22,
        borderTopWidth: 14,
        borderBottomWidth: 14,
        borderLeftColor: 'white',
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        marginLeft: 6,
    },
    carouselDotsContainer: {
        position: 'absolute',
        top: 100,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 15,
    },
    carouselDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 3,
    },
    carouselDotActive: {
        backgroundColor: '#fff',
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    commentFooterBar: {
        position: 'absolute',
        left: 16,
        right: 16,
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 60,
        gap: 8,
    },
    commentInputPlaceholder: {
        flex: 1,
        height: 38,
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderRadius: 19,
        justifyContent: 'center',
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    commentPlaceholderText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 13,
    },
    expandButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    footerSpeedButton: {
        height: 38,
        paddingHorizontal: 12,
        borderRadius: 19,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    footerSpeedText: {
        color: 'white',
        fontSize: 13,
        fontWeight: 'bold',
    },
});
