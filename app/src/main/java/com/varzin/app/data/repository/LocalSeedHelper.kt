package com.varzin.app.data.repository

import com.varzin.app.data.local.*
import com.varzin.app.data.model.*
import com.varzin.app.data.storage.AtomicJsonStore

object LocalSeedHelper {
    const val DEMO_COACH_ACCOUNT_ID = "acc_demo_coach"
    const val DEMO_COACH_PROFILE_ID = "coach_demo"
    const val DEMO_CLIENT_1_ID = "cli_demo_athlete"
    const val DEMO_CLIENT_2_ID = "cli_demo_sara"

    fun demoAccounts(now: Long): List<LocalAccount> {
        val coachSalt = "demo_coach_salt_v1"
        return listOf(
            LocalAccount(
                id = DEMO_COACH_ACCOUNT_ID,
                username = "coach",
                displayName = "Coach Arman",
                passwordHash = AtomicJsonStore.hashPassword("coach123", coachSalt),
                salt = coachSalt,
                role = AccountRole.COACH,
                linkedProfileId = DEMO_COACH_PROFILE_ID,
                specialtyOrGoal = "Hypertrophy & Strength Coaching",
                isDemo = true,
                createdAt = now,
                updatedAt = now
            )
        )
    }

    fun demoCoachProfiles(now: Long): List<CoachProfile> = listOf(
        CoachProfile(
            id = DEMO_COACH_PROFILE_ID,
            accountId = DEMO_COACH_ACCOUNT_ID,
            displayName = "Coach Arman",
            specialty = "Hypertrophy & Athletic Performance",
            bio = "Evidence-based strength coaching, progressive overload programming, and macro periodization.",
            certifications = "CSCS · ISSN-SNS",
            inviteCode = "VRZ-4821",
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoGymClasses(now: Long): List<GymClassRecord> = listOf(
        GymClassRecord(
            id = "cls_demo_1",
            coachId = DEMO_COACH_PROFILE_ID,
            coachName = "Coach Arman",
            title = "Barbell Foundations & Form",
            zone = "Strength Floor A",
            scheduleText = "Mon / Wed · 18:00",
            capacity = 12,
            enrolledAccountIds = emptyList(),
            status = GymClassStatus.SCHEDULED,
            createdAt = now,
            updatedAt = now
        ),
        GymClassRecord(
            id = "cls_demo_2",
            coachId = DEMO_COACH_PROFILE_ID,
            coachName = "Coach Arman",
            title = "HIIT Conditioning & Core",
            zone = "Studio B",
            scheduleText = "Tue / Thu · 19:30",
            capacity = 16,
            enrolledAccountIds = emptyList(),
            status = GymClassStatus.SCHEDULED,
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoClients(now: Long): List<ClientRecord> = listOf(
        ClientRecord(
            id = DEMO_CLIENT_1_ID,
            coachId = DEMO_COACH_PROFILE_ID,
            accountId = null,
            displayName = "Melika Athlete",
            email = "melika@varzin.local",
            phone = "",
            goal = "RECOMPOSITION",
            experienceLevel = "INTERMEDIATE",
            weightKg = 64.0,
            heightCm = 168.0,
            bodyFatPct = 21.0,
            status = ClientStatus.ACTIVE,
            isDemo = true,
            createdAt = now,
            updatedAt = now
        ),
        ClientRecord(
            id = DEMO_CLIENT_2_ID,
            coachId = DEMO_COACH_PROFILE_ID,
            accountId = null,
            displayName = "Sara Karimi",
            email = "sara@varzin.local",
            phone = "",
            goal = "STRENGTH",
            experienceLevel = "BEGINNER",
            weightKg = 58.5,
            heightCm = 163.0,
            bodyFatPct = 24.0,
            status = ClientStatus.ACTIVE,
            isDemo = true,
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoPrograms(now: Long): List<WorkoutProgram> = listOf(
        WorkoutProgram(
            id = "prog_demo_upper_lower",
            coachId = DEMO_COACH_PROFILE_ID,
            name = "Varzin 4-Day Upper / Lower",
            description = "Structured progressive overload split balancing compound strength & hypertrophy.",
            goal = "HYPERTROPHY",
            weeksCount = 6,
            isDemo = true,
            days = listOf(
                WorkoutDay(
                    id = "day_demo_1",
                    programId = "prog_demo_upper_lower",
                    dayNumber = 1,
                    title = "Upper Power & Back",
                    focusMuscles = listOf("CHEST", "BACK", "SHOULDERS"),
                    exercises = listOf(
                        WorkoutExerciseItem(
                            id = "wex_d1_1",
                            dayId = "day_demo_1",
                            exerciseSlug = "barbell-bench-press",
                            exerciseName = "Barbell Bench Press",
                            orderIndex = 0,
                            restSeconds = 120,
                            notes = "2-sec eccentric, controlled pause",
                            sets = (1..3).map {
                                ExerciseSetTarget("set_d1_1_$it", "wex_d1_1", it, "NORMAL", 8, 50.0, 8f, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        ),
                        WorkoutExerciseItem(
                            id = "wex_d1_2",
                            dayId = "day_demo_1",
                            exerciseSlug = "barbell-bent-over-row",
                            exerciseName = "Barbell Bent Over Row",
                            orderIndex = 1,
                            restSeconds = 90,
                            sets = (1..3).map {
                                ExerciseSetTarget("set_d1_2_$it", "wex_d1_2", it, "NORMAL", 10, 45.0, 8f, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        ),
                        WorkoutExerciseItem(
                            id = "wex_d1_3",
                            dayId = "day_demo_1",
                            exerciseSlug = "lateral-raise",
                            exerciseName = "Lateral Raise",
                            orderIndex = 2,
                            restSeconds = 60,
                            sets = (1..3).map {
                                ExerciseSetTarget("set_d1_3_$it", "wex_d1_3", it, "NORMAL", 15, 8.0, 8.5f, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        )
                    ),
                    createdAt = now,
                    updatedAt = now
                ),
                WorkoutDay(
                    id = "day_demo_2",
                    programId = "prog_demo_upper_lower",
                    dayNumber = 2,
                    title = "Lower Squat & Posterior",
                    focusMuscles = listOf("QUADS", "HAMSTRINGS", "GLUTES"),
                    exercises = listOf(
                        WorkoutExerciseItem(
                            id = "wex_d2_1",
                            dayId = "day_demo_2",
                            exerciseSlug = "squat",
                            exerciseName = "Squat",
                            orderIndex = 0,
                            restSeconds = 150,
                            sets = (1..3).map {
                                ExerciseSetTarget("set_d2_1_$it", "wex_d2_1", it, "NORMAL", 6, 70.0, 8f, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        ),
                        WorkoutExerciseItem(
                            id = "wex_d2_2",
                            dayId = "day_demo_2",
                            exerciseSlug = "romanian-deadlift",
                            exerciseName = "Romanian Deadlift",
                            orderIndex = 1,
                            restSeconds = 120,
                            sets = (1..3).map {
                                ExerciseSetTarget("set_d2_2_$it", "wex_d2_2", it, "NORMAL", 10, 60.0, 8f, now, now)
                            },
                            createdAt = now,
                            updatedAt = now
                        )
                    ),
                    createdAt = now,
                    updatedAt = now
                )
            ),
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoAssignments(now: Long): List<ProgramAssignment> = listOf(
        ProgramAssignment(
            id = "asgn_demo_1",
            programId = "prog_demo_upper_lower",
            coachId = DEMO_COACH_PROFILE_ID,
            clientId = DEMO_CLIENT_1_ID,
            startDate = now,
            status = AssignmentStatus.ACTIVE,
            notes = "Focus on clean tempo and add +2.5kg once all sets reach top rep target.",
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoNotes(now: Long): List<CoachNote> = listOf(
        CoachNote(
            id = "note_demo_1",
            coachId = DEMO_COACH_PROFILE_ID,
            clientId = DEMO_CLIENT_1_ID,
            title = "Week 1 Technique Cue",
            content = "Keep ribcage stacked over pelvis during overhead press and pause 1s at bottom of bench press.",
            pinned = true,
            createdAt = now,
            updatedAt = now
        ),
        CoachNote(
            id = "note_demo_2",
            coachId = DEMO_COACH_PROFILE_ID,
            clientId = DEMO_CLIENT_2_ID,
            title = "Goblet Squat Progression",
            content = "Great depth improvement. Ready to transition to front-foot elevated split squats next week.",
            pinned = false,
            createdAt = now,
            updatedAt = now
        )
    )

    fun demoDietPlans(now: Long): List<DietPlan> = listOf(
        DietPlan(
            id = "diet_demo_recomp",
            coachId = DEMO_COACH_PROFILE_ID,
            clientId = DEMO_CLIENT_1_ID,
            title = "برنامه غذایی فرم‌دهی (1950 kcal)",
            goal = "RECOMPOSITION",
            targetCalories = 1950,
            targetProteinG = 140,
            targetCarbsG = 210,
            targetFatG = 60,
            waterLiters = 2.8f,
            guidelines = "مصرف آب کافی در طول روز، فاصله ۲ ساعته شام تا خواب و تقسیم پروتئین در ۴ وعده.",
            meals = listOf(
                DietMealSlot(
                    id = "m_demo_b",
                    name = "Breakfast",
                    timeHint = "08:00",
                    items = listOf(
                        DietFoodItem("df_1", "egg_whole", "تخم‌مرغ کامل", 150.0, 215, 19f, 1.5f, 14f),
                        DietFoodItem("df_2", "sangak_bread", "نان سنگک سبوس‌دار", 60.0, 155, 5.5f, 30f, 1f)
                    )
                ),
                DietMealSlot(
                    id = "m_demo_l",
                    name = "Lunch",
                    timeHint = "13:30",
                    items = listOf(
                        DietFoodItem("df_3", "joojeh_kabab", "جوجه‌کباب سینه مرغ", 180.0, 297, 54f, 0f, 6.5f),
                        DietFoodItem("df_4", "persian_rice_kateh", "برنج کته ایرانی", 200.0, 260, 5.2f, 56f, 1f)
                    )
                ),
                DietMealSlot(
                    id = "m_demo_s",
                    name = "Snack",
                    timeHint = "17:00",
                    items = listOf(
                        DietFoodItem("df_5", "greek_yogurt", "ماست یونانی کم‌چرب", 180.0, 130, 18f, 7f, 3f),
                        DietFoodItem("df_6", "dates_mazafati", "خرما مضافتی", 40.0, 112, 1f, 29f, 0f)
                    )
                ),
                DietMealSlot(
                    id = "m_demo_d",
                    name = "Dinner",
                    timeHint = "20:30",
                    items = listOf(
                        DietFoodItem("df_7", "salmon_grilled", "ماهی سالمون کبابی", 150.0, 310, 34f, 0f, 18f),
                        DietFoodItem("df_8", "salad_shirazi", "سالاد شیرازی", 180.0, 45, 2f, 8f, 0.5f)
                    )
                )
            ),
            isDemo = true,
            createdAt = now,
            updatedAt = now
        )
    )

    fun defaultPlaces(): List<PlaceEntity> {
        val allEquip = Equipment.entries.joinToString(",") { it.name }
        return listOf(
            PlaceEntity(id = 1L, name = "Commercial Gym", equipmentCsv = allEquip, isActive = true),
            PlaceEntity(
                id = 2L,
                name = "Home Gym",
                equipmentCsv = listOf(Equipment.DUMBBELL, Equipment.KETTLEBELL, Equipment.BAND, Equipment.BODYWEIGHT).joinToString(",") { it.name },
                isActive = false
            ),
            PlaceEntity(
                id = 3L,
                name = "Bodyweight & Rings",
                equipmentCsv = listOf(Equipment.BODYWEIGHT, Equipment.RINGS, Equipment.BAND).joinToString(",") { it.name },
                isActive = false
            )
        )
    }

    fun defaultRoutines(): List<RoutineEntity> = listOf(
        RoutineEntity(
            id = 10L,
            name = "Pull Day",
            description = "Vertical pulling, heavy rows, rear delts, and arm flexion",
            scheduledDaysCsv = "1,4",
            exerciseSlugsCsv = "pull-up,barbell-bent-over-row,lat-pulldown,face-pull,barbell-curl",
            defaultRestSeconds = 90
        ),
        RoutineEntity(
            id = 11L,
            name = "Push Day",
            description = "Heavy horizontal press, incline volume, lateral & triceps isolation",
            scheduledDaysCsv = "2,5",
            exerciseSlugsCsv = "barbell-bench-press,dumbbell-incline-bench-press,overhead-press,lateral-raise,tricep-pushdown",
            defaultRestSeconds = 120
        ),
        RoutineEntity(
            id = 12L,
            name = "Leg Day",
            description = "Squat pattern, hinge pattern, unilateral drive, and calves",
            scheduledDaysCsv = "3,6",
            exerciseSlugsCsv = "squat,romanian-deadlift,bulgarian-split-squat,leg-curl,standing-calf-raise",
            defaultRestSeconds = 120
        )
    )

    fun defaultSupplements(): List<SupplementEntity> = listOf(
        SupplementEntity(id = 20L, name = "Creatine", dose = "5g daily", stockCount = 60),
        SupplementEntity(id = 21L, name = "Vitamin D", dose = "2000 IU", stockCount = 90),
        SupplementEntity(id = 22L, name = "Omega-3", dose = "2 capsules", stockCount = 45),
        SupplementEntity(id = 23L, name = "Magnesium", dose = "400mg evening", stockCount = 50)
    )
}
