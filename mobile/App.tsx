import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useStore } from './src/store/useStore';
import BodhSetuMark from './src/components/BodhSetuMark';
import OnboardingTourBanner from './src/components/OnboardingTourBanner';
import GetStartedScreen from './src/components/GetStartedScreen';
import SignUpScreen from './src/components/SignUpScreen';
import VerifyOtpScreen from './src/components/VerifyOtpScreen';
import SignInScreen from './src/components/SignInScreen';
import HomeScreen from './src/components/HomeScreen';
import ChildrenScreen from './src/components/ChildrenScreen';
import ChildProfileScreen from './src/components/ChildProfileScreen';
import AddChildScreen from './src/components/AddChildScreen';
import EditChildScreen from './src/components/EditChildScreen';
import ChooseTestScreen from './src/components/ChooseTestScreen';
import TestRunnerScreen from './src/components/TestRunnerScreen';
import ScreeningReportScreen from './src/components/ScreeningReportScreen';
import ExerciseGamesScreen from './src/components/ExerciseGamesScreen';
import GameRunnerScreen from './src/components/GameRunnerScreen';
import ServicesScreen from './src/components/ServicesScreen';
import ServiceDetailScreen from './src/components/ServiceDetailScreen';
import MoreScreen from './src/components/MoreScreen';
import {
  AboutUsView,
  AcknowledgementView,
  ContactUsView,
  ProfileView,
} from './src/components/SubPages';

export default function App() {
  const { currentScreen, isRestoringSession, restoreSession } = useStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const renderScreen = () => {
    if (isRestoringSession) {
      return (
        <View style={styles.restoringWrap}>
          <BodhSetuMark size={84} />
          <Text style={styles.restoringBrand}>Bodh Setu</Text>
          <ActivityIndicator color="#2D5A43" size="small" style={{ marginTop: 12 }} />
        </View>
      );
    }
    switch (currentScreen) {
      case 'get-started':
        return <GetStartedScreen />;
      case 'signup':
        return <SignUpScreen />;
      case 'verify-otp':
        return <VerifyOtpScreen />;
      case 'signin':
        return <SignInScreen />;
      case 'home':
        return <HomeScreen />;
      case 'children':
        return <ChildrenScreen />;
      case 'child-detail':
        return <ChildProfileScreen />;
      case 'add-child':
        return <AddChildScreen />;
      case 'edit-child':
        return <EditChildScreen />;
      case 'choose-test':
        return <ChooseTestScreen />;
      case 'test-runner':
        return <TestRunnerScreen />;
      case 'screening-report':
        return <ScreeningReportScreen />;
      case 'exercise-games':
        return <ExerciseGamesScreen />;
      case 'game-runner':
        return <GameRunnerScreen />;
      case 'services':
        return <ServicesScreen />;
      case 'service-detail':
        return <ServiceDetailScreen />;
      case 'more':
        return <MoreScreen />;
      case 'profile-view':
        return <ProfileView />;
      case 'about-us':
        return <AboutUsView />;
      case 'acknowledgement':
        return <AcknowledgementView />;
      case 'contact-us':
        return <ContactUsView />;
      default:
        return <GetStartedScreen />;
    }
  };

  if (Platform.OS === 'web') {
    return (
      <SafeAreaProvider>
        <View style={styles.webBackdrop}>
          <View style={styles.webFrame}>
            <OnboardingTourBanner />
            <View style={styles.body}>{renderScreen()}</View>
          </View>
        </View>
      </SafeAreaProvider>
    );
  }

  const isEdgeToEdgeOpening = !isRestoringSession && currentScreen === 'get-started';

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={styles.safe}
        edges={isEdgeToEdgeOpening ? ['left', 'right'] : ['top', 'bottom', 'left', 'right']}
      >
        <StatusBar style="dark" translucent backgroundColor="transparent" />
        <OnboardingTourBanner />
        <View style={styles.body}>{renderScreen()}</View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E5E9E2',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#FAFDF7',
    borderRadius: 36,
    borderWidth: 8,
    borderColor: '#1E2E24',
    overflow: 'hidden',
  },
  safe: {
    flex: 1,
    backgroundColor: '#FAFDF7',
  },
  body: {
    flex: 1,
    backgroundColor: '#F6F9F2',
  },
  restoringWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAF5ED',
    gap: 6,
  },
  restoringBrand: {
    fontSize: 22,
    fontWeight: '800',
    color: '#214A52',
    marginTop: 8,
  },
});
