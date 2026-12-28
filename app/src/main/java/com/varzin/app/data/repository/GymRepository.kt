package com.varzin.app.data.repository

import android.content.Context
import android.net.Uri
import com.varzin.app.data.catalog.ExerciseCatalogue
import com.varzin.app.data.local.*
import com.varzin.app.data.model.*
import com.varzin.app.data.preferences.UserPreferences
import com.varzin.app.data.preferences.UserPrefsRepository
import com.varzin.app.data.storage.AtomicJsonStore
import com.varzin.app.data.storage.ZipInspectionResult
import com.varzin.app.domain.science.NutrientProfile
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.UUID

@Serializable
data class FullBackupPayload(
    val version: Int = 2,
    val exportedAt: Long = System.currentTimeMillis(),
    val sessions: List<WorkoutSessionEntity> = emptyList(),
    val exercises: List<WorkoutExerciseEntity> = emptyList(),
    val sets: List<WorkoutSetEntity> = emptyList(),
    val routines: List<RoutineEntity> = emptyList(),
    val bodyMetrics: List<BodyMetricEntity> = emptyList(),
    val places: List<PlaceEntity> = emptyList()
)

interface VarzinRepository {
    val accounts: StateFlow<List<LocalAccount>>
    val currentAccount: StateFlow<LocalAccount?>
    val coachProfiles: StateFlow<List<CoachProfile>>
    val clients: StateFlow<List<ClientRecord>>
    val programs: StateFlow<List<WorkoutProgram>>
    val assignments: StateFlow<List<ProgramAssignment>>
    val coachNotes: StateFlow<List<CoachNote>>
    val dietPlans: StateFlow<List<DietPlan>>
    val appMeta: StateFlow<AppMetaState>
    val storageUsage: StateFlow<StorageUsageInfo>
    val allSessions: Flow<List<WorkoutSessionFull>>
    val activeSession: Flow<WorkoutSessionFull?>
    val routines: Flow<List<RoutineEntity>>
    val bodyMetrics: Flow<List<BodyMetricEntity>>
    val journalEntries: Flow<List<JournalEntryEntity>>
    val places: Flow<List<PlaceEntity>>
    val supplements: Flow<List<SupplementEntity>>
    val allFoodLogs: Flow<List<FoodLogEntity>>
    val allWaterLogs: Flow<List<WaterLogEntity>>
    val favorites: Flow<List<FavoriteExerciseEntity>>
    val exerciseConfigs: Flow<List<ExerciseConfigEntity>>
    val recoveryLogs: Flow<List<RecoveryLogEntity>>
    val routes: Flow<List<RouteEntity>>
    val gymPasses: Flow<List<GymPassEntity>>
    val progressPhotos: Flow<List<ProgressPhotoEntity>>
    val assessments: Flow<List<FitnessAssessmentEntity>>
    val recipes: Flow<List<CustomRecipeEntity>>
    val customFoods: Flow<List<CustomFoodItemRecord>>
    val gymClasses: Flow<List<GymClassRecord>>
    val weeklyDayStatuses: Flow<Map<String, String>>
    val preferences: Flow<UserPreferences>
    val allExercises: Flow<List<ExerciseDefinition>>
}

