/**
 * Manual operativo completo de la plataforma PSI Aprende para MindBot IA.
 * Describe rutas, pestañas, botones, modales y flujos reales filtrados estrictamente por rol (RBAC).
 */

function buildStaffSharedManual(role) {
  const isAdmin = role === 'ADMIN';
  const isTherapist = role === 'TERAPEUTA';
  const isReception = role === 'RECEPCION';

  const agendaModes = (isAdmin || isReception)
    ? '"Mes", "Consultorios (Multisala)" (columnas por sala), "5 Días (Hoy + 4)", "Día" y "Listado"'
    : '"5 Días (Hoy + 4)", "Día" y "Listado"';
  const agendaClinicalActions = (isAdmin || isTherapist)
    ? ', "Ver Historia" y "Redactar Nota SOAP"'
    : '';
  const patientTabs = [
    '"Nuevo Expediente" (validación de CI en vivo y búsqueda/creación de Tutor Legal)',
    '"Expedientes Activos"',
    ...(isTherapist ? ['"Mis Pacientes Asignados" (#/patients/assigned)'] : []),
    '"Recibidos por Derivación"',
    ...(isAdmin ? ['"Papelera de Expedientes" (#/patients/archived, con botón "Restaurar")'] : [])
  ].join(', ');
  const patientActions = [
    '"Ficha" (con "Imprimir Ficha Clínica")',
    ...((isAdmin || isTherapist) ? ['"Historia"'] : []),
    '"Tutor" ("Buscar Tutor en Directorio", "Crear y Seleccionar", "Desvincular")',
    '"Derivar" ("Confirmar Derivación" interdisciplinaria a otro especialista)',
    '"Editar"',
    ...(isAdmin ? ['"Archivar Expediente" (baja lógica con motivo)'] : [])
  ].join(', ');
  const batteryRegister = (isAdmin || isReception)
    ? '"Registrar Batería en Inventario" (permite subir foto o ficha PDF), '
    : '';
  const therapistAdminEdit = isAdmin ? ' (incluye botón "Editar Asignación")' : '';

  return `
MÓDULOS COMPARTIDOS PARA PERSONAL DEL CENTRO:
1. BARRA SUPERIOR (NAVBAR) Y MI PERFIL (#/profile):
   - Campanita de Notificaciones: muestra alertas en tiempo real de nuevas citas, confirmaciones o solicitudes de reprogramación de tutores y recordatorios; permite marcar como leída, marcar todas o limpiar.
   - Botón Mi Perfil (nombre/avatar): abre "#/profile". Botón "Instalar App": instala la PWA si el navegador lo soporta. Botón "Salir": cierra sesión con confirmación.
   - En Mi Perfil (#/profile): actualizar teléfono/WhatsApp ("Guardar"), cambiar contraseña ("Guardar Nueva Contraseña", mín. 8 caracteres), subir foto ("Subir Foto"), y gestionar la Rúbrica Digital ("Registrar" / "Actualizar" / "Eliminar" → modal con pestañas "Trazar en Pantalla" y "Subir Archivo de Imagen", "Limpiar Trazo", "Guardar Rúbrica Digital").

2. AGENDA MÉDICA & CONSULTORIOS (#/appointments, #/agenda, #/appointments/new):
   - Botones de cabecera: "Disponibilidad de Salas" (calendario mensual de ocupación física de consultorios sin datos de pacientes por secreto profesional Ley 3131), "+ Agendar Cita" y "Sincronizar".
   - Modos de vista: ${agendaModes}.
   - Controles de navegación y filtro: flechas ← / Hoy / →, selector de fecha, buscador por paciente/código/CI, filtro por especialista${isTherapist ? ' (en tu rol filtrado a tus citas asignadas)' : ''}, consultorio y estado (PROGRAMADA, CONFIRMADA, EN_ATENCION, ATENDIDA, REPROGRAMADA, CANCELADA, AUSENTE).
   - Modal "+ Agendar Cita": valida colisiones de consultorio y especialista (RN-01) y margen preventivo de higiene de 10 minutos entre sesiones (RN-02); permite elegir servicio del catálogo o "+ Otra sesión / Personalizada (Escribir a mano)", chips de duración (30m, 45m, 60m, 90m, 120m) o manual (15–240 min), y bloque "Recordatorio Inteligente para la Familia" (30 min, 1h, 2h o 24h antes; canales "WhatsApp Móvil" y "Web Push PWA"; plantilla editable donde el tutor responde 1 para confirmar o 2 para reprogramar) → botón "Confirmar Agendamiento".
   - Acciones en tarjetas / Modal "Detalle de Sesión": "Llegó (En Sala)" (pasa a EN_ATENCION), "Confirmar Cita", "Marcar Sesión Atendida", "Ausente", "Reprogramar Horario" ("Guardar Nueva Fecha y Hora"), "Cancelar Cita" (exige motivo clínico ≥ 5 caracteres), "Notificar WhatsApp", "Notificar PWA"${agendaClinicalActions}.

3. PACIENTES & FAMILIAS (#/patients, #/patients/new):
   - Botones y pestañas: ${patientTabs}.
   - Acciones por paciente / Modal Ficha: ${patientActions}.

4. WHATSAPP & MENSAJERÍA MULTI-CUENTA (#/whatsapp):
   - Canales por terapeuta: "Vincular Mi WhatsApp Móvil (QR)" (muestra QR y botón "Verificar Estado"), "Mensaje Manual" ("Enviar Ahora", con opción "Incluir Cita Rápida"), "Desvincular" ("Desvincular Canal"), "Actualizar Conexiones" y acceso "Mi Número en Perfil".
   - Agenda de mensajería inferior: navegación ← / Hoy / → y "Sincronizar Citas"; permite enviar recordatorio WhatsApp, "Notificar PWA Inmediata", "Reprogramar Horario" ("Guardar Nueva Fecha & Hora") y ver confirmaciones automáticas de tutores (1 confirmar / 2 reprogramar).

5. INVENTARIO DE BATERÍAS PSICOMÉTRICAS & CUSTODIA RN-06 (#/baterias, #/inventario):
   - Pestañas: "Catálogo de Baterías Psicométricas" e "Historial y Auditoría de Préstamos".
   - Botones: ${batteryRegister}"Prestar Batería a Consultorio" ("Autorizar Salida de Batería"; aplica bloqueo RN-06 si el terapeuta tiene entregas en mora), "Registrar Devolución" ("Registrar Devolución y Liberar Batería"), "Ver Detalles", "Editar" y "Ver Ficha Técnica / Protocolo Escaneado (PDF)".

6. MATERIALES & RECURSOS (#/materiales, #/recursos):
   - Dos ámbitos: "Repositorio Compartido · Todo el Centro" y "Mi Baúl Privado · Confidencial".
   - Botones: "Nueva Carpeta", "Subir Material", "Ver" (vista previa en pantalla de PDF/Word/imagen), "Descargar" y eliminación segura en dos pasos ("Continuar a Confirmación" → "Eliminar Definitivamente").

7. ESPECIALISTAS & CONSULTORIOS (#/therapists):
   - Directorio de terapeutas colegiados CPB, matrícula, especialidad, consultorio preferencial, turno y botón "Actualizar Directorio"${therapistAdminEdit}.
`;
}

