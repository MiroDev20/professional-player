---
project: Kairo
package: Standard
service_version: "0.3.1"
status: planning
---

# Kairo — Project Brief

Este perfil introduce un entorno competitivo donde la identidad personal, la marca del jugador y la comunidad tienen un papel importante. A diferencia de los perfiles anteriores, aquí la página debe transmitir competitividad, personalidad gamer y profesionalismo, además de centralizar los canales de comunicación.

El objetivo es crear una página Link in Bio para un jugador profesional de League of Legends que necesita reunir sus redes sociales, transmisiones en directo, contenido competitivo y canales de contacto en una identidad digital coherente.

## 🧒 Sebastián Vega

*Perfil ficticio · Jugador profesional de esports*

Alias competitivo: Kairo

> «Cada partida es una oportunidad para demostrar de qué estás hecho».

Jugador profesional de League of Legends que compite como mid laner. Combina entrenamientos competitivos, análisis de partidas y creación de contenido para construir su marca personal y conectar con la comunidad.

## 👤 Identidad y contexto

| Atributo     | Valor                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Ocupación    | Jugador profesional de esports y creador de contenido                                                                                          |
| Ubicación    | Bogotá, Colombia                                                                                                                               |
| Especialidad | Posición de mid lane, análisis de enfrentamientos, macrojuego y toma de decisiones competitivas                                                |
| Audiencia    | Jugadores de League of Legends, aficionados a los esports, seguidores de sus transmisiones y personas interesadas en mejorar su nivel de juego |

Sebastián tiene 23 años y lleva varios años dedicándose seriamente al juego. Actualmente compite en el circuito regional latinoamericano con un equipo ficticio llamado Nebula Core.

Su presencia digital es una extensión de su carrera competitiva. No solo quiere conseguir espectadores: busca consolidar una identidad reconocible, mantener informada a su comunidad y facilitar oportunidades de colaboración con marcas y otros creadores.

## 🌐 Presencia digital

Cada plataforma cumple una función específica en su ecosistema de comunicación.

### Twitch — @KairoLoL

*Transmisiones en directo.*

Emite partidas clasificatorias, sesiones de entrenamiento, análisis de enfrentamientos y partidas con seguidores. También conversa con su audiencia entre partidas.

**Objetivo:** construir una comunidad recurrente y ofrecer contenido en tiempo real.

### YouTube — Kairo

*Contenido competitivo y educativo.*

Publica mejores jugadas, resúmenes de partidas, guías sobre campeones, análisis de errores y videos sobre su preparación competitiva.

**Objetivo:** llegar a nuevos espectadores y mostrar su conocimiento del juego.

### X — @KairoLoL

*Actualidad y comunicación rápida.*

Anuncia transmisiones, comparte opiniones sobre el competitivo, publica resultados y comunica novedades relacionadas con su carrera.

**Objetivo:** mantenerse conectado con jugadores, equipos, organizadores y seguidores.

### TikTok — @kairo.lol

*Clips cortos y descubrimiento.*

Comparte jugadas destacadas, momentos divertidos, reacciones y consejos breves para jugadores que quieren mejorar.

**Objetivo:** alcanzar nuevas audiencias mediante contenido corto.

### Discord — Comunidad de Kairo

*Comunidad y comunicación directa.*

Su servidor reúne a seguidores que quieren conversar sobre el juego, recibir avisos de directos y participar en actividades comunitarias.

**Objetivo:** crear un espacio de interacción más cercano y organizado.

### OP.GG — Perfil competitivo

*Estadísticas y trayectoria de juego.*

Un enlace a su perfil público permite consultar estadísticas, partidas recientes y otros datos disponibles según la región y el servicio.

**Objetivo:** facilitar que otros jugadores conozcan su actividad dentro del juego.

Todos los perfiles, nombres de usuario, estadísticas y afiliaciones de Sebastián son ficticios. Las plataformas son reales y las funciones disponibles pueden variar.

## ❗ Necesidad que origina el proyecto

Sebastián utiliza varias plataformas, pero cada una cumple un propósito distinto. Quien descubre uno de sus clips en TikTok quizá no sabe dónde verlo en directo, encontrar sus partidas completas o unirse a su comunidad.

Además, su identidad está distribuida entre redes sociales, canales de contenido y servicios relacionados con el juego.

Necesita una página que funcione como su centro oficial de comunicación, donde los visitantes puedan encontrar rápidamente cualquier canal relacionado con su actividad.

