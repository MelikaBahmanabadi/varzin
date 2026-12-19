package com.varzin.app.data.local

import com.varzin.app.data.model.SessionStatus
import kotlinx.serialization.Serializable

@Serializable
data class WorkoutSessionEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val clientId: String? = null,
    val programId: String? = null,
    val dayId: String? = null,
    val title: String,
    val startedAt: Long,
    val finishedAt: Long? = null,
    val scheduledFor: Long? = null,
    val status: SessionStatus = SessionStatus.IN_PROGRESS,
    val durationSeconds: Long = 0,
    val notes: String = "",
    val isDeload: Boolean = false,
    val placeName: String = "Commercial Gym",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutExerciseEntity(
    val id: Long = 0,
    val sessionId: Long,
    val exerciseSlug: String,
    val exerciseName: String,
    val orderIndex: Int,
    val supersetGroup: String? = null,
    val restSeconds: Int = 90,
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutSetEntity(
    val id: Long = 0,
    val workoutExerciseId: Long,
    val setNumber: Int,
    val setType: String = "NORMAL",
    val weightKg: Double = 0.0,
    val reps: Int = 0,
    val rpe: Float? = null,
    val isCompleted: Boolean = false,
    val completedAt: Long? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutExerciseWithSets(
    val exercise: WorkoutExerciseEntity,
    val sets: List<WorkoutSetEntity> = emptyList()
)

@Serializable
data class WorkoutSessionFull(
    val session: WorkoutSessionEntity,
    val exercises: List<WorkoutExerciseWithSets> = emptyList()
)

@Serializable
data class RoutineEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val name: String,
    val description: String = "",
    val scheduledDaysCsv: String = "",
    val exerciseSlugsCsv: String = "",
    val defaultRestSeconds: Int = 90,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class CustomExerciseEntity(
    val slug: String,
    val name: String,
    val primaryMuscle: String,
    val secondaryMusclesCsv: String = "",
    val equipment: String,
    val difficulty: String = "INTERMEDIATE",
    val instructions: String = "",
    val mediaId: String? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class FavoriteExerciseEntity(
    val slug: String,
    val addedAt: Long = System.currentTimeMillis()
)

@Serializable
data class ExerciseConfigEntity(
    val slug: String,
    val restSeconds: Int = 90,
    val logByTime: Boolean = false,
    val notes: String = "",
    val mediaId: String? = null
)

@Serializable
data class BodyMetricEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val clientId: String? = null,
    val timestamp: Long = System.currentTimeMillis(),
    val weightKg: Double? = null,
    val bodyFatPct: Double? = null,
    val waistCm: Double? = null,
    val chestCm: Double? = null,
    val armCm: Double? = null,
    val thighCm: Double? = null,
    val steps: Int? = null,
    val sleepHours: Double? = null,
    val restingHr: Int? = null,
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class FoodLogEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val dayStamp: String,
    val name: String,
    val calories: Int,
    val proteinG: Float,
    val carbsG: Float,
    val fatG: Float,
    val servings: Float = 1f,
    val mealSlot: String = "Lunch",
    val nutrientsJson: String = "",
    val cuisine: String = ""
)

@Serializable
data class WaterLogEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val dayStamp: String,
    val amountMl: Int,
    val timestamp: Long = System.currentTimeMillis()
)

@Serializable
data class SupplementEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val name: String,
    val dose: String,
    val stockCount: Int,
    val lastTakenDayStamp: String = ""
)

@Serializable
data class JournalEntryEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val timestamp: Long = System.currentTimeMillis(),
    val title: String,
    val content: String,
    val mood: String = "Strong"
)

@Serializable
data class PlaceEntity(
    val id: Long = 0,
    val name: String,
    val equipmentCsv: String,
    val isActive: Boolean = false
)

@Serializable
data class RecoveryLogEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val kind: String,
    val durationSeconds: Int,
    val restSeconds: Int = 0,
    val temperatureC: Int? = null,
    val rounds: Int = 1,
    val feelingNote: String = "",
    val timestamp: Long = System.currentTimeMillis()
)

@Serializable
data class RouteEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val name: String,
    val activityType: String = "Run",
    val distanceKm: Double,
    val durationSeconds: Long,
    val elevationGainM: Int = 0,
    val polylineEncoded: String = "",
    val timestamp: Long = System.currentTimeMillis()
)

@Serializable
data class GymPassEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val gymName: String,
    val memberCode: String,
    val createdAt: Long = System.currentTimeMillis()
)

@Serializable
data class ProgressPhotoEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val clientId: String? = null,
    val mediaId: String = "",
    val uriString: String,
    val note: String = "",
    val category: String = "FRONT",
    val timestamp: Long = System.currentTimeMillis(),
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Serializable
data class FitnessAssessmentEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val clientId: String? = null,
    val timestamp: Long = System.currentTimeMillis(),
    val testTypeName: String,
    val primaryValue: Double,
    val secondaryValue: Double? = null,
    val derivedMetric: Double,
    val tierName: String,
    val notes: String = ""
)

@Serializable
data class CustomRecipeEntity(
    val id: Long = 0,
    val ownerAccountId: String = "",
    val name: String,
    val servingsCount: Int = 2,
    val ingredientsSummary: String,
    val perServingNutrientsJson: String,
    val createdAt: Long = System.currentTimeMillis()
)

@Serializable
data class WorkoutStoreBundle(
    val sessions: List<WorkoutSessionFull> = emptyList(),
    val routines: List<RoutineEntity> = emptyList()
)

@Serializable
data class ExerciseStoreBundle(
    val customExercises: List<CustomExerciseEntity> = emptyList(),
    val favorites: List<FavoriteExerciseEntity> = emptyList(),
    val configs: List<ExerciseConfigEntity> = emptyList()
)

@Serializable
data class NutritionStoreBundle(
    val foodLogs: List<FoodLogEntity> = emptyList(),
    val waterLogs: List<WaterLogEntity> = emptyList(),
    val supplements: List<SupplementEntity> = emptyList(),
    val recipes: List<CustomRecipeEntity> = emptyList(),
    val customFoods: List<com.varzin.app.data.model.CustomFoodItemRecord> = emptyList()
)

@Serializable
data class ExtraStoreBundle(
    val journal: List<JournalEntryEntity> = emptyList(),
    val places: List<PlaceEntity> = emptyList(),
    val recoveryLogs: List<RecoveryLogEntity> = emptyList(),
    val routes: List<RouteEntity> = emptyList(),
    val gymPasses: List<GymPassEntity> = emptyList(),
    val assessments: List<FitnessAssessmentEntity> = emptyList(),
    val gymClasses: List<com.varzin.app.data.model.GymClassRecord> = emptyList(),
    val weeklyDayStatuses: Map<String, String> = emptyMap()
)
