
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

interface ChartData {
  label: string;
  value: number;
}

interface AdminBarChartProps {
  title: string;
  data: ChartData[];
}

interface AdminBarChartProps {
  title: string;
  data: ChartData[];
  formatValue?: (value: number) => string;
}
export default function AdminBarChart({
  title,
  data,
  formatValue = (value) => String(value),
}: AdminBarChartProps) {
  const { width } = useWindowDimensions();
  const labelWidth = width < 360 ? 78 : width < 440 ? 95 : 115;
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {data.map((item) => {
        const barWidth = `${(item.value / maxValue) * 100}%` as `${number}%`;

        return (
          <View key={item.label} style={styles.chartRow}>
            <Text style={[styles.label, { width: labelWidth }]}>
              {item.label}
            </Text>

            <View style={styles.barBackground}>
              <View
                style={[
                  styles.bar,
                  { width: barWidth },
                ]}
              />
            </View>

        <Text style={styles.value}>{formatValue(item.value)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F9F6F3',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 15,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    color: '#555555',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  barBackground: {
    flex: 1,
    height: 12,
    backgroundColor: '#E8E1DB',
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: {
    height: 12,
    backgroundColor: '#C54812',
    borderRadius: 6,
  },
  value: {
    width: 30,
    textAlign: 'right',
    marginLeft: 8,
    color: '#251A16',
    fontWeight: 'bold',
  },
});
