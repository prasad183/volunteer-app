import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

interface TasksScreenProps {
  navigation: any;
}

const { width } = Dimensions.get('window');

interface Task {
  id: string;
  title: string;
  status: 'Upcoming' | 'Processing' | 'Completed';
  date: string;
  time: string;
  location: string;
  description: string;
}

const tasks: Task[] = [
  {
    id: '1',
    title: 'Food Distribution Setup',
    status: 'Upcoming',
    date: 'Oct 15, 2024',
    time: '9:00 AM - 12:00 PM',
    location: 'Community Center, Downtown',
    description: 'Help organize and distribute food packages to families in need. Setup starts early morning.',
  },
  {
    id: '2',
    title: 'Senior Care Visit',
    status: 'Processing',
    date: 'Oct 12, 2024',
    time: '2:00 PM - 4:00 PM',
    location: 'Sunset Senior Living',
    description: 'Visit elderly residents, provide companionship, and assist with daily activities.',
  },
  {
    id: '3',
    title: 'Youth Mentoring Session',
    status: 'Completed',
    date: 'Oct 10, 2024',
    time: '3:00 PM - 5:00 PM',
    location: 'Youth Center, Main Street',
    description: 'Conduct one-on-one mentoring sessions with youth, focusing on academic support and career guidance.',
  },
  {
    id: '4',
    title: 'Park Cleanup Initiative',
    status: 'Completed',
    date: 'Oct 8, 2024',
    time: '10:00 AM - 1:00 PM',
    location: 'Riverside Park',
    description: 'Clean up the park area, collect trash, and maintain walking trails for community use.',
  },
];

