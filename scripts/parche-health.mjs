// 1.13.1 · Parche del complemento de Health Connect (@capgo/capacitor-health 8.12.1, Android).
// El complemento sabe LEER entrenos (sesiones de ejercicio) pero no ESCRIBIRLOS. Este parche añade:
//   1) al pedir los entrenos («workouts» en read), también el permiso de escribir sesiones de ejercicio (WRITE_EXERCISE);
//   2) un método nuevo, saveWorkout, que guarda un entreno de PandarIA como sesión de ejercicio (tipo, inicio, fin y nombre),
//      con un identificador propio para que, si se guarda dos veces, Health Connect lo actualice en vez de duplicarlo;
//   3) en los entrenos leídos, el método de registro (metadata.recordingMethod: 3 = escrito a mano), para que lo escrito
//      a mano no dé puntos de Mi PandarIA, igual que en iPhone.
// Si el texto del complemento cambia (otra versión), la compilación se detiene para no publicar una app sin el arreglo.
import fs from 'node:fs';
const DIR = 'node_modules/@capgo/capacitor-health/android/src/main/java/app/capgo/plugin/health/';
const MARCA = '/* pandaria: entrenos */';
const parchear = (archivo, cambios) => {
  const f = DIR + archivo; let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARCA)) { console.log(`Parche de Health Connect ya aplicado en ${archivo}`); return; }
  for (const [a, b, nombre] of cambios) {
    const n = s.split(a).length - 1;
    if (n !== 1) { console.error(`ERROR: parche de Health Connect, ${archivo}: no se encontró «${nombre}» (${n} coincidencias)`); process.exit(1); }
    s = s.replace(a, b);
  }
  fs.writeFileSync(f, s);
  console.log(`Parche de Health Connect aplicado en ${archivo}`);
};

parchear('HealthManager.kt', [
  // 1) permiso de escribir entrenos junto al de leerlos
  [`        if (includeWorkouts) {
            add(HealthPermission.getReadPermission(ExerciseSessionRecord::class))
        }`,
   `        if (includeWorkouts) {
            add(HealthPermission.getReadPermission(ExerciseSessionRecord::class))
            ${MARCA} add(HealthPermission.getWritePermission(ExerciseSessionRecord::class))
        }`, 'permissionsFor'],
  // 3) método de registro de cada entreno leído
  [`        payload.put("platformId", session.metadata.id)`,
   `        payload.put("platformId", session.metadata.id)
        ${MARCA}
        payload.put("metadata", JSObject().apply { put("recordingMethod", session.metadata.recordingMethod.toString()) })`, 'createWorkoutPayload'],
  // 2) guardar un entreno como sesión de ejercicio
  [`    companion object {
        private const val DEFAULT_PAGE_SIZE = 100`,
   `    ${MARCA}
    suspend fun saveWorkout(
        client: HealthConnectClient,
        startTime: Instant,
        endTime: Instant,
        workoutType: String?,
        title: String?,
        clientId: String
    ): Boolean {
        val permiso = HealthPermission.getWritePermission(ExerciseSessionRecord::class)
        if (!client.permissionController.getGrantedPermissions().contains(permiso)) return false
        val tipo = WorkoutType.fromString(workoutType) ?: ExerciseSessionRecord.EXERCISE_TYPE_OTHER_WORKOUT
        val record = ExerciseSessionRecord(
            startTime = startTime,
            startZoneOffset = zoneOffset(startTime),
            endTime = endTime,
            endZoneOffset = zoneOffset(endTime),
            metadata = Metadata.manualEntry(clientRecordId = clientId),
            exerciseType = tipo,
            title = title?.take(100)
        )
        client.insertRecords(listOf(record))
        return true
    }

    companion object {
        private const val DEFAULT_PAGE_SIZE = 100`, 'companion object'],
]);

parchear('HealthPlugin.kt', [
  [`    private fun parseTypeList(call: PluginCall, key: String): List<HealthDataType> {`,
   `    ${MARCA}
    @PluginMethod
    fun saveWorkout(call: PluginCall) {
        val startInstant = try {
            manager.parseInstant(call.getString("startDate"), Instant.now())
        } catch (e: DateTimeParseException) {
            call.reject(e.message, null, e)
            return
        }
        val endInstant = try {
            manager.parseInstant(call.getString("endDate"), startInstant)
        } catch (e: DateTimeParseException) {
            call.reject(e.message, null, e)
            return
        }
        if (!endInstant.isAfter(startInstant)) {
            call.reject("endDate must be after startDate")
            return
        }
        val workoutType = call.getString("workoutType")
        val title = call.getString("title")
        val clientId = "pandaria-" + (call.getString("id") ?: startInstant.toEpochMilli().toString())
        call.launchSafely {
            val client = getClientOrReject(this) ?: return@launchSafely
            val guardado = manager.saveWorkout(client, startInstant, endInstant, workoutType, title, clientId)
            resolve(JSObject().apply { put("guardado", guardado) })
        }
    }

    private fun parseTypeList(call: PluginCall, key: String): List<HealthDataType> {`, 'parseTypeList'],
]);
