import { Link, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { AuthField, BrandLogo, ErrorBanner, PrimaryButton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/auth';
import { colors } from '@/theme/colors';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width - 56, 300);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    setGeneralError(null);
    setFieldErrors({});

    if (!email.trim() || !password) {
      setGeneralError('Ingresa tu correo y contraseña para continuar.');
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/home');
    } catch (error) {
      if (error instanceof ApiError) {
        const parsed: Record<string, string> = {};
        if (error.errors) {
          for (const [field, messages] of Object.entries(error.errors)) {
            parsed[field] = messages[0];
          }
        }
        setFieldErrors(parsed);
        setGeneralError(Object.keys(parsed).length > 0 ? null : error.message);
      } else {
        setGeneralError('Ocurrió un error inesperado. Inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.navyDark, colors.navy, colors.tealDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoWrapper}>
            <BrandLogo width={logoWidth} />
          </View>

          <View style={styles.intro}>
            <Text style={styles.title}>Bienvenido de nuevo</Text>
            <Text style={styles.subtitle}>Inicia sesión para continuar con tus mandados.</Text>
          </View>

          <ErrorBanner message={generalError} />

          <AuthField
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            placeholder="tucorreo@ejemplo.com"
            icon="mail-outline"
            keyboardType="email-address"
            autoComplete="email"
            error={fieldErrors.email}
          />
          <AuthField
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            placeholder="Tu contraseña"
            icon="lock-closed-outline"
            secure
            autoComplete="password"
            error={fieldErrors.password}
          />

          <View style={styles.buttonWrapper}>
            <PrimaryButton
              label="Iniciar sesión"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>¿Aún no tienes cuenta? </Text>
            <Link href="/register" asChild>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Regístrate</Text>
              </TouchableOpacity>
            </Link>
          </View>

          <View style={styles.accentRow}>
            <View style={[styles.accentDot, { backgroundColor: colors.orange }]} />
            <View style={[styles.accentDot, { backgroundColor: colors.green }]} />
            <View style={[styles.accentDot, { backgroundColor: colors.teal }]} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 36,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 30,
  },
  intro: {
    marginBottom: 25,
  },
  title: {
    color: colors.white,
    fontSize: 27,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: '#CFE3F4',
    fontSize: 14,
    lineHeight: 20,
  },
  buttonWrapper: {
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#CFE3F4',
    fontSize: 14,
  },
  footerLink: {
    color: colors.green,
    fontSize: 14,
    fontWeight: '700',
  },
  accentRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
    marginTop: 30,
  },
  accentDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});