class GymRepository(
    private val context: Context,
    val prefs: UserPrefsRepository
) : VarzinRepository {

    private val store = AtomicJsonStore(context)
    private val builtInExercises: List<ExerciseDefinition> by lazy { ExerciseCatalogue.loadAll(context) }
    private val json = store.json
    private val writeLock = Any()

    private val _meta = MutableStateFlow(AppMetaState())
    override val appMeta: StateFlow<AppMetaState> = _meta.asStateFlow()

    private val _accounts = MutableStateFlow<List<LocalAccount>>(emptyList())
    override val accounts: StateFlow<List<LocalAccount>> = _accounts.asStateFlow()

    private val _currentAccount = MutableStateFlow<LocalAccount?>(null)
    override val currentAccount: StateFlow<LocalAccount?> = _currentAccount.asStateFlow()

    private val _coachProfiles = MutableStateFlow<List<CoachProfile>>(emptyList())
    override val coachProfiles: StateFlow<List<CoachProfile>> = _coachProfiles.asStateFlow()

    private val _clients = MutableStateFlow<List<ClientRecord>>(emptyList())
    override val clients: StateFlow<List<ClientRecord>> = _clients.asStateFlow()

    private val _programs = MutableStateFlow<List<WorkoutProgram>>(emptyList())
    override val programs: StateFlow<List<WorkoutProgram>> = _programs.asStateFlow()

    private val _assignments = MutableStateFlow<List<ProgramAssignment>>(emptyList())
    override val assignments: StateFlow<List<ProgramAssignment>> = _assignments.asStateFlow()

    private val _coachNotes = MutableStateFlow<List<CoachNote>>(emptyList())
    override val coachNotes: StateFlow<List<CoachNote>> = _coachNotes.asStateFlow()

    private val _dietPlans = MutableStateFlow<List<DietPlan>>(emptyList())
    override val dietPlans: StateFlow<List<DietPlan>> = _dietPlans.asStateFlow()

    private val _storageUsage = MutableStateFlow(StorageUsageInfo())
    override val storageUsage: StateFlow<StorageUsageInfo> = _storageUsage.asStateFlow()

    private val _workoutBundle = MutableStateFlow(WorkoutStoreBundle())
    private val _exerciseBundle = MutableStateFlow(ExerciseStoreBundle())
    private val _metrics = MutableStateFlow<List<BodyMetricEntity>>(emptyList())
    private val _nutritionBundle = MutableStateFlow(NutritionStoreBundle())
    private val _extraBundle = MutableStateFlow(ExtraStoreBundle())
    private val _photos = MutableStateFlow<List<ProgressPhotoEntity>>(emptyList())

    override val allSessions: Flow<List<WorkoutSessionFull>> = _workoutBundle.map { b ->
        b.sessions.sortedByDescending { it.session.startedAt }
    }
    override val activeSession: Flow<WorkoutSessionFull?> = _workoutBundle.map { b ->
        b.sessions.firstOrNull { it.session.finishedAt == null && it.session.status == SessionStatus.IN_PROGRESS }
            ?: b.sessions.firstOrNull { it.session.finishedAt == null && it.session.status != SessionStatus.SCHEDULED }
    }
    override val routines: Flow<List<RoutineEntity>> = _workoutBundle.map { it.routines }
    override val bodyMetrics: Flow<List<BodyMetricEntity>> = _metrics.map { list -> list.sortedByDescending { it.timestamp } }
    override val journalEntries: Flow<List<JournalEntryEntity>> = _extraBundle.map { it.journal.sortedByDescending { e -> e.timestamp } }
    override val places: Flow<List<PlaceEntity>> = _extraBundle.map { it.places }
    override val supplements: Flow<List<SupplementEntity>> = _nutritionBundle.map { it.supplements }
    override val allFoodLogs: Flow<List<FoodLogEntity>> = _nutritionBundle.map { it.foodLogs }
    override val allWaterLogs: Flow<List<WaterLogEntity>> = _nutritionBundle.map { it.waterLogs }
    override val favorites: Flow<List<FavoriteExerciseEntity>> = _exerciseBundle.map { it.favorites }
    override val exerciseConfigs: Flow<List<ExerciseConfigEntity>> = _exerciseBundle.map { it.configs }
    override val recoveryLogs: Flow<List<RecoveryLogEntity>> = _extraBundle.map { it.recoveryLogs.sortedByDescending { r -> r.timestamp } }
    override val routes: Flow<List<RouteEntity>> = _extraBundle.map { it.routes.sortedByDescending { r -> r.timestamp } }
    override val gymPasses: Flow<List<GymPassEntity>> = _extraBundle.map { it.gymPasses.sortedByDescending { p -> p.createdAt } }
    override val progressPhotos: Flow<List<ProgressPhotoEntity>> = _photos.map { list -> list.sortedByDescending { it.timestamp } }
    override val assessments: Flow<List<FitnessAssessmentEntity>> = _extraBundle.map { it.assessments.sortedByDescending { a -> a.timestamp } }
    override val recipes: Flow<List<CustomRecipeEntity>> = _nutritionBundle.map { it.recipes.sortedByDescending { r -> r.createdAt } }
    override val customFoods: Flow<List<CustomFoodItemRecord>> = _nutritionBundle.map { it.customFoods.sortedByDescending { f -> f.createdAt } }
    override val gymClasses: Flow<List<GymClassRecord>> = _extraBundle.map { it.gymClasses.sortedByDescending { c -> c.createdAt } }
    override val weeklyDayStatuses: Flow<Map<String, String>> = _extraBundle.map { it.weeklyDayStatuses }
    override val preferences: Flow<UserPreferences> = prefs.preferences

    override val allExercises: Flow<List<ExerciseDefinition>> = _exerciseBundle.combine(_currentAccount) { bundle, _ ->
        val custom = bundle.customExercises.map {
            ExerciseDefinition(
                slug = it.slug,
                name = it.name,
                primaryMuscle = runCatching { MuscleGroup.valueOf(it.primaryMuscle) }.getOrDefault(MuscleGroup.CHEST),
                secondaryMuscles = it.secondaryMusclesCsv.split(",").filter { s -> s.isNotBlank() }
                    .mapNotNull { s -> runCatching { MuscleGroup.valueOf(s) }.getOrNull() },
                equipment = runCatching { Equipment.valueOf(it.equipment) }.getOrDefault(Equipment.DUMBBELL),
                difficulty = runCatching { Difficulty.valueOf(it.difficulty) }.getOrDefault(Difficulty.INTERMEDIATE),
                instructions = it.instructions,
                steps = it.instructions.split("\n").filter { line -> line.isNotBlank() },
                isCustom = true
            )
        }
        custom + builtInExercises
    }

    init {
        reloadAllFromDisk()
    }

    private fun reloadAllFromDisk() {
        synchronized(writeLock) {
            val metaFile = File(store.dataDir, "meta.json")
            val isFirstInit = !metaFile.exists()
            var loadedMeta = store.read("meta.json", AppMetaState.serializer()) { AppMetaState() }
            var loadedAccounts = store.read("accounts.json", ListSerializer(LocalAccount.serializer())) { emptyList() }
            var loadedCoaches = store.read("coach.json", ListSerializer(CoachProfile.serializer())) { emptyList() }
            var loadedClients = store.read("clients.json", ListSerializer(ClientRecord.serializer())) { emptyList() }
            var loadedPrograms = store.read("programs.json", ListSerializer(WorkoutProgram.serializer())) { emptyList() }
            var loadedAssignments = store.read("assignments.json", ListSerializer(ProgramAssignment.serializer())) { emptyList() }
            var loadedNotes = store.read("notes.json", ListSerializer(CoachNote.serializer())) { emptyList() }
            var loadedDietPlans = store.read("diet_plans.json", ListSerializer(DietPlan.serializer())) { emptyList() }
            var loadedWorkouts = store.read("workouts.json", WorkoutStoreBundle.serializer()) { WorkoutStoreBundle() }
            val loadedExercises = store.read("exercises.json", ExerciseStoreBundle.serializer()) { ExerciseStoreBundle() }
            val loadedMetrics = store.read("measurements.json", ListSerializer(BodyMetricEntity.serializer())) { emptyList() }
            var loadedNutrition = store.read("nutrition.json", NutritionStoreBundle.serializer()) { NutritionStoreBundle() }
            var loadedExtra = store.read("extra.json", ExtraStoreBundle.serializer()) { ExtraStoreBundle() }
            val loadedPhotos = store.read("photos.json", ListSerializer(ProgressPhotoEntity.serializer())) { emptyList() }

            if (isFirstInit && !loadedMeta.demoSeeded) {
                val now = System.currentTimeMillis()
                loadedAccounts = LocalSeedHelper.demoAccounts(now)
                loadedCoaches = LocalSeedHelper.demoCoachProfiles(now)
                loadedClients = LocalSeedHelper.demoClients(now)
                loadedPrograms = LocalSeedHelper.demoPrograms(now)
                loadedAssignments = LocalSeedHelper.demoAssignments(now)
                loadedNotes = LocalSeedHelper.demoNotes(now)
                loadedDietPlans = LocalSeedHelper.demoDietPlans(now)
                loadedWorkouts = loadedWorkouts.copy(routines = LocalSeedHelper.defaultRoutines())
                loadedNutrition = loadedNutrition.copy(supplements = LocalSeedHelper.defaultSupplements())
                loadedExtra = loadedExtra.copy(
                    places = LocalSeedHelper.defaultPlaces(),
                    gymClasses = LocalSeedHelper.demoGymClasses(now)
                )
                loadedMeta = loadedMeta.copy(demoSeeded = true)

                store.writeAtomic("meta.json", loadedMeta, AppMetaState.serializer())
                store.writeAtomic("accounts.json", loadedAccounts, ListSerializer(LocalAccount.serializer()))
                store.writeAtomic("coach.json", loadedCoaches, ListSerializer(CoachProfile.serializer()))
                store.writeAtomic("clients.json", loadedClients, ListSerializer(ClientRecord.serializer()))
                store.writeAtomic("programs.json", loadedPrograms, ListSerializer(WorkoutProgram.serializer()))
                store.writeAtomic("assignments.json", loadedAssignments, ListSerializer(ProgramAssignment.serializer()))
                store.writeAtomic("notes.json", loadedNotes, ListSerializer(CoachNote.serializer()))
                store.writeAtomic("diet_plans.json", loadedDietPlans, ListSerializer(DietPlan.serializer()))
                store.writeAtomic("workouts.json", loadedWorkouts, WorkoutStoreBundle.serializer())
                store.writeAtomic("nutrition.json", loadedNutrition, NutritionStoreBundle.serializer())
                store.writeAtomic("extra.json", loadedExtra, ExtraStoreBundle.serializer())
            } else {
                var extraDirty = false
                if (loadedExtra.places.isEmpty()) {
                    loadedExtra = loadedExtra.copy(places = LocalSeedHelper.defaultPlaces())
                    extraDirty = true
                }
                if (loadedExtra.gymClasses.isEmpty() && loadedMeta.demoSeeded) {
                    loadedExtra = loadedExtra.copy(gymClasses = LocalSeedHelper.demoGymClasses(System.currentTimeMillis()))
                    extraDirty = true
                }
                if (extraDirty) {
                    store.writeAtomic("extra.json", loadedExtra, ExtraStoreBundle.serializer())
                }
                // Backfill missing coach invite codes on older local stores
                if (loadedCoaches.any { it.inviteCode.isBlank() }) {
                    loadedCoaches = loadedCoaches.map { cp ->
                        if (cp.inviteCode.isBlank()) cp.copy(inviteCode = generateCoachInviteCode(cp.id)) else cp
                    }
                    store.writeAtomic("coach.json", loadedCoaches, ListSerializer(CoachProfile.serializer()))
                }
            }

            val activeCoach = loadedMeta.activeAccountId
                ?.let { id -> loadedAccounts.firstOrNull { it.id == id && it.role == AccountRole.COACH } }
            if (loadedMeta.activeAccountId != null && activeCoach == null) {
                loadedMeta = loadedMeta.copy(activeAccountId = null)
                store.writeAtomic("meta.json", loadedMeta, AppMetaState.serializer())
            }
            _meta.value = loadedMeta
            _accounts.value = loadedAccounts
            _currentAccount.value = activeCoach
            _coachProfiles.value = loadedCoaches
            _clients.value = loadedClients
            _programs.value = loadedPrograms
            _assignments.value = loadedAssignments
            _coachNotes.value = loadedNotes
            _dietPlans.value = loadedDietPlans
            _workoutBundle.value = loadedWorkouts
            _exerciseBundle.value = loadedExercises
            _metrics.value = loadedMetrics
            _nutritionBundle.value = loadedNutrition
            _extraBundle.value = loadedExtra
            _photos.value = loadedPhotos
            refreshStorageUsage()
        }
    }

    private fun refreshStorageUsage() {
        _storageUsage.value = store.computeStorageUsage()
    }

    private fun nextId(): Long {
        synchronized(writeLock) {
            val next = _meta.value.nextNumericId + 1L
            val updated = _meta.value.copy(nextNumericId = next)
            _meta.value = updated
            store.writeAtomic("meta.json", updated, AppMetaState.serializer())
            return next
        }
    }

    private fun saveMeta(transform: (AppMetaState) -> AppMetaState) {
        synchronized(writeLock) {
            val updated = transform(_meta.value)
            _meta.value = updated
            store.writeAtomic("meta.json", updated, AppMetaState.serializer())
        }
    }

    // ---- Local Authentication & Role Management (100% On-Device) ----

    fun registerLocalAccount(
        displayName: String,
        username: String,
        password: String,
        role: AccountRole,
        specialtyOrGoal: String
    ): Result<LocalAccount> {
        val cleanUser = username.trim().lowercase().replace(" ", "")
        val cleanName = displayName.trim()
        if (cleanName.length < 2) return Result.failure(IllegalArgumentException("Enter a valid name"))
        if (cleanUser.length < 3) return Result.failure(IllegalArgumentException("Username must be at least 3 characters"))
        if (password.length < 4) return Result.failure(IllegalArgumentException("Password must be at least 4 characters"))
        if (_accounts.value.any { it.username.equals(cleanUser, ignoreCase = true) }) {
            return Result.failure(IllegalArgumentException("Username already exists on this device"))
        }

        val now = System.currentTimeMillis()
        val accId = "acc_${UUID.randomUUID().toString().take(10)}"
        val salt = AtomicJsonStore.generateSalt()
        val hash = AtomicJsonStore.hashPassword(password, salt)
        val coachId = "coach_${UUID.randomUUID().toString().take(10)}"
        val cp = CoachProfile(
            id = coachId,
            accountId = accId,
            displayName = cleanName,
            specialty = specialtyOrGoal.ifBlank { "Strength & Conditioning" },
            inviteCode = generateCoachInviteCode(coachId),
            createdAt = now,
            updatedAt = now
        )
        val updated = _coachProfiles.value + cp
        _coachProfiles.value = updated
        store.writeAtomic("coach.json", updated, ListSerializer(CoachProfile.serializer()))

        val account = LocalAccount(
            id = accId,
            username = cleanUser,
            displayName = cleanName,
            passwordHash = hash,
            salt = salt,
            role = AccountRole.COACH,
            linkedProfileId = coachId,
            specialtyOrGoal = specialtyOrGoal.trim(),
            isDemo = false,
            createdAt = now,
            updatedAt = now
        )
        val newAccounts = _accounts.value + account
        _accounts.value = newAccounts
        store.writeAtomic("accounts.json", newAccounts, ListSerializer(LocalAccount.serializer()))
        _currentAccount.value = account
        saveMeta { it.copy(activeAccountId = account.id) }
        refreshStorageUsage()
        return Result.success(account)
    }

    fun loginLocalAccount(username: String, password: String): Result<LocalAccount> {
        val cleanUser = username.trim().lowercase().replace(" ", "")
        val acc = _accounts.value.firstOrNull { it.username.equals(cleanUser, ignoreCase = true) }
            ?: return Result.failure(IllegalArgumentException("No local account found for '$cleanUser'"))
        if (acc.role != AccountRole.COACH) {
            return Result.failure(IllegalArgumentException("Only coach accounts can sign in"))
        }
        val expectedHash = AtomicJsonStore.hashPassword(password, acc.salt)
        if (expectedHash != acc.passwordHash) {
            return Result.failure(IllegalArgumentException("Incorrect password"))
        }
        _currentAccount.value = acc
        saveMeta { it.copy(activeAccountId = acc.id) }
        return Result.success(acc)
    }

    fun loginWithAccountId(accountId: String): Boolean {
        val acc = _accounts.value.firstOrNull { it.id == accountId && it.role == AccountRole.COACH } ?: return false
        _currentAccount.value = acc
        saveMeta { it.copy(activeAccountId = acc.id) }
        return true
    }

    fun logout() {
        _currentAccount.value = null
        saveMeta { it.copy(activeAccountId = null) }
    }

    private fun generateCoachInviteCode(seed: String): String {
        val numeric = (kotlin.math.abs(seed.hashCode()) % 9000) + 1000
        return "VRZ-$numeric"
    }

    fun linkCoachByInviteCode(rawCode: String): Result<CoachProfile> {
        val acc = _currentAccount.value ?: return Result.failure(IllegalStateException("Sign in first"))
        val code = rawCode.trim().uppercase()
        if (code.isBlank()) return Result.failure(IllegalArgumentException("Enter a coach invite code"))
        val coach = _coachProfiles.value.firstOrNull { it.inviteCode.equals(code, ignoreCase = true) }
            ?: return Result.failure(IllegalArgumentException("No local coach found with code $code"))
        val now = System.currentTimeMillis()
        synchronized(writeLock) {
            val updatedAccounts = _accounts.value.map {
                if (it.id == acc.id) it.copy(linkedCoachId = coach.id, updatedAt = now) else it
            }
            _accounts.value = updatedAccounts
            _currentAccount.value = updatedAccounts.firstOrNull { it.id == acc.id }
            store.writeAtomic("accounts.json", updatedAccounts, ListSerializer(LocalAccount.serializer()))

            // Link existing client record (if any) to this coach
            val existingClient = _clients.value.firstOrNull { it.accountId == acc.id || it.id == acc.linkedProfileId }
            if (existingClient != null) {
                val updatedClients = _clients.value.map {
                    if (it.id == existingClient.id) it.copy(coachId = coach.id, updatedAt = now) else it
                }
                _clients.value = updatedClients
                store.writeAtomic("clients.json", updatedClients, ListSerializer(ClientRecord.serializer()))
            }
            refreshStorageUsage()
        }
        return Result.success(coach)
    }

    fun unlinkCoach() {
        val acc = _currentAccount.value ?: return
        val now = System.currentTimeMillis()
        synchronized(writeLock) {
            val updatedAccounts = _accounts.value.map {
                if (it.id == acc.id) it.copy(linkedCoachId = null, updatedAt = now) else it
            }
            _accounts.value = updatedAccounts
            _currentAccount.value = updatedAccounts.firstOrNull { it.id == acc.id }
            store.writeAtomic("accounts.json", updatedAccounts, ListSerializer(LocalAccount.serializer()))
            refreshStorageUsage()
        }
    }

    // ---- Coach & Client Management ----

    fun updateCoachProfile(displayName: String, specialty: String, bio: String, certifications: String) {
        val acc = _currentAccount.value ?: return
        val now = System.currentTimeMillis()
        val existing = _coachProfiles.value.firstOrNull { it.accountId == acc.id || it.id == acc.linkedProfileId }
        val updatedProfile = (existing ?: CoachProfile(id = acc.linkedProfileId.ifBlank { "coach_${acc.id}" }, accountId = acc.id, displayName = displayName))
            .copy(
                displayName = displayName.ifBlank { acc.displayName },
                specialty = specialty,
                bio = bio,
                certifications = certifications,
                updatedAt = now
            )
        val list = _coachProfiles.value.filterNot { it.id == updatedProfile.id } + updatedProfile
        _coachProfiles.value = list
        store.writeAtomic("coach.json", list, ListSerializer(CoachProfile.serializer()))

        val updatedAccounts = _accounts.value.map {
            if (it.id == acc.id) it.copy(displayName = updatedProfile.displayName, updatedAt = now) else it
        }
        _accounts.value = updatedAccounts
        _currentAccount.value = updatedAccounts.firstOrNull { it.id == acc.id }
        store.writeAtomic("accounts.json", updatedAccounts, ListSerializer(LocalAccount.serializer()))
        refreshStorageUsage()
    }

    fun saveClient(client: ClientRecord): ClientRecord {
        val now = System.currentTimeMillis()
        val existing = _clients.value.firstOrNull { it.id == client.id }
        val item = if (existing == null) {
            client.copy(
                id = client.id.ifBlank { "cli_${UUID.randomUUID().toString().take(10)}" },
                createdAt = now,
                updatedAt = now
            )
        } else {
            client.copy(createdAt = existing.createdAt, updatedAt = now)
        }
        val updated = _clients.value.filterNot { it.id == item.id } + item
        _clients.value = updated
        store.writeAtomic("clients.json", updated, ListSerializer(ClientRecord.serializer()))
        refreshStorageUsage()
        return item
    }

    fun deleteClient(clientId: String) {
        val target = _clients.value.firstOrNull { it.id == clientId }
        target?.avatarMediaId?.let { store.deleteMedia(MediaFolder.CLIENTS, it) }
        val updatedClients = _clients.value.filterNot { it.id == clientId }
        _clients.value = updatedClients
        store.writeAtomic("clients.json", updatedClients, ListSerializer(ClientRecord.serializer()))

        val updatedAssignments = _assignments.value.filterNot { it.clientId == clientId }
        _assignments.value = updatedAssignments
        store.writeAtomic("assignments.json", updatedAssignments, ListSerializer(ProgramAssignment.serializer()))

        val updatedNotes = _coachNotes.value.filterNot { it.clientId == clientId }
        _coachNotes.value = updatedNotes
        store.writeAtomic("notes.json", updatedNotes, ListSerializer(CoachNote.serializer()))
        refreshStorageUsage()
    }

    fun updateClientAvatar(clientId: String, uriString: String): MediaAssetRef? {
        val target = _clients.value.firstOrNull { it.id == clientId } ?: return null
        val ref = store.saveMediaFromUri(MediaFolder.CLIENTS, uriString, target.avatarMediaId) ?: return null
        saveClient(target.copy(avatarMediaId = ref.id))
        return ref
    }

    fun deleteClientAvatar(clientId: String) {
        val target = _clients.value.firstOrNull { it.id == clientId } ?: return
        target.avatarMediaId?.let { store.deleteMedia(MediaFolder.CLIENTS, it) }
        saveClient(target.copy(avatarMediaId = null))
    }

    fun saveProgram(program: WorkoutProgram): WorkoutProgram {
        val now = System.currentTimeMillis()
        val existing = _programs.value.firstOrNull { it.id == program.id }
        val item = if (existing == null) {
            program.copy(
                id = program.id.ifBlank { "prog_${UUID.randomUUID().toString().take(10)}" },
                createdAt = now,
                updatedAt = now
            )
        } else {
            program.copy(createdAt = existing.createdAt, updatedAt = now)
        }
        val updated = _programs.value.filterNot { it.id == item.id } + item
        _programs.value = updated
        store.writeAtomic("programs.json", updated, ListSerializer(WorkoutProgram.serializer()))
        refreshStorageUsage()
        return item
    }

    fun deleteProgram(programId: String) {
        val updated = _programs.value.filterNot { it.id == programId }
        _programs.value = updated
        store.writeAtomic("programs.json", updated, ListSerializer(WorkoutProgram.serializer()))
        val updatedAsgn = _assignments.value.filterNot { it.programId == programId }
        _assignments.value = updatedAsgn
        store.writeAtomic("assignments.json", updatedAsgn, ListSerializer(ProgramAssignment.serializer()))
        refreshStorageUsage()
    }

    fun assignProgram(programId: String, clientId: String, notes: String): ProgramAssignment {
        val now = System.currentTimeMillis()
        val coachId = _currentAccount.value?.linkedProfileId ?: _coachProfiles.value.firstOrNull()?.id ?: ""
        val asgn = ProgramAssignment(
            id = "asgn_${UUID.randomUUID().toString().take(10)}",
            programId = programId,
            coachId = coachId,
            clientId = clientId,
            startDate = now,
            status = AssignmentStatus.ACTIVE,
            notes = notes.trim(),
            createdAt = now,
            updatedAt = now
        )
        val updated = _assignments.value + asgn
        _assignments.value = updated
        store.writeAtomic("assignments.json", updated, ListSerializer(ProgramAssignment.serializer()))
        refreshStorageUsage()
        return asgn
    }

    fun updateAssignmentStatus(assignmentId: String, status: AssignmentStatus) {
        val now = System.currentTimeMillis()
        val updated = _assignments.value.map {
            if (it.id == assignmentId) it.copy(status = status, updatedAt = now) else it
        }
        _assignments.value = updated
        store.writeAtomic("assignments.json", updated, ListSerializer(ProgramAssignment.serializer()))
        refreshStorageUsage()
    }

    fun deleteAssignment(assignmentId: String) {
        val updated = _assignments.value.filterNot { it.id == assignmentId }
        _assignments.value = updated
        store.writeAtomic("assignments.json", updated, ListSerializer(ProgramAssignment.serializer()))
        refreshStorageUsage()
    }

    fun saveCoachNote(note: CoachNote): CoachNote {
        val now = System.currentTimeMillis()
        val existing = _coachNotes.value.firstOrNull { it.id == note.id }
        val item = if (existing == null) {
            note.copy(id = note.id.ifBlank { "note_${UUID.randomUUID().toString().take(10)}" }, createdAt = now, updatedAt = now)
        } else {
            note.copy(createdAt = existing.createdAt, updatedAt = now)
        }
        val updated = listOf(item) + _coachNotes.value.filterNot { it.id == item.id }
        _coachNotes.value = updated
        store.writeAtomic("notes.json", updated, ListSerializer(CoachNote.serializer()))
        refreshStorageUsage()
        return item
    }

    fun deleteCoachNote(noteId: String) {
        val updated = _coachNotes.value.filterNot { it.id == noteId }
        _coachNotes.value = updated
        store.writeAtomic("notes.json", updated, ListSerializer(CoachNote.serializer()))
        refreshStorageUsage()
    }

    fun saveDietPlan(plan: DietPlan): DietPlan {
        val now = System.currentTimeMillis()
        val existing = _dietPlans.value.firstOrNull { it.id == plan.id }
        val item = if (existing == null) {
            plan.copy(
                id = plan.id.ifBlank { "diet_${UUID.randomUUID().toString().take(10)}" },
                createdAt = now,
                updatedAt = now
            )
        } else {
            plan.copy(createdAt = existing.createdAt, updatedAt = now)
        }
        val updated = listOf(item) + _dietPlans.value.filterNot { it.id == item.id }
        _dietPlans.value = updated
        store.writeAtomic("diet_plans.json", updated, ListSerializer(DietPlan.serializer()))
        refreshStorageUsage()
        return item
    }

    fun deleteDietPlan(planId: String) {
        val updated = _dietPlans.value.filterNot { it.id == planId }
        _dietPlans.value = updated
        store.writeAtomic("diet_plans.json", updated, ListSerializer(DietPlan.serializer()))
        refreshStorageUsage()
    }

    fun assignDietPlanToClient(planId: String, clientId: String) {
        val now = System.currentTimeMillis()
        val updated = _dietPlans.value.map {
            if (it.id == planId) it.copy(clientId = clientId, updatedAt = now) else it
        }
        _dietPlans.value = updated
        store.writeAtomic("diet_plans.json", updated, ListSerializer(DietPlan.serializer()))
        refreshStorageUsage()
    }

    fun scheduleClientSession(clientId: String, title: String, exerciseSlugs: List<String>, scheduledForMs: Long): Long {
        val sessionId = nextId()
        val now = System.currentTimeMillis()
        val catalogMap = builtInExercises.associateBy { it.slug }
        val exercisesWithSets = exerciseSlugs.mapIndexed { idx, slug ->
            val weId = nextId()
            val exName = catalogMap[slug]?.name ?: ExerciseCatalogue.slugToTitle(slug)
            val we = WorkoutExerciseEntity(
                id = weId,
                sessionId = sessionId,
                exerciseSlug = slug,
                exerciseName = exName,
                orderIndex = idx,
                restSeconds = 90,
                createdAt = now,
                updatedAt = now
            )
            val sets = (1..3).map { s ->
                WorkoutSetEntity(
                    id = nextId(),
                    workoutExerciseId = weId,
                    setNumber = s,
                    weightKg = 20.0,
                    reps = 10,
                    isCompleted = false,
                    createdAt = now,
                    updatedAt = now
                )
            }
            WorkoutExerciseWithSets(we, sets)
        }
        val activePlace = _extraBundle.value.places.firstOrNull { it.isActive }?.name ?: "Commercial Gym"
        val full = WorkoutSessionFull(
            session = WorkoutSessionEntity(
                id = sessionId,
                ownerAccountId = _currentAccount.value?.id ?: "",
                clientId = clientId,
                title = title,
                startedAt = scheduledForMs,
                scheduledFor = scheduledForMs,
                status = SessionStatus.SCHEDULED,
                placeName = activePlace,
                createdAt = now,
                updatedAt = now
            ),
            exercises = exercisesWithSets
        )
        updateWorkoutBundle { it.copy(sessions = listOf(full) + it.sessions) }
        return sessionId
    }

    fun resolveMediaFile(folder: MediaFolder, mediaId: String?): File? = store.resolveMediaFile(folder, mediaId)
    fun resolveMediaFileAny(pathOrId: String?): File? = store.resolveMediaFileAnyFolder(pathOrId)

    fun saveExerciseMedia(slug: String, uriString: String): MediaAssetRef? {
        val currentCfg = _exerciseBundle.value.configs.firstOrNull { it.slug == slug }
        val ref = store.saveMediaFromUri(MediaFolder.EXERCISES, uriString, currentCfg?.mediaId) ?: return null
        val custom = _exerciseBundle.value.customExercises.map {
            if (it.slug == slug) it.copy(mediaId = ref.id, updatedAt = System.currentTimeMillis()) else it
        }
        val configs = _exerciseBundle.value.configs.filterNot { it.slug == slug } +
            (currentCfg?.copy(mediaId = ref.id) ?: ExerciseConfigEntity(slug = slug, mediaId = ref.id))
        updateExerciseBundle { it.copy(customExercises = custom, configs = configs) }
        return ref
    }

    fun deleteExerciseMedia(slug: String) {
        val cfg = _exerciseBundle.value.configs.firstOrNull { it.slug == slug }
        cfg?.mediaId?.let { store.deleteMedia(MediaFolder.EXERCISES, it) }
        val custom = _exerciseBundle.value.customExercises.map {
            if (it.slug == slug) {
                it.mediaId?.let { m -> store.deleteMedia(MediaFolder.EXERCISES, m) }
                it.copy(mediaId = null)
            } else it
        }
        val configs = _exerciseBundle.value.configs.map { if (it.slug == slug) it.copy(mediaId = null) else it }
        updateExerciseBundle { it.copy(customExercises = custom, configs = configs) }
    }

    // ---- Workout, Routine, Nutrition & Journal Operations (JSON Atomic) ----

    private fun updateWorkoutBundle(transform: (WorkoutStoreBundle) -> WorkoutStoreBundle) {
        synchronized(writeLock) {
            val updated = transform(_workoutBundle.value)
            _workoutBundle.value = updated
            store.writeAtomic("workouts.json", updated, WorkoutStoreBundle.serializer())
            refreshStorageUsage()
        }
    }

    private fun updateExerciseBundle(transform: (ExerciseStoreBundle) -> ExerciseStoreBundle) {
        synchronized(writeLock) {
            val updated = transform(_exerciseBundle.value)
            _exerciseBundle.value = updated
            store.writeAtomic("exercises.json", updated, ExerciseStoreBundle.serializer())
            refreshStorageUsage()
        }
    }

    private fun updateNutritionBundle(transform: (NutritionStoreBundle) -> NutritionStoreBundle) {
        synchronized(writeLock) {
            val updated = transform(_nutritionBundle.value)
            _nutritionBundle.value = updated
            store.writeAtomic("nutrition.json", updated, NutritionStoreBundle.serializer())
            refreshStorageUsage()
        }
    }

    private fun updateExtraBundle(transform: (ExtraStoreBundle) -> ExtraStoreBundle) {
        synchronized(writeLock) {
            val updated = transform(_extraBundle.value)
            _extraBundle.value = updated
            store.writeAtomic("extra.json", updated, ExtraStoreBundle.serializer())
            refreshStorageUsage()
        }
    }

    fun observeFoodForDay(dayStamp: String): Flow<List<FoodLogEntity>> =
        _nutritionBundle.map { b -> b.foodLogs.filter { it.dayStamp == dayStamp } }

    fun observeWaterForDay(dayStamp: String): Flow<List<WaterLogEntity>> =
        _nutritionBundle.map { b -> b.waterLogs.filter { it.dayStamp == dayStamp } }

    suspend fun startEmptyOrSeededSession(
        title: String,
        exerciseSlugs: List<String>,
        isDeload: Boolean = false,
        defaultRestSeconds: Int = 90,
        clientId: String? = null,
        programId: String? = null,
        dayId: String? = null
    ): Long {
        val activePlace = _extraBundle.value.places.firstOrNull { it.isActive }?.name ?: "Commercial Gym"
        val now = System.currentTimeMillis()
        val sessionId = nextId()
        val pastSessions = _workoutBundle.value.sessions.filter { it.session.finishedAt != null }
        val catalogMap = builtInExercises.associateBy { it.slug }

        val exList = exerciseSlugs.mapIndexed { idx, slug ->
            val def = catalogMap[slug]
            val exName = def?.name ?: ExerciseCatalogue.slugToTitle(slug)
            val weId = nextId()
            val we = WorkoutExerciseEntity(
                id = weId,
                sessionId = sessionId,
                exerciseSlug = slug,
                exerciseName = exName,
                orderIndex = idx,
                restSeconds = defaultRestSeconds,
                createdAt = now,
                updatedAt = now
            )
            val lastSets = pastSessions
                .flatMap { it.exercises }
                .firstOrNull { it.exercise.exerciseSlug == slug }
                ?.sets
                ?.filter { it.isCompleted }
                .orEmpty()
            val count = maxOf(3, lastSets.size)
            val sets = (1..count).map { s ->
                val prev = lastSets.getOrNull(s - 1)
                val baseWeight = prev?.weightKg ?: 20.0
                val finalWeight = if (isDeload) (baseWeight * 0.7).toInt().toDouble() else baseWeight
                WorkoutSetEntity(
                    id = nextId(),
                    workoutExerciseId = weId,
                    setNumber = s,
                    setType = prev?.setType ?: "NORMAL",
                    weightKg = finalWeight,
                    reps = prev?.reps ?: 10,
                    isCompleted = false,
                    createdAt = now,
                    updatedAt = now
                )
            }
            WorkoutExerciseWithSets(we, sets)
        }

        val session = WorkoutSessionFull(
            session = WorkoutSessionEntity(
                id = sessionId,
                ownerAccountId = _currentAccount.value?.id ?: "",
                clientId = clientId ?: _currentAccount.value?.linkedProfileId?.takeIf { _currentAccount.value?.role == AccountRole.USER },
                programId = programId,
                dayId = dayId,
                title = title,
                startedAt = now,
                status = SessionStatus.IN_PROGRESS,
                isDeload = isDeload,
                placeName = activePlace,
                createdAt = now,
                updatedAt = now
            ),
            exercises = exList
        )
        updateWorkoutBundle { it.copy(sessions = listOf(session) + it.sessions) }
        return sessionId
    }

    suspend fun startScheduledSession(sessionId: Long) {
        val now = System.currentTimeMillis()
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                if (full.session.id == sessionId) {
                    full.copy(session = full.session.copy(status = SessionStatus.IN_PROGRESS, startedAt = now, updatedAt = now))
                } else full
            })
        }
    }

    suspend fun startSessionFromProgramDay(program: WorkoutProgram, day: WorkoutDay, clientId: String? = null): Long {
        val activePlace = _extraBundle.value.places.firstOrNull { it.isActive }?.name ?: "Commercial Gym"
        val now = System.currentTimeMillis()
        val sessionId = nextId()
        val exList = day.exercises.mapIndexed { idx, item ->
            val weId = nextId()
            val we = WorkoutExerciseEntity(
                id = weId,
                sessionId = sessionId,
                exerciseSlug = item.exerciseSlug,
                exerciseName = item.exerciseName,
                orderIndex = idx,
                restSeconds = item.restSeconds,
                notes = item.notes,
                createdAt = now,
                updatedAt = now
            )
            val sets = (if (item.sets.isNotEmpty()) item.sets else listOf(ExerciseSetTarget("tmp", weId.toString(), 1, "NORMAL", 10, 20.0)))
                .mapIndexed { sIdx, target ->
                    WorkoutSetEntity(
                        id = nextId(),
                        workoutExerciseId = weId,
                        setNumber = sIdx + 1,
                        setType = target.setType,
                        weightKg = target.targetWeightKg,
                        reps = target.targetReps,
                        rpe = target.rpe,
                        isCompleted = false,
                        createdAt = now,
                        updatedAt = now
                    )
                }
            WorkoutExerciseWithSets(we, sets)
        }
        val session = WorkoutSessionFull(
            session = WorkoutSessionEntity(
                id = sessionId,
                ownerAccountId = _currentAccount.value?.id ?: "",
                clientId = clientId ?: _currentAccount.value?.linkedProfileId?.takeIf { _currentAccount.value?.role == AccountRole.USER },
                programId = program.id,
                dayId = day.id,
                title = "${program.name}: ${day.title}",
                startedAt = now,
                status = SessionStatus.IN_PROGRESS,
                placeName = activePlace,
                createdAt = now,
                updatedAt = now
            ),
            exercises = exList
        )
        updateWorkoutBundle { it.copy(sessions = listOf(session) + it.sessions) }
        return sessionId
    }

    suspend fun addExerciseToSession(sessionId: Long, exercise: ExerciseDefinition, restSeconds: Int) {
        val now = System.currentTimeMillis()
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                if (full.session.id != sessionId) return@map full
                val weId = nextId()
                val we = WorkoutExerciseEntity(
                    id = weId,
                    sessionId = sessionId,
                    exerciseSlug = exercise.slug,
                    exerciseName = exercise.name,
                    orderIndex = full.exercises.size,
                    restSeconds = restSeconds,
                    createdAt = now,
                    updatedAt = now
                )
                val sets = (1..3).map { s ->
                    WorkoutSetEntity(id = nextId(), workoutExerciseId = weId, setNumber = s, weightKg = 20.0, reps = 10, createdAt = now, updatedAt = now)
                }
                full.copy(exercises = full.exercises + WorkoutExerciseWithSets(we, sets))
            })
        }
    }

    suspend fun addSet(workoutExerciseId: Long, currentSets: List<WorkoutSetEntity>) {
        val now = System.currentTimeMillis()
        val last = currentSets.lastOrNull()
        val newSet = WorkoutSetEntity(
            id = nextId(),
            workoutExerciseId = workoutExerciseId,
            setNumber = currentSets.size + 1,
            setType = last?.setType ?: "NORMAL",
            weightKg = last?.weightKg ?: 20.0,
            reps = last?.reps ?: 10,
            isCompleted = false,
            createdAt = now,
            updatedAt = now
        )
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                full.copy(exercises = full.exercises.map { ex ->
                    if (ex.exercise.id == workoutExerciseId) ex.copy(sets = ex.sets + newSet) else ex
                })
            })
        }
    }

    suspend fun updateSet(set: WorkoutSetEntity) {
        val now = System.currentTimeMillis()
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                full.copy(exercises = full.exercises.map { ex ->
                    ex.copy(sets = ex.sets.map { st ->
                        if (st.id == set.id) set.copy(updatedAt = now) else st
                    })
                })
            })
        }
    }

    suspend fun deleteSet(setId: Long) {
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                full.copy(exercises = full.exercises.map { ex ->
                    ex.copy(sets = ex.sets.filterNot { it.id == setId })
                })
            })
        }
    }

    suspend fun deleteWorkoutExercise(id: Long) {
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                full.copy(exercises = full.exercises.filterNot { it.exercise.id == id })
            })
        }
    }

    suspend fun updateWorkoutExercise(exercise: WorkoutExerciseEntity) {
        val now = System.currentTimeMillis()
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                full.copy(exercises = full.exercises.map { ex ->
                    if (ex.exercise.id == exercise.id) ex.copy(exercise = exercise.copy(updatedAt = now)) else ex
                })
            })
        }
    }

    suspend fun finishSession(session: WorkoutSessionEntity, notes: String) {
        val now = System.currentTimeMillis()
        val duration = ((now - session.startedAt) / 1000L).coerceAtLeast(60L)
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.map { full ->
                if (full.session.id == session.id) {
                    full.copy(session = session.copy(finishedAt = now, status = SessionStatus.COMPLETED, durationSeconds = duration, notes = notes, updatedAt = now))
                } else full
            })
        }
    }

    suspend fun discardSession(sessionId: Long) {
        updateWorkoutBundle { bundle ->
            bundle.copy(sessions = bundle.sessions.filterNot { it.session.id == sessionId })
        }
    }

    suspend fun saveRoutine(routine: RoutineEntity): Long {
        val now = System.currentTimeMillis()
        val id = if (routine.id == 0L) nextId() else routine.id
        val item = routine.copy(
            id = id,
            ownerAccountId = routine.ownerAccountId.ifBlank { _currentAccount.value?.id ?: "" },
            updatedAt = now
        )
        updateWorkoutBundle { bundle ->
            bundle.copy(routines = bundle.routines.filterNot { it.id == id } + item)
        }
        return id
    }

    suspend fun deleteRoutine(id: Long) {
        updateWorkoutBundle { bundle -> bundle.copy(routines = bundle.routines.filterNot { it.id == id }) }
    }

    suspend fun saveCustomExercise(exercise: CustomExerciseEntity) {
        val now = System.currentTimeMillis()
        updateExerciseBundle { bundle ->
            bundle.copy(customExercises = bundle.customExercises.filterNot { it.slug == exercise.slug } + exercise.copy(updatedAt = now))
        }
    }

    suspend fun toggleFavorite(slug: String, currentlyFav: Boolean) {
        updateExerciseBundle { bundle ->
            val favs = if (currentlyFav) bundle.favorites.filterNot { it.slug == slug }
            else bundle.favorites.filterNot { it.slug == slug } + FavoriteExerciseEntity(slug = slug)
            bundle.copy(favorites = favs)
        }
    }

    suspend fun saveExerciseConfig(config: ExerciseConfigEntity) {
        updateExerciseBundle { bundle ->
            val existingMedia = bundle.configs.firstOrNull { it.slug == config.slug }?.mediaId
            bundle.copy(configs = bundle.configs.filterNot { it.slug == config.slug } + config.copy(mediaId = config.mediaId ?: existingMedia))
        }
    }

    suspend fun saveBodyMetric(metric: BodyMetricEntity) {
        synchronized(writeLock) {
            val now = System.currentTimeMillis()
            val id = if (metric.id == 0L) nextId() else metric.id
            val item = metric.copy(
                id = id,
                ownerAccountId = metric.ownerAccountId.ifBlank { _currentAccount.value?.id ?: "" },
                updatedAt = now
            )
            val updated = listOf(item) + _metrics.value.filterNot { it.id == id }
            _metrics.value = updated
            store.writeAtomic("measurements.json", updated, ListSerializer(BodyMetricEntity.serializer()))
            refreshStorageUsage()
        }
    }

    suspend fun deleteBodyMetric(id: Long) {
        synchronized(writeLock) {
            val updated = _metrics.value.filterNot { it.id == id }
            _metrics.value = updated
            store.writeAtomic("measurements.json", updated, ListSerializer(BodyMetricEntity.serializer()))
            refreshStorageUsage()
        }
    }

    suspend fun addFood(food: FoodLogEntity) {
        val item = food.copy(id = if (food.id == 0L) nextId() else food.id, ownerAccountId = _currentAccount.value?.id ?: "")
        updateNutritionBundle { it.copy(foodLogs = listOf(item) + it.foodLogs) }
    }

    suspend fun deleteFood(id: Long) = updateNutritionBundle { it.copy(foodLogs = it.foodLogs.filterNot { f -> f.id == id }) }

    suspend fun addWater(dayStamp: String, amountMl: Int) {
        val item = WaterLogEntity(id = nextId(), ownerAccountId = _currentAccount.value?.id ?: "", dayStamp = dayStamp, amountMl = amountMl)
        updateNutritionBundle { it.copy(waterLogs = it.waterLogs + item) }
    }

    suspend fun toggleSupplementTaken(supplement: SupplementEntity, todayStamp: String) {
        val already = supplement.lastTakenDayStamp == todayStamp
        val newStock = if (already) supplement.stockCount + 1 else (supplement.stockCount - 1).coerceAtLeast(0)
        val updated = supplement.copy(stockCount = newStock, lastTakenDayStamp = if (already) "" else todayStamp)
        updateNutritionBundle { b -> b.copy(supplements = b.supplements.map { if (it.id == supplement.id) updated else it }) }
    }

    suspend fun addSupplement(name: String, dose: String, stock: Int) {
        val item = SupplementEntity(id = nextId(), name = name, dose = dose, stockCount = stock)
        updateNutritionBundle { it.copy(supplements = it.supplements + item) }
    }

    suspend fun deleteSupplement(id: Long) = updateNutritionBundle { it.copy(supplements = it.supplements.filterNot { s -> s.id == id }) }

    suspend fun saveJournalEntry(entry: JournalEntryEntity) {
        val item = entry.copy(id = if (entry.id == 0L) nextId() else entry.id)
        updateExtraBundle { it.copy(journal = listOf(item) + it.journal) }
    }

    suspend fun deleteJournalEntry(id: Long) = updateExtraBundle { it.copy(journal = it.journal.filterNot { j -> j.id == id }) }

    suspend fun setActivePlace(id: Long) {
        updateExtraBundle { b -> b.copy(places = b.places.map { it.copy(isActive = it.id == id) }) }
    }

    suspend fun savePlace(place: PlaceEntity) {
        val item = place.copy(id = if (place.id == 0L) nextId() else place.id)
        updateExtraBundle { b ->
            val base = if (item.isActive) b.places.map { it.copy(isActive = false) } else b.places
            b.copy(places = base + item)
        }
    }

    suspend fun deletePlace(id: Long) = updateExtraBundle { b -> b.copy(places = b.places.filterNot { it.id == id }) }

    suspend fun addRecoveryLog(log: RecoveryLogEntity) {
        val item = log.copy(id = if (log.id == 0L) nextId() else log.id)
        updateExtraBundle { it.copy(recoveryLogs = listOf(item) + it.recoveryLogs) }
    }

    suspend fun deleteRecoveryLog(id: Long) = updateExtraBundle { it.copy(recoveryLogs = it.recoveryLogs.filterNot { r -> r.id == id }) }

    suspend fun addRoute(route: RouteEntity) {
        val item = route.copy(id = if (route.id == 0L) nextId() else route.id)
        updateExtraBundle { it.copy(routes = listOf(item) + it.routes) }
    }

    suspend fun deleteRoute(id: Long) = updateExtraBundle { it.copy(routes = it.routes.filterNot { r -> r.id == id }) }

    suspend fun addGymPass(pass: GymPassEntity) {
        val item = pass.copy(id = if (pass.id == 0L) nextId() else pass.id)
        updateExtraBundle { it.copy(gymPasses = listOf(item) + it.gymPasses) }
    }

    suspend fun deleteGymPass(id: Long) = updateExtraBundle { it.copy(gymPasses = it.gymPasses.filterNot { p -> p.id == id }) }

    suspend fun addProgressPhoto(uriString: String, note: String = "", clientId: String? = null) {
        val now = System.currentTimeMillis()
        val mediaRef = store.saveMediaFromUri(MediaFolder.PROGRESS, uriString)
        val storedUri = mediaRef?.let { store.resolveMediaFile(MediaFolder.PROGRESS, it.id)?.absolutePath } ?: uriString
        val photo = ProgressPhotoEntity(
            id = nextId(),
            ownerAccountId = _currentAccount.value?.id ?: "",
            clientId = clientId,
            mediaId = mediaRef?.id ?: "",
            uriString = storedUri,
            note = note,
            timestamp = now,
            createdAt = now,
            updatedAt = now
        )
        synchronized(writeLock) {
            val updated = listOf(photo) + _photos.value
            _photos.value = updated
            store.writeAtomic("photos.json", updated, ListSerializer(ProgressPhotoEntity.serializer()))
            refreshStorageUsage()
        }
    }

    suspend fun replaceProgressPhoto(photoId: Long, newUriString: String) {
        val target = _photos.value.firstOrNull { it.id == photoId } ?: return
        val mediaRef = store.saveMediaFromUri(MediaFolder.PROGRESS, newUriString, target.mediaId.ifBlank { null }) ?: return
        val storedUri = store.resolveMediaFile(MediaFolder.PROGRESS, mediaRef.id)?.absolutePath ?: newUriString
        synchronized(writeLock) {
            val updated = _photos.value.map {
                if (it.id == photoId) it.copy(mediaId = mediaRef.id, uriString = storedUri, updatedAt = System.currentTimeMillis()) else it
            }
            _photos.value = updated
            store.writeAtomic("photos.json", updated, ListSerializer(ProgressPhotoEntity.serializer()))
            refreshStorageUsage()
        }
    }

    suspend fun deleteProgressPhoto(id: Long) {
        val target = _photos.value.firstOrNull { it.id == id }
        if (target != null && target.mediaId.isNotBlank()) {
            store.deleteMedia(MediaFolder.PROGRESS, target.mediaId)
        }
        synchronized(writeLock) {
            val updated = _photos.value.filterNot { it.id == id }
            _photos.value = updated
            store.writeAtomic("photos.json", updated, ListSerializer(ProgressPhotoEntity.serializer()))
            refreshStorageUsage()
        }
    }

    suspend fun saveAssessment(entity: FitnessAssessmentEntity): Long {
        val item = entity.copy(id = if (entity.id == 0L) nextId() else entity.id)
        updateExtraBundle { it.copy(assessments = listOf(item) + it.assessments) }
        return item.id
    }

    suspend fun deleteAssessment(id: Long) = updateExtraBundle { it.copy(assessments = it.assessments.filterNot { a -> a.id == id }) }

    suspend fun saveRecipe(recipe: CustomRecipeEntity): Long {
        val item = recipe.copy(id = if (recipe.id == 0L) nextId() else recipe.id)
        updateNutritionBundle { it.copy(recipes = listOf(item) + it.recipes) }
        return item.id
    }

    suspend fun deleteRecipe(id: Long) = updateNutritionBundle { it.copy(recipes = it.recipes.filterNot { r -> r.id == id }) }

    // ---- Custom Foods (Barzin feature) ----

    suspend fun saveCustomFood(food: CustomFoodItemRecord) {
        updateNutritionBundle { b ->
            val exists = b.customFoods.any { it.id == food.id }
            val updated = if (exists) b.customFoods.map { if (it.id == food.id) food else it } else listOf(food) + b.customFoods
            b.copy(customFoods = updated)
        }
    }

    suspend fun deleteCustomFood(id: String) = updateNutritionBundle { b ->
        b.copy(customFoods = b.customFoods.filterNot { it.id == id })
    }

    // ---- Gym Hub Group Classes (Barzin feature) ----

    suspend fun saveGymClass(record: GymClassRecord) {
        updateExtraBundle { b ->
            val exists = b.gymClasses.any { it.id == record.id }
            val updated = if (exists) b.gymClasses.map { if (it.id == record.id) record else it } else listOf(record) + b.gymClasses
            b.copy(gymClasses = updated)
        }
    }

    suspend fun toggleGymClassEnroll(classId: String, accountId: String) {
        updateExtraBundle { b ->
            val updated = b.gymClasses.map { cls ->
                if (cls.id != classId) cls
                else {
                    val enrolled = cls.enrolledAccountIds.toMutableList()
                    if (accountId in enrolled) {
                        enrolled.remove(accountId)
                    } else if (enrolled.size < cls.capacity) {
                        enrolled.add(accountId)
                    }
                    cls.copy(enrolledAccountIds = enrolled, updatedAt = System.currentTimeMillis())
                }
            }
            b.copy(gymClasses = updated)
        }
    }

    suspend fun updateGymClassStatus(classId: String, status: GymClassStatus) {
        updateExtraBundle { b ->
            val updated = b.gymClasses.map { cls ->
                if (cls.id == classId) cls.copy(status = status, updatedAt = System.currentTimeMillis()) else cls
            }
            b.copy(gymClasses = updated)
        }
    }

    suspend fun deleteGymClass(classId: String) = updateExtraBundle { b ->
        b.copy(gymClasses = b.gymClasses.filterNot { it.id == classId })
    }

    // ---- Weekly Plan Day Status Tracking (Barzin feature) ----

    suspend fun setWeeklyDayStatus(dayKey: String, status: String) {
        updateExtraBundle { b ->
            val updated = b.weeklyDayStatuses.toMutableMap()
            updated[dayKey] = status
            b.copy(weeklyDayStatuses = updated)
        }
    }

    // ---- Complete ZIP Backup, Validation, Restore, Demo Removal & Wipe ----

    suspend fun exportZipBackup(destinationUri: Uri? = null): Result<BackupManifest> {
        val counts = mapOf(
            "accounts" to _accounts.value.size,
            "coachProfiles" to _coachProfiles.value.size,
            "clients" to _clients.value.size,
            "programs" to _programs.value.size,
            "assignments" to _assignments.value.size,
            "notes" to _coachNotes.value.size,
            "sessions" to _workoutBundle.value.sessions.size,
            "routines" to _workoutBundle.value.routines.size,
            "measurements" to _metrics.value.size,
            "photos" to _photos.value.size
        )
        return store.buildZipBackup(counts, destinationUri).map { (_, manifest) ->
            saveMeta {
                it.copy(
                    lastBackupAt = manifest.createdAt,
                    lastBackupStatus = "Backed up (${manifest.mediaCount} media files)"
                )
            }
            refreshStorageUsage()
            manifest
        }
    }

    fun inspectZipBackupUri(uri: Uri): ZipInspectionResult {
        val bytes = runCatching { context.contentResolver.openInputStream(uri)?.use { it.readBytes() } }.getOrNull()
            ?: return ZipInspectionResult(false, errorMessage = "Unable to read selected backup file")
        return store.inspectZipBackup(bytes)
    }

    fun applyValidatedZipBackup(inspection: ZipInspectionResult): Boolean {
        val ok = store.applyValidatedZipBackup(inspection)
        if (ok) reloadAllFromDisk()
        return ok
    }

    suspend fun exportJsonBackup(): String {
        val sessions = _workoutBundle.value.sessions
        val payload = FullBackupPayload(
            sessions = sessions.map { it.session },
            exercises = sessions.flatMap { s -> s.exercises.map { it.exercise } },
            sets = sessions.flatMap { s -> s.exercises.flatMap { it.sets } },
            routines = _workoutBundle.value.routines,
            bodyMetrics = _metrics.value,
            places = _extraBundle.value.places
        )
        return json.encodeToString(payload)
    }

    suspend fun importJsonBackup(raw: String): Boolean {
        return runCatching {
            val payload = json.decodeFromString<FullBackupPayload>(raw)
            val exBySession = payload.exercises.groupBy { it.sessionId }
            val setsByEx = payload.sets.groupBy { it.workoutExerciseId }
            val importedSessions = payload.sessions.map { s ->
                val newSessionId = nextId()
                val exList = exBySession[s.id].orEmpty().map { ex ->
                    val newExId = nextId()
                    val sets = setsByEx[ex.id].orEmpty().map { st ->
                        st.copy(id = nextId(), workoutExerciseId = newExId)
                    }
                    WorkoutExerciseWithSets(ex.copy(id = newExId, sessionId = newSessionId), sets)
                }
                WorkoutSessionFull(s.copy(id = newSessionId), exList)
            }
            updateWorkoutBundle { b ->
                b.copy(
                    sessions = importedSessions + b.sessions,
                    routines = b.routines + payload.routines.map { it.copy(id = nextId()) }
                )
            }
            payload.bodyMetrics.forEach { saveBodyMetric(it.copy(id = 0)) }
            true
        }.getOrDefault(false)
    }

    suspend fun exportCsv(): String {
        val sb = StringBuilder("Date,Workout,Exercise,Set,Type,WeightKg,Reps,RPE,Completed\n")
        val fmt = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.ROOT)
        _workoutBundle.value.sessions.filter { it.session.finishedAt != null }.forEach { full ->
            val dateStr = fmt.format(Date(full.session.startedAt))
            full.exercises.forEach { ex ->
                ex.sets.forEach { st ->
                    sb.append("\"$dateStr\",\"${full.session.title}\",\"${ex.exercise.exerciseName}\",${st.setNumber},${st.setType},${st.weightKg},${st.reps},${st.rpe ?: ""},${st.isCompleted}\n")
                }
            }
        }
        return sb.toString()
    }

    fun removeDemoData() {
        synchronized(writeLock) {
            val demoClientIds = _clients.value.filter { it.isDemo }.map { it.id }.toSet()
            val demoProgramIds = _programs.value.filter { it.isDemo }.map { it.id }.toSet()

            val newAccounts = _accounts.value.filterNot { it.isDemo }
            val newCoaches = _coachProfiles.value.filterNot { it.id == LocalSeedHelper.DEMO_COACH_PROFILE_ID }
            val newClients = _clients.value.filterNot { it.isDemo }
            val newPrograms = _programs.value.filterNot { it.isDemo }
            val newAssignments = _assignments.value.filterNot { it.programId in demoProgramIds || it.clientId in demoClientIds }
            val newNotes = _coachNotes.value.filterNot { it.clientId in demoClientIds }

            _accounts.value = newAccounts
            _coachProfiles.value = newCoaches
            _clients.value = newClients
            _programs.value = newPrograms
            _assignments.value = newAssignments
            _coachNotes.value = newNotes

            store.writeAtomic("accounts.json", newAccounts, ListSerializer(LocalAccount.serializer()))
            store.writeAtomic("coach.json", newCoaches, ListSerializer(CoachProfile.serializer()))
            store.writeAtomic("clients.json", newClients, ListSerializer(ClientRecord.serializer()))
            store.writeAtomic("programs.json", newPrograms, ListSerializer(WorkoutProgram.serializer()))
            store.writeAtomic("assignments.json", newAssignments, ListSerializer(ProgramAssignment.serializer()))
            store.writeAtomic("notes.json", newNotes, ListSerializer(CoachNote.serializer()))

            if (_currentAccount.value?.isDemo == true) {
                _currentAccount.value = newAccounts.firstOrNull()
                saveMeta { it.copy(activeAccountId = _currentAccount.value?.id) }
            }
            refreshStorageUsage()
        }
    }

    suspend fun wipeAllData() {
        synchronized(writeLock) {
            store.clearAllMediaAndData(keepBackups = false)
            val places = LocalSeedHelper.defaultPlaces()
            val cleanMeta = AppMetaState(demoSeeded = true, activeAccountId = null, lastBackupStatus = "Never backed up")
            val cleanExtra = ExtraStoreBundle(places = places)
            store.writeAtomic("meta.json", cleanMeta, AppMetaState.serializer())
            store.writeAtomic("extra.json", cleanExtra, ExtraStoreBundle.serializer())
            _meta.value = cleanMeta
            _accounts.value = emptyList()
            _currentAccount.value = null
            _coachProfiles.value = emptyList()
            _clients.value = emptyList()
            _programs.value = emptyList()
            _assignments.value = emptyList()
            _coachNotes.value = emptyList()
            _workoutBundle.value = WorkoutStoreBundle()
            _exerciseBundle.value = ExerciseStoreBundle()
            _metrics.value = emptyList()
            _nutritionBundle.value = NutritionStoreBundle()
            _extraBundle.value = cleanExtra
            _photos.value = emptyList()
            refreshStorageUsage()
        }
    }

    companion object {
        private val compactJson = Json { ignoreUnknownKeys = true }

        fun encodeNutrients(profile: NutrientProfile): String = compactJson.encodeToString(profile)
        fun decodeNutrients(raw: String): NutrientProfile? =
            if (raw.isBlank()) null else runCatching { compactJson.decodeFromString<NutrientProfile>(raw) }.getOrNull()

        fun todayStamp(ms: Long = System.currentTimeMillis()): String =
            SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(Date(ms))

        fun epley1Rm(weightKg: Double, reps: Int): Double {
            if (weightKg <= 0 || reps <= 0) return 0.0
            if (reps == 1) return weightKg
            return weightKg * (1.0 + reps / 30.0)
        }

        fun computeStreak(sessions: List<WorkoutSessionFull>, restDaysCsv: String): Int {
            val completed = sessions.filter { it.session.finishedAt != null }
            if (completed.isEmpty()) return 0
            val trainedDays = completed.map { todayStamp(it.session.startedAt) }.toSet()
            val restDays = restDaysCsv.split(",").mapNotNull { it.trim().toIntOrNull() }.toSet()
            val cal = Calendar.getInstance()
            var streak = 0
            val todayStr = todayStamp(cal.timeInMillis)
            if (!trainedDays.contains(todayStr)) cal.add(Calendar.DAY_OF_YEAR, -1)
            for (i in 0 until 365) {
                val stamp = todayStamp(cal.timeInMillis)
                val dow = ((cal.get(Calendar.DAY_OF_WEEK) + 5) % 7) + 1
                if (trainedDays.contains(stamp)) streak++
                else if (!restDays.contains(dow)) break
                cal.add(Calendar.DAY_OF_YEAR, -1)
            }
            return streak
        }

        fun evaluateBadges(
            sessions: List<WorkoutSessionFull>,
            routinesCount: Int,
            foodCount: Int,
            waterDaysCount: Int,
            restDaysCsv: String
        ): List<BadgeDefinition> {
            val completed = sessions.filter { it.session.finishedAt != null }
            val workoutCount = completed.size
            val totalSets = completed.sumOf { s -> s.exercises.sumOf { ex -> ex.sets.count { it.isCompleted } } }
            val totalTonnes = completed.sumOf { s ->
                s.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } }
            } / 1000.0
            val totalHours = completed.sumOf { it.session.durationSeconds } / 3600.0
            val streak = computeStreak(sessions, restDaysCsv)
            val earlyBird = completed.any {
                val c = Calendar.getInstance().apply { timeInMillis = it.session.startedAt }
                c.get(Calendar.HOUR_OF_DAY) < 7
            }
            val heavyDay = completed.any { s ->
                val vol = s.exercises.sumOf { ex -> ex.sets.filter { it.isCompleted }.sumOf { it.weightKg * it.reps } }
                vol >= 10000.0
            }
            val uniqueExercises = completed.flatMap { it.exercises.map { ex -> ex.exercise.exerciseSlug } }.toSet().size

            return listOf(
                BadgeDefinition("firstStep", "First step", "Opened Varzin and started your journey", "firstStep", true, "1/1"),
                BadgeDefinition("firstWorkout", "First Lift", "Complete your first workout", "firstWorkout", workoutCount >= 1, "${minOf(workoutCount, 1)}/1"),
                BadgeDefinition("firstRoutine", "Planner", "Create or customize a routine", "firstRoutine", routinesCount >= 1, "${minOf(routinesCount, 1)}/1"),
                BadgeDefinition("firstRecord", "First PR", "Set your first personal record", "firstRecord", workoutCount >= 1 && totalSets >= 1, if (workoutCount >= 1 && totalSets >= 1) "1/1" else "0/1"),
                BadgeDefinition("workouts10", "10 Sessions", "Complete 10 logged workouts", "workouts10", workoutCount >= 10, "${minOf(workoutCount, 10)}/10"),
                BadgeDefinition("workouts50", "50 Sessions", "Complete 50 logged workouts", "workouts50", workoutCount >= 50, "${minOf(workoutCount, 50)}/50"),
                BadgeDefinition("workouts100", "Century Club", "Complete 100 logged workouts", "workouts100", workoutCount >= 100, "${minOf(workoutCount, 100)}/100"),
                BadgeDefinition("streak3", "3-Day Spark", "Maintain a 3-day streak", "streak3", streak >= 3, "${minOf(streak, 3)}/3"),
                BadgeDefinition("streak7", "Week Warrior", "Maintain a 7-day streak", "streak7", streak >= 7, "${minOf(streak, 7)}/7"),
                BadgeDefinition("streak30", "30-Day Iron", "Maintain a 30-day streak", "streak30", streak >= 30, "${minOf(streak, 30)}/30"),
                BadgeDefinition("sets100", "100 Sets", "Log 100 completed sets", "sets100", totalSets >= 100, "${minOf(totalSets, 100)}/100"),
                BadgeDefinition("sets1000", "1,000 Sets", "Log 1,000 completed sets", "sets1000", totalSets >= 1000, "${minOf(totalSets, 1000)}/1000"),
                BadgeDefinition("tonne1", "First Tonne", "Lift 1,000 kg total volume", "tonne1", totalTonnes >= 1.0, String.format(Locale.ROOT, "%.1f/1t", minOf(totalTonnes, 1.0))),
                BadgeDefinition("tonnes10", "10 Tonnes", "Lift 10,000 kg total volume", "tonnes10", totalTonnes >= 10.0, String.format(Locale.ROOT, "%.1f/10t", minOf(totalTonnes, 10.0))),
                BadgeDefinition("tonnes100", "100 Tonnes", "Lift 100,000 kg total volume", "tonnes100", totalTonnes >= 100.0, String.format(Locale.ROOT, "%.0f/100t", minOf(totalTonnes, 100.0))),
                BadgeDefinition("hours10", "10 Hours", "Train for 10 total hours", "hours10", totalHours >= 10.0, String.format(Locale.ROOT, "%.1f/10h", minOf(totalHours, 10.0))),
                BadgeDefinition("exercises75", "Explorer", "Log 75 unique exercises", "exercises75", uniqueExercises >= 75, "${minOf(uniqueExercises, 75)}/75"),
                BadgeDefinition("earlyBird", "Early Bird", "Start a workout before 7:00 AM", "earlyBird", earlyBird, if (earlyBird) "Unlocked" else "0/1"),
                BadgeDefinition("heavyDay", "Heavy Day", "Lift 10+ tonnes in one session", "heavyDay", heavyDay, if (heavyDay) "Unlocked" else "0/1"),
                BadgeDefinition("food1", "First Fuel", "Log your first meal", "food1", foodCount >= 1, "${minOf(foodCount, 1)}/1"),
                BadgeDefinition("water30", "Hydrated", "Log water across 30 days", "water30", waterDaysCount >= 30, "${minOf(waterDaysCount, 30)}/30")
            )
        }
    }
}
