# Mandados Paria — App móvil (Expo / React Native)

App con **login y registro** conectada al backend Laravel ubicado en `C:\wamp64\www\mandados`.

## 1. Cambiar la URL del backend (único paso para producción)

Toda la app toma la URL de una sola variable:

```ts
// src/config/api.ts
export const BACKEND_URL = 'http://mandados.test';
export const API_URL = `${BACKEND_URL}/api`;
```

Para producción cambia solamente `BACKEND_URL`, por ejemplo:

```ts
export const BACKEND_URL = 'https://api.tudominio.com';
```

No hay que modificar pantallas ni servicios: todos usan `AUTH_ENDPOINTS`, construido a partir de esa variable.

> Para probar en un dispositivo físico que no resuelve `mandados.test`, usa la IP de la máquina en la red, por ejemplo `http://192.168.1.10`. El backend debe estar accesible desde el dispositivo.

## 2. Ejecutar en desarrollo

```bash
npm install
npx expo start
```

El backend debe estar funcionando en `http://mandados.test` (WAMP + Laravel).

Usuarios de prueba del backend:

| Correo              | Contraseña |
| ------------------- | ---------- |
| `cliente@example.com` | `password` |
| `admin@example.com`   | `password` |

## 3. Backend

Se agregó una API JSON con Laravel Sanctum:

| Método | Ruta                    | Descripción                         |
| ------ | ----------------------- | ----------------------------------- |
| POST   | `/api/auth/register`    | Crear cuenta y devolver token       |
| POST   | `/api/auth/login`       | Iniciar sesión y devolver token     |
| GET    | `/api/auth/me`          | Perfil (requiere `Bearer <token>`)  |
| POST   | `/api/auth/logout`      | Revocar token (requiere autenticación) |
| GET    | `/api/health`           | Verificación del servicio           |

Archivos modificados/creados en `../mandados`:

- `routes/api.php` (rutas de la API).
- `app/Http/Controllers/Api/AuthController.php`.
- `app/Models/User.php` (trait `HasApiTokens`).
- `bootstrap/app.php` (registro de rutas `api`).
- Migración de Sanctum publicada y ejecutada (`personal_access_tokens`).

El token se guarda de forma segura con `expo-secure-store` y se envía en la cabecera `Authorization: Bearer ...`.

## 4. EAS (build y exportación)

La configuración ya está lista en `eas.json` (perfiles `development`, `preview` y `production`).

El proyecto ya está vinculado a EAS (`extra.eas.projectId` en `app.json`, cuenta `angel5gm`). Si se clona en otra máquina, solo hay que hacer login:

```bash
npx eas-cli@latest login
```

Para construir:

```bash
# APK de prueba instable en dispositivos (Android)
npx eas-cli@latest build --platform android --profile preview

# AAB para Google Play
npx eas-cli@latest build --platform android --profile production

# Subir a Google Play (consola)
npx eas-cli@latest submit --platform android --profile production
```

También hay atajos en `package.json`:

```bash
npm run build:android:preview
npm run build:android:production
```

Para actualizaciones OTA:

```bash
npx eas-cli@latest update
```

## 5. Diseño e imágenes

- Colores tomados del logo: azul marino `#123A6B`, turquesa `#18B6C6`, naranja `#F7941D` y verde `#8DC63F` (`src/theme/colors.ts`).
- Logo grande (`logo-grande.jpeg`) en la pantalla de login.
- Logo pequeño (`logo-pequenio.png`) en el ícono de la app y en el ícono adaptativo de Android.
- Pantalla de splash con el logo grande sobre azul marino.
- Se habilitó tráfico HTTP para Android (`expo-build-properties`) mientras se usa `mandados.test`. Al pasar a HTTPS en producción puedes dejarlo o quitarlo.

## 6. Estructura

```
src/
  app/
    _layout.tsx            Proveedor de autenticación + splash
    index.tsx              Redirección según sesión
    (auth)/login.tsx       Iniciar sesión
    (auth)/register.tsx    Registro
    (app)/home.tsx         Pantalla principal protegida
  components/ui.tsx        Campos, botones y logos
  config/api.ts            URL del backend (único punto de cambio)
  context/AuthContext.tsx  Sesión persistente
  services/auth.ts         Llamadas fetch + manejo de errores
  theme/colors.ts          Paleta
  types/auth.ts            Tipos
assets/                    Logos, iconos y splash
```

## 7. Verificaciones

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform android
```