export const TasksScreen: React.FC<TasksScreenProps> = ({ navigation }) => {
  const [selectedStatus, setSelectedStatus] = useState('All Tasks');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerStep, setDatePickerStep] = useState<'year' | 'month' | 'day'>('year');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const statusOptions = ['All Tasks', 'Upcoming', 'Processing', 'Completed'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return '#2196F3'; // Blue
      case 'Processing':
        return '#FF9800'; // Orange
      case 'Completed':
        return '#4CAF50'; // Green
      default:
        return '#9E9E9E';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'Upcoming':
        return '#BBDEFB'; // Thicker blue
      case 'Processing':
        return '#FFE0B2'; // Thicker orange
      case 'Completed':
        return '#C8E6C9'; // Thicker green
      default:
        return '#F5F5F5';
    }
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const handleYearSelect = (year: number) => {
    setSelectedYear(year);
    setDatePickerStep('month');
  };

  const handleMonthSelect = (month: number) => {
    setSelectedMonth(month);
    setDatePickerStep('day');
  };

  const handleDaySelect = (day: number) => {
    if (selectedYear !== null && selectedMonth !== null) {
      const date = new Date(selectedYear, selectedMonth, day);
      setSelectedDate(formatDate(date));
      setShowDatePicker(false);
      // Reset picker state
      setDatePickerStep('year');
      setSelectedYear(null);
      setSelectedMonth(null);
    }
  };

  const handleDatePickerOpen = () => {
    setShowDatePicker(true);
    setDatePickerStep('year');
    setSelectedYear(null);
    setSelectedMonth(null);
  };

  const handleDatePickerClose = () => {
    setShowDatePicker(false);
    setDatePickerStep('year');
    setSelectedYear(null);
    setSelectedMonth(null);
  };

  const handleBackStep = () => {
    if (datePickerStep === 'day') {
      setDatePickerStep('month');
      setSelectedMonth(null);
    } else if (datePickerStep === 'month') {
      setDatePickerStep('year');
      setSelectedYear(null);
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 10; i <= currentYear + 10; i++) {
      years.push(i);
    }
    return years;
  };

  const getMonths = () => {
    return [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
  };

  const getDays = () => {
    if (selectedYear === null || selectedMonth === null) return [];
    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const filteredTasks = tasks.filter((task) => {
    // Filter by status
    if (selectedStatus !== 'All Tasks' && task.status !== selectedStatus) {
      return false;
    }
    // Filter by date if a date is selected
    if (selectedDate) {
      // Compare the task date with the selected date
      // Both are in format like "Oct 15, 2024"
      if (task.date !== selectedDate) {
        return false;
      }
    }
    return true;
  });

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
      >
          {/* Header */}
        <View style={styles.header}>
            <Text style={styles.title}>My Tasks</Text>
            <Text style={styles.subtitle}>Track your volunteer assignments.</Text>
          </View>

          {/* Filters */}
          <View style={styles.filtersContainer}>
            {/* Status Filter */}
            <View style={styles.filterWrapper}>
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => setShowStatusDropdown(!showStatusDropdown)}
                activeOpacity={0.7}
              >
                <Text style={styles.filterLabel}>Status</Text>
                <View style={styles.filterValueContainer}>
                  <Text style={styles.filterValue}>{selectedStatus}</Text>
                  <Icon
                    name={showStatusDropdown ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#0AADA8"
                  />
                </View>
              </TouchableOpacity>

              {/* Status Dropdown */}
              {showStatusDropdown && (
                <View style={styles.dropdownContainer}>
                  {statusOptions.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dropdownItem,
                        index === statusOptions.length - 1 && styles.dropdownItemLast,
                      ]}
                      onPress={() => {
                        setSelectedStatus(option);
                        setShowStatusDropdown(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          selectedStatus === option && styles.dropdownItemTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                      {selectedStatus === option && (
                        <Icon name="check" size={20} color="#0AADA8" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Date Filter */}
            <View style={[styles.filterWrapper, styles.filterWrapperLast]}>
              <View style={styles.filterButton}>
                <Text style={styles.filterLabel}>Date</Text>
                <View style={styles.filterValueContainer}>
                  <Text style={[styles.filterValue, !selectedDate && styles.filterValuePlaceholder]}>
                    {selectedDate || 'Pick a date'}
                  </Text>
                  <View style={styles.dateFilterActions}>
                    {selectedDate && (
                      <TouchableOpacity
                        onPress={() => setSelectedDate(null)}
                        activeOpacity={0.7}
                        style={styles.clearDateButton}
                      >
                        <Icon name="close-circle" size={18} color="#CCCCCC" />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={handleDatePickerOpen}
                      activeOpacity={0.7}
                    >
                      <Icon name="calendar" size={20} color="#0AADA8" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Date Picker Modal */}
          <Modal
            visible={showDatePicker}
            transparent={true}
            animationType="slide"
            onRequestClose={handleDatePickerClose}
          >
            <TouchableWithoutFeedback onPress={handleDatePickerClose}>
              <View style={styles.modalOverlay}>
                <TouchableWithoutFeedback>
                  <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                      <View style={styles.modalHeaderLeft}>
                        {datePickerStep !== 'year' && (
                          <TouchableOpacity
                            onPress={handleBackStep}
                            style={styles.modalBackButton}
                          >
                            <Icon name="arrow-left" size={24} color="#0AADA8" />
                          </TouchableOpacity>
                        )}
                        <Text style={styles.modalTitle}>
                          {datePickerStep === 'year' && 'Select Year'}
                          {datePickerStep === 'month' && 'Select Month'}
                          {datePickerStep === 'day' && 'Select Day'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={handleDatePickerClose}
                        style={styles.modalCloseButton}
                      >
                        <Icon name="close" size={24} color="#1E1E1E" />
                      </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.datePickerScroll}>
                      {datePickerStep === 'year' && (
                        <View style={styles.yearGrid}>
                          {getYears().map((year) => (
                            <TouchableOpacity
                              key={year}
                              style={[
                                styles.yearItem,
                                selectedYear === year && styles.yearItemSelected,
                              ]}
                              onPress={() => handleYearSelect(year)}
                            >
                              <Text
                                style={[
                                  styles.yearText,
                                  selectedYear === year && styles.yearTextSelected,
                                ]}
                              >
                                {year}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}

                      {datePickerStep === 'month' && (
                        <View style={styles.monthGrid}>
                          {getMonths().map((month, index) => (
                            <TouchableOpacity
                              key={index}
                              style={[
                                styles.monthItem,
                                selectedMonth === index && styles.monthItemSelected,
                              ]}
                              onPress={() => handleMonthSelect(index)}
                            >
                              <Text
                                style={[
                                  styles.monthText,
                                  selectedMonth === index && styles.monthTextSelected,
                                ]}
                              >
                                {month}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}

                      {datePickerStep === 'day' && selectedYear !== null && selectedMonth !== null && (
                        <View style={styles.dayGrid}>
                          {getDays().map((day) => (
                            <TouchableOpacity
                              key={day}
                              style={[
                                styles.dayItem,
                                selectedDate === formatDate(new Date(selectedYear, selectedMonth, day)) &&
                                  styles.dayItemSelected,
                              ]}
                              onPress={() => handleDaySelect(day)}
                            >
                              <Text
                                style={[
                                  styles.dayText,
                                  selectedDate === formatDate(new Date(selectedYear, selectedMonth, day)) &&
                                    styles.dayTextSelected,
                                ]}
                              >
                                {day}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </ScrollView>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>

          {/* Task Cards */}
          <View style={styles.tasksContainer}>
            {filteredTasks.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Icon name="calendar-check-outline" size={64} color="#CCCCCC" />
                <Text style={styles.emptyStateText}>
                  {selectedDate ? 'No tasks are available today.' : 'No tasks found.'}
                </Text>
              </View>
            ) : (
              filteredTasks.map((task, index) => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskCard}
                  onPress={() => navigation.navigate('TaskDetails', { task })}
                  activeOpacity={0.7}
                >
                  {/* Top Row with Status Badge and Chevron Icon */}
                  <View style={styles.taskCardTopRow}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusBgColor(task.status) },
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
                    <Icon name="chevron-right" size={24} color="#CCCCCC" style={styles.taskChevron} />
                  </View>

                  {/* Title */}
                  <Text style={styles.taskTitle}>{task.title}</Text>

                  {/* Date and Time */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                      <Icon name="calendar-outline" size={16} color="#0AADA8" />
                      <Text style={styles.infoText}>{task.date}</Text>
                    </View>
                    <Text style={styles.infoSeparator}>•</Text>
                    <View style={styles.infoItem}>
                      <Icon name="clock-outline" size={16} color="#0AADA8" />
                      <Text style={styles.infoText}>{task.time}</Text>
                    </View>
                  </View>

                  {/* Location */}
                  <View style={styles.locationRow}>
                    <Icon name="map-marker-outline" size={16} color="#0AADA8" />
                    <Text style={styles.locationText}>{task.location}</Text>
                  </View>

                  {/* Description */}
                  <Text style={styles.description}>{task.description}</Text>
                </TouchableOpacity>
              ))
            )}
        </View>
      </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.getParent()?.navigate('HomeTab')}
          >
            <Icon name="home" size={24} color="#999999" />
            <Text style={styles.navLabel}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.navItem, styles.navItemActive]}
            onPress={() => {
              // Navigate to parent tab and reset stack to TasksList
              navigation.getParent()?.navigate('TasksTab');
              if (navigation.canGoBack()) {
                navigation.navigate('TasksList');
              }
            }}
          >
            <View style={styles.navIconContainer}>
              <Icon name="checkbox-marked-circle-outline" size={24} color="#0AADA8" />
            </View>
            <Text style={styles.navLabelActive}>Tasks</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.getParent()?.navigate('ProfileTab')}
          >
            <Icon name="account" size={24} color="#999999" />
            <Text style={styles.navLabel}>Profile</Text>
          </TouchableOpacity>
        </View>
    </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.4,
  },
  gradientTop: {
    backgroundColor: '#E0F7F3',
  },
  blurCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  blurCircleTopLeft: {
    top: -100,
    left: -100,
    backgroundColor: '#00BFA6',
    opacity: 0.1,
  },
  blurCircleTopRight: {
    top: 50,
    right: -80,
    backgroundColor: '#00BFA6',
    opacity: 0.08,
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  blurCircleBottomLeft: {
    bottom: 100,
    left: -80,
    backgroundColor: '#00BFA6',
    opacity: 0.06,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  blurCircleBottomRight: {
    bottom: -100,
    right: -60,
    backgroundColor: '#00BFA6',
    opacity: 0.05,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0D1821',
    marginBottom: 8,
    fontFamily: 'System',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4A5568',
    fontFamily: 'System',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  filterWrapper: {
    flex: 1,
    position: 'relative',
    marginRight: 12,
  },
  filterWrapperLast: {
    marginRight: 0,
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 6,
    fontFamily: 'System',
  },
  filterValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateFilterActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearDateButton: {
    marginRight: 8,
  },
  filterValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  filterValuePlaceholder: {
    color: '#CCCCCC',
  },
  dropdownContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 4,
    zIndex: 1000,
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
    fontSize: 14,
    fontWeight: '400',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  dropdownItemTextSelected: {
    fontWeight: '600',
    color: '#0AADA8',
  },
  tasksContainer: {
    paddingHorizontal: 24,
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#7A7A7A',
    marginTop: 16,
    textAlign: 'center',
    fontFamily: 'System',
  },
  taskCard: {
    backgroundColor: '#E5F8F1',
    borderRadius: 20,
    padding: 32,
    marginBottom: 32,
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 28,
    elevation: 20,
    position: 'relative',
    borderWidth: 3,
    borderColor: '#B8F0E0',
    borderTopWidth: 1,
    borderTopColor: '#F0FCF9',
    borderLeftWidth: 2,
    borderLeftColor: '#D0F0E8',
    borderRightWidth: 5,
    borderRightColor: '#4ED4B8',
    borderBottomWidth: 6,
    borderBottomColor: '#0AADA8',
  },
  taskCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  taskChevron: {
    marginLeft: 'auto',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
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
  taskTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 18,
    fontFamily: 'System',
    letterSpacing: -0.2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 7, // Moved 5mm forward (was 12, now 7)
    flexWrap: 'nowrap',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4, // Reduced for 5mm spacing (was 12)
  },
  infoSeparator: {
    fontSize: 15,
    color: '#CCCCCC',
    marginRight: 4, // Reduced for 5mm spacing (was 12)
    fontFamily: 'System',
  },
  infoText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    marginLeft: 8,
    fontFamily: 'System',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  locationText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
    marginLeft: 8,
    fontFamily: 'System',
  },
  description: {
    fontSize: 16,
    fontWeight: '400',
    color: '#333333',
    lineHeight: 24,
    fontFamily: 'System',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalBackButton: {
    marginRight: 12,
    padding: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  modalCloseButton: {
    padding: 4,
  },
  datePickerScroll: {
    maxHeight: 400,
    padding: 16,
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  yearItem: {
    width: '30%',
    aspectRatio: 2,
    backgroundColor: '#F7F9FB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  yearItemSelected: {
    backgroundColor: '#E5F8F1',
    borderColor: '#0AADA8',
    borderWidth: 2,
  },
  yearText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  yearTextSelected: {
    color: '#0AADA8',
    fontWeight: '700',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  monthItem: {
    width: '48%',
    backgroundColor: '#F7F9FB',
    borderRadius: 12,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  monthItemSelected: {
    backgroundColor: '#E5F8F1',
    borderColor: '#0AADA8',
    borderWidth: 2,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  monthTextSelected: {
    color: '#0AADA8',
    fontWeight: '700',
  },
  dayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayItem: {
    width: '13.5%',
    aspectRatio: 1,
    backgroundColor: '#F7F9FB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dayItemSelected: {
    backgroundColor: '#E5F8F1',
    borderColor: '#0AADA8',
    borderWidth: 2,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  dayTextSelected: {
    color: '#0AADA8',
    fontWeight: '700',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 24,
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: '#E5F8F1',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navIconContainer: {
    marginBottom: 4,
  },
  navLabel: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
    fontFamily: 'System',
  },
  navLabelActive: {
    fontSize: 12,
    color: '#0AADA8',
    marginTop: 4,
    fontWeight: '600',
    fontFamily: 'System',
  },
});

