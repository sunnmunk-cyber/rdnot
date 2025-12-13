import React from 'react';
import { StyleSheet } from 'react-native';
import type { LucideIcon, LucideProps } from 'lucide-react-native';

interface IconWrapperProps {
  icon: LucideIcon;
  size?: number;
  color?: string;
  style?: any;
}

/**
 * A wrapper component for Lucide icons that handles the color prop correctly
 * in Expo 50 with the latest version of lucide-react-native
 */
export const IconWrapper: React.FC<IconWrapperProps> = ({ 
  icon: Icon, 
  size = 24, 
  color = '#000000',
  style 
}) => {
  const styles = StyleSheet.create({
    icon: {
      color: color,
    },
  });

  return <Icon size={size} style={[styles.icon, style]} />;
};

export default IconWrapper;
