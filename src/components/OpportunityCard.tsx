import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import { Card } from './Card';
import { colors } from '../utils/colors';
import { typography } from '../utils/typography';
import spacing from '../utils/spacing';

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  location: string;
  category: string;
  date: string;
  image?: string;
  volunteersNeeded: number;
  volunteersRegistered: number;
}

interface OpportunityCardProps {
  opportunity: Opportunity;
  onPress?: () => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  onPress,
}) => {
  const getAvailabilityColor = () => {
    const percentage = (opportunity.volunteersRegistered / opportunity.volunteersNeeded) * 100;
    if (percentage >= 100) return colors.error;
    if (percentage >= 75) return colors.warning;
    return colors.success;
  };

  return (
    <Card onPress={onPress} padding="sm">
      {opportunity.image && (
        <Image
          source={{ uri: opportunity.image }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
      <View style={styles.content}>
        <Text style={styles.category}>{opportunity.category}</Text>
        <Text style={styles.title}>{opportunity.title}</Text>
        <Text style={styles.organization}>{opportunity.organization}</Text>
        
        <View style={styles.infoContainer}>
          <Text style={styles.location}>📍 {opportunity.location}</Text>
          <Text style={styles.date}>📅 {opportunity.date}</Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(opportunity.volunteersRegistered / opportunity.volunteersNeeded) * 100}%`, backgroundColor: getAvailabilityColor() },
              ]}
            />
          </View>
          <Text style={styles.volunteersText}>
            {opportunity.volunteersRegistered} / {opportunity.volunteersNeeded} volunteers
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  content: {
    paddingTop: spacing.sm,
  },
  category: {
    ...typography.caption,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  organization: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  infoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  location: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginRight: spacing.md,
  },
  date: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  progressContainer: {
    marginTop: spacing.xs,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
  },
  volunteersText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});

