import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface PollProps {
  question: string;
  options: PollOption[];
  totalVotes: number;
  hasVoted?: boolean;
  selectedOption?: string;
  onVote?: (optionId: string) => void;
  expiresIn?: string;
}

export default function Poll({
  question,
  options,
  totalVotes,
  hasVoted = false,
  selectedOption,
  onVote,
  expiresIn,
}: PollProps) {
  const [voted, setVoted] = useState(hasVoted);
  const [selected, setSelected] = useState(selectedOption);
  const [votes, setVotes] = useState(totalVotes);

  const handleVote = (optionId: string) => {
    if (voted) return;
    setVoted(true);
    setSelected(optionId);
    setVotes(votes + 1);
    onVote?.(optionId);
  };

  const getPercentage = (optionVotes: number) => {
    if (votes === 0) return 0;
    return Math.round((optionVotes / (votes + (voted ? 0 : 1))) * 100);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question}</Text>

      <View style={styles.optionsContainer}>
        {options.map((option) => {
          const percentage = getPercentage(option.votes + (selected === option.id ? 1 : 0));
          const isSelected = selected === option.id;

          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.option, voted && styles.optionVoted]}
              onPress={() => handleVote(option.id)}
              disabled={voted}
              activeOpacity={0.7}
            >
              {voted && (
                <View style={[styles.progressBar, { width: `${percentage}%` }]} />
              )}
              <View style={styles.optionContent}>
                <View style={styles.optionLeft}>
                  {voted ? (
                    isSelected ? (
                      <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                    ) : (
                      <View style={styles.emptyCircle} />
                    )
                  ) : (
                    <View style={styles.radioCircle} />
                  )}
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                    {option.text}
                  </Text>
                </View>
                {voted && (
                  <Text style={styles.percentage}>{percentage}%</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.votesCount}>{votes} votes</Text>
        {expiresIn && (
          <>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.expiresIn}>{expiresIn}</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  optionsContainer: {
    gap: 10,
  },
  option: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  optionVoted: {
    backgroundColor: colors.surface,
  },
  progressBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 12,
  },
  emptyCircle: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  optionText: {
    fontSize: 15,
    color: colors.text,
    flex: 1,
  },
  optionTextSelected: {
    fontWeight: '600',
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  votesCount: {
    fontSize: 13,
    color: colors.textMuted,
  },
  dot: {
    color: colors.textMuted,
    marginHorizontal: 8,
  },
  expiresIn: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
