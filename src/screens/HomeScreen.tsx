import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  Platform,
  Animated,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { 
  checkIn as checkInApi, 
  startBreak as startBreakApi, 
  endBreak as endBreakApi, 
  checkout as checkoutApi, 
  getTodayShift,
  getShiftHistory 
} from '../api/shifts';

interface HomeScreenProps {
  navigation: any;
}

const { width } = Dimensions.get('window');

// Date data
const dates = [
  { day: 'Wed', date: 8, selected: true },
  { day: 'Thu', date: 9, selected: false },
  { day: 'Fri', date: 10, selected: false },
  { day: 'Sat', date: 11, selected: false },
  { day: 'Sun', date: 12, selected: false },
  { day: 'Mon', date: 13, selected: false },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState(8);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2024, 9, 8)); // October 8, 2024
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [currentShift, setCurrentShift] = useState<any | null>(null);
  const [loadingShift, setLoadingShift] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isBreakModalVisible, setIsBreakModalVisible] = useState(false);
  const [selectedBreakType, setSelectedBreakType] = useState<string | null>(null);
  const [showBreakTypeDropdown, setShowBreakTypeDropdown] = useState(false);
  const [breakTypeModalAnim] = useState(new Animated.Value(0));
  const [refreshing, setRefreshing] = useState(false);
  const { logout, user } = useAuth();

  const formatTime = useCallback((date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes} ${ampm}`;
  }, []);

  const calculateDuration = (startTime: string, endTime: string | null): string => {
    if (!endTime) return '';
    
    // Parse start and end times
    const parseTime = (timeStr: string): { hours: number; minutes: number } => {
      const [time, period] = timeStr.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) hour24 += 12;
      if (period === 'AM' && hours === 12) hour24 = 0;
      return { hours: hour24, minutes };
    };

    const start = parseTime(startTime);
    const end = parseTime(endTime);
    
    // Calculate difference in minutes
    const startMinutes = start.hours * 60 + start.minutes;
    const endMinutes = end.hours * 60 + end.minutes;
    let diffMinutes = endMinutes - startMinutes;
    
    // Handle day rollover
    if (diffMinutes < 0) {
      diffMinutes += 24 * 60;
    }
    
    // Format duration
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  };

  const applyShiftState = useCallback((shiftData: any | null) => {
    setCurrentShift(shiftData);

    if (!shiftData) {
      setIsCheckedIn(false);
      setCheckInTime(null);
      setCheckOutTime(null);
      setBreaks([]);
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
      return;
    }

    const checkInDate = shiftData.checkInAt ? new Date(shiftData.checkInAt) : null;
    const checkOutDate = shiftData.checkOutAt ? new Date(shiftData.checkOutAt) : null;

    setCheckInTime(checkInDate ? formatTime(checkInDate) : null);
    setCheckOutTime(checkOutDate ? formatTime(checkOutDate) : null);

    const isActive = !checkOutDate;
    setIsCheckedIn(isActive);

    Animated.timing(fadeAnim, {
      toValue: isActive ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const mappedBreaks = (shiftData.breaks ?? []).map((breakItem: any) => {
      const startDate = breakItem.start ? new Date(breakItem.start) : null;
      const endDate = breakItem.end ? new Date(breakItem.end) : null;

      return {
        type: breakItem.type || 'Break',
        start: startDate ? formatTime(startDate) : '',
        end: endDate ? formatTime(endDate) : null,
        status: endDate ? 'Done' as const : 'Active' as const,
      };
    });

    setBreaks(mappedBreaks);
  }, [fadeAnim, formatTime]);

  const loadShift = useCallback(async (showRefreshing = false) => {
    if (!user?.id) {
      applyShiftState(null);
      return;
    }

    try {
      if (showRefreshing) {
        setRefreshing(true);
      } else {
        setLoadingShift(true);
      }
      const response = await getTodayShift(user.id);
      applyShiftState(response?.shift ?? null);
    } catch (error: any) {
      console.error('Failed to fetch today\'s shift:', error);
      const errorMessage = error?.response?.data?.error || error?.message || 'Failed to load shift data';
      if (showRefreshing) {
        Alert.alert('Refresh Failed', errorMessage);
      }
    } finally {
      setLoadingShift(false);
      setRefreshing(false);
    }
  }, [applyShiftState, user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadShift();
    }, [loadShift])
  );

  const handleCheckIn = async () => {
    if (!user?.id) {
      Alert.alert('Login required', 'Please sign in to check in.');
      return;
    }

    try {
      setIsActionLoading(true);
      const shift = await checkInApi(user.id);
      if (shift) {
        applyShiftState(shift);
        Alert.alert('Success', 'Checked in successfully!');
      }
    } catch (error: any) {
      console.error('Check-in failed:', error);
      const message = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to check in.';
      Alert.alert('Check-in failed', message);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!user?.id) {
      Alert.alert('Login required', 'Please sign in to check out.');
      return;
    }

    try {
      setIsActionLoading(true);
      const shift = await checkoutApi(user.id);
      if (shift) {
        applyShiftState(shift);
        Alert.alert('Success', 'Checked out successfully!');
      }
    } catch (error: any) {
      console.error('Checkout failed:', error);
      const message = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to check out.';
      Alert.alert('Checkout failed', message);
    } finally {
      setIsActionLoading(false);
    }
  };

  const [breaks, setBreaks] = useState<
    Array<{
      type: string;
      start: string;
      end: string | null;
      status: 'Active' | 'Done';
    }>
  >([]);

  const breakTypes = [
    'General',
    'Lunch Break',
    'Coffee Break',
    'Personal Break',
    'Meal Break',
  ];

  const handleOpenBreakModal = () => {
    if (!currentShift) {
      Alert.alert('No active shift', 'Check in before starting a break.');
      return;
    }

    if (currentShift.status === 'on_break') {
      Alert.alert('Break in progress', 'Finish your current break before starting another.');
      return;
    }

    setIsBreakModalVisible(true);
    Animated.timing(breakTypeModalAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseBreakModal = () => {
    Animated.timing(breakTypeModalAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setIsBreakModalVisible(false);
      setSelectedBreakType(null);
      setShowBreakTypeDropdown(false);
    });
  };

  const handleStartBreak = async () => {
    if (!user?.id) {
      Alert.alert('Login required', 'Please sign in to manage breaks.');
      return;
    }

    if (!currentShift) {
      Alert.alert('No active shift', 'Check in before starting a break.');
      return;
    }

    if (!selectedBreakType) {
      Alert.alert('Select break type', 'Please choose a break type to continue.');
      return;
    }

    try {
      setIsActionLoading(true);
      const shift = await startBreakApi(user.id, selectedBreakType);
      if (shift) {
        applyShiftState(shift);
        handleCloseBreakModal();
        Alert.alert('Success', 'Break started successfully!');
      }
    } catch (error: any) {
      console.error('Start break failed:', error);
      const message = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to start break.';
      Alert.alert('Start break failed', message);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleStopBreak = async (index: number) => {
    if (!user?.id) {
      Alert.alert('Login required', 'Please sign in to manage breaks.');
      return;
    }

    if (!currentShift) {
      Alert.alert('No active shift', 'Check in before ending a break.');
      return;
    }

    const activeBreakIndex = breaks.findIndex((breakItem) => breakItem.status === 'Active');
    if (activeBreakIndex === -1) {
      Alert.alert('No open break', 'You have no active break to end.');
      return;
    }

    if (activeBreakIndex !== index) {
      Alert.alert('Active break in progress', 'Only the current active break can be ended.');
      return;
    }

    try {
      setIsActionLoading(true);
      const shift = await endBreakApi(user.id);
      if (shift) {
        applyShiftState(shift);
        Alert.alert('Success', 'Break ended successfully!');
      }
    } catch (error: any) {
      console.error('End break failed:', error);
      const message = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to end break.';
      Alert.alert('End break failed', message);
    } finally {
      setIsActionLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const getDayName = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const handleDateSelect = (date: Date) => {
    setCurrentDate(date);
    setSelectedDate(date.getDate());
    setShowDatePicker(false);
  };

  const generateDateCards = () => {
    const cards = [];
    const today = new Date(currentDate);
    for (let i = -3; i <= 3; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      cards.push({
        day: getDayName(date),
        date: date.getDate(),
        fullDate: date,
        selected: date.getDate() === currentDate.getDate() && 
                  date.getMonth() === currentDate.getMonth() &&
                  date.getFullYear() === currentDate.getFullYear(),
      });
    }
    return cards;
  };

  const handleLogout = async () => {
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const handleExit = () => {
    handleLogout();
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        {/* Gradient background */}
        <View style={[styles.gradientOverlay, styles.gradientTop]} />
        
        {/* Blur circles */}
        <View style={[styles.blurCircle, styles.blurCircleTopLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleTopRight]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomRight]} />
      </View>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadShift(true)}
              tintColor="#0AADA8"
              colors={['#0AADA8']}
            />
          }
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Text style={styles.title}>Today's Schedule</Text>
              <View style={styles.headerIcons}>
                {/* Profile Icon */}
                <TouchableOpacity 
                  style={styles.profileIconContainer}
                  onPress={() => navigation.navigate('ProfileTab')}
                  activeOpacity={0.7}
                >
                  <Icon name="account-outline" size={20} color="#007C64" />
                </TouchableOpacity>
                {/* Exit Icon */}
                <TouchableOpacity 
                  style={styles.exitIconContainer}
                  onPress={handleExit}
                  activeOpacity={0.7}
                >
                  <Icon name="exit-to-app" size={20} color="#007C64" />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.subtitle}>Manage your volunteer activities</Text>
          </View>

          {/* Select Date Section */}
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Select Date</Text>
              <TouchableOpacity 
                onPress={() => setShowDatePicker(true)}
                style={styles.calendarEmojiButton}
                activeOpacity={0.7}
              >
                <Text style={styles.calendarEmoji}>📅</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateCardsContainer}
            >
              {generateDateCards().map((item, index) => (
            <TouchableOpacity
                  key={`${item.date}-${index}`}
              style={[
                    styles.dateCard,
                    item.selected && styles.dateCardSelected,
              ]}
                  onPress={() => handleDateSelect(item.fullDate)}
            >
              <Text
                style={[
                      styles.dateDay,
                      item.selected && styles.dateDaySelected,
                    ]}
                  >
                    {item.day}
                  </Text>
                  <Text
                    style={[
                      styles.dateNumber,
                      item.selected && styles.dateNumberSelected,
                    ]}
                  >
                    {item.date}
                  </Text>
                  {item.selected && (
                    <View style={styles.dateDot} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Schedule Card */}
          <View style={styles.scheduleCard}>
            {/* Calendar Icon and Date */}
            <View style={styles.scheduleHeader}>
              <TouchableOpacity 
                style={styles.calendarIconContainer}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.7}
              >
                <Icon name="calendar-month" size={36} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.scheduleDate}>{formatDate(currentDate)}</Text>
            </View>

            {/* Check-In and Check-Out Times */}
            <View style={styles.timeSection}>
              <View style={styles.timeBlock}>
                <View style={styles.timeBoxContent}>
                  <Text style={styles.timeLabel}>CHECK-IN</Text>
                  {checkInTime ? (
                    <View style={styles.timeRow}>
                      <Icon name="clock-outline" size={16} color="#7A7A7A" style={{ marginRight: 6 }} />
                      <Text style={styles.timeValue}>{checkInTime}</Text>
                    </View>
                  ) : (
                    <View style={styles.timeRow}>
                      <Icon name="clock-outline" size={16} color="#7A7A7A" style={{ marginRight: 6 }} />
                      <Text style={styles.timePlaceholder}>--:-- --</Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={[styles.timeBlock, styles.timeBlockLast]}>
                <View style={styles.timeBoxContent}>
                  <Text style={styles.timeLabel}>CHECK-OUT</Text>
                  {checkOutTime ? (
                    <View style={styles.timeRow}>
                      <Icon name="clock-outline" size={16} color="#7A7A7A" style={{ marginRight: 6 }} />
                      <Text style={styles.timeValue}>{checkOutTime}</Text>
                    </View>
                  ) : (
                    <View style={styles.timeRow}>
                      <Icon name="clock-outline" size={16} color="#7A7A7A" style={{ marginRight: 6 }} />
                      <Text style={styles.timePlaceholder}>--:-- --</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            {/* Slide to Check In/Out Bar */}
            <TouchableOpacity 
              style={[
                styles.slideToCheckIn,
                isCheckedIn && styles.slideToCheckOut,
                (isActionLoading || loadingShift) && { opacity: 0.6 },
              ]}
              onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
              activeOpacity={0.8}
              disabled={isActionLoading || loadingShift}
            >
              <TouchableOpacity 
                style={[
                  styles.slideArrowButton,
                  isCheckedIn && styles.slideArrowButtonOut,
                ]}
                activeOpacity={0.8}
              >
                <Icon name="chevron-right" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={[
                styles.slideText,
                isCheckedIn && styles.slideTextOut,
              ]}>
                {isCheckedIn ? 'Slide to Check Out' : 'Slide to Check In'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Take a Break Button - Only visible when checked in */}
          <Animated.View 
            style={[
              styles.breakSection,
              { opacity: fadeAnim },
            ]}
            pointerEvents={isCheckedIn ? 'auto' : 'none'}
          >
            {isCheckedIn && (
              <>
                <TouchableOpacity 
                  style={[
                    styles.takeBreakButton,
                    isActionLoading && { opacity: 0.6 },
                  ]} 
                  activeOpacity={0.8}
                  onPress={handleOpenBreakModal}
                  disabled={isActionLoading}
                >
                  <Icon name="coffee" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.takeBreakText}>Take a Break</Text>
                </TouchableOpacity>

                {/* Today's Breaks Card */}
                <View style={styles.breaksCard}>
                  <View style={styles.breaksCardHeader}>
                    <Text style={styles.breaksCardTitle}>Today's Breaks</Text>
                    <Text style={styles.breaksCardSubtitle}>{breaks.length} breaks</Text>
                  </View>
                  {breaks.map((breakItem, index) => (
                    <View key={index}>
                      {index > 0 && <View style={styles.breakDivider} />}
                      <View style={styles.breakRow}>
                        <View style={styles.breakRowLeft}>
                          <Text style={styles.breakType}>{breakItem.type}</Text>
                          <View style={styles.breakTimeRow}>
                            <Text style={styles.breakTimeLabel}>Start:</Text>
                            <Text style={[styles.breakTimeValue, { marginRight: 16 }]}>{breakItem.start}</Text>
                            <Text style={styles.breakTimeLabel}>End:</Text>
                            {breakItem.end ? (
                              <Text style={styles.breakTimeValue}>{breakItem.end}</Text>
                            ) : (
                              <Text style={styles.timePlaceholder}>--:-- --</Text>
                            )}
                          </View>
                          {breakItem.end && (
                            <View style={styles.breakDurationRow}>
                              <Text style={styles.breakDurationLabel}>Duration:</Text>
                              <Text style={styles.breakDurationValue}>
                                {calculateDuration(breakItem.start, breakItem.end)}
                              </Text>
                            </View>
                          )}
                        </View>
                        {breakItem.status === 'Active' ? (
                          <TouchableOpacity
                            style={[
                              styles.stopBreakButton,
                              isActionLoading && { opacity: 0.6 },
                            ]}
                            onPress={() => handleStopBreak(index)}
                            activeOpacity={0.7}
                            disabled={isActionLoading}
                          >
                            <Icon name="stop-circle" size={16} color="#FFFFFF" />
                            <Text style={styles.stopBreakText}>Stop</Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.breakStatus}>
                            <Icon name="check-circle" size={16} color="#3ECF8E" />
                            <Text style={styles.breakStatusText}>Done</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}
          </Animated.View>
        </ScrollView>

        {/* Date Picker Modal */}
        <Modal
          visible={showDatePicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Date</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={styles.modalCloseButton}
                >
                  <Icon name="close" size={24} color="#1E1E1E" />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.datePickerScroll}>
                {Array.from({ length: 90 }, (_, i) => {
                  const today = new Date();
                  const date = new Date(today);
                  date.setDate(today.getDate() - 30 + i);
                  const isSelected = 
                    date.getDate() === currentDate.getDate() &&
                    date.getMonth() === currentDate.getMonth() &&
                    date.getFullYear() === currentDate.getFullYear();
                  
                  const monthName = date.toLocaleDateString('en-US', { month: 'short' });
                  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNumber = date.getDate();
                  
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[
                        styles.datePickerItem,
                        isSelected && styles.datePickerItemSelected,
                      ]}
                      onPress={() => handleDateSelect(date)}
                    >
                      <Text style={[
                        styles.datePickerText,
                        isSelected && styles.datePickerTextSelected,
                      ]}>
                        {`${dayName}, ${monthName} ${dayNumber}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
      </View>
        </Modal>

        {/* Break Type Selection Modal */}
        <Modal
          visible={isBreakModalVisible}
          transparent={true}
          animationType="none"
          onRequestClose={handleCloseBreakModal}
        >
          <TouchableOpacity
            style={styles.breakModalOverlay}
            activeOpacity={1}
            onPress={handleCloseBreakModal}
          >
            <Animated.View
              style={[
                styles.breakModalContainer,
                {
                  transform: [{
                    translateY: breakTypeModalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [400, 0],
                    }),
                  }],
                  opacity: breakTypeModalAnim,
                },
              ]}
            >
              <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                {/* Handle Indicator */}
                <View style={styles.modalHandle} />

                {/* Modal Content */}
                <View style={styles.breakModalContent}>
                  <Text style={styles.breakModalTitle}>Select Break Type</Text>
                  <Text style={styles.breakModalSubtitle}>
                    Choose the type of break you'd like to take and the system will track your time away.
                  </Text>

                  {/* Break Type Dropdown */}
                  <View style={styles.breakTypeDropdownContainer}>
                    <TouchableOpacity
                      style={styles.breakTypeDropdown}
                      onPress={() => setShowBreakTypeDropdown(!showBreakTypeDropdown)}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        styles.breakTypeDropdownText,
                        !selectedBreakType && styles.breakTypeDropdownPlaceholder,
                      ]}>
                        {selectedBreakType || 'Select break type'}
                      </Text>
                      <Icon
                        name={showBreakTypeDropdown ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="#7A7A7A"
                      />
                    </TouchableOpacity>

                    {/* Dropdown Options */}
                    {showBreakTypeDropdown && (
                      <View style={styles.breakTypeOptions}>
                        {breakTypes.map((type, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.breakTypeOption,
                              index === breakTypes.length - 1 && styles.breakTypeOptionLast,
                            ]}
                            onPress={() => {
                              setSelectedBreakType(type);
                              setShowBreakTypeDropdown(false);
                            }}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.breakTypeOptionText}>{type}</Text>
                            {selectedBreakType === type && (
                              <Icon name="check" size={20} color="#0AADA8" />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.breakModalButtons}>
                    <TouchableOpacity
                      style={styles.breakModalCancelButton}
                      onPress={handleCloseBreakModal}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.breakModalCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.breakModalStartButton,
                        !selectedBreakType && styles.breakModalStartButtonDisabled,
                      ]}
                      onPress={handleStartBreak}
                      activeOpacity={0.7}
                      disabled={!selectedBreakType}
                    >
                      <Text style={styles.breakModalStartText}>Start Break</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>
        </Modal>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <TouchableOpacity 
            style={[styles.navItem, styles.navItemActive]}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <View style={styles.navIconContainer}>
              <Icon name="home" size={24} color="#0AADA8" />
            </View>
            <Text style={styles.navLabelActive}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('TasksTab')}
          >
            <Icon name="checkbox-marked-circle-outline" size={24} color="#999999" />
            <Text style={styles.navLabel}>Tasks</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('ProfileTab')}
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
    backgroundColor: '#F5FBF9',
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
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: -36, // Moved up 1cm (was 2, now -36)
  },
  headerIcons: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B8F0E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  exitIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFE5D4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 30,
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
  section: {
    paddingTop: 0, // Moved up 1cm (was 38px)
    paddingBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0D1821',
    fontFamily: 'System',
    letterSpacing: -0.3,
  },
  calendarEmojiButton: {
    padding: 4,
  },
  calendarEmoji: {
    fontSize: 24,
  },
  dateCardsContainer: {
    paddingHorizontal: 24,
    paddingRight: 24,
  },
  dateCard: {
    width: 60,
    height: 90,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateCardSelected: {
    backgroundColor: '#4ED4B8',
    borderColor: '#0AADA8',
    borderWidth: 3,
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  dateDay: {
    fontSize: 12,
    fontWeight: '400',
    color: '#7A7A7A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  dateDaySelected: {
    color: '#0AADA8',
    fontWeight: '600',
  },
  dateNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D1821',
    fontFamily: 'System',
  },
  dateNumberSelected: {
    color: '#0AADA8',
    fontWeight: '800',
  },
  dateDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0AADA8',
    marginTop: 4,
  },
  scheduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 24,
    marginTop: 8,
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20, // Moved up 1cm (was 58, now 20)
  },
  calendarIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#0AADA8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  scheduleDate: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0D1821',
    fontFamily: 'System',
    letterSpacing: -0.3,
  },
  timeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20, // Moved up 1cm (was 58, now 20)
  },
  timeBlock: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    padding: 20,
    marginRight: 12,
    minHeight: 110,
  },
  timeBlockLast: {
    marginRight: 0,
  },
  timeBoxContent: {
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    fontFamily: 'System',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  timeValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  timePlaceholder: {
    fontSize: 16,
    fontWeight: '400',
    color: '#C0C0C0',
    fontFamily: 'System',
  },
  slideToCheckIn: {
    backgroundColor: '#4ED4B8',
    borderRadius: 16,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 24,
    position: 'relative',
    width: '100%',
    minWidth: '100%',
  },
  slideToCheckOut: {
    backgroundColor: '#FFF5E9',
  },
  slideArrowButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0AADA8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  slideArrowButtonOut: {
    backgroundColor: '#F26B22',
  },
  slideText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'System',
    flex: 1,
    letterSpacing: 0.2,
  },
  slideTextOut: {
    color: '#F26B22',
  },
  breakSection: {
    marginTop: 20,
    marginHorizontal: 24,
  },
  takeBreakButton: {
    backgroundColor: '#007C64',
    borderRadius: 18,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#007C64',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  takeBreakText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'System',
    letterSpacing: 0.3,
  },
  breaksCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  breaksCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  breaksCardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0D1821',
    fontFamily: 'System',
    letterSpacing: -0.2,
  },
  breaksCardSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#7A7A7A',
    fontFamily: 'System',
  },
  breakDivider: {
    height: 1,
    backgroundColor: '#F1F1F1',
    marginVertical: 16,
  },
  breakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakRowLeft: {
    flex: 1,
  },
  breakType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 8,
    fontFamily: 'System',
  },
  breakTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breakTimeLabel: {
    fontSize: 12,
    color: '#7A7A7A',
    fontFamily: 'System',
  },
  breakTimeValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E1E1E',
    marginRight: 12,
    fontFamily: 'System',
  },
  breakDurationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  breakDurationLabel: {
    fontSize: 12,
    color: '#7A7A7A',
    fontFamily: 'System',
    marginRight: 4,
  },
  breakDurationValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0AADA8',
    fontFamily: 'System',
  },
  breakStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F8F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  breakStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3ECF8E',
    marginLeft: 4,
    fontFamily: 'System',
  },
  breakStatusTextActive: {
    color: '#F26B22',
  },
  stopBreakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F26B22',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  stopBreakText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
    fontFamily: 'System',
  },
  breakModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  breakModalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 20,
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  breakModalContent: {
    paddingHorizontal: 24,
  },
  breakModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E1E1E',
    fontFamily: 'System',
    marginBottom: 4,
  },
  breakModalSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#7A7A7A',
    fontFamily: 'System',
    lineHeight: 20,
    marginBottom: 24,
  },
  breakTypeDropdownContainer: {
    marginBottom: 24,
    position: 'relative',
  },
  breakTypeDropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6E6E6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  breakTypeDropdownText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#1E1E1E',
    fontFamily: 'System',
    flex: 1,
  },
  breakTypeDropdownPlaceholder: {
    color: '#999999',
  },
  breakTypeOptions: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    marginTop: 4,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  breakTypeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  breakTypeOptionLast: {
    borderBottomWidth: 0,
  },
  breakTypeOptionText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  breakModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakModalCancelButton: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6E6E6',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  breakModalCancelText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#7A7A7A',
    fontFamily: 'System',
  },
  breakModalStartButton: {
    flex: 1,
    height: 48,
    backgroundColor: '#00B58D',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakModalStartButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  breakModalStartText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'System',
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
  },
  datePickerItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  datePickerItemSelected: {
    backgroundColor: '#E5F8F1',
  },
  datePickerText: {
    fontSize: 16,
    color: '#1E1E1E',
    fontFamily: 'System',
  },
  datePickerTextSelected: {
    color: '#0AADA8',
    fontWeight: '600',
  },
});