const CLINICAL_RECORDS_MANUAL = `
8. HISTORIAS CLÍNICAS & NOTAS SOAP (#/clinical-records, #/clinical, #/soap) [Solo ADMIN y TERAPEUTA]:
   - Cabecera del expediente: "Volver al Directorio de Expedientes", "Nueva Nota SOAP", indicador rápido "Consentimiento OK / Consentimiento Pendiente" (abre firma táctil), "+ Redactar Informe" y "Gestionar / + Vincular" tutor.
   - 7 Pestañas internas del expediente:
     1) Notas SOAP: evolución inalterable (RN-07), "Ver Nota SOAP" ("Imprimir / Exportar"), "Nueva Nota SOAP" con botón "Asistente de Redacción SOAP (GroqCloud IA)" para estructurar Subjetivo, Objetivo, Análisis / Juicio Clínico y Plan Terapéutico, diagnóstico CIE-11/DSM-5, recomendaciones hogar → "Firmar y Guardar Nota SOAP".
     2) Anamnesis: historia clínica inicial completa y botón "Guardar Evaluación de Anamnesis".
     3) Planes PTI & Metas: "Nuevo Plan PTI", dentro del plan: "Agregar Meta SMART", "Finalizar Plan"; y en cada meta: "Actualizar Avance" (0% a 100% + observaciones + pautas hogar → "Confirmar y Sellar Avance"), "Historial" (evolución cuantitativa) y "Reportes del Tutor" (prácticas registradas por los padres desde su Portal Familiar en la Bitácora de Refuerzo en el Hogar).
     4) Estudios & Carpetas: "Nueva Carpeta", "Subir Estudio", filtros por carpeta, "Ver en Pantalla", "Descargar", "Desvincular Carpeta", "Carpetas Desvinculadas" y "Estudios Desvinculados" ("Reincorporar").
     5) Consentimiento & Firma: "+ Nuevo Consentimiento" (Ley N° 548 menores / Ley N° 3131 adultos), permite "Formulario Físico en Papel" ("Imprimir Plantilla Oficial") o "Firma Digital en Pantalla o Tableta" ("Limpiar Trazo", "Registrar y Custodiar Legalmente"), además de "Ver Certificado Legal" ("Imprimir Certificado") y "Revocar" ("Confirmar Revocación Legal").
     6) Informes Oficiales: "+ Reporte de Orientación Familiar" y "+ Informe Técnico Word" ("Agregar Batería", "Compilar y Generar Informe Word"); por informe: "Ver" (vista previa con "Descargar Word" e "Imprimir o Guardar PDF"), "Word", "Estampar Firma" (usa la rúbrica digital de #/profile) y "Subir Escaneado" ("Guardar y Sellar en Expediente").
     7) Ficha & Antecedentes: "Editar Datos del Paciente en Filiación", "Buscar y Vincular Tutor" y "Desvincular".

9. GLOSARIO CLÍNICO & GUÍA DE TÉRMINOS (#/clinical/glossary, #/glossary) [Solo ADMIN y TERAPEUTA]:
   - Buscador y categorías, botón "+ Nuevo Término", editar, "Pasar a Inactivo" y "Reactivar".

10. REPORTES & ESTADÍSTICAS (#/reportes, #/reports) [Solo ADMIN y TERAPEUTA]:
   - Filtros de período, demografía por edad, prevalencia diagnóstica, distribución semanal, auditoría de notas SOAP, "Exportar Excel XLSX" e "Imprimir Informe Oficial".
`;

const CAJA_RECEPTION_MANUAL = `
11. CAJA DIARIA Y COBROS POR QR OFICIAL (#/caja, #/pagos) [ADMIN y RECEPCION]:
   - Filtros de período: "Todo", "Día", "Semana", "Mes", "Año" (con flechas ← / Hoy / →) y filtros por estado/método de pago.
   - KPIs: Total General Recaudado, Cobrado por QR Oficial, Cobrado en Efectivo y Comprobantes en Revisión.
   - Botones de cabecera: "Emitir Cobro a Paciente" ("Habilitar y Emitir Cobro" para que el tutor pague por QR), "Exportar Planilla (.xlsx)" y "Cobro en Efectivo" ("Registrar Ingreso en Efectivo").
   - Pestaña "Registro de Citas & Pagos": acciones por fila → "Ver Comprobante" (abre modal de validación con "Aprobar y Registrar en Caja" —con doble confirmación— o "Rechazar Comprobante" con motivo), "Cobro Efectivo" y "Recibo Oficial" ("Imprimir Recibo").
   - Pestaña "Configuración del QR Oficial y Banco": subir/actualizar imagen QR ("Guardar y Actualizar Imagen QR") y editar banco, cuenta y titular ("Guardar Parámetros Bancarios").
`;

const THERAPIST_EXTRA_MANUAL = `
11. MIS HONORARIOS & PAGOS QR (#/caja, #/pagos) [Vista para TERAPEUTA]:
   - Filtros de período (Todo, Día, Semana, Mes, Año), KPIs de "Mis Honorarios Recaudados", QR, Efectivo y Comprobantes en Revisión.
   - Botones de cabecera: "Emitir Cobro a Paciente" y "Exportar Planilla Excel".
   - Pestaña "Mis Honorarios & Sesiones Cobradas": revisar pagos de sus citas, "Ver Comprobante" ("Aprobar y Registrar en Caja" / "Rechazar Comprobante") e imprimir "Recibo Oficial".
   - Pestaña "Mi QR de Cobro & Tarifario de Servicios": "Subir y Guardar Imagen QR", "Guardar Datos Bancarios" y "Guardar Tarifario de Servicios".
   - En Mi Perfil (#/profile) también cuenta con "Logros Académicos & Perfil Público" ("Guardar Logros Académicos y Perfil Público") visible para las familias, y acceso rápido "Abrir Mi Tarifario & QR".
   - Convenios y Talleres (solo consulta): #/portal/convenios y #/portal/talleres.
`;

