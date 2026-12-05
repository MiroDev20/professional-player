# Kairo · Link in Bio

Sitio estático del paquete Standard. El CMS visual es un extra opcional de esta demostración; el perfil sigue identificado como ficticio.

## Ejecutar el sitio

No hay un paso de construcción ni dependencias propias del sitio. Desde esta carpeta, iniciá un servidor estático:

```powershell
python -m http.server 4173
```

Abrí `http://localhost:4173/`. El servidor es necesario para cargar los archivos JSON; no abras `index.html` directamente como archivo.

## Ejecutar el CMS local

Necesitás Node.js y npm. En una segunda terminal, desde la raíz de este proyecto, iniciá el proxy local de Decap:

```powershell
npm run cms:local
```

Con el servidor estático anterior activo, abrí `http://localhost:4173/admin/`. `local_backend: true` hace que Decap guarde los cambios en el árbol de trabajo local, sin iniciar sesión ni publicar en GitHub. Después de guardar, recargá el sitio público para ver los datos actualizados.

El comando genera `admin/config.local.yml` a partir de la configuración de producción y luego inicia `decap-server`. Ese archivo está ignorado por Git. En `localhost` y `127.0.0.1`, `/admin/` lo selecciona automáticamente; en otros dominios carga `admin/config.yml`, que no habilita `local_backend`.

## Contenido y medios

- `content/profile.json`: nombres, biografía, avatar, portada y llamado a la acción.
- `content/links.json`: enlaces sociales y personalizados; el orden de la lista en el CMS es el orden público.
- `content/clips.json`: títulos, categorías, miniaturas, URL opcional del reproductor y visibilidad.
- `content/events.json`: título, categoría, fecha, hora local, zona horaria IANA, URL opcional y visibilidad.
- `assets/uploads/`: destino de las imágenes nuevas subidas desde el CMS. Los recursos actuales siguen en `assets/`.

Los eventos se ocultan cuando su fecha y hora local son anteriores o iguales al minuto actual en su zona horaria IANA. No se consultan APIs externas. Los clips sin URL conservan el estado actual de demostración: reproductor y botón deshabilitados. Las URL de reproducción admiten YouTube y Twitch; el reproductor oficial se carga al pulsar **Play**. Los enlaces del perfil admiten HTTP, HTTPS, `mailto:` y anclas internas; los eventos admiten HTTP/HTTPS.

El contenido se valida antes de renderizarse y se inserta como texto y atributos DOM, nunca como HTML editable. Una URL de clip de otro proveedor, una ruta de imagen no local o un campo obligatorio inválido se informa en la página y bloquea la carga del conjunto.

## Editar, revisar y publicar

1. En local, editá el perfil, enlaces, clips o agenda en `/admin/`; podés ocultar elementos y reordenar las listas arrastrándolas.
2. Para GitHub, los borradores y revisiones usan el flujo editorial de Decap; publicar fusiona el cambio en `main`. Quienes usen el CMS necesitan permiso de escritura en `MiroDev20/professional-player`. Si el repositorio es público, las ramas y pull requests de borrador también pueden ser visibles públicamente.
3. La página en Vercel usa dos funciones Node.js, servidas automáticamente desde `api/`: `/api/auth` inicia el flujo OAuth y `/api/callback` valida el estado, intercambia el código con GitHub y devuelve el token únicamente a la ventana de Kairo. No hace falta un paso de build ni una dependencia adicional.

### Configuración remota pendiente

Estos cambios preparan el proxy, pero no crean la OAuth App, no cargan credenciales ni publican el código. Cuando tengas autorización para configurar esas cuentas:

1. En GitHub Developer Settings → OAuth Apps, usa **Homepage URL** `https://professional-player-flame.vercel.app` y **Authorization callback URL** `https://professional-player-flame.vercel.app/api/callback`. El callback no es igual a la Homepage URL. El flujo es el de aplicación web; no necesita Device Flow.
2. En Vercel → proyecto → Settings → Environment Variables, define para **Production**:

   | Variable | Valor |
   |---|---|
   | `CMS_ORIGIN` | `https://professional-player-flame.vercel.app` |
   | `GITHUB_CLIENT_ID` | Client ID de la OAuth App |
   | `GITHUB_CLIENT_SECRET` | Client Secret de la OAuth App |

   El secreto se lee solo en las funciones del servidor. No lo pongas en HTML, `admin/config.yml`, variables `NEXT_PUBLIC_*` ni en Git. Después de guardar las variables, vuelve a desplegar en Vercel.
3. `admin/config.yml` ya apunta a `base_url: https://professional-player-flame.vercel.app` y `auth_endpoint: api/auth`. Si cambia el dominio, actualiza ambos valores y `CMS_ORIGIN`; también cambia el callback registrado en GitHub.

**Compatibilidad de tokens:** el backend GitHub de Decap usa el token de acceso en el navegador y no renueva `refresh_token`. No habilites la emisión de tokens expirables para esta integración sin actualizar/verificar ese soporte. GitHub documenta que, desde el 5 de enero de 2027, las OAuth Apps recién registradas solo admitirán tokens expirables; si la app se registra desde esa fecha, habrá que comprobar una versión compatible de Decap u optar por otro backend antes de publicar el CMS.

El flujo real de GitHub requiere credenciales y una configuración remota autorizada, por eso no se probó aquí. Las pruebas locales cubren el intercambio simulado, la validación anti-CSRF y que el token se envía al origen fijo del CMS. La prueba no demuestra que los borradores sean privados en GitHub ni que el despliegue se publique.

Referencias: [OAuth proxy de Decap](https://decapcms.org/docs/backends-overview/#using-github-with-an-oauth-proxy), [autorización OAuth de GitHub](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), [Vercel Functions](https://vercel.com/docs/functions) y [variables de entorno de Vercel](https://vercel.com/docs/environment-variables).

## Restaurar contenido

Una edición local todavía no publicada se puede descartar con `git restore -- content/profile.json` (o la colección correspondiente). Para recuperar una versión confirmada, identificá el commit:

```powershell
git log --oneline -- content/profile.json
git restore --source <commit> -- content/profile.json
```

Reemplazá el archivo por la colección que corresponda y revisá el diff antes de confirmar. En el CMS remoto, restaurar una versión publicada crea una nueva edición basada en el contenido anterior; no reescribas el historial compartido.

## Pruebas locales

```powershell
npm test
```
