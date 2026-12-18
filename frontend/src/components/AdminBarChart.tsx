
import { StyleSheet, Text, View } from 'react-native';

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
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {data.map((item) => {
        const barWidth = `${(item.value / maxValue) * 100}%` as `${number}%`;

        return (
          <View key={item.label} style={styles.chartRow}>
            <Text style={styles.label}>{item.label}</Text>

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
    backgroundColor: '#F0F4F1',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#153D30',
    marginBottom: 15,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    width: 115,
    color: '#555555',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  barBackground: {
    flex: 1,
    height: 12,
    backgroundColor: '#DCE5DF',
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: {
    height: 12,
    backgroundColor: '#153D30',
    borderRadius: 6,
  },
  value: {
    width: 30,
    textAlign: 'right',
    marginLeft: 8,
    color: '#153D30',
    fontWeight: 'bold',
  },
});