const ADMIN_ONLY_MANUAL = `
12. MÓDULOS EXCLUSIVOS DE ADMINISTRACIÓN (ADMIN):
   - Dashboard Ejecutivo (#/dashboard): filtros ("Este Mes", "Esta Semana", "Trimestre", "Año 2026", "Histórico Total"), gráficos de ingresos, ocupación de salas, adherencia, tabla "Rendimiento y Liquidación de Especialistas" y accesos rápidos ("Agenda & Consultorios", "Consultorios y Salas", "Ajustes del Sistema", "Caja y Finanzas").
   - Usuarios y Roles (#/admin/users): botones "Registrar Nuevo Personal" (#/admin/users/new → "Crear Usuario") y "Bitácora de Auditoría" (#/admin/audit, modal inalterable con snapshots e IP). Pestañas: "Personal del Centro", "Familias y Tutores" (#/admin/users/tutors), "Todos los Activos" y "Personal Desvinculado / Inactivos" (#/admin/users/inactive) con botones "Desvincular" y "Reactivar".
   - Consultorios y Salas (#/admin/rooms, #/rooms): botón "Nuevo Consultorio", tarjetas con "Editar" (código, nombre, tipo, descripción, capacidad, estado Disponible / Fuera de Servicio) y eliminar, además de enlace a "Ajustes del Sistema".
   - Ajustes del Sistema (#/admin/settings, #/settings):
     * "Sede Central & Dirección Física" ("Guardar Datos de Sede": nombre, dirección, Google Maps, teléfono, WhatsApp, horarios, misión, visión y metas).
     * "Inteligencia Artificial GroqCloud" (ocultar/mostrar clave GROQ_API_KEY, modelos primario/fallback, "Probar Conexión", "Guardar Parámetros de IA").
     * "Políticas Operativas" (margen de ventilación, moneda, horarios).
     * "Galería de Instalaciones" ("Subir Foto desde PC", "Guardar Galería de Instalaciones").
     * "Dirección General" (foto de directora, etiqueta, matrícula, bio → "Guardar Dirección General").
     * Accesos superiores: "Gestión de Talleres & Eventos", "Gestión de Convenios & Alianzas", "Gestión de Consultorios", "Bitácora de Auditoría" y "Previsualizar como Tutor".
   - Convenios & Alianzas (#/admin/convenios): "Nuevo Convenio", "Ver Vitrina de Familias", "Pausar/Activar", "Editar", "Eliminar", "Alianza Destacada".
   - Talleres & Eventos (#/admin/talleres): "Nuevo Taller o Evento", "Ver Cartelera de Familias", "Pausar/Publicar", "Editar", "Evento Destacado".
   - En Especialistas (#/therapists): el ADMIN tiene botón "Editar Asignación" (matrícula CPB, foto, logros académicos, consultorio preferencial, turno MAÑANA/TARDE/MAÑANA_TARDE y % comisión).
`;

const TUTOR_PORTAL_MANUAL = `
MÓDULOS DEL PORTAL FAMILIAR (TUTOR):
- Seguimiento Clínico (#/dashboard): ver especialistas asignados, selector de hijos vinculados (si hay más de uno), alerta de Consentimiento Pendiente (RN-03 → "Completar Firma / Ver Plantilla"), tarjetas de acceso rápido ("Abrir Asistente IA", "Ver Repositorio", "Ir a Pagos"), y "Plan de Estimulación en el Hogar & Metas SMART" (% de logro y pautas) → botón "Registrar Práctica en Casa" (modal "Bitácora de Refuerzo en el Hogar": elegir Fluido / Con Apoyo / Dificultad y nota opcional → "Guardar en Bitácora").
- Mis Citas Agendadas (#/appointments): 5 KPIs superiores, botón "Sincronizar", navegación ← / Hoy / → y selector de fecha, modos "Mes", "5 Días (Hoy + 4)", "Día" y "Listado", buscador por nombre de hijo y filtros por hijo, terapeuta y estado. Al abrir una sesión en "Detalle de Sesión Terapéutica": botones "Confirmar Asistencia" → "Confirmar Cita", "Solicitar Reprogramación" (motivo ≥ 5 caracteres → "Enviar Solicitud", o "Modificar Solicitud" si está REPROGRAMADA), "Cancelar" (motivo ≥ 5 caracteres → "Confirmar Cancelación") y "Pagar Consulta con QR" (#/portal/pagos).
- Documentos & Actas (#/portal/documents): selector de hijo (y adaptación automática a adulto titular bajo Ley N° 3131 vs Ley N° 548), 4 KPIs, botones "Firmar Digitalmente Ahora" / "Opción Papel Físico" / "Actualizar o Renovar Firma" / "Ver o Imprimir Acta Oficial" / "Historial". Modal "Acta de Consentimiento Informado Legal" con 2 pestañas: "Firma con el Dedo o Ratón" ("Limpiar Trazo") y "Formulario Físico en Papel" ("Imprimir Formulario Oficial en Blanco o Prellenado" + subir JPG/PNG/WEBP/PDF) → "Registrar y Formalizar Consentimiento". En Reportes de Avance Terapéutico: "Historial", "Descargar Word", "Previsualizar" (visor Word con "Descargar Word" e "Imprimir o Guardar PDF") y "Copia Firmada".
- Pagos & Aranceles QR (#/portal/pagos): 3 pestañas ("Pendientes de Pago", "Comprobantes en Revisión", "Pagos Verificados & Recibos"); botón "Pagar con QR y Subir Comprobante" (muestra QR del especialista o QR oficial institucional, banco, cuenta y titular, subida obligatoria JPG/PNG/WEBP/PDF + N° de referencia opcional → "Enviar Comprobante para Validación"); botones "Ver Comprobante" y "Recibo Oficial" → "Imprimir Recibo".
- Especialistas Acreditados (#/portal/therapists): buscador en tiempo real, filtro por Turno (Todos, Mañana, Tarde) y píldoras de especialidad, badge "Especialista de Cabecera", botones "Ver Ficha Completa & Horarios" y "Consultar Disponibilidad con IA" / "Consultar Turno con IA".
- Sobre Nosotros & Equipo (#/portal/nosotros): Misión Institucional, Visión de Excelencia, Objetivos & Metas Clave, Dirección General del Centro y directorio con logros académicos de terapeutas.
- Especialidades & Guía (#/portal/especialidades): 4 áreas clínicas (Neuropsicología Infantil & Juvenil, Psicopedagogía & Aprendizaje Escolar, Psicoterapia y Psicogerontología Horizontes Plateados), "La Ruta de Acompañamiento para tu Familia" en 4 pasos, botones "Ver Guía Completa & Ilustración Interactiva" ("Solicitar Turno en Esta Área") y "Consultar por WhatsApp".
- Talleres & Webinars (#/portal/talleres): 3 KPIs, buscador, 5 chips de filtro (Todos, Presenciales, Virtuales, Para Padres, Adultos Mayores), barra de cupos, "Inscribirme por WhatsApp" y "Ver Temario" ("Reservar Mi Lugar por WhatsApp").
- Ubicación & Fotos (#/portal/ubicacion): botones "Abrir en Google Maps", "Copiar Dirección", "Navegar con GPS", "Consultar por WhatsApp", 2 pestañas de mapa ("Mapa Interactivo" OpenStreetMap y "Croquis Esquemático" SVG), "Copiar Coordenadas", galería de 5 fotos con visor ampliado, líneas de transporte y referencias.
- Alianzas & Convenios (#/portal/convenios): buscador, 5 chips (Todos, Colegios, Centros Médicos, Estimulación & Terapias, Fundaciones), "Ver Alianza & Beneficios" (carrusel en 3 pasos), "WhatsApp / Llamar" y "Sitio Web".
- Mi Perfil Familiar (#/profile): formulario "Filiación y Cédula de Identidad" (Cédula + departamento, Teléfono/WhatsApp y Parentesco Primario → "Guardar Filiación y Documento", que además autoverifica la C.I. al firmar consentimientos) y "Seguridad y Contraseña" ("Guardar Nueva Contraseña", mín. 8 caracteres). (No cuenta con Rúbrica Digital ni Subir Foto).
- Barra Superior, Recordatorios Web Push y App PWA (#/): en la Campanita de Notificaciones puedes pulsar "Activar Alertas" (Web Push 24h/2h antes), "Probar", "Leer todas", "Limpiar" y los botones rápidos "Confirmar Cita" o "Reprogramar"; por WhatsApp puedes responder 1 (confirmar) o 2 (reprogramar). Botón "Instalar App" (también "Descargar e Instalar App" en #/ para Android/iOS) y botón "Salir" ("Cerrar Sesión Institucional").
`;

