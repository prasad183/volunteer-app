import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuth } from '../hooks/useAuth';
import { checkTaskReviewStatus, submitTaskReview } from '../api/taskReviews';

interface TaskDetailsScreenProps {
  navigation: any;
  route: {
    params: {
      task: {
        id: string;
        title: string;
        status: 'Upcoming' | 'Processing' | 'Completed';
        date: string;
        time: string;
        location: string;
        description: string;
      };
    };
  };
}

export const TaskDetailsScreen: React.FC<TaskDetailsScreenProps> = ({ navigation, route }) => {
  const { task } = route.params;
  const [selectedVolunteer, setSelectedVolunteer] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<string | null>(null);
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [participantPhone, setParticipantPhone] = useState('');
  const [showVolunteerDropdown, setShowVolunteerDropdown] = useState(false);
  const [surveySubmitted, setSurveySubmitted] = useState(false);
  const [submittedVolunteer, setSubmittedVolunteer] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user } = useAuth();

  const volunteers = ['Maria Garcia', 'John Smith', 'Sarah Johnson', 'Michael Brown'];
  const ratings = ['Excellent', 'Good', 'Fair', 'Poor'];
  const checkboxOptions = [
    'Setup process',
    'Volunteer coordination',
    'Community engagement',
    'Overall experience',
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return '#2196F3';
      case 'Processing':
        return '#FF9800';
      case 'Completed':
        return '#4CAF50';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return '#E3F2FD';
      case 'Processing':
        return '#FFF3E0';
      case 'Completed':
        return '#E8F5E9';
      default:
        return '#F5F5F5';
    }
  };

  const handleCheckboxToggle = (option: string) => {
    setSelectedCheckboxes((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const handleSubmitSurvey = async () => {
    if (!user?.id) {
      Alert.alert('Not logged in', 'Please sign in before submitting a review.');
      return;
    }

    if (!selectedVolunteer) {
      Alert.alert('Missing participant', 'Select a participant before submitting.');
      return;
    }

    if (!selectedRating) {
      Alert.alert('Missing rating', 'Select a rating before submitting.');
      return;
    }

    if (!participantPhone.trim()) {
      Alert.alert('Missing phone', 'Enter the participant phone number.');
      return;
    }

    const trimmedPhone = participantPhone.trim();

    try {
      setIsSubmitting(true);

      const status = await checkTaskReviewStatus(task.id, trimmedPhone);
      if (status.exists) {
        setSurveySubmitted(true);
        setSubmittedVolunteer(selectedVolunteer);
        Alert.alert(
          'Already submitted',
          'A review has already been submitted for this participant and task.'
        );
        return;
      }

      await submitTaskReview({
        taskId: task.id,
        volunteerId: user.id,
        participantName: selectedVolunteer,
        participantPhone: trimmedPhone,
        rating: selectedRating as 'Excellent' | 'Good' | 'Fair' | 'Poor',
        improvements: selectedCheckboxes,
        comment: feedback,
        raw: {
          participantName: selectedVolunteer,
          participantPhone: trimmedPhone,
          rating: selectedRating,
          improvements: selectedCheckboxes,
          comment: feedback,
        },
      });

      setSurveySubmitted(true);
      setSubmittedVolunteer(selectedVolunteer);
      setShowVolunteerDropdown(false);
      Alert.alert('Success', 'Review submitted successfully.');
    } catch (error: any) {
      const message =
        error?.response?.data?.error || error?.message || 'Failed to submit review.';
      Alert.alert('Submit failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVolunteerSelect = (volunteer: string) => {
    // If selecting a different volunteer than the one submitted for, reset survey
    if (submittedVolunteer && volunteer !== submittedVolunteer) {
      setSurveySubmitted(false);
      setSubmittedVolunteer(null);
      setSelectedRating(null);
      setSelectedCheckboxes([]);
      setFeedback('');
      setParticipantPhone('');
    }
    setSelectedVolunteer(volunteer);
    setShowVolunteerDropdown(false);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={{
        position: 'absolute',
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: '#CCE5FF80',
          top: -50,
          left: -50,
          opacity: 0.4,
        }} />
        <View style={{
          position: 'absolute',
          width: 140,
          height: 140,
          borderRadius: 70,
          backgroundColor: '#FFEBEE80',
          top: -30,
          right: -40,
          opacity: 0.33,
        }} />
        <View style={{
          position: 'absolute',
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: '#FFF9C480',
          bottom: -30,
          left: -40,
          opacity: 0.28,
        }} />
        <View style={{
          position: 'absolute',
          width: 110,
          height: 110,
          borderRadius: 55,
          backgroundColor: '#E0F7FA80',
          bottom: -20,
          right: -30,
          opacity: 0.32,
        }} />
      <SafeAreaView style={{flex: 1}} edges={['top']}>
        {/* Top Navigation Bar */}
        <View style={styles.topNav}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-left" size={24} color="#1E1E1E" />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Task Details</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* First Card - Task Info */}
          <View style={styles.card}>
            <View style={styles.taskHeader}>
              <Text style={styles.taskTitleCard}>{task.title}</Text>
              <TouchableOpacity style={styles.directionsButton}>
                <Icon name="directions" size={20} color="#0AADA8" />
                <Text style={styles.directionsButtonText}>Directions</Text>
              </TouchableOpacity>
            </View>

            {/* Status Badge */}
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: getStatusBgColor(task.status),
                  alignSelf: 'flex-start',
                  marginTop: 12,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(task.status) },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(task.status) },
                ]}
              >
                {task.status}
              </Text>
            </View>

            {/* Info Rows */}
            <View style={styles.infoContainer}>
              <View style={styles.infoRow}>
                <Icon name="calendar-outline" size={20} color="#0AADA8" />
                <Text style={styles.infoLabel}>Date</Text>
                <Text style={styles.infoValue}>{task.date}</Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="clock-outline" size={20} color="#0AADA8" />
                <Text style={styles.infoLabel}>Time</Text>
                <Text style={styles.infoValue} numberOfLines={2} ellipsizeMode="tail">{task.time}</Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="map-marker-outline" size={20} color="#0AADA8" />
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{task.location}</Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="account-group-outline" size={20} color="#0AADA8" />
                <Text style={styles.infoLabel}>Volunteer</Text>
                <Text style={styles.infoValue}>5 volunteers</Text>
              </View>
            </View>
          </View>

          {/* Description Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>{task.description}</Text>
          </View>

          {/* Volunteer Script Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Volunteer Script</Text>
            <View style={styles.scriptBox}>
              <Text style={styles.scriptText}>
                Welcome to {task.title}. Please follow the instructions provided
                by the event coordinator. Ensure you sign in upon arrival and
                collect your volunteer badge. If you have any questions, please
                don't hesitate to ask our team members.
              </Text>
            </View>
          </View>

          {/* Data Collection Survey */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Data Collection Survey</Text>

            {/* Volunteer Dropdown */}
            <View style={styles.surveySection}>
              <Text style={styles.surveyLabel}>Select Volunteer</Text>
              <TouchableOpacity
                style={[
                  styles.dropdownButton,
                  surveySubmitted && selectedVolunteer === submittedVolunteer && styles.dropdownButtonDisabled,
                ]}
                onPress={() => {
                  if (submittedVolunteer && selectedVolunteer === submittedVolunteer) {
                    // Don't allow changing volunteer if survey is submitted for current volunteer
                    return;
                  }
                  setShowVolunteerDropdown(!showVolunteerDropdown);
                }}
                disabled={!!(submittedVolunteer && selectedVolunteer === submittedVolunteer)}
              >
                <Text
                  style={[
                    styles.dropdownText,
                    !selectedVolunteer && styles.dropdownPlaceholder,
                    surveySubmitted && selectedVolunteer === submittedVolunteer && styles.dropdownTextDisabled,
                  ]}
                >
                  {selectedVolunteer || 'Select Volunteer'}
                </Text>
                <Icon
                  name={showVolunteerDropdown ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={surveySubmitted && selectedVolunteer === submittedVolunteer ? "#CCCCCC" : "#0AADA8"}
                />
              </TouchableOpacity>
              {showVolunteerDropdown && (
                <View style={styles.dropdownList}>
                  {volunteers.map((volunteer, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dropdownItem,
                        index === volunteers.length - 1 && styles.dropdownItemLast,
                      ]}
                      onPress={() => handleVolunteerSelect(volunteer)}
                    >
                      <Text style={styles.dropdownItemText}>{volunteer}</Text>
                      {selectedVolunteer === volunteer && (
                        <Icon name="check" size={20} color="#0AADA8" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Message when no volunteer selected */}
            {!selectedVolunteer && (
              <View style={styles.noVoterMessageContainer}>
                <Text style={styles.noVoterMessage}>
                  Please select a voter to view or submit a survey.
                </Text>
              </View>
            )}

            {/* Survey Submitted Status Box */}
            {surveySubmitted && submittedVolunteer && selectedVolunteer === submittedVolunteer && (
              <View style={styles.submittedStatusBox}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.submittedStatusText}>
                  Survey already submitted for {submittedVolunteer}
                </Text>
              </View>
            )}

            {/* Survey Form - Only show when volunteer is selected */}
            {selectedVolunteer && (
              <>
                {/* Event Rating Radio Buttons */}
                <View style={styles.surveySection}>
                  <Text style={styles.surveyLabel}>Event Rating</Text>
                  {ratings.map((rating, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.radioOption}
                      onPress={() => {
                        if (!(surveySubmitted && selectedVolunteer === submittedVolunteer)) {
                          setSelectedRating(rating);
                        }
                      }}
                      disabled={surveySubmitted && selectedVolunteer === submittedVolunteer}
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          selectedRating === rating && !(surveySubmitted && selectedVolunteer === submittedVolunteer) && styles.radioCircleSelected,
                          selectedRating === rating && surveySubmitted && selectedVolunteer === submittedVolunteer && styles.radioCircleSelectedGray,
                          surveySubmitted && selectedVolunteer === submittedVolunteer && styles.radioCircleDisabled,
                        ]}
                      >
                        {selectedRating === rating && (
                          <View style={[
                            !(surveySubmitted && selectedVolunteer === submittedVolunteer) && styles.radioInner,
                            surveySubmitted && selectedVolunteer === submittedVolunteer && styles.radioInnerGray,
                          ]} />
                        )}
                      </View>
                      <Text style={[
                        styles.radioLabel,
                        surveySubmitted && selectedVolunteer === submittedVolunteer && styles.radioLabelDisabled,
                      ]}>{rating}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Checkboxes */}
                <View style={styles.surveySection}>
                  <Text style={styles.surveyLabel}>Select all that apply</Text>
                  {checkboxOptions.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.checkboxOption}
                      onPress={() => {
                        if (!(surveySubmitted && selectedVolunteer === submittedVolunteer)) {
                          handleCheckboxToggle(option);
                        }
                      }}
                      disabled={surveySubmitted && selectedVolunteer === submittedVolunteer}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          selectedCheckboxes.includes(option) &&
                            !(surveySubmitted && selectedVolunteer === submittedVolunteer) &&
                            styles.checkboxSelected,
                          surveySubmitted && selectedVolunteer === submittedVolunteer && !selectedCheckboxes.includes(option) && styles.checkboxDisabled,
                          surveySubmitted && selectedVolunteer === submittedVolunteer && selectedCheckboxes.includes(option) && styles.checkboxSelectedGray,
                        ]}
                      >
                        {selectedCheckboxes.includes(option) && (
                          <Icon name="check" size={16} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={[
                        styles.checkboxLabel,
                        surveySubmitted && selectedVolunteer === submittedVolunteer && !selectedCheckboxes.includes(option) && styles.checkboxLabelDisabled,
                        surveySubmitted && selectedVolunteer === submittedVolunteer && selectedCheckboxes.includes(option) && styles.checkboxLabelSelectedGray,
                      ]}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Feedback Text Input */}
                <View style={styles.surveySection}>
                  <Text style={styles.surveyLabel}>Additional Feedback</Text>
                  <TextInput
                    style={[
                      styles.feedbackInput,
                      surveySubmitted && selectedVolunteer === submittedVolunteer && styles.feedbackInputDisabled,
                    ]}
                    placeholder="Enter your feedback here..."
                    placeholderTextColor="#CCCCCC"
                    multiline
                    numberOfLines={4}
                    value={feedback}
                    onChangeText={setFeedback}
                    editable={!(surveySubmitted && selectedVolunteer === submittedVolunteer)}
                  />
                </View>

                {/* Participant Phone */}
                <View style={styles.surveySection}>
                  <Text style={styles.surveyLabel}>Participant Phone</Text>
                  <TextInput
                    style={[
                      styles.feedbackInput,
                      { height: 48 },
                      surveySubmitted && selectedVolunteer === submittedVolunteer && styles.feedbackInputDisabled,
                    ]}
                    placeholder="Enter participant phone"
                    placeholderTextColor="#CCCCCC"
                    keyboardType="phone-pad"
                    value={participantPhone}
                    onChangeText={setParticipantPhone}
                    editable={!(surveySubmitted && selectedVolunteer === submittedVolunteer)}
                  />
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    surveySubmitted && selectedVolunteer === submittedVolunteer && styles.submitButtonDisabled,
                    isSubmitting && styles.submitButtonDisabled,
                  ]}
                  onPress={handleSubmitSurvey}
                  disabled={
                    (surveySubmitted && selectedVolunteer === submittedVolunteer) || isSubmitting
                  }
                >
                  <Text
                    style={[
                      styles.submitButtonText,
                      (surveySubmitted && selectedVolunteer === submittedVolunteer) &&
                        styles.submitButtonTextDisabled,
                    ]}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Survey'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5FBF9',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 4,
  },
  navTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0D1821',
    fontFamily: 'System',
    letterSpacing: -0.3,
  },
  placeholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  taskTitleCard: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0D1821',
    flex: 1,
    marginRight: 12,
    fontFamily: 'System',
    letterSpacing: -0.4,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F8F1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  directionsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0AADA8',
    marginLeft: 6,
    fontFamily: 'System',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'System',
    letterSpacing: 0.2,
  },
  infoContainer: {
    marginTop: 1, // Moved 5mm forward (was 20, now 1)
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666666',
    marginLeft: 12,
    width: 80,
    fontFamily: 'System',
    flexShrink: 0,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    flex: 1,
    fontFamily: 'System',
    flexShrink: 1,
    minWidth: 0,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0D1821',
    marginBottom: 16,
    fontFamily: 'System',
    letterSpacing: -0.3,
  },
  descriptionText: {
    fontSize: 17,
    fontWeight: '400',
    color: '#4A5568',
    lineHeight: 26,
    fontFamily: 'System',
  },
  scriptBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  scriptText: {
    fontSize: 15,
    fontWeight: '400',
    color: '#1E1E1E',
    lineHeight: 22,
    fontFamily: 'System',
  },
  surveySection: {
    marginBottom: 24,
  },
  surveyLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D1821',
    marginBottom: 14,
    fontFamily: 'System',
    letterSpacing: -0.2,
  },
  noVoterMessageContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  noVoterMessage: {
    fontSize: 15,
    fontWeight: '400',
    color: '#7A7A7A',
    fontFamily: 'System',
    textAlign: 'center',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F7F9FB',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  dropdownText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D1821',
    fontFamily: 'System',
  },
  dropdownPlaceholder: {
    color: '#CCCCCC',
  },
  dropdownTextDisabled: {
    color: '#CCCCCC',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemText: {
    fontSize: 15,
    fontWeight: '400',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: '#0AADA8',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0AADA8',
  },
  radioCircleSelectedGray: {
    borderColor: '#9E9E9E',
  },
  radioInnerGray: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#9E9E9E',
  },
  radioLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D1821',
    fontFamily: 'System',
  },
  checkboxOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxSelected: {
    backgroundColor: '#0AADA8',
    borderColor: '#0AADA8',
  },
  checkboxSelectedDisabled: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
    opacity: 1,
  },
  checkboxSelectedGray: {
    backgroundColor: '#9E9E9E',
    borderColor: '#9E9E9E',
    opacity: 1,
  },
  checkboxLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D1821',
    fontFamily: 'System',
  },
  feedbackInput: {
    backgroundColor: '#F7F9FB',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    fontSize: 16,
    color: '#0D1821',
    textAlignVertical: 'top',
    minHeight: 110,
    lineHeight: 24,
    fontFamily: 'System',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'System',
    letterSpacing: 0.3,
  },
  submittedStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  submittedStatusText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2E7D32',
    marginLeft: 12,
    fontFamily: 'System',
  },
  dropdownButtonDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    opacity: 0.6,
  },
  radioCircleDisabled: {
    borderColor: '#CCCCCC',
    opacity: 0.5,
  },
  radioLabelDisabled: {
    color: '#CCCCCC',
  },
  checkboxDisabled: {
    borderColor: '#CCCCCC',
    backgroundColor: '#F5F5F5',
    opacity: 0.5,
  },
  checkboxLabelDisabled: {
    color: '#CCCCCC',
  },
  checkboxLabelSelectedDisabled: {
    color: '#1E1E1E',
    opacity: 0.7,
  },
  checkboxLabelSelectedGray: {
    color: '#1E1E1E',
    opacity: 0.7,
  },
  feedbackInputDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    color: '#CCCCCC',
    opacity: 0.6,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonTextDisabled: {
    color: '#FFFFFF',
  },
});
