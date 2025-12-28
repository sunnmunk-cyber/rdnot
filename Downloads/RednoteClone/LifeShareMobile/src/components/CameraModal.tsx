import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import { X, Camera, Video, Zap, ZapOff, RotateCcw } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface CameraModalProps {
    visible: boolean;
    onClose: () => void;
    onCapture: (source: string, type: 'image' | 'video') => void;
}

export default function CameraModal({ visible, onClose, onCapture }: CameraModalProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState<CameraType>('back');
    const [mode, setMode] = useState<'photo' | 'video'>('photo');
    const [flash, setFlash] = useState(false);

    // In a real app, we would use a ref to capture
    // const cameraRef = useRef<CameraView>(null);

    // Permission Handling
    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        return (
            <Modal visible={visible} animationType="slide">
                <View style={styles.permissionContainer}>
                    <Text style={styles.permissionText}>We need your permission to show the camera</Text>
                    <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
                        <Text style={styles.permissionButtonText}>Grant Permission</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <Text style={styles.closeText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        );
    }

    const handleCapture = () => {
        // Simulate capture
        const mockSource = mode === 'photo'
            ? 'https://picsum.photos/1080/1920'
            : 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';

        onCapture(mockSource, mode);
        onClose();
    };

    function toggleCameraFacing() {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    }

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                <CameraView style={styles.camera} facing={facing}>
                    {/* Controls Overlay */}
                    <View style={styles.controlsOverlay}>

                        {/* Top Bar */}
                        <View style={styles.topBar}>
                            <TouchableOpacity onPress={onClose}>
                                <X size={28} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setFlash(!flash)}>
                                {flash ? <Zap size={28} color="#FFD700" /> : <ZapOff size={28} color="white" />}
                            </TouchableOpacity>
                        </View>

                        {/* Bottom Controls */}
                        <View style={styles.bottomControls}>

                            {/* Mode Switcher */}
                            <View style={styles.modeSwitcher}>
                                <TouchableOpacity onPress={() => setMode('photo')}>
                                    <Text style={[styles.modeText, mode === 'photo' && styles.activeModeText]}>PHOTO</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setMode('video')}>
                                    <Text style={[styles.modeText, mode === 'video' && styles.activeModeText]}>VIDEO</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Shutter Area */}
                            <View style={styles.shutterRow}>
                                <View style={{ width: 40 }} />

                                <TouchableOpacity
                                    style={[styles.shutterOuter, mode === 'video' && styles.videoShutterOuter]}
                                    onPress={handleCapture}
                                >
                                    <View style={[styles.shutterInner, mode === 'video' && styles.videoShutterInner]} />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={toggleCameraFacing}>
                                    <RotateCcw size={32} color="white" />
                                </TouchableOpacity>
                            </View>
                        </View>

                    </View>
                </CameraView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    permissionContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    permissionText: {
        color: 'white',
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 20,
    },
    permissionButton: {
        backgroundColor: '#ff2b55',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        marginBottom: 16,
    },
    permissionButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    closeButton: {
        padding: 10,
    },
    closeText: {
        color: '#888',
        fontSize: 16,
    },
    camera: {
        flex: 1,
    },
    controlsOverlay: {
        flex: 1,
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 50, // Safe area
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    bottomControls: {
        marginBottom: 30,
    },
    modeSwitcher: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginBottom: 30,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
    },
    modeText: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '600',
    },
    activeModeText: {
        color: 'white',
        fontWeight: 'bold',
    },
    shutterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    shutterOuter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    videoShutterOuter: {
        borderColor: '#ff2b55',
    },
    shutterInner: {
        width: 65,
        height: 65,
        borderRadius: 32.5,
        backgroundColor: 'white',
    },
    videoShutterInner: {
        backgroundColor: '#ff2b55',
        width: 50,
        height: 50,
        borderRadius: 10, // Square-ish for stop icon look
    },
});
