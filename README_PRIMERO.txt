TIVAMO - Cloudflare Workers

Este proyecto sustituye la versión local Flask. No subas el ZIP directamente al panel de Cloudflare.
Descomprime el ZIP y sube los archivos y carpetas que contiene al repositorio GitHub tivamo.

CONFIGURACIÓN NECESARIA ANTES DEL DESPLIEGUE:
1. En Cloudflare crea una base de datos D1 llamada tivamo-db.
2. En D1 abre la consola SQL y ejecuta el contenido de migrations/0001_create_posts.sql.
3. Copia el Database ID de D1 y reemplaza PEGA_AQUI_EL_DATABASE_ID en wrangler.toml.
4. Crea un bucket R2 llamado tivamo-images.
5. En Workers & Pages > tivamo > Settings > Variables and Secrets, crea:
   ADMIN_PASSWORD = contraseña larga y única
   SESSION_SECRET = otra cadena aleatoria larga y secreta
   Ambas como Secrets, nunca como texto público en GitHub.
6. En Settings > Builds configura:
   Build command: npm install
   Deploy command: npx wrangler deploy
   Root directory: /
7. Haz commit a main para iniciar el despliegue.

Después de desplegar:
Página: https://tivamo.<tu-subdominio>.workers.dev/
Administrador: https://tivamo.<tu-subdominio>.workers.dev/admin.html

No compartas tus contraseñas ni secretos. No borres D1 ni R2 si quieres conservar publicaciones e imágenes.
