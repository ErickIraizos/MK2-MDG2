# 🛡️ Guía de Seguridad Integral — Sistema Clínico PSI Aprende

> **Propósito del Documento:**  
> Este documento explica de manera sencilla, clara y con ejemplos cotidianos todas las capas de seguridad implementadas en **PSI Aprende** (en su arquitectura actual con **AWS EC2**, **Nginx/PM2**, **Supabase PostgreSQL** y **Supabase Storage**). Detalla qué riesgo evita cada mecanismo, cómo funciona por dentro y cómo protege la información médica confidencial de los pacientes, familias y profesionales.

---

## 📑 Tabla de Contenidos

1. [¿Por qué es vital la seguridad en este sistema?](#1-por-qué-es-vital-la-seguridad-en-este-sistema)
2. [Capa 1: Contraseñas con Hashing Criptográfico (Bcrypt)](#capa-1-contraseñas-con-hashing-criptográfico-bcrypt)
3. [Capa 2: Protección contra Inyección SQL (Supabase PostgreSQL y RLS)](#capa-2-protección-contra-inyección-sql-supabase-postgresql-y-rls)
4. [Capa 3: Autenticación con Tokens JWT y Bloqueo Anti-Fuerza Bruta](#capa-3-autenticación-con-tokens-jwt-y-bloqueo-anti-fuerza-bruta)
5. [Capa 4: Control de Acceso por Roles (RBAC) y Propiedad Clínica](#capa-4-control-de-acceso-por-roles-rbac-y-propiedad-clínica)
6. [Capa 5: Blindaje de Claves Secretas y Anonimización antes de la IA](#capa-5-blindaje-de-claves-secretas-y-anonimización-antes-de-la-ia)
7. [Capa 6: Bitácora de Auditoría Inmutable (Trazabilidad Bioética)](#capa-6-bitácora-de-auditoría-inmutable-trazabilidad-bioética)
8. [Capa 7: Validez Legal y Firmas en Consentimientos Informados](#capa-7-validez-legal-y-firmas-en-consentimientos-informados)
9. [Capa 8: Custodia Bioética de Baterías Psicométricas (Regla RN-06)](#capa-8-custodia-bioética-de-baterías-psicométricas-regla-rn-06)
10. [Capa 9: Validación Real de Archivos (Magic Bytes), Bucket Privado y Límites Anti-DoS](#capa-9-validación-real-de-archivos-magic-bytes-bucket-privado-y-límites-anti-dos)
11. [Capa 10: Anti-Espionaje en Caché, Service Worker y Política CORS](#capa-10-anti-espionaje-en-caché-service-worker-y-política-cors)
12. [Capa 11: Cifrado en Tránsito (HTTPS / TLS en Dos Tramos)](#capa-11-cifrado-en-tránsito-https--tls-en-dos-tramos)
13. [Matriz Resumen: Amenaza vs. Solución](#matriz-resumen-amenaza-vs-solución)

---

## 1. ¿Por qué es vital la seguridad en este sistema?

En una clínica de neurodesarrollo y psicología infantojuvenil no manejamos datos comunes; custodiamos información de **máxima sensibilidad**:
* Diagnósticos de salud mental infantil y adulta (TDAH, TEA, trastornos emocionales, deterioro cognitivo).
* Notas de evolución clínica confidenciales (SOAP), anamnesis e informes clínicos.
* Datos personales de menores de edad y sus tutores legales (**Ley N° 548 de Bolivia**) y secreto profesional médico (**Ley N° 3131**).
* Instrumentos psicométricos restringidos con derechos de autor.
* Movimientos financieros de honorarios, arqueos de caja y comprobantes de cobro por QR.

Por ello, el sistema aplica el principio de **Defensa en Profundidad**: si una barrera llegara a fallar, existen muchas otras capas independientes que impiden el acceso a los datos.

---

## Capa 1: Contraseñas con Hashing Criptográfico (Bcrypt)

### ¿Qué es y cómo funciona?
Nunca almacenamos las contraseñas reales de los usuarios. Cuando alguien crea una cuenta o cambia su clave (`authService.js`), el servidor utiliza el algoritmo **`bcryptjs`** con **10 rondas de salting aleatorio**.

* **Salting:** Se añade a la contraseña una secuencia aleatoria única para que dos usuarios con la misma clave tengan resultados totalmente distintos.
* **Hashing irreversible:** La contraseña se transforma en una cadena matemática unidireccional. No existe ninguna función para "desencriptar" ese texto y volver a la clave original.

### ¿Contra qué nos protege?
* **Robo de base de datos:** Si alguien llegara a obtener una copia de la tabla `usuarios`, no podría leer ninguna contraseña en texto claro.
* **Ataques con diccionarios de claves:** El *salt* vuelve inútiles las listas precalculadas de contraseñas comunes.

### 💡 Ejemplo sencillo:
> **La analogía del pastel:**  
> Puedes hornear un pastel a partir de harina, huevos, azúcar y chocolate; pero una vez horneado, **es imposible separar los ingredientes para volver a tener los huevos o la harina intactos**.  
> Cuando el usuario inicia sesión, el sistema toma la clave escrita, le aplica la misma receta y verifica si el "pastel resultante" coincide con el guardado.
>
> * **Contraseña escrita por el terapeuta:** `Clinica2026*!`  
> * **Lo que se guarda en Supabase:** `$2a$10$wK8rYgQ4vWp17X9sK3lMO.9xZJ4P1F9aUuOaP3eL7b5N6c3d8e2yG`

---

## Capa 2: Protección contra Inyección SQL (Supabase PostgreSQL y RLS)

### ¿Qué es y cómo funciona?
Con la migración a **Supabase (PostgreSQL)**, el navegador nunca habla directo con la base de datos. Todas las consultas pasan por el backend en Express usando el controlador oficial **`pg`** (`PostgresConnection.js`), y cada repositorio (`backend/repositories/postgres/`) utiliza **consultas parametrizadas nativas** con marcadores posicionales **`$1, $2, $3...`**:

```javascript
// Código seguro implementado en PostgresUserRepository.js:
const { rows } = await PostgresConnection.query(
  'SELECT * FROM usuarios WHERE LOWER(email) = LOWER($1)',
  [emailIntroducido]
);
```

Además, dentro de Supabase todas las **39 tablas** tienen activado **Row Level Security (`ENABLE ROW LEVEL SECURITY`)** en `schema.sql` sin permisos públicos para `anon` ni `authenticated`.

### ¿Contra qué nos protege?
* **Inyección SQL (SQLi):** Impide que un atacante escriba fragmentos de código SQL en formularios o buscadores para saltarse contraseñas, borrar tablas o extraer expedientes.
* **Acceso directo a Supabase desde internet:** Aunque alguien conociera la URL pública de Supabase, no puede leer ni modificar tablas directamente desde la API pública (PostgREST).

### 💡 Ejemplo sencillo:
> Un atacante intenta entrar como administrador escribiendo en el correo: `' OR '1'='1`
>
> * ❌ **En un sistema vulnerable:** el texto se pega dentro de la orden SQL (`WHERE email = '' OR '1'='1'`), haciendo que siempre sea verdadero y dejando entrar al atacante.
> * ✅ **En PSI Aprende:** la orden SQL y el dato viajan por carriles separados (`$1`). PostgreSQL busca literalmente a alguien cuyo correo sea el texto `"' OR '1'='1"`. Como nadie tiene ese correo, es rechazado al instante.
> * 🔒 **Y si alguien intenta saltarse el servidor:** es como intentar entrar al archivo del hospital por la ventana en lugar de pasar por recepción; RLS tiene todas las ventanas cerradas con llave y solo abre la puerta al backend autorizado.

---

## Capa 3: Autenticación con Tokens JWT y Bloqueo Anti-Fuerza Bruta

### ¿Qué es y cómo funciona?
1. **Tokens JWT firmados (`authService.js` y `authMiddleware.js`):**
   * Al iniciar sesión, el servidor entrega un **JSON Web Token (JWT)** firmado con una clave secreta privada (`JWT_SECRET`, obligatoria en producción).
   * **Vigencia limitada:** Cada pase caduca automáticamente a las **8 horas** (`JWT_EXPIRES_IN=8h`).
   * **Verificación viva en cada clic:** En cada petición, el backend valida la firma del token y además comprueba en PostgreSQL que el usuario siga activo (`activo = 1`). Si un empleado es desvinculado, su sesión muere inmediatamente.
   * **Auto-purga en el navegador:** Si el token expira, `apiClient.js` cierra la sesión y envía a `#/login`.
2. **Limitador de intentos (`rateLimitMiddleware.js` y `authRoutes.js`):**
   * Limita intentos repetidos de contraseña (máximo **15 intentos por cuenta+IP cada 10 minutos**, y **60 por IP cada 10 minutos**; **10 cada 15 minutos** en registro y cambio de clave).
   * Gracias a `trust proxy` en `server.js`, el sistema lee la IP real detrás de Nginx para bloquear solo al atacante y no a toda la clínica.

### ¿Contra qué nos protege?
* **Suplantación de identidad y sesiones olvidadas en consultorios compartidos.**
* **Ataques de fuerza bruta** (robots probando miles de contraseñas por minuto).

### 💡 Ejemplo sencillo:
> **La analogía de la pulsera VIP y el guardia de la puerta:**  
> El token es como una pulsera de hospital con fecha de vencimiento grabada con tinta invisible. Si alguien intenta falsificar una letra o ya pasaron las 8 horas, el guardia (`authMiddleware`) la rechaza.  
> Además, si alguien intenta adivinar la clave tocando la puerta 15 veces seguidas sin acertar, el guardia le cierra la ventanilla durante 10 minutos (`429 Too Many Requests`).

---

## Capa 4: Control de Acceso por Roles (RBAC) y Propiedad Clínica

### ¿Qué es y cómo funciona?
El sistema define cuatro roles estrictos (**`ADMIN`**, **`TERAPEUTA`**, **`RECEPCION`** y **`TUTOR`**) y aplica doble control:
1. **Por rol (`requireRole`):** Cada ruta decide qué roles pueden entrar (por ejemplo, recepción no entra a notas SOAP y solo `ADMIN` gestiona usuarios).
2. **Por propiedad clínica (`accessControl.js`):**
   * `assertPatientAccess`: Un **terapeuta** solo puede abrir expedientes, notas SOAP, documentos y consentimientos de pacientes asignados a él, creados por él o derivados hacia él. Un **tutor** solo ve la información de sus propios hijos/tutelados vinculados.
   * `assertTherapistOwnership`: Impide que un terapeuta controle la sesión de WhatsApp o recursos de otro especialista.

### ¿Contra qué nos protege?
* **Escalada de privilegios** (un usuario común haciendo tareas de administrador).
* **Espionaje entre áreas o colegas** (cumplimiento del secreto profesional médico bajo Ley N° 3131).

### 💡 Ejemplo sencillo:
> **La analogía de las llaves del hospital:**  
> Una recepcionista tiene llave para abrir la sala de espera y agendar citas, pero su llave no abre el archivador de historias clínicas psicológicas.  
> Y aunque dos psicólogos tengan llave de consultorio, cada uno solo puede abrir el expediente de sus propios pacientes, nunca el de los pacientes de otro colega.

---

## Capa 5: Blindaje de Claves Secretas y Anonimización antes de la IA

### ¿Qué es y cómo funciona?
El sistema usa servicios externos en la nube: **Supabase**, **GroqCloud IA** y **Notificaciones Web Push (VAPID)**.
* **Secretos aislados en el servidor (`backend/.env`):** Las claves maestras (`DIRECT_URL`, `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `GROQ_API_KEY`, claves VAPID) viven únicamente en el servidor EC2 y están ignoradas en `.gitignore`. Jamás llegan al navegador.
* **Configuración protegida en BD:** Claves marcadas con `es_secreto = 1` (como `GROQ_API_KEY`) se excluyen automáticamente de las rutas públicas.
* **Anonimización biomédica (`TriageService.sanitizeMessage`):** Antes de enviar cualquier consulta del chatbot a GroqCloud, el backend reemplaza automáticamente correos electrónicos, teléfonos bolivianos, Cédulas de Identidad y menciones como `"mi hijo [Nombre]"` por etiquetas neutras (`[CORREO ANONIMIZADO]`, `[C.I. ANONIMIZADO]`, `[NOMBRE ANONIMIZADO]`).

### ¿Contra qué nos protege?
* **Robo de credenciales y saldo de IA** desde la consola del navegador (F12).
* **Filtración de datos personales de niños y familias** hacia servidores externos de Inteligencia Artificial.

### 💡 Ejemplo sencillo:
> **La analogía de la ventanilla del banco + el expediente tachado:**  
> El cliente pide dinero en la ventanilla, pero jamás entra a la bóveda ni ve la combinación de la caja fuerte: eso lo maneja solo el cajero (el backend).  
> Y antes de pedir consejo a un consultor externo (la IA), el cajero tacha con marcador negro el nombre del niño, el teléfono y el carnet de identidad para que nadie fuera de la clínica sepa de quién se trata.

---

## Capa 6: Bitácora de Auditoría Inmutable (Trazabilidad Bioética)

### ¿Qué es y cómo funciona?
En la tabla `bitacora_auditoria` se registra automáticamente cada evento importante: inicios de sesión (exitosos y fallidos), cambios de rol, creación/reprogramación/cancelación de citas, cambios en expedientes, consentimientos, pagos y alertas de crisis del chatbot.

### 🔒 *Snapshots* Inmutables
Cada registro guarda una "fotografía congelada" del autor (`usuario_nombre_snapshot`, `usuario_email_snapshot`, `rol_nombre_snapshot`), su dirección IP y la fecha/hora exacta. Si en el futuro se desactiva o elimina una cuenta, el registro histórico conserva intacto quién hizo qué y cuándo.

### ¿Contra qué nos protege?
* **Negación de autoría (repudio):** Impide que alguien diga *"yo no borré ese pago"* o *"yo no cambié esa cita"*.
* **Auditorías legales o peritajes:** Permite reconstruir la línea de tiempo completa de atención.

### 💡 Ejemplo sencillo:
> **La analogía de la caja negra del avión (o libro notarial con tinta indeleble):**  
> Aunque un empleado renuncie mañana y se cierre su casillero, las actas que firmó en el libro notarial del año pasado siguen mostrando su nombre completo, su cargo, la hora exacta y desde qué computadora escribió.

---

## Capa 7: Validez Legal y Firmas en Consentimientos Informados

### ¿Qué es y cómo funciona?
Para cumplir con la **Ley N° 548 (Código Niña, Niño y Adolescente de Bolivia)** en menores y la **Ley N° 3131** en pacientes adultos (`consentService.js`):
1. El tutor legal o paciente titular firma digitalmente en pantalla táctil o ratón (`firma_digital_blob`), o mediante acta física escaneada.
2. El documento queda vinculado a la Cédula de Identidad (`firmado_por_ci`), parentesco, fecha/hora exacta, **dirección IP** y **User-Agent** (navegador/dispositivo usado).
3. Un consentimiento firmado no se puede editar; solo admite revocación formal dejando registrado un motivo escrito (`motivo_revocacion`).

### ¿Contra qué nos protege?
* **Falta de respaldo legal o reclamos por autorización:** Prueba de manera fehaciente que los padres o el paciente autorizaron la evaluación y terapia.

### 💡 Ejemplo sencillo:
> **La analogía del contrato notariado con sello de tiempo:**  
> No es solo un botón que dice "Acepto"; el sistema guarda el dibujo real de la firma, el número de carnet, la hora exacta y el dispositivo desde donde se firmó, y le pone candado para que nadie pueda cambiar una coma después.

---

## Capa 8: Custodia Bioética de Baterías Psicométricas (Regla RN-06)

### ¿Qué es y cómo funciona?
Las pruebas psicológicas estandarizadas (WISC-V, ADOS-2, CUMANES, etc.) tienen derechos de autor y su uso está restringido a profesionales acreditados:
* **Préstamo controlado:** Cada retiro de material registra al terapeuta responsable (con matrícula del Colegio de Psicólogos de Bolivia), sala y hora estimada de devolución.
* **Bloqueo automático:** No permite prestar la misma batería dos veces a la vez ni retirar nuevas pruebas si el profesional tiene devoluciones atrasadas en mora.

### ¿Contra qué nos protege?
* **Pérdida o extravío de material clínico costoso** y uso por personal no habilitado.

### 💡 Ejemplo sencillo:
> **La analogía de la biblioteca con carnet obligatorio:**  
> Si un libro único ya salió prestado, nadie más puede llevárselo al mismo tiempo; y si alguien tiene un libro vencido sin devolver, el sistema bloquea nuevos préstamos hasta que lo entregue.

---

## Capa 9: Validación Real de Archivos (Magic Bytes), Bucket Privado y Límites Anti-DoS

### ¿Qué es y cómo funciona?
1. **Límites de tamaño (Anti-DoS):** Express corta peticiones mayores a **10 MB** (`server.js`) y Nginx corta subidas mayores a **15 MB** (`nginx.conf`).
2. **Validación de formularios y anti-XSS:** `validationMiddleware.js` revisa formatos (correos, teléfonos de Bolivia de 8 dígitos/prefijo `591`, fechas y números positivos), y el frontend limpia textos y enlaces (`sanitize.js`: `escapeHtml`, `sanitizeUrl`) para que nadie inyecte código en pantalla.
3. **Inspección binaria real (*Magic Bytes* en `fileValidator.js`):** El sistema no confía en el nombre del archivo. Lee los primeros bytes binarios reales en memoria para confirmar que un `.pdf` sea realmente un PDF (`%PDF-`), un `.png`/`.jpg`/`.webp` sea una imagen real y un `.docx`/`.xlsx` sea un documento real. En archivos `.svg`, bloquea cualquier etiqueta `<script>`, evento `on*=`, `javascript:` o `<foreignObject>`.
4. **Almacenamiento privado en Supabase Storage (`storageService.js`):**
   * Los documentos clínicos, informes, consentimientos y comprobantes se guardan en un **bucket privado (`psi-private`)**.
   * Solo se entregan después de validar JWT + permisos RBAC mediante **enlaces firmados temporales que caducan en 60 segundos**.
   * El acceso directo a carpetas antiguas (`/uploads/*`) está bloqueado con error **403** tanto en Nginx como en Express.

### ¿Contra qué nos protege?
* **Virus o programas disfrazados de PDF/foto.**
* **Robo o filtración de documentos médicos** por enlaces públicos compartidos.
* **Caídas del servidor** por envío de archivos o textos gigantes.

### 💡 Ejemplo sencillo:
> **La analogía del escáner de aeropuerto + caja fuerte con pase de 60 segundos:**  
> Si alguien cambia el nombre de un archivo peligroso `virus.exe` a `informe.pdf`, el guardia no lee la etiqueta de afuera: abre la maleta y revisa el contenido real (*Magic Bytes*) para rechazarlo al instante.  
> Y para ver un informe clínico guardado en la caja fuerte (`psi-private`), el guardia primero revisa tu credencial y te da una llave temporal que se autodestruye en 60 segundos.

---

## Capa 10: Anti-Espionaje en Caché, Service Worker y Política CORS

### ¿Qué es y cómo funciona?
1. **Sin copias en caché del navegador:** Todas las rutas de datos clínicos (`/api/*`) envían cabeceras HTTP que prohíben guardar copias en el disco local:
   ```http
   Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate
   Pragma: no-cache
   Expires: 0
   ```
2. **Bypass en el Service Worker PWA (`sw.js`):** Todas las consultas a `/api/*`, `groq.com` y enlaces firmados de Supabase (`/storage/v1/object/sign/`) pasan directo a la red sin guardarse en la caché offline de la PWA.
3. **Política CORS estricta (`server.js`):** El backend únicamente acepta peticiones que vengan de los orígenes autorizados en `CORS_ORIGIN`.

### ¿Contra qué nos protege?
* **Espionaje en computadoras compartidas:** Si alguien cierra sesión en recepción o en un consultorio, el siguiente usuario no podrá ver datos médicos presionando el botón *"Atrás"* ni revisando la caché offline.
* **Páginas externas maliciosas** intentando usar tu API en nombre del usuario.

### 💡 Ejemplo sencillo:
> **La analogía de la pizarra mágica que se borra al instante:**  
> Apenas sales de la consulta, la pantalla se limpia sin dejar fotocopia ni en la carpeta temporal del navegador ni en la memoria offline de la app, así que la siguiente persona que use la computadora no verá ningún dato anterior.

---

## Capa 11: Cifrado en Tránsito (HTTPS / TLS en Dos Tramos)

### ¿Qué es y cómo funciona?
**TLS** es el túnel cifrado que protege los datos mientras viajan por internet, y **HTTPS** es la web normal viajando dentro de ese túnel. En el despliegue actual con **AWS EC2 (us-east-2, Ohio) + Supabase**, la comunicación se divide en **dos tramos**:

1. **Tramo 1 — Navegador del usuario ↔ Servidor AWS EC2 (Proxy Inverso → Express):**
   * El backend Node.js/Express escucha internamente en `127.0.0.1:3001` detrás de **Nginx** (`trust proxy = 1` en `server.js`).
   * Quien pone el candado HTTPS/TLS frente al usuario es el proxy inverso o balanceador delante de Express (por ejemplo, Nginx en el puerto `443` con certificado Let's Encrypt sobre un dominio, o un Balanceador AWS ALB / Cloudflare).
   * *Nota operativa:* La plantilla base [nginx.conf](file:///c:/Users/ASUS/Downloads/MDG2/nginx.conf) del repositorio inicia en puerto `80` (HTTP) para pruebas iniciales por IP; para contar con cifrado HTTPS real y habilitar **Notificaciones Web Push** e instalación **PWA** en internet, este tramo debe atender por puerto `443` con certificado TLS.

2. **Tramo 2 — Servidor EC2 ↔ Supabase y GroqCloud:**
   * **Base de datos PostgreSQL (Supabase):** En `PostgresConnection.js`, toda conexión remota distinta de `localhost` activa **TLS/SSL automáticamente** (`ssl: { rejectUnauthorized: false }`), cifrando todas las consultas SQL entre EC2 y Supabase. *(Nota: `rejectUnauthorized: false` cifra el canal sin verificar la autoridad certificadora raíz del pooler).*
   * **Supabase Storage y GroqCloud:** Tanto las subidas/descargas de archivos (`https://<project_ref>.supabase.co`) como las consultas a IA (`https://api.groq.com`) viajan siempre por **HTTPS/TLS** nativo.

### ¿Contra qué nos protege?
* **Ataques Man-in-the-Middle (espionaje en Wi-Fi):** Si alguien intercepta el tráfico de red en una cafetería, en la clínica o en internet, solo verá texto cifrado indescifrable en lugar de contraseñas, tokens o expedientes.

### 💡 Ejemplo sencillo:
> **La analogía del camión blindado en dos carreteras:**  
> * **Carretera 1 (tu celular ↔ EC2):** si entras por `https://` con candado, tus datos viajan dentro de un camión blindado desde tu teléfono hasta el servidor en Ohio. Si entraras por `http://` sin candado, viajarían en una moto abierta.  
> * **Carretera 2 (EC2 ↔ Supabase y Groq):** ese tramo ya va siempre en camión blindado (TLS/HTTPS activado automáticamente).

---

## 📊 Matriz Resumen: Amenaza vs. Solución

| Amenaza o Riesgo | Mecanismo en PSI Aprende | ¿Qué sucede si alguien lo intenta? |
| :--- | :--- | :--- |
| **Robo de base de datos** | `bcryptjs` con 10 rondas de salt | Las contraseñas son ilegibles e irreversibles. |
| **Inyección SQL en formularios** | Consultas parametrizadas `$1, $2` (`pg`) + RLS en 39 tablas | Los caracteres `'` o `--` se tratan como texto literal; acceso `anon` bloqueado. |
| **Adivinar contraseñas por fuerza bruta** | Rate Limiting en `/api/auth/*` + `trust proxy` | Bloqueo temporal automático (Error 429). |
| **Uso de sesión ajena o de ex-personal** | JWT firmado (`8h`) + chequeo vivo `activo = 1` en BD | Rechazo inmediato (Error 401 Unauthorized). |
| **Ver expedientes de otros pacientes** | `requireRole` + `accessControl.js` (RBAC + propiedad clínica) | Acceso denegado (Error 403 Forbidden). |
| **Subir un virus disfrazado de PDF/imagen** | Verificación binaria *Magic Bytes* + filtro anti-XSS en SVG | Rechazado antes de guardarse (Error 400). |
| **Abrir PDFs o comprobantes sin permiso** | Bucket privado `psi-private` + URLs firmadas de 60s + bloqueo `/uploads` | Sin sesión y permiso válido, no existe acceso ni descarga (Error 403). |
| **Robo de claves de BD, Storage o IA** | Claves en `backend/.env` en EC2 + `es_secreto = 1` en BD | El navegador nunca ve ninguna clave privada. |
| **Fuga de identidad del menor hacia la IA** | Anonimización automática en `TriageService.sanitizeMessage` | Correos, teléfonos, CI y nombres se reemplazan antes de salir a Groq. |
| **Borrado o cambio sin responsable** | Bitácora con *snapshots* inmutables + IP y fecha exacta | Queda congelado nombre, correo, rol e IP del autor. |
| **Desconocimiento de consentimiento** | Firma digital + CI + IP + User-Agent (Leyes 548 y 3131) | Documento inalterable con respaldo legal. |
| **Ver datos médicos con el botón "Atrás"** | `Cache-Control: no-store` en `/api/*` + bypass en `sw.js` | El navegador y la app offline no guardan copias médicas. |
| **Espionaje en red Wi-Fi / Internet** | TLS en PostgreSQL/Storage/Groq + HTTPS en proxy Nginx | Toda la información viaja cifrada en los tramos con TLS/HTTPS. |
