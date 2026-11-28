import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { colors } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

export function BrandLogo({ width = 260 }: { width?: number }) {
  return (
    <View style={[styles.logoCard, { width }]}>
      <Image
        source={require('../../assets/images/logo-grande.jpeg')}
        style={{ width: width - 24, height: (width - 24) * 0.545 }}
        resizeMode="contain"
      />
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: IconName;
  secure?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  error?: string;
};

export function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  secure = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  error,
}: FieldProps) {
  const [visible, setVisible] = useState(false);
  const hidePassword = secure && !visible;

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, error ? styles.fieldError : null]}>
        <Ionicons name={icon} size={19} color={colors.teal} style={styles.fieldIcon} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidePassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType="next"
        />
        {secure ? (
          <Pressable
            onPress={() => setVisible((current) => !current)}
            hitSlop={10}
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.fieldErrorText}>{error}</Text> : null}
    </View>
  );
}

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  color?: string;
};

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  color = colors.orange,
}: PrimaryButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color },
        pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={colors.white} size="small" />
      ) : (
        <Text style={styles.buttonText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <View style={styles.errorBanner}>
      <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
      <Text style={styles.errorBannerText}>{message}</Text>
    </View>
  );
}

export function SmallLogo() {
  return (
    <Image
      source={require('../../assets/images/logo-pequenio.png')}
      style={{ width: 120, height: 66 }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  logoCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.navyDark,
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fieldGroup: {
    width: '100%',
    marginBottom: 15,
  },
  label: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
    letterSpacing: 0.3,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.white,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  fieldError: {
    borderColor: colors.error,
  },
  fieldIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  fieldErrorText: {
    color: colors.white,
    fontSize: 12,
    marginTop: 5,
    marginLeft: 4,
  },
  button: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorBackground,
    borderRadius: 10,
    padding: 11,
    marginBottom: 15,
  },
  errorBannerText: {
    flex: 1,
    color: colors.error,
    fontSize: 13,
  },
});