Sus principales dificultades son:

- Los enlaces están repartidos entre distintas biografías y publicaciones.
- No existe una presentación unificada de su identidad competitiva.
- Los seguidores nuevos pueden desconocer sus horarios y próximos eventos.
- Sus mejores contenidos no siempre son fáciles de encontrar.
- Las marcas y otros profesionales necesitan un canal claro para contactarlo.
- Quiere distinguir sus canales oficiales de posibles cuentas falsas o imitaciones.

## 🎯 Objetivos de la página

1. Centralizar todas sus redes sociales, transmisiones y perfiles de juego.
2. Destacar su canal principal de streaming y el contenido más reciente que quiera promocionar.
3. Comunicar su identidad competitiva, su posición y su equipo ficticio en el perfil.
4. Facilitar el acceso a su comunidad de Discord.
5. Mostrar información sobre próximos eventos o transmisiones programadas.
6. Ofrecer un contacto diferenciado para colaboraciones profesionales y propuestas comerciales.

## 🏗️ Arquitectura y alcance del paquete

**Paquete:** Standard · **Precio de referencia:** $60 USD · **Entrega:** 2 días calendario · **Revisiones:** 2 revisiones · **Soporte correctivo:** 14 días.

**Composición:** Content Hub competitivo: composición modular oscura, tarjetas luminosas y jerarquía de streaming.

### Núcleo incluido (Profile & Identity + Social & Custom Links)

- Perfil con nombre, marca, biografía, fotografía/avatar y portada; CTA principal: «Sígueme en la Grieta».
- Enlaces y tarjetas de navegación: Twitch, YouTube, X, TikTok, Discord, OP.GG y correo profesional; enlaces a campeones, logros o resultados autorizados, sin sección adicional.
- La cantidad de enlaces es ilimitada, incluida su configuración inicial; los ejemplos anteriores no son una cuota. Agrupar por prioridad o tema cuando haga falta.
- Contacto mediante enlaces externos y microinteracciones de interfaz; diseño personalizado sin publicidad obligatoria del desarrollador.

### Secciones adicionales incluidas

| # | Sección | Contenido y comportamiento |
|---|---|---|
| 1 | Jugadas y análisis | 3 vídeos o clips integrados; títulos y miniaturas suministrados. Reproductores oficiales, carga diferida. |
| 2 | Agenda competitiva | 3 eventos o transmisiones de ejemplo, con fecha, zona horaria y enlace externo. Datos manuales, identificados como ficticios; ocultar eventos caducados sin consultar APIs. |
| 3 | Contacto comercial | 1 formulario: nombre, email, asunto y mensaje (4 campos); confirmación/error y prueba con proveedor autorizado. |

**Total:** 3 de 3 secciones adicionales. Los formularios y la herramienta, cuando ocupan una sección propia, ya están contabilizados. Los enlaces agrupados no consumen secciones.

Se aplica como criterio de diseño la propuesta de hasta 5 elementos repetibles del mismo tipo por sección, aún pendiente de confirmación comercial. No es una bolsa transferible; los formularios y herramientas se rigen por sus propios límites. Esta demostración no requiere bloques de contenido extra. El CMS visual queda fuera de la demo base.

### Fuera del alcance de esta demostración

Filtros de clips, consultas en tiempo real de Twitch/OP.GG, estadísticas automáticas, sección autónoma de campeones o trayectoria. Los enlaces a esos recursos permanecen en navegación.

No mostrar complementos como incluidos en el precio base. Los conceptos no implementados quedan como ideas descartadas para esta versión, no como características disponibles.

## 🦚 Valor para el portafolio

Demostración de contenidos audiovisuales, calendario estático y captación de colaboraciones en una marca de esports.

La pieza comercial debe mostrar el resultado visual, navegación real y alcance del paquete Standard; la comunicación al mercado prioritario se preparará en inglés (sin alterar la identidad ni la ubicación del personaje). Identificar la pieza como proyecto demostrativo, no como trabajo contratado ni evidencia de conversiones.

**Estado:** ficha conceptual refactorizada; implementación y verificación pendientes. No se incluyen código, imágenes originales ni sitios desplegados en el ZIP de fichas.

## Documentación relacionada

- [[02-design-and-content]] — Dirección visual y contenidos.
- [[03-technical-specification]] — Implementación, QA y entrega.
