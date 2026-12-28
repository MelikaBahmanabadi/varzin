package com.varzin.app.data.model

import kotlinx.serialization.Serializable

const val VARZIN_DATA_SCHEMA_VERSION = 1

@Serializable
enum class AccountRole {
    COACH,
    USER
}

@Serializable
enum class ClientStatus {
    ACTIVE,
    PAUSED,
    ARCHIVED
}

@Serializable
enum class AssignmentStatus {
    ACTIVE,
    COMPLETED,
    PAUSED
}

@Serializable
enum class SessionStatus {
    SCHEDULED,
    IN_PROGRESS,
    COMPLETED
}

@Serializable
enum class MediaFolder(val dirName: String) {
    CLIENTS("clients"),
    EXERCISES("exercises"),
    PROGRESS("progress")
}

@Serializable
data class LocalAccount(
    val id: String,
    val username: String,
    val displayName: String,
    val passwordHash: String,
    val salt: String,
    val role: AccountRole,
    val linkedProfileId: String = "",
    val linkedCoachId: String? = null,
    val specialtyOrGoal: String = "",
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class CoachProfile(
    val id: String,
    val accountId: String,
    val displayName: String,
    val specialty: String = "Strength & Conditioning",
    val bio: String = "",
    val certifications: String = "",
    val inviteCode: String = "",
    val avatarMediaId: String? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
enum class GymClassStatus {
    SCHEDULED,
    IN_PROGRESS,
    COMPLETED
}

@Serializable
data class GymClassRecord(
    val id: String,
    val coachId: String,
    val coachName: String = "Coach",
    val title: String,
    val zone: String = "Main Floor",
    val scheduleText: String = "",
    val capacity: Int = 16,
    val enrolledAccountIds: List<String> = emptyList(),
    val status: GymClassStatus = GymClassStatus.SCHEDULED,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class CustomFoodItemRecord(
    val id: String,
    val ownerAccountId: String = "",
    val nameEn: String,
    val nameFa: String = "",
    val servingGrams: Double = 100.0,
    val calories: Int = 0,
    val proteinG: Float = 0f,
    val carbsG: Float = 0f,
    val fatG: Float = 0f,
    val fiberG: Float = 0f,
    val createdAt: Long = System.currentTimeMillis()
)

@Serializable
data class ClientRecord(
    val id: String,
    val coachId: String,
    val accountId: String? = null,
    val displayName: String,
    val email: String = "",
    val phone: String = "",
    val goal: String = "RECOMPOSITION",
    val experienceLevel: String = "INTERMEDIATE",
    val weightKg: Double = 75.0,
    val heightCm: Double = 175.0,
    val bodyFatPct: Double? = null,
    val status: ClientStatus = ClientStatus.ACTIVE,
    val avatarMediaId: String? = null,
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class ExerciseSetTarget(
    val id: String,
    val workoutExerciseId: String = "",
    val setNumber: Int,
    val setType: String = "NORMAL",
    val targetReps: Int = 10,
    val targetWeightKg: Double = 20.0,
    val rpe: Float? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutExerciseItem(
    val id: String,
    val dayId: String = "",
    val exerciseSlug: String,
    val exerciseName: String,
    val orderIndex: Int = 0,
    val restSeconds: Int = 90,
    val notes: String = "",
    val sets: List<ExerciseSetTarget> = emptyList(),
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutDay(
    val id: String,
    val programId: String = "",
    val dayNumber: Int,
    val title: String,
    val focusMuscles: List<String> = emptyList(),
    val exercises: List<WorkoutExerciseItem> = emptyList(),
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutProgram(
    val id: String,
    val coachId: String,
    val name: String,
    val description: String = "",
    val goal: String = "HYPERTROPHY",
    val weeksCount: Int = 4,
    val days: List<WorkoutDay> = emptyList(),
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class ProgramAssignment(
    val id: String,
    val programId: String,
    val coachId: String,
    val clientId: String,
    val startDate: Long = System.currentTimeMillis(),
    val endDate: Long? = null,
    val status: AssignmentStatus = AssignmentStatus.ACTIVE,
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class CoachNote(
    val id: String,
    val coachId: String,
    val clientId: String,
    val sessionId: Long? = null,
    val title: String = "",
    val content: String,
    val pinned: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class DietFoodItem(
    val id: String,
    val foodId: String? = null,
    val name: String,
    val grams: Double = 100.0,
    val calories: Int = 0,
    val proteinG: Float = 0f,
    val carbsG: Float = 0f,
    val fatG: Float = 0f
)

@Serializable
data class DietMealSlot(
    val id: String,
    val name: String, // Breakfast, Lunch, Dinner, Snack
    val timeHint: String = "",
    val items: List<DietFoodItem> = emptyList(),
    val notes: String = ""
)

@Serializable
data class DietPlan(
    val id: String,
    val coachId: String = "",
    val clientId: String? = null,
    val title: String,
    val goal: String = "FAT_LOSS",
    val targetCalories: Int = 2000,
    val targetProteinG: Int = 140,
    val targetCarbsG: Int = 200,
    val targetFatG: Int = 65,
    val waterLiters: Float = 2.5f,
    val guidelines: String = "",
    val meals: List<DietMealSlot> = emptyList(),
    val isDemo: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class MediaAssetRef(
    val id: String,
    val folder: MediaFolder,
    val fileName: String,
    val mimeType: String = "image/jpeg",
    val sizeBytes: Long = 0L,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class AppMetaState(
    val schemaVersion: Int = VARZIN_DATA_SCHEMA_VERSION,
    val demoSeeded: Boolean = false,
    val activeAccountId: String? = null,
    val lastBackupAt: Long? = null,
    val lastBackupStatus: String = "Never backed up",
    val nextNumericId: Long = 100L
)

@Serializable
data class BackupManifest(
    val appName: String = "Varzin",
    val appVersion: String = "1.0.0",
    val schemaVersion: Int = VARZIN_DATA_SCHEMA_VERSION,
    val platform: String = "android",
    val createdAt: Long = System.currentTimeMillis(),
    val recordCounts: Map<String, Int> = emptyMap(),
    val mediaCount: Int = 0
)

data class StorageUsageInfo(
    val dataBytes: Long = 0L,
    val mediaBytes: Long = 0L,
    val backupBytes: Long = 0L,
    val mediaFileCount: Int = 0,
    val backupFileCount: Int = 0
) {
    val totalBytes: Long get() = dataBytes + mediaBytes + backupBytes
}
