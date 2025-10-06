# Galería - App Mobile

Aplicación móvil de galería de productos construida con React Native / Expo.

## 🚀 Instalación

1. Clonar el repositorio:
```bash
git clone [URL-de-tu-repo-frontend]
cd [nombre-del-repo]

Instalar dependencias:

bashnpm install

Configurar URL del backend:

Editar el archivo src/config.ts (o config.ts en la raíz):
typescript

export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000', // Cambiar por la URL de tu backend
};
⚠️ Importante:

Si usás un dispositivo físico o emulador Android, cambiá localhost por la IP de tu computadora (ej: http://192.168.1.5:3000)
Si usás iOS Simulator, podés usar localhost

▶️ Ejecutar

Asegurate de tener el backend corriendo primero
Iniciar la app:

npm run start