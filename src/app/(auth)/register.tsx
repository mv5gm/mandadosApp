import { Link, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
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

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { width } = useWindowDimensions();
  const logoWidth = Math.min(width - 90, 210);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cedula, setCedula] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    setGeneralError(null);
    setFieldErrors({});

    if (!name.trim() || !email.trim() || !password) {
      setGeneralError('Completa tu nombre, correo y contraseña.');
      return;
    }
    if (password !== confirmation) {
      setFieldErrors({ password_confirmation: 'Las contraseñas no coinciden.' });
      return;
    }

    setLoading(true);
    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        cedula: cedula.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
        password_confirmation: confirmation,
      });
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

          <Text style={styles.title}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>
            Regístrate para pedir y seguir tus mandados desde la app.
          </Text>

          <ErrorBanner message={generalError} />

          <AuthField
            label="Nombre completo"
            value={name}
            onChangeText={setName}
            placeholder="Tu nombre y apellido"
            icon="person-outline"
            autoCapitalize="words"
            autoComplete="name"
            error={fieldErrors.name}
          />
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
            label="Cédula (opcional)"
            value={cedula}
            onChangeText={setCedula}
            placeholder="Ej. 12345678"
            icon="card-outline"
            keyboardType="numeric"
            error={fieldErrors.cedula}
          />
          <AuthField
            label="Teléfono (opcional)"
            value={phone}
            onChangeText={setPhone}
            placeholder="+58 414 000 0000"
            icon="call-outline"
            keyboardType="phone-pad"
            autoComplete="tel"
            error={fieldErrors.phone}
          />
          <AuthField
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            placeholder="Mínimo 8 caracteres"
            icon="lock-closed-outline"
            secure
            autoComplete="new-password"
            error={fieldErrors.password}
          />
          <AuthField
            label="Confirmar contraseña"
            value={confirmation}
            onChangeText={setConfirmation}
            placeholder="Repite tu contraseña"
            icon="lock-closed-outline"
            secure
            autoComplete="new-password"
            error={fieldErrors.password_confirmation}
          />

          <View style={styles.buttonWrapper}>
            <PrimaryButton
              label="Crear cuenta"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              color={colors.green}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
            <Link href="/login" asChild>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Inicia sesión</Text>
              </TouchableOpacity>
            </Link>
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
    paddingHorizontal: 28,
    paddingVertical: 30,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 5,
  },
  subtitle: {
    color: '#CFE3F4',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  buttonWrapper: {
    marginTop: 5,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 10,
  },
  footerText: {
    color: '#CFE3F4',
    fontSize: 14,
  },
  footerLink: {
    color: colors.orange,
    fontSize: 14,
    fontWeight: '700',
  },
});