export function getRoleManualForPrompt(userRole = 'TUTOR') {
  if (userRole === 'ADMIN') {
    return `${buildStaffSharedManual('ADMIN')}\n${CLINICAL_RECORDS_MANUAL}\n${CAJA_RECEPTION_MANUAL}\n${ADMIN_ONLY_MANUAL}`;
  }
  if (userRole === 'TERAPEUTA') {
    return `${buildStaffSharedManual('TERAPEUTA')}\n${CLINICAL_RECORDS_MANUAL}\n${THERAPIST_EXTRA_MANUAL}`;
  }
  if (userRole === 'RECEPCION') {
    return `PANEL PRINCIPAL DE RECEPCIÓN Y CAJA (#/dashboard): control de turnos, estado de salas de atención, accesos rápidos a "Agenda de Citas" y "Caja & Pagos QR".\n${buildStaffSharedManual('RECEPCION')}\n${CAJA_RECEPTION_MANUAL}`;
  }
  return TUTOR_PORTAL_MANUAL;
}

function restrictedModuleResponse(role, moduleLabel) {
  const roleName = role === 'TUTOR' ? 'tutor(a) o familiar' : (role === 'RECEPCION' ? 'personal de Recepción / Caja' : 'usuario');
  return {
    tipo_consulta: 'GUIA_PLATAFORMA',
    es_triaje: false,
    requiere_aviso_profesional: false,
    reorientacion_institucional: null,
    respuesta_conversacional: `Como ${roleName}, no tienes acceso al módulo interno de **${moduleLabel}** por políticas institucionales de control de acceso (RBAC) y confidencialidad clínica (Ley N° 3131).`,
    area_sugerida: null,
    nivel_urgencia: null,
    motivo_sintetizado: null,
    preguntas_orientadoras: [],
    recomendacion_accion: null,
    enlaces_rapidos: []
  };
}

/**
 * Guía heurística offline de plataforma para respuestas rápidas sin depender de GroqCloud.
 * Respeta estrictamente las rutas y permisos de cada rol (RBAC).
 */
