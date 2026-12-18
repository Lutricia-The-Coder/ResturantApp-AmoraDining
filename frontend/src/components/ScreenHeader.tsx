import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useAppSelector } from '../store/hooks';

interface ScreenHeaderProps {
  onBrandPress?: () => void;
  onStatusPress?: () => void;
  rightLabel?: string;
  horizontalPadding?: number;
}

export default function ScreenHeader({
  onBrandPress,
  onStatusPress,
  rightLabel = 'Open',
  horizontalPadding,
}: ScreenHeaderProps) {
  const { width } = useWindowDimensions();
  const restaurantName = useAppSelector(
    (state) => state.admin.restaurant?.name
  );
  const brandName = restaurantName || 'Amora Dining';

  return (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal:
            horizontalPadding ?? (width < 600 ? 16 : 40),
        },
      ]}
    >
      <Pressable
        style={styles.brandGroup}
        onPress={onBrandPress}
        disabled={!onBrandPress}
        accessibilityRole={onBrandPress ? 'button' : undefined}
        accessibilityLabel={onBrandPress ? 'Go to menu' : undefined}
      >
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>A</Text>
        </View>
        <Text style={styles.brandName} numberOfLines={1}>
          {brandName}
        </Text>
      </Pressable>

      <Pressable
        style={styles.statusBadge}
        onPress={onStatusPress}
        disabled={!onStatusPress}
        accessibilityRole={onStatusPress ? 'button' : undefined}
      >
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>{rightLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9E4DF',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    marginRight: 12,
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#251A16',
    marginRight: 12,
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontFamily: 'Georgia',
    fontWeight: '800',
  },
  brandName: {
    color: '#241A17',
    fontSize: 21,
    fontFamily: 'Georgia',
    fontWeight: '800',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8CDDB7',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#17B879',
    marginRight: 7,
  },
  statusText: {
    color: '#24765D',
    fontSize: 12,
    fontWeight: '600',
  },
});
