import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { Camera } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function CallScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user, isVideo } = route.params || {};

  const [callStatus, setCallStatus] = useState('Calling...');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoDisabled, setIsVideoDisabled] = useState(!isVideo);

  useEffect(() => {
    // Simulate connection
    const timer = setTimeout(() => {
      setCallStatus('Connected');
    }, 2000);

    // Simulate duration
    const interval = setInterval(() => {
      if (callStatus === 'Connected') {
        setDuration(prev => prev + 1);
      }
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [callStatus]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleEndCall = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {isVideo && !isVideoDisabled ? (
        // Video Call Background (Mock)
        <Image 
          source={{ uri: user?.avatar || 'https://via.placeholder.com/400' }} 
          style={StyleSheet.absoluteFill} 
          blurRadius={5}
        />
      ) : (
        // Audio Call Background
        <View style={styles.audioBackground}>
           <View style={styles.avatarContainer}>
             <Image 
                source={{ uri: user?.avatar || 'https://via.placeholder.com/150' }} 
                style={styles.avatar} 
             />
           </View>
        </View>
      )}
      
      {/* Video Self-View (Mock) */}
      {isVideo && !isVideoDisabled && (
          <View style={styles.selfView}>
             <View style={{ flex: 1, backgroundColor: '#333', borderRadius: 12, justifyContent: 'center', alignItems: 'center' }}>
                 <Text style={{ color: 'white' }}>You</Text>
             </View>
          </View>
      )}

      <SafeAreaView style={styles.overlay}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.minimizeBtn}>
                 <Ionicons name="chevron-down" size={28} color="white" />
            </TouchableOpacity>
           <View style={{ alignItems: 'center', flex: 1, marginRight: 28 }}>
                <Text style={styles.userName}>{user?.username || 'User'}</Text>
                <Text style={styles.callStatus}>{callStatus === 'Connected' ? formatTime(duration) : callStatus}</Text>
           </View>
        </View>

        <View style={styles.controls}>
           <View style={styles.controlsRow}>
               <TouchableOpacity 
                style={[styles.controlBtn, isMuted && styles.activeControl]} 
                onPress={() => setIsMuted(!isMuted)}
               >
                   <Ionicons name={isMuted ? "mic-off" : "mic"} size={28} color={isMuted ? "black" : "white"} />
               </TouchableOpacity>

               {isVideo && (
                   <TouchableOpacity 
                    style={[styles.controlBtn, isVideoDisabled && styles.activeControl]} 
                    onPress={() => setIsVideoDisabled(!isVideoDisabled)}
                   >
                       <Camera size={28} color={isVideoDisabled ? "black" : "white"} />
                   </TouchableOpacity>
               )}

               <TouchableOpacity 
                style={[styles.controlBtn, isSpeaker && styles.activeControl]} 
                onPress={() => setIsSpeaker(!isSpeaker)}
               >
                   <Ionicons name={isSpeaker ? "volume-high" : "volume-medium"} size={28} color={isSpeaker ? "black" : "white"} />
               </TouchableOpacity>
           </View>
           
           <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall}>
               <Ionicons name="call" size={32} color="white" />
           </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
  },
  audioBackground: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#1a1a2e'
  },
  avatarContainer: {
      padding: 4,
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: 80,
      marginBottom: 100
  },
  avatar: {
      width: 150,
      height: 150,
      borderRadius: 75
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between'
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20
  },
  minimizeBtn: {
      padding: 8
  },
  userName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: 'white',
      marginBottom: 8,
      textShadowColor: 'rgba(0,0,0,0.5)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4
  },
  callStatus: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.8)'
  },
  selfView: {
      position: 'absolute',
      right: 20,
      top: 120,
      width: 100,
      height: 140,
      borderRadius: 12,
      backgroundColor: 'black',
      zIndex: 10,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.2)'
  },
  controls: {
      padding: 40,
      alignItems: 'center'
  },
  controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
      marginBottom: 40
  },
  controlBtn: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center'
  },
  activeControl: {
      backgroundColor: 'white'
  },
  endCallBtn: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.error,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.error,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 10
  }
});