export function resolveOfflinePlatformGuide(rawText, userRole = 'TUTOR') {
  const lowerText = String(rawText || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const isStaff = ['ADMIN', 'TERAPEUTA', 'RECEPCION'].includes(userRole);
  const isAdmin = userRole === 'ADMIN';
  const isTherapist = userRole === 'TERAPEUTA';
  const isReception = userRole === 'RECEPCION';

  // 1. CAJA, ARQUEO, COMPROBANTES QR, HONORARIOS, EXCEL, EFECTIVO
  if (/\bcaja\b|arqueo|comprobante|aprobar pago|rechazar comprobante|cobro en efectivo|efectivo|emitir cobro|recibo oficial|recibo|honorario|tarifario|planilla excel|qr oficial|pagar consulta|pendientes de pago|en revision|pagos verificados|transferencia|banca movil/i.test(lowerText)) {
    if (isAdmin || isReception) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En el módulo [Caja & Cobros QR](#/caja) puedes gestionar toda la recaudación diaria:\n\n' +
          '• **Filtros superiores:** alterna entre *Todo*, *Día*, *Semana*, *Mes* o *Año* (con flechas ← / Hoy / →) y filtra por estado o método de pago.\n' +
          '• **Botones de cabecera:** *Emitir Cobro a Paciente* (habilita un pago QR para el tutor), *Cobro en Efectivo* (registra pago presencial directo) y *Exportar Planilla (.xlsx)*.\n' +
          '• **Pestaña "Registro de Citas & Pagos":** pulsa *Ver Comprobante* para revisar la transferencia subida por la familia y elegir *Aprobar y Registrar en Caja* (con doble confirmación) o *Rechazar Comprobante*; también puedes imprimir *Recibo Oficial*.\n' +
          '• **Pestaña "Configuración del QR Oficial y Banco":** sube o actualiza la imagen QR del centro y los datos de cuenta bancaria.',
        area_sugerida: 'Caja Diaria y Cobros QR',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía operativa sobre Caja Diaria, comprobantes QR y cobros.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Caja & Cobros QR para gestionar cobros y comprobantes.',
        enlaces_rapidos: [{ label: 'Ir a Caja & Cobros QR', url: '#/caja' }]
      };
    }
    if (isTherapist) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En tu módulo [Mis Honorarios & Pagos QR](#/caja) puedes gestionar tus ingresos clínicos:\n\n' +
          '• **Pestaña "Mis Honorarios & Sesiones Cobradas":** consulta tus pagos por período, usa *Emitir Cobro a Paciente*, valida comprobantes QR (*Ver Comprobante* → *Aprobar y Registrar en Caja* o *Rechazar Comprobante*) y descarga tus datos con *Exportar Planilla Excel*.\n' +
          '• **Pestaña "Mi QR de Cobro & Tarifario de Servicios":** sube tu QR personal (*Subir y Guardar Imagen QR*), registra tus datos bancarios y configura tus aranceles por servicio.',
        area_sugerida: 'Mis Honorarios y Tarifario QR',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía sobre honorarios, QR personal y tarifario de terapeuta.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Abre Mis Honorarios & Pagos QR para ver tus ingresos o subir tu QR.',
        enlaces_rapidos: [{ label: 'Abrir Mis Honorarios & QR', url: '#/caja' }]
      };
    }
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Pagos & Aranceles QR](#/portal/pagos) tienes **3 pestañas** para gestionar tus pagos:\n\n' +
        '• **Pendientes de Pago:** pulsa *Pagar con QR y Subir Comprobante* para ver el código QR (del especialista o el QR oficial del centro), banco, número de cuenta y titular; adjunta tu captura o PDF (obligatorio), ingresa opcionalmente el *N° de Referencia* y pulsa *Enviar Comprobante para Validación*.\n' +
        '• **Comprobantes en Revisión:** verifica el estado con *Ver Comprobante* mientras Caja o tu terapeuta validan la transferencia.\n' +
        '• **Pagos Verificados & Recibos:** abre *Recibo Oficial* → *Imprimir Recibo* para descargar o imprimir tu constancia.',
      area_sugerida: 'Pagos Familiares QR',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía completa de pagos QR y recibos para el portal familiar.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Ingresa a Pagos & Aranceles QR.',
      enlaces_rapidos: [{ label: 'Ir a Pagos & Aranceles QR', url: '#/portal/pagos' }]
    };
  }

  // 2. AGENDA, CITAS, BOTONES DE SALA, REPROGRAMAR, CANCELAR, RN-01, RN-02
  if (/\bagenda\b|\bcita\b|\bmis citas\b|agendar|reprogramar|cancelar|confirmar asistencia|modificar solicitud|cambio de horario|\b5 dias\b|\blistado\b|en sala|llego|completar|ausente|disponibilidad de salas|multisala|rn-01|rn-02|margen de higiene|colision/i.test(lowerText)) {
    if (isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Agenda & Consultorios](#/appointments) gestionas las sesiones clínicas:\n\n' +
          '• **Botones superiores:** *Disponibilidad de Salas* (muestra ocupación de consultorios sin datos de pacientes), *+ Agendar Cita* y *Sincronizar*.\n' +
          '• **Vistas:** ' + (isAdmin || isReception ? '*Mes*, *Consultorios (Multisala)*, ' : '') + '*5 Días (Hoy + 4)*, *Día* y *Listado*.\n' +
          '• **Al agendar (+ Agendar Cita):** el sistema valida anti-colisión de sala y terapeuta (**RN-01**) y el margen de 10 minutos de higiene (**RN-02**), permite elegir duración (`30`–`240` min) o sesión personalizada, y configurar el *Recordatorio Inteligente* (WhatsApp/Web Push).\n' +
          '• **Botones en cada cita:** *Llegó (En Sala)* marca asistencia en sala (`EN_ATENCION`), *Confirmar Cita* pasa a `CONFIRMADA`, *Marcar Sesión Atendida* (`Completar`) cierra la sesión (`ATENDIDA`), *Reprogramar Horario* cambia fecha/hora, *Cancelar Cita* exige motivo (≥5 caracteres), y *Notificar WhatsApp* / *Notificar PWA* avisan al tutor.' +
          (isAdmin || isTherapist ? ' Cuando está atendida, aparece *Redactar Nota SOAP*.' : ''),
        area_sugerida: 'Agenda Médica y Consultorios',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía operativa sobre Agenda, botones de estado y reglas RN-01/RN-02.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Agenda & Consultorios para gestionar sesiones.',
        enlaces_rapidos: [{ label: 'Abrir Agenda & Consultorios', url: '#/appointments' }]
      };
    }
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Mis Citas Agendadas](#/appointments) gestionas las sesiones de tu familia:\n\n' +
        '• **Vistas y filtros:** alterna entre *Mes*, *5 Días (Hoy + 4)*, *Día* y *Listado*, usa *Sincronizar* y filtra por hijo tutelado, especialista o estado.\n' +
        '• **Al abrir una sesión ("Detalle de Sesión Terapéutica"):** puedes usar *Confirmar Asistencia* → *Confirmar Cita*, *Solicitar Reprogramación* (indicando motivo/preferencia de al menos 5 caracteres → *Enviar Solicitud*, o *Modificar Solicitud* si ya está `REPROGRAMADA`), *Cancelar* (con motivo ≥ 5 caracteres → *Confirmar Cancelación*) o *Pagar Consulta con QR* (`#/portal/pagos`).',
      area_sugerida: 'Mis Citas Agendadas',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía completa de citas para tutores.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Revisa tus sesiones en Mis Citas Agendadas.',
      enlaces_rapidos: [{ label: 'Ver Mis Citas', url: '#/appointments' }]
    };
  }

  // 3. WHATSAPP MULTI-CUENTA (STAFF) vs RECORDATORIOS Y ALERTAS WEB PUSH (TUTOR)
  if (/vincular.*qr|vincular.*whatsapp|mensaje manual|notificar pwa|whatsapp|recordatorio|web push|activar alertas/i.test(lowerText)) {
    if (isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [WhatsApp & Mensajería](#/whatsapp) cada especialista maneja su canal móvil:\n\n' +
          '• **Vincular Mi WhatsApp Móvil (QR):** genera el código QR para enlazar tu teléfono y usa *Verificar Estado* para confirmar conexión.\n' +
          '• **Botones de canal:** *Mensaje Manual* (*Enviar Ahora*, incluso con opción *Incluir Cita Rápida*), *Desvincular* y *Actualizar Conexiones*.\n' +
          '• **Agenda de mensajería del día:** envía recordatorios por WhatsApp o *Notificar PWA Inmediata*, y usa *Reprogramar Horario* si el tutor respondió `2` (cuando responde `1`, la cita se confirma automáticamente).',
        area_sugerida: 'WhatsApp y Recordatorios',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía de vinculación WhatsApp QR y mensajería clínica.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Abre WhatsApp & Mensajería para vincular o enviar avisos.',
        enlaces_rapidos: [{ label: 'Ir a WhatsApp & Mensajería', url: '#/whatsapp' }]
      };
    }
    if (/vincul.*qr|vincul.*whatsapp|whatsapp.*qr|mensaje manual|notificar pwa|canal whatsapp/i.test(lowerText)) {
      return restrictedModuleResponse(userRole, 'WhatsApp & Mensajería Interna');
    }
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'Para no perder ninguna sesión cuentas con **dos canales de recordatorio**:\n\n' +
        '• **Alertas Web Push en la Campanita:** abre el ícono de *Campanita* en la barra superior y pulsa *Activar Alertas* (puedes probarlas con *Probar*) para recibir avisos 24h y 2h antes incluso con la app cerrada, con botones rápidos de *Confirmar Cita* y *Reprogramar*.\n' +
        '• **Recordatorios por WhatsApp:** cuando el centro envíe el aviso a tu número registrado, responde **`1`** para confirmar asistencia o **`2`** para solicitar reprogramación (también puedes gestionarlas desde [Mis Citas Agendadas](#/appointments)).',
      area_sugerida: 'Recordatorios y Alertas Web Push',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía de recordatorios WhatsApp y alertas Web Push para tutores.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Activa las alertas en la Campanita o revisa Mis Citas Agendadas.',
      enlaces_rapidos: [{ label: 'Ir a Mis Citas', url: '#/appointments' }]
    };
  }

  // 4. BATERÍAS PSICOMÉTRICAS & CUSTODIA RN-06
  if (/bateria|prestamo|devolucion|\bmora\b|rn-06|inventario|wisc|cumanes|ados/i.test(lowerText) && !/evaluacion|mi hijo|mi hija|nino|nina|sospecha|diagnostico/i.test(lowerText)) {
    if (isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Baterías & Custodia RN-06](#/baterias) se controla el material psicométrico del centro:\n\n' +
          '• **Pestañas:** *Catálogo de Baterías Psicométricas* e *Historial y Auditoría de Préstamos*.\n' +
          '• **Préstamo:** pulsa *Prestar Batería a Consultorio* → *Autorizar Salida de Batería*. Si el terapeuta tiene una entrega vencida en mora, la regla **RN-06** bloquea nuevos préstamos hasta su devolución.\n' +
          '• **Devolución:** usa *Registrar Devolución* → *Registrar Devolución y Liberar Batería*.' +
          (isAdmin || isReception ? '\n• **Registro/Edición:** Recepción y Admin cuentan con *Registrar Batería en Inventario* (con foto o protocolo PDF) y *Editar*.' : ''),
        area_sugerida: 'Inventario de Baterías RN-06',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía sobre préstamos, devoluciones y custodia RN-06.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Baterías & Custodia RN-06.',
        enlaces_rapidos: [{ label: 'Abrir Baterías RN-06', url: '#/baterias' }]
      };
    }
    return restrictedModuleResponse(userRole, 'Baterías Psicométricas & Custodia RN-06');
  }

  // 5. HISTORIAS CLÍNICAS, 7 PESTAÑAS, DOCUMENTOS, CONSENTIMIENTOS, INFORMES WORD, BITÁCORA FAMILIAR
  if (/historia clinica|historias clinicas|notas soap|nota soap|anamnesis|plan pti|meta smart|consentimiento|documento|actas|\bacta\b|informe|reporte de avance|reporte.*word|\.docx|estampar firma|copia firmada|papel fisico|plantilla|previsualizar|bitacora de refuerzo|reportes del tutor|practica en casa|plan de estimulacion|pautas|fluido|con apoyo/i.test(lowerText)) {
    if (isAdmin || isTherapist) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Historias Clínicas & SOAP](#/clinical-records) encuentras el expediente completo con **7 pestañas internas**:\n\n' +
          '1. **Notas SOAP:** evoluciones inalterables (**RN-07**). En *Nueva Nota SOAP* tienes el botón *Asistente de Redacción SOAP (GroqCloud IA)* y *Firmar y Guardar Nota SOAP*.\n' +
          '2. **Anamnesis:** historia inicial completa (*Guardar Evaluación de Anamnesis*).\n' +
          '3. **Planes PTI & Metas:** *Nuevo Plan PTI*, *Agregar Meta SMART*, *Actualizar Avance* (`0%`–`100%`), *Historial*, *Reportes del Tutor* (lo que envían los padres desde casa) y *Finalizar Plan*.\n' +
          '4. **Estudios & Carpetas:** *Nueva Carpeta*, *Subir Estudio*, *Ver en Pantalla*, *Descargar*, desvincular y reincorporar.\n' +
          '5. **Consentimiento & Firma:** *+ Nuevo Consentimiento* (Ley N° 548 / Ley N° 3131), firma en papel o táctil en pantalla, *Ver Certificado Legal* y *Revocar*.\n' +
          '6. **Informes Oficiales:** *+ Reporte de Orientación Familiar* y *+ Informe Técnico Word* (compila `.docx`), con botones *Ver*, *Word*, *Estampar Firma* (usa tu rúbrica de `#/profile`) y *Subir Escaneado*.\n' +
          '7. **Ficha & Antecedentes:** editar filiación y vincular/desvincular tutores.',
        area_sugerida: 'Historias Clínicas y Módulo E/I',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía detallada de las 7 pestañas y botones de Historias Clínicas.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Abre Historias Clínicas & SOAP para trabajar en el expediente.',
        enlaces_rapidos: [{ label: 'Ir a Historias Clínicas', url: '#/clinical-records' }]
      };
    }
    if (isReception) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'Por secreto profesional médico (Ley N° 3131), el perfil de **Recepción / Caja** no tiene acceso a notas SOAP, anamnesis ni diagnósticos clínicos confidenciales; esa sección es exclusiva de Terapeutas y Dirección. Desde [Pacientes & Familias](#/patients) puedes gestionar admisión, datos de filiación y tutores, y en [Documentos & Actas](#/portal/documents) consultar actas habilitadas.',
        area_sugerida: 'Privacidad Clínica',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Restricción RBAC de historias clínicas para Recepción.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Usa Pacientes & Familias para admisión.',
        enlaces_rapidos: [{ label: 'Ir a Pacientes & Familias', url: '#/patients' }]
      };
    }
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'Desde tu Portal Familiar cuentas con dos módulos clave:\n\n' +
        '• **[Documentos & Actas](#/portal/documents):** cambia entre tus hijos (o perfil adulto titular), revisa consentimientos (*Ley 548* / *Ley 3131*) y firma con *Firmar Digitalmente Ahora* (modal con pestañas **Firma con el Dedo o Ratón** + *Limpiar Trazo* y **Formulario Físico en Papel** para imprimir plantilla y subir escaneo/foto). En Reportes de Avance puedes pulsar *Previsualizar* (visor Word), *Descargar Word*, *Copia Firmada* o *Historial*.\n' +
        '• **[Seguimiento Clínico](#/dashboard):** en el *Plan de Estimulación en el Hogar & Metas SMART* pulsa *Registrar Práctica en Casa* para abrir la **Bitácora de Refuerzo en el Hogar** (elige *Fluido*, *Con Apoyo* o *Dificultad*, añade tu nota → *Guardar en Bitácora*).\n\n' +
        'Las notas SOAP internas permanecen protegidas por secreto profesional (Ley N° 3131).',
      area_sugerida: 'Documentos, Consentimientos y Bitácora Familiar',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía detallada de documentos, consentimientos duales y bitácora familiar para tutor.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Accede a Documentos & Actas o a tu Panel Familiar.',
      enlaces_rapidos: [
        { label: 'Documentos & Actas', url: '#/portal/documents' },
        { label: 'Ir a Seguimiento Clínico', url: '#/dashboard' }
      ]
    };
  }

  // 6. PACIENTES, DERIVACIONES, TUTORES
  if (/paciente|derivar|derivacion|vincular tutor|expediente|ficha clinica/i.test(lowerText) && !/mi hijo|mi hija|nino|nina|evaluar|sintoma/i.test(lowerText)) {
    if (isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Pacientes & Familias](#/patients) administras los expedientes:\n\n' +
          '• **Botones y pestañas:** *Nuevo Expediente* (con búsqueda o creación rápida de Tutor Legal), *Expedientes Activos*' +
          (isTherapist ? ', *Mis Pacientes Asignados* y *Recibidos por Derivación*' : ', *Recibidos por Derivación*') +
          (isAdmin ? ' y *Papelera de Expedientes* (*Restaurar*)' : '') + '.\n' +
          '• **Botones por paciente:** *Ficha* (*Imprimir Ficha Clínica*), *Tutor* (*Buscar Tutor en Directorio*, *Crear y Seleccionar*, *Desvincular*), *Derivar* (derivación interdisciplinaria a otro especialista) y *Editar*' +
          (isAdmin || isTherapist ? ', además de *Historia* para abrir sus notas SOAP.' : '.'),
        area_sugerida: 'Gestión de Pacientes y Tutores',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía sobre admisión, tutores y derivaciones en Pacientes.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Pacientes & Familias.',
        enlaces_rapidos: [{ label: 'Ir a Pacientes & Familias', url: '#/patients' }]
      };
    }
    if (!/nuevo paciente|crear paciente|derivar|derivacion|papelera|restaurar|archivar|vincular tutor/i.test(lowerText)) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'Para consultar el seguimiento clínico, pautas en casa, consentimientos e informes entregables de tus hijos o expediente titular, ingresa a [Seguimiento Clínico](#/dashboard) o a [Documentos & Actas](#/portal/documents). El registro o derivación interna de pacientes corresponde al personal del centro.',
        area_sugerida: 'Seguimiento del Expediente Familiar',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Orientación de acceso familiar a expediente y documentos.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Revisa Seguimiento Clínico o Documentos & Actas.',
        enlaces_rapidos: [
          { label: 'Seguimiento Clínico', url: '#/dashboard' },
          { label: 'Documentos & Actas', url: '#/portal/documents' }
        ]
      };
    }
    return restrictedModuleResponse(userRole, 'Gestión de Pacientes y Derivaciones');
  }

  // 7. MATERIALES & BAÚL PRIVADO
  if (/material|recurso|baul privado|repositorio compartido/i.test(lowerText)) {
    if (isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Materiales & Recursos](#/materiales) puedes organizar fichas y documentos:\n\n' +
          '• Alterna entre **Repositorio Compartido · Todo el Centro** y **Mi Baúl Privado · Confidencial**.\n' +
          '• Usa *Nueva Carpeta*, *Subir Material*, *Ver* (vista previa en pantalla) y *Descargar*. La eliminación pide doble confirmación (*Continuar a Confirmación* → *Eliminar Definitivamente*).',
        area_sugerida: 'Materiales y Recursos Clínicos',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía del repositorio de materiales y baúl privado.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Abre Materiales & Recursos.',
        enlaces_rapidos: [{ label: 'Abrir Materiales & Recursos', url: '#/materiales' }]
      };
    }
    return restrictedModuleResponse(userRole, 'Materiales & Baúl Privado');
  }

  // 8. GLOSARIO CLÍNICO
  if (/glosario|termino clinico|nuevo termino/i.test(lowerText)) {
    if (isAdmin || isTherapist) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Glosario & Términos](#/clinical/glossary) puedes buscar definiciones clínicas y operativas por categoría, añadir entradas con *+ Nuevo Término*, editarlas y usar *Pasar a Inactivo* o *Reactivar*.',
        area_sugerida: 'Glosario Clínico',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía del módulo Glosario Clínico.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa al Glosario Clínico.',
        enlaces_rapidos: [{ label: 'Abrir Glosario Clínico', url: '#/clinical/glossary' }]
      };
    }
    return restrictedModuleResponse(userRole, 'Glosario Clínico');
  }

  // 9. REPORTES & ESTADÍSTICAS
  if (/reporte.*estadistica|estadistica|prevalencia|demografia|xlsx|imprimir informe oficial|rendimiento/i.test(lowerText)) {
    if (isAdmin || isTherapist) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Reportes & Estadísticas](#/reportes) puedes consultar demografía por edad, prevalencia diagnóstica, distribución semanal y auditoría documental de notas SOAP, y exportar con *Exportar Excel XLSX* o *Imprimir Informe Oficial*.',
        area_sugerida: 'Reportes y Estadísticas',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía del módulo Reportes & Estadísticas.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Abre Reportes & Estadísticas.',
        enlaces_rapidos: [{ label: 'Ver Reportes & Estadísticas', url: '#/reportes' }]
      };
    }
    return restrictedModuleResponse(userRole, 'Reportes & Estadísticas Clínicas');
  }

  // 10. CONVENIOS & TALLERES
  if (/convenio|alianza|taller|webinar|curso/i.test(lowerText)) {
    const hasConvenio = /convenio|alianza/i.test(lowerText);
    const hasWorkshop = /taller|webinar|curso/i.test(lowerText);
    if (isAdmin) {
      if (hasConvenio && hasWorkshop) {
        return {
          tipo_consulta: 'GUIA_PLATAFORMA',
          es_triaje: false,
          requiere_aviso_profesional: false,
          reorientacion_institucional: null,
          respuesta_conversacional:
            'Como Administrador puedes publicar y gestionar [Convenios & Alianzas](#/admin/convenios) (con *Nuevo Convenio*, *Alianza Destacada*, *Pausar/Activar*, *Editar*, *Eliminar* y *Ver Vitrina de Familias*) y [Talleres & Eventos](#/admin/talleres) (con *Nuevo Taller o Evento*, *Evento Destacado*, *Pausar/Publicar*, *Editar*, *Eliminar* y *Ver Cartelera de Familias*).',
          area_sugerida: 'Gestión de Convenios y Talleres',
          nivel_urgencia: 'Baja',
          motivo_sintetizado: 'Guía administrativa de Convenios y Talleres.',
          preguntas_orientadoras: [],
          recomendacion_accion: 'Ingresa a Gestión de Convenios o Talleres.',
          enlaces_rapidos: [
            { label: 'Gestión de Convenios', url: '#/admin/convenios' },
            { label: 'Gestión de Talleres', url: '#/admin/talleres' }
          ]
        };
      }
      const url = hasWorkshop ? '#/admin/talleres' : '#/admin/convenios';
      const label = hasWorkshop ? 'Gestión de Talleres & Eventos' : 'Gestión de Convenios & Alianzas';
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          `Como Administrador puedes crear, editar, destacar, pausar o publicar desde [${label}](${url}), y previsualizar cómo lo ven las familias con el botón superior de vitrina/cartelera.`,
        area_sugerida: label,
        nivel_urgencia: 'Baja',
        motivo_sintetizado: `Guía administrativa de ${label}.`,
        preguntas_orientadoras: [],
        recomendacion_accion: `Ingresa a ${label}.`,
        enlaces_rapidos: [{ label, url }]
      };
    }
    const url = hasWorkshop ? '#/portal/talleres' : '#/portal/convenios';
    const label = hasWorkshop ? 'Talleres & Eventos' : 'Convenios & Alianzas';
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional: `Puedes consultar la cartelera vigente en [${label}](${url}).`,
      area_sugerida: label,
      nivel_urgencia: 'Baja',
      motivo_sintetizado: `Consulta sobre ${label}.`,
      preguntas_orientadoras: [],
      recomendacion_accion: `Abre ${label}.`,
      enlaces_rapidos: [{ label, url }]
    };
  }

  // 10B. UBICACIÓN / MAPA / CROQUIS / GPS / TRANSPORTE / FOTOS (PORTAL FAMILIAR)
  if (/ubicacion|croquis|\bmapa\b|google maps|coordenadas|\bgps\b|como llegar|transporte|trufi|micro|fachada|fotos del centro/i.test(lowerText) && !isAdmin) {
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Ubicación & Fotos](#/portal/ubicacion) tienes la guía completa para llegar al centro en Cochabamba (Calle Ladislao Cabrera entre Antezana y 16 de Julio):\n\n' +
        '• **Modos de mapa:** alterna entre *Mapa Interactivo* y *Croquis Esquemático*, o usa *Abrir en Google Maps*, *Navegar con GPS*, *Copiar Dirección* y *Copiar Coordenadas*.\n' +
        '• **Referencias y galería:** consulta líneas de transporte, puntos de referencia y la galería de fotos de fachada, recepción y consultorios.',
      area_sugerida: 'Ubicación e Instalaciones',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía de mapa, croquis, transporte e instalaciones.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Abre Ubicación & Fotos para ver el mapa y croquis.',
      enlaces_rapidos: [{ label: 'Abrir Ubicación & Fotos', url: '#/portal/ubicacion' }]
    };
  }

  // 10C. SOBRE NOSOTROS / MISIÓN / VISIÓN / DIRECTORA
  if (/sobre nosotros|nosotros|mision|vision|objetivos|quien es la directora|directora general/i.test(lowerText) && !isAdmin) {
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Sobre Nosotros & Equipo](#/portal/nosotros) puedes conocer la **Misión Institucional**, **Visión de Excelencia**, **Objetivos & Metas Clave**, la trayectoria de **Dirección General** y los logros académicos de todo nuestro equipo terapéutico.',
      area_sugerida: 'Identidad Institucional y Equipo',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía de Sobre Nosotros, misión, visión y equipo.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Ingresa a Sobre Nosotros & Equipo.',
      enlaces_rapidos: [{ label: 'Ir a Sobre Nosotros', url: '#/portal/nosotros' }]
    };
  }

  // 10D. ESPECIALIDADES & CATÁLOGO / RUTA DE ACOMPAÑAMIENTO
  if (/especialidad|especialidades|catalogo|ruta de acompanamiento|horizontes plateados/i.test(lowerText) && !isStaff) {
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Especialidades & Guía](#/portal/especialidades) puedes explorar nuestras **4 áreas clínicas** (*Neuropsicología Infantil*, *Psicopedagogía*, *Psicoterapia* y *Psicogerontología Horizontes Plateados*), revisar *La Ruta de Acompañamiento para tu Familia* en 4 pasos y abrir *Ver Guía Completa & Ilustración Interactiva* o *Solicitar Turno en Esta Área*.',
      area_sugerida: 'Especialidades y Ruta de Atención',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía del catálogo de especialidades para familias.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Explora Especialidades & Guía.',
      enlaces_rapidos: [
        { label: 'Ver Especialidades', url: '#/portal/especialidades' },
        { label: 'Ver Especialistas', url: '#/portal/therapists' }
      ]
    };
  }

  // 11. PERFIL, RÚBRICA DIGITAL, CÉDULA, PARENTESCO, CONTRASEÑA, NOTIFICACIONES, PWA
  if (/perfil|rubrica|firma digital|contrasena|logros academicos|campanita|notificaciones|instalar app|descargar app|pwa|cedula|carnet|parentesco|filiacion|cerrar sesion/i.test(lowerText)) {
    if (!isStaff) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Mi Perfil Familiar](#/profile) y en la barra superior cuentas con:\n\n' +
          '• **Filiación y Cédula de Identidad:** registra o actualiza tu *Cédula de Identidad* (y departamento), *Teléfono/WhatsApp* y *Parentesco Primario* con *Guardar Filiación y Documento* (tu C.I. quedará autoverificada al firmar consentimientos).\n' +
          '• **Seguridad:** cambia tu clave en *Seguridad y Contraseña* → *Guardar Nueva Contraseña* (mín. 8 caracteres).\n' +
          '• **Barra superior e Inicio (`#/`):** la *Campanita* activa alertas Web Push (*Activar Alertas* / *Probar*), *Instalar App* (o *Descargar e Instalar App* en `#/`) instala la PWA y *Salir* cierra sesión.',
        area_sugerida: 'Mi Perfil Familiar y Cuenta',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía de Mi Perfil Familiar, C.I., parentesco, contraseña y PWA.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Mi Perfil Familiar.',
        enlaces_rapidos: [{ label: 'Abrir Mi Perfil Familiar', url: '#/profile' }]
      };
    }
    const extraTherapist = isTherapist
      ? '\n• **Logros Académicos & Perfil Público:** edita tus títulos, diplomados, experiencia y enfoque y pulsa *Guardar Logros Académicos y Perfil Público* para que aparezcan en el portal de familias.'
      : '';
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'En [Mi Perfil](#/profile) y en la barra superior tienes estas opciones:\n\n' +
        '• **Rúbrica Digital:** usa *Registrar* / *Actualizar* / *Eliminar* para trazar tu firma en pantalla o subir imagen (*Guardar Rúbrica Digital*).\n' +
        '• **Seguridad y Contacto:** actualiza tu teléfono (*Guardar*), cambia tu clave (*Guardar Nueva Contraseña*) o sube tu foto (*Subir Foto*).' +
        extraTherapist +
        '\n• **Barra superior:** la *Campanita* muestra alertas en tiempo real, e *Instalar App* instala la PWA cuando el navegador lo habilita.',
      area_sugerida: 'Perfil y Cuenta',
      nivel_urgencia: 'Baja',
      motivo_sintetizado: 'Guía sobre Mi Perfil, rúbrica digital, contraseña y barra superior.',
      preguntas_orientadoras: [],
      recomendacion_accion: 'Ingresa a Mi Perfil.',
      enlaces_rapidos: [{ label: 'Abrir Mi Perfil', url: '#/profile' }]
    };
  }

  // 12. AJUSTES DEL SISTEMA / SEDE / GALERÍA / DIRECTORA
  if (/ajuste|configuracion|sede|galeria|instalaciones|directora|politicas operativas/i.test(lowerText)) {
    if (isAdmin) {
      return {
        tipo_consulta: 'GUIA_PLATAFORMA',
        es_triaje: false,
        requiere_aviso_profesional: false,
        reorientacion_institucional: null,
        respuesta_conversacional:
          'En [Ajustes del Sistema](#/admin/settings) configuras toda la institución:\n\n' +
          '• **Sede Central & Dirección Física:** nombre, dirección, enlace Google Maps, teléfono, WhatsApp, horarios, misión, visión y metas (*Guardar Datos de Sede*).\n' +
          '• **Inteligencia Artificial GroqCloud:** clave `GROQ_API_KEY`, modelos primario/respaldo, *Probar Conexión* y *Guardar Parámetros de IA*.\n' +
          '• **Políticas Operativas, Galería de Instalaciones y Dirección General:** margen de ventilación (10 min), fotos de fachada/salas (*Guardar Galería de Instalaciones*) y perfil de Dirección General (*Guardar Dirección General*).',
        area_sugerida: 'Ajustes del Sistema',
        nivel_urgencia: 'Baja',
        motivo_sintetizado: 'Guía administrativa sobre Ajustes del Sistema.',
        preguntas_orientadoras: [],
        recomendacion_accion: 'Ingresa a Ajustes del Sistema.',
        enlaces_rapidos: [{ label: 'Abrir Ajustes del Sistema', url: '#/admin/settings' }]
      };
    }
    return {
      tipo_consulta: 'GUIA_PLATAFORMA',
      es_triaje: false,
      requiere_aviso_profesional: false,
      reorientacion_institucional: null,
      respuesta_conversacional:
        'La sección de Ajustes del Sistema y parámetros institucionales está reservada exclusivamente para el perfil de Dirección General / Administrador.',
      area_sugerida: null,
      nivel_urgencia: null,
      motivo_sintetizado: null,
      preguntas_orientadoras: [],
      recomendacion_accion: null,
      enlaces_rapidos: []
    };
  }

  return null;
}
