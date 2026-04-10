// src/screens/auth/LoginScreen.tsx

import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type ScreenStep = 'login' | 'otp';

const API_URL = 'https://drvatsclinic.com/mywebapp/index.php/api/send_otp/';
const RESEND_API_URL =
  'https://drvatsclinic.com/mywebapp/index.php/api/resend_otp/';
const VERIFY_API_URL =
  'https://drvatsclinic.com/mywebapp/index.php/api/verify_otp/';
const RESEND_SECONDS = 60;

const LoginScreen: React.FC = () => {
  const [step, setStep] = useState<ScreenStep>('login');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (step !== 'otp') {
      return;
    }

    if (secondsLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [step, secondsLeft]);

  const validateMobile = () => {
    const trimmed = mobile.trim();
    if (!trimmed) {
      setError('Please enter mobile number');
      return false;
    }

    if (trimmed.length < 10) {
      setError('Please enter valid mobile number');
      return false;
    }

    return true;
  };

  const sendOtp = async () => {
    if (!validateMobile()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append('mobile', mobile.trim());

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      // Adjust this based on the real API response shape if needed.
      // const data = await response.json();

      setStep('otp');
      setSecondsLeft(RESEND_SECONDS);
      setOtp('');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const onLoginPress = async () => {
    await sendOtp();
  };

  const onResendPress = async () => {
    if (secondsLeft > 0 || loading) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append('mobile', mobile.trim());

      const response = await fetch(RESEND_API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    const trimmedMobile = mobile.trim();
    const trimmedOtp = otp.trim();

    if (!trimmedMobile || trimmedMobile.length < 10) {
      Alert.alert('Error', 'Please enter a valid mobile number');
      return;
    }

    if (!trimmedOtp) {
      Alert.alert('Error', 'Please enter OTP');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('mobile', trimmedMobile);
      formData.append('otp', trimmedOtp);

      const response = await fetch(VERIFY_API_URL, {
        method: 'POST',
        body: formData,
      });

      const text = await response.text();

      let json: { status?: string; message?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        // If API does not return JSON, fall back to raw text
      }

      if (!response.ok || json.status === '0') {
        const message = json.message || 'Wrong OTP.';
        Alert.alert('Verification failed', message);
        return;
      }

      Alert.alert('Thank you', 'OTP verified successfully.', [
        {
          text: 'OK',
          onPress: async () => {
            const encodedMobile = encodeURIComponent(trimmedMobile);
            const url = `https://www.drvatsclinic.com/mywebapp/login/myhome/${encodedMobile}/`;

            try {
              await Linking.openURL(url);
            } catch (linkErr) {
              const msg =
                linkErr instanceof Error
                  ? linkErr.message
                  : 'Unable to open the website.';
              Alert.alert('Error', msg);
            }

            // Reset form back to login step
            setStep('login');
            setMobile('');
            setOtp('');
            setSecondsLeft(RESEND_SECONDS);
          },
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const renderLogin = () => (
    <View style={styles.form}>
      <View style={styles.inputWrapper}>
        <Text style={styles.inputIcon}>📱</Text>
        <TextInput
          style={styles.input}
          placeholder="ENTER MOBILE NUMBER"
          keyboardType="phone-pad"
          placeholderTextColor="#999"
          value={mobile}
          onChangeText={text => {
            setMobile(text);
            if (error) {
              setError(null);
            }
          }}
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={onLoginPress}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'SENDING...' : 'LOGIN'}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderOtp = () => (
    <View style={styles.form}>
      <Text style={styles.subtitle}>
        Enter OTP sent to {mobile.trim() || 'your mobile number'}
      </Text>

      <TextInput
        style={styles.otpInput}
        placeholder="ENTER OTP"
        keyboardType="number-pad"
        placeholderTextColor="#999"
        value={otp}
        onChangeText={setOtp}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={verifyOtp}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'VERIFYING...' : 'VERIFY OTP'}
        </Text>
      </TouchableOpacity>

      <View style={styles.resendRow}>
        <Text style={styles.resendLabel}>
          {secondsLeft > 0
            ? `Resend OTP in ${secondsLeft}s`
            : 'Didn’t receive the OTP?'}
        </Text>
        <TouchableOpacity
          onPress={onResendPress}
          disabled={secondsLeft > 0 || loading}
        >
          <Text
            style={[
              styles.resendButton,
              (secondsLeft > 0 || loading) && styles.resendButtonDisabled,
            ]}
          >
            RESEND
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/images/logo.jpg')}
          style={styles.logo}
        />
        <Text style={styles.title}>DR. VATS CLINIC</Text>
      </View>

      {step === 'login' ? renderLogin() : renderOtp()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  logoContainer: {
    marginTop: 80,
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: '#444',
  },
  form: {
    marginTop: 40,
    width: '80%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  inputIcon: {
    marginRight: 8,
    fontSize: 18,
    color: '#888',
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 14,
    color: '#333',
  },
  button: {
    marginTop: 32,
    backgroundColor: '#c2185b',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
    fontSize: 14,
  },
  otpInput: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 16,
    height: 48,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
    marginBottom: 24,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  resendLabel: {
    fontSize: 13,
    color: '#777',
    marginRight: 6,
  },
  resendButton: {
    fontSize: 13,
    fontWeight: '600',
    color: '#c2185b',
  },
  resendButtonDisabled: {
    color: '#bbb',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  errorText: {
    color: '#d32f2f',
    marginTop: 8,
    fontSize: 13,
  },
});

export default LoginScreen;