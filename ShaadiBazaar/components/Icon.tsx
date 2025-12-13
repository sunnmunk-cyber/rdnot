import { LucideIcon, LucideProps } from 'lucide-react-native';
import { StyleProp, ViewStyle } from 'react-native';
import Colors from '@/constants/colors';

type IconProps = {
  icon: LucideIcon;
  size?: number;
  color?: string;
  fill?: string;
  strokeWidth?: number;
  absoluteStrokeWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Icon({
  icon: IconComponent,
  size = 24,
  color = Colors.light.text,
  fill,
  strokeWidth = 2,
  absoluteStrokeWidth = false,
  style
}: IconProps) {
  // For Expo 50 compatibility, we need to handle color differently
  const props: LucideProps = {
    size,
    color,
    fill,
    strokeWidth,
    absoluteStrokeWidth,
    style: style
  };

  return <IconComponent {...props} />;
}