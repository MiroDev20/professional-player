---
project: Kairo
package: Standard
service_version: "0.3.1"
status: planning
---

# Kairo — Technical Specification

## ⭐ Funcionalidades diferenciadoras

- Demostración de contenidos audiovisuales, calendario estático y captación de colaboraciones en una marca de esports.
- Enlaces ilimitados generados a partir de datos estructurados, con estados hover/focus y jerarquía de navegación.
- Identidad original, responsive y mobile-first, con una dirección artística acorde al perfil.
- SEO técnico básico, Open Graph, favicon, recursos optimizados y movimiento reducido.
- Integraciones y contenido de las secciones enumeradas en la arquitectura; sin ampliar el alcance de ese inventario.

## Integraciones incluidas

- Analíticas: Visitas, fuentes y clics externos si el proveedor los permite. Configurar un proveedor compatible bajo cuenta autorizada y respetar privacidad/consentimiento. No simular datos de uso como resultados reales.
- Conexión de un dominio o subdominio existente: documentar DNS y HTTPS; no comprar dominio ni asumir coste de alojamiento. Si no existe acceso autorizado, marcar esta integración pendiente y usar URL de prueba.
- Formularios: proveedor externo compatible, validación, mensajes de envío/confirmación/error y destino autorizado; sin backend propio. La demo pública debe advertir que es ficticia y no solicitar datos personales reales innecesarios. Pruebas con datos sintéticos y entorno autorizado.

## 🪽 Restricciones técnicas

- HTML semántico, CSS y JavaScript; conservar el enfoque frontend ligero de la ficha original. Astro u otras dependencias solo si aportan valor.
- Contenido editable desde JSON, Markdown o archivo de datos independiente de la interfaz; sin límite comercial de enlaces ni dependencia de tarjetas escritas manualmente una a una.
- Sin autenticación propia, base de datos personalizada, panel administrativo propio, CRM, comercio electrónico nativo ni credenciales privadas en frontend.
- Hosting compatible con uso comercial, licencias y condiciones de proveedores; verificar compatibilidad antes de publicar. Sin comprometer un proveedor específico.
- CMS visual únicamente como extra independiente; sin suscripciones obligatorias al desarrollador.
- Usar recursos propios o autorizados. Los perfiles y escenarios son ficticios; no atribuirles estadísticas, trabajos, clientes, logros o ventas reales. Los enlaces ficticios deben identificarse como tales; usar destinos autorizados de demostración o mostrar claramente su indisponibilidad, sin enlazar perfiles de terceros por coincidencia de nombre.

## ✅ Criterios de aceptación y Quality Assurance

- [ ] Perfil, portada, CTA, enlaces y tarjetas respetan la identidad visual y el inventario del paquete.
- [ ] La navegación funciona en móvil, tableta y escritorio; no hay desbordamientos horizontales ni errores críticos de consola.
- [ ] Los enlaces suministrados se validan; prueba local con una colección de 70 enlaces sintéticos para comprobar que no hay límite artificial, sin publicar destinos ficticios como reales.
- [ ] HTML semántico, foco visible, teclado, contraste, textos alternativos y `prefers-reduced-motion`; prácticas alineadas con WCAG 2.2 AA, sin afirmar certificación.
- [ ] Imágenes y fuentes optimizadas; carga diferida donde corresponda; registrar Lighthouse y revisar CLS/LCP y respuesta a interacciones. Objetivos de campo del servicio: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1; no afirmar resultados de campo sin medición real.
- [ ] Título, meta description, favicon, Open Graph, imagen social e indexación coherentes; canonical, robots y sitemap cuando procedan.
- [ ] El reproductor y su alternativa externa deben funcionar; no presentar el estado LIVE ni logros ficticios como verificados. El formulario debe entregar una solicitud de prueba en un entorno controlado.
- [ ] Comprobar formularios con datos sintéticos, analíticas y dominio cuando existan credenciales/servicios autorizados; registrar pendientes y no afirmar verificación sin pruebas.
- [ ] Entregar código fuente, archivos de datos, recursos autorizados, instrucciones de instalación y publicación, QR PNG/SVG para la URL definitiva y Client Update Kit (campos editables, guía, ejemplo, vídeo explicativo reutilizable/adaptado y copia estable).
- [ ] Registrar Handoff Checklist, URL definitiva, accesos acordados y soporte correctivo; no confundir soporte con actualización de contenido.

## Implementación propuesta

Conservar HTML semántico, CSS y JavaScript ligero; la elección definitiva de dependencias, estructura de carpetas y proveedores se realizará antes de implementar.

| Módulo | Datos y comportamiento |
|---|---|
| Perfil y enlaces | Datos editables independientes de la interfaz; navegación generada desde colección sin cuota artificial. |
| Jugadas y análisis | Tres entradas; título, miniatura, destino y reproductor oficial autorizado; carga diferida y alternativa externa. |
| Agenda competitiva | Tres entradas manuales; fecha y zona horaria explícitas; ocultar caducados; no consultar APIs. |
| Contacto comercial | Nombre, email, asunto, mensaje; validación y estados; proveedor y destino autorizados pendientes. |

## Estado de implementación

Pendientes: diseño, código, recursos originales, selección y autorización de proveedores, pruebas y despliegue. No se han realizado mediciones ni validado integraciones.

## Documentación relacionada

- [[01-project-brief]] — Alcance contractual de referencia.
- [[02-design-and-content]] — Identidad y contenido.
