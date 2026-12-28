package com.varzin.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hasRoute
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.varzin.app.data.model.AccountRole
import com.varzin.app.data.model.MuscleGroup
import com.varzin.app.data.model.ThemeMode
import com.varzin.app.ui.components.BilingualScope
import com.varzin.app.ui.components.CoachFloatingPillNavBar
import com.varzin.app.ui.components.CoachHeaderBar
import com.varzin.app.ui.components.DotMatrixContainer
import com.varzin.app.ui.components.FloatingPillNavBar
import com.varzin.app.ui.components.StartWorkoutModalSheet
import com.varzin.app.ui.components.formatClock
import com.varzin.app.ui.components.formatVolume
import com.varzin.app.ui.components.tr4
import com.varzin.app.util.PlanExportScope
import com.varzin.app.ui.i18n.AppStrings
import com.varzin.app.ui.i18n.lt
import com.varzin.app.ui.screens.*
import com.varzin.app.ui.theme.VarzinTheme
import com.varzin.app.ui.theme.PeachAccent
import com.varzin.app.ui.viewmodel.GymViewModel
import kotlinx.coroutines.launch
import kotlinx.serialization.Serializable

@Serializable object TodayRoute
@Serializable object ProgressRoute
@Serializable data class LibraryRoute(val initialMuscle: String? = null, val initialQuery: String = "")
@Serializable object ProfileRoute
@Serializable data class ExerciseDetailRoute(val slug: String)
@Serializable data class TrainRoute(val initialTab: Int = 0)
@Serializable object PickExercisesRoute
@Serializable object ToolsRoute
@Serializable object JournalRoute
@Serializable object NutritionRoute
@Serializable object RecoveryRoute
@Serializable object RoutesRoute
@Serializable object SessionRoute
@Serializable object SettingsRoute
@Serializable object CoachRoute
@Serializable object CoachDashboardRoute
@Serializable object CoachClientsRoute
@Serializable data class CoachClientDetailRoute(val clientId: String)
@Serializable object CoachProgramsRoute
@Serializable object CoachDietRoute
@Serializable object GymHubRoute

private data class ShareSheetPayload(
    val client: com.varzin.app.data.model.ClientRecord,
    val workout: com.varzin.app.data.model.WorkoutProgram?,
    val diet: com.varzin.app.data.model.DietPlan?,
    val scope: PlanExportScope
)

private data class RailTab(
    val index: Int,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
    val testTag: String
)

class MainActivity : ComponentActivity() {
    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: GymViewModel = viewModel()
            val state by vm.uiState.collectAsStateWithLifecycle()
            val restTimer by vm.restTimer.collectAsStateWithLifecycle()
            val elapsed by vm.sessionElapsedSeconds.collectAsStateWithLifecycle()
            val sessionPaused by vm.sessionPaused.collectAsStateWithLifecycle()
            val summaryResult by vm.summaryResult.collectAsStateWithLifecycle()
            val bannerMsg by vm.statusBanner.collectAsStateWithLifecycle()

            val windowSize = calculateWindowSizeClass(this)
            val useRail = windowSize.widthSizeClass != WindowWidthSizeClass.Compact

            val darkTheme = when (state.prefs.themeMode) {
                ThemeMode.SYSTEM -> isSystemInDarkTheme()
                ThemeMode.LIGHT -> false
                ThemeMode.DARK -> true
            }

            LaunchedEffect(darkTheme) {
                val barStyle = if (darkTheme) {
                    SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                } else {
                    SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                }
                enableEdgeToEdge(statusBarStyle = barStyle, navigationBarStyle = barStyle)
            }

            val usePersianFont = state.prefs.appLanguage == com.varzin.app.domain.science.AppLanguage.FA ||
                state.prefs.appLanguage == com.varzin.app.domain.science.AppLanguage.AR

            VarzinTheme(darkTheme = darkTheme, usePersianFont = usePersianFont) {
                val activeAccount = state.currentAccount
                val snackbarHostState = remember { SnackbarHostState() }
                val appScope = rememberCoroutineScope()

                LaunchedEffect(bannerMsg) {
                    bannerMsg?.let {
                        snackbarHostState.showSnackbar(it)
                        vm.clearBanner()
                    }
                }

                BilingualScope(language = state.prefs.appLanguage) {
                DotMatrixContainer(christmasSnow = state.prefs.christmasMode) {
                    if (activeAccount == null) {
                        Scaffold(
                            containerColor = Color.Transparent,
                            snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
                            contentWindowInsets = WindowInsets.safeDrawing
                        ) { padding ->
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(padding),
                                contentAlignment = Alignment.TopCenter
                            ) {
                                AuthScreen(
                                    accounts = state.accounts,
                                    language = state.prefs.appLanguage,
                                    themeMode = state.prefs.themeMode,
                                    isDarkTheme = darkTheme,
                                    onToggleLanguage = vm::setAppLanguage,
                                    onToggleTheme = vm::setThemeMode,
                                    onLogin = vm::loginAccount,
                                    onRegister = vm::registerAccount,
                                    onQuickLogin = vm::quickLoginAccount
                                )
                            }
                        }
                    } else key(activeAccount.id, activeAccount.role) {
                    val isCoachRole = activeAccount.role == AccountRole.COACH
                    val navController = rememberNavController()
                    val backStackEntry by navController.currentBackStackEntryAsState()
                    val currentDest = backStackEntry?.destination
                    var showStartSheet by remember { mutableStateOf(false) }
                    var showCoachQuickCreate by remember { mutableStateOf(false) }
                    var showQuickClientDialog by remember { mutableStateOf(false) }
                    var showQuickWorkoutBuilder by remember { mutableStateOf(false) }
                    var showQuickDietBuilder by remember { mutableStateOf(false) }
                    var shareSheetPayload by remember { mutableStateOf<ShareSheetPayload?>(null) }

                    val selectedTopIndex = if (isCoachRole) {
                        when {
                            currentDest?.hasRoute<CoachClientsRoute>() == true -> 0
                            currentDest?.hasRoute<CoachProgramsRoute>() == true -> 1
                            currentDest?.hasRoute<CoachDietRoute>() == true -> 2
                            currentDest?.hasRoute<LibraryRoute>() == true -> 3
                            else -> -1
                        }
                    } else {
                        when {
                            currentDest?.hasRoute<TodayRoute>() == true -> 0
                            currentDest?.hasRoute<ProgressRoute>() == true -> 1
                            currentDest?.hasRoute<LibraryRoute>() == true -> 2
                            currentDest?.hasRoute<ProfileRoute>() == true -> 3
                            else -> -1
                        }
                    }
                    val isTopLevel = selectedTopIndex >= 0

                    val navigateTopTab: (Int) -> Unit = { idx ->
                        val target: Any = if (isCoachRole) {
                            when (idx) {
                                0 -> CoachClientsRoute
                                1 -> CoachProgramsRoute
                                2 -> CoachDietRoute
                                else -> LibraryRoute()
                            }
                        } else {
                            when (idx) {
                                0 -> TodayRoute
                                1 -> ProgressRoute
                                2 -> LibraryRoute()
                                else -> ProfileRoute
                            }
                        }
                        navController.navigate(target) {
                            if (isCoachRole) {
                                popUpTo<CoachClientsRoute> { saveState = true }
                            } else {
                                popUpTo<TodayRoute> { saveState = true }
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    }

                    val railTabs = remember(isCoachRole, state.prefs.appLanguage) {
                        val lang = state.prefs.appLanguage
                        if (isCoachRole) {
                            listOf(
                                RailTab(0, AppStrings.translate("Clients", lang), Icons.Rounded.Groups, Icons.Outlined.Groups, "coach_nav_clients"),
                                RailTab(1, AppStrings.translate("Workouts", lang), Icons.Rounded.Assignment, Icons.Outlined.Assignment, "coach_nav_programs"),
                                RailTab(2, AppStrings.translate("Diet", lang), Icons.Rounded.Restaurant, Icons.Outlined.Restaurant, "coach_nav_diet"),
                                RailTab(3, AppStrings.translate("Exercises", lang), Icons.Rounded.FitnessCenter, Icons.Outlined.FitnessCenter, "coach_nav_library")
                            )
                        } else {
                            listOf(
                                RailTab(0, AppStrings.translate("Home", lang), Icons.Rounded.Home, Icons.Outlined.Home, "nav_home"),
                                RailTab(1, AppStrings.translate("Progress", lang), Icons.Rounded.ShowChart, Icons.Outlined.ShowChart, "nav_progress"),
                                RailTab(2, AppStrings.translate("Exercises", lang), Icons.Rounded.FitnessCenter, Icons.Outlined.FitnessCenter, "nav_exercises"),
                                RailTab(3, AppStrings.translate("Profile", lang), Icons.Rounded.AccountCircle, Icons.Outlined.AccountCircle, "nav_profile")
                            )
                        }
                    }

                    Scaffold(
                        containerColor = Color.Transparent,
                        snackbarHost = {
                            SnackbarHost(
                                hostState = snackbarHostState,
                                modifier = Modifier.padding(bottom = if (isTopLevel && !useRail) 88.dp else 0.dp)
                            )
                        },
                        contentWindowInsets = WindowInsets.safeDrawing
                    ) { padding ->
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(padding)
                        ) {
                            Row(modifier = Modifier.fillMaxSize()) {
                                if (isTopLevel && useRail) {
                                    NavigationRail(containerColor = Color.Transparent) {
                                        Spacer(Modifier.height(12.dp))
                                        FloatingActionButton(
                                            onClick = {
                                                if (isCoachRole) showCoachQuickCreate = true else showStartSheet = true
                                            },
                                            shape = CircleShape,
                                            containerColor = PeachAccent,
                                            contentColor = Color(0xFF0E0E0E),
                                            modifier = Modifier.testTag("nav_start_fab")
                                        ) {
                                            Icon(
                                                imageVector = if (isCoachRole) Icons.Rounded.Add else Icons.Rounded.PlayArrow,
                                                contentDescription = if (isCoachRole) tr4("Quick create", "ساخت سریع", "إنشاء سريع", "Neu") else lt("Start workout")
                                            )
                                        }
                                        Spacer(Modifier.height(16.dp))
                                        railTabs.forEach { tab ->
                                            val sel = selectedTopIndex == tab.index
                                            NavigationRailItem(
                                                selected = sel,
                                                onClick = { navigateTopTab(tab.index) },
                                                icon = {
                                                    Icon(
                                                        imageVector = if (sel) tab.selectedIcon else tab.unselectedIcon,
                                                        contentDescription = tab.label
                                                    )
                                                },
                                                label = { Text(tab.label) },
                                                modifier = Modifier.testTag(tab.testTag)
                                            )
                                        }
                                    }
                                }

                                Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                                    NavHost(
                                        navController = navController,
                                        startDestination = if (isCoachRole) CoachClientsRoute else TodayRoute,
                                        modifier = Modifier
                                            .widthIn(max = 840.dp)
                                            .align(Alignment.TopCenter)
                                            .fillMaxSize()
                                    ) {
                                        composable<CoachDashboardRoute> {
                                            CoachDashboardScreen(
                                                state = state,
                                                resolveMedia = vm::resolveMediaFile,
                                                onOpenClients = { navigateTopTab(0) },
                                                onOpenClientDetail = { cid -> navController.navigate(CoachClientDetailRoute(cid)) },
                                                onOpenPrograms = { navigateTopTab(1) },
                                                onOpenSmartCoach = { navController.navigate(CoachRoute) },
                                                onOpenGymHub = { navController.navigate(GymHubRoute) },
                                                onOpenSettings = { navController.navigate(SettingsRoute) },
                                                onLogout = vm::logout,
                                                onSaveClient = vm::saveClient,
                                                onSaveProgram = vm::saveProgram,
                                                onExportZip = { appScope.launch { vm.exportZipBackup() } }
                                            )
                                        }

                                        composable<CoachClientsRoute> {
                                            CoachClientsScreen(
                                                state = state,
                                                isDarkTheme = darkTheme,
                                                onSelectLanguage = vm::setAppLanguage,
                                                onToggleTheme = vm::setThemeMode,
                                                onLogout = vm::logout,
                                                resolveMedia = vm::resolveMediaFile,
                                                onOpenClientDetail = { cid -> navController.navigate(CoachClientDetailRoute(cid)) },
                                                onSaveClient = vm::saveClient,
                                                onDeleteClient = vm::deleteClient,
                                                onSaveProgram = vm::saveProgram,
                                                onAssignProgram = vm::assignProgram,
                                                onSaveDietPlan = vm::saveDietPlan,
                                                onShareClientPdf = { cli, w, d, scope ->
                                                    shareSheetPayload = ShareSheetPayload(cli, w, d, scope)
                                                }
                                            )
                                        }

                                        composable<CoachClientDetailRoute> { entry ->
                                            val route = entry.toRoute<CoachClientDetailRoute>()
                                            CoachClientDetailScreen(
                                                clientId = route.clientId,
                                                state = state,
                                                resolveMedia = vm::resolveMediaFile,
                                                resolveMediaAny = vm::resolveMediaFileAny,
                                                onBack = { navController.popBackStack() },
                                                onSaveClient = vm::saveClient,
                                                onUpdateAvatar = vm::updateClientAvatar,
                                                onDeleteAvatar = vm::deleteClientAvatar,
                                                onSaveProgram = vm::saveProgram,
                                                onAssignProgram = vm::assignProgram,
                                                onDeleteAssignment = vm::deleteAssignment,
                                                onSaveDietPlan = vm::saveDietPlan,
                                                onAssignDietPlan = vm::assignDietPlanToClient,
                                                onDeleteDietPlan = vm::deleteDietPlan,
                                                onSaveNote = vm::saveCoachNote,
                                                onDeleteNote = vm::deleteCoachNote,
                                                onShareClientPdf = { cli, w, d, scope ->
                                                    shareSheetPayload = ShareSheetPayload(cli, w, d, scope)
                                                }
                                            )
                                        }

                                        composable<CoachProgramsRoute> {
                                            CoachProgramsScreen(
                                                state = state,
                                                isDarkTheme = darkTheme,
                                                onSelectLanguage = vm::setAppLanguage,
                                                onToggleTheme = vm::setThemeMode,
                                                onLogout = vm::logout,
                                                onSaveProgram = vm::saveProgram,
                                                onDeleteProgram = vm::deleteProgram,
                                                onAssignProgram = vm::assignProgram,
                                                onShareProgramPdf = { prog, cli ->
                                                    val target = cli ?: com.varzin.app.data.model.ClientRecord(
                                                        id = "",
                                                        coachId = state.currentCoachProfile?.id ?: "",
                                                        displayName = prog.name
                                                    )
                                                    val diet = cli?.let { c -> state.dietPlans.firstOrNull { it.clientId == c.id } }
                                                    shareSheetPayload = ShareSheetPayload(target, prog, diet, PlanExportScope.WORKOUT)
                                                }
                                            )
                                        }

                                        composable<CoachDietRoute> {
                                            CoachDietPlansScreen(
                                                state = state,
                                                isDarkTheme = darkTheme,
                                                onSelectLanguage = vm::setAppLanguage,
                                                onToggleTheme = vm::setThemeMode,
                                                onLogout = vm::logout,
                                                onSaveDietPlan = vm::saveDietPlan,
                                                onDeleteDietPlan = vm::deleteDietPlan,
                                                onAssignDietPlan = vm::assignDietPlanToClient,
                                                onShareDietPdf = { plan, cli ->
                                                    val target = cli ?: com.varzin.app.data.model.ClientRecord(
                                                        id = "",
                                                        coachId = state.currentCoachProfile?.id ?: "",
                                                        displayName = plan.title
                                                    )
                                                    val prog = cli?.let { c ->
                                                        state.assignments.firstOrNull { it.clientId == c.id && it.status == com.varzin.app.data.model.AssignmentStatus.ACTIVE }
                                                            ?.let { a -> state.programs.firstOrNull { it.id == a.programId } }
                                                    }
                                                    shareSheetPayload = ShareSheetPayload(target, prog, plan, PlanExportScope.DIET)
                                                }
                                            )
                                        }

                                        composable<TodayRoute> {
                                            TodayScreen(
                                                state = state,
                                                elapsedSeconds = elapsed,
                                                onStartWorkoutSheet = { showStartSheet = true },
                                                onStartRoutine = { routine ->
                                                    vm.startWorkoutFromRoutine(routine) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onResumeActive = { navController.navigate(SessionRoute) },
                                                onOpenProgress = { navigateTopTab(1) },
                                                onOpenExercises = { navigateTopTab(2) },
                                                onOpenExerciseDetail = { ex ->
                                                    navController.navigate(ExerciseDetailRoute(ex.slug))
                                                },
                                                onOpenRoutines = { navController.navigate(TrainRoute(initialTab = 1)) },
                                                onOpenTools = { navController.navigate(ToolsRoute) },
                                                onOpenJournal = { navController.navigate(JournalRoute) },
                                                onOpenNutrition = { navController.navigate(NutritionRoute) },
                                                onOpenRecovery = { navController.navigate(RecoveryRoute) },
                                                onOpenRoutes = { navController.navigate(RoutesRoute) },
                                                onOpenCoach = { navController.navigate(CoachRoute) },
                                                onOpenGymHub = { navController.navigate(GymHubRoute) },
                                                onLinkCoachByCode = vm::linkCoachByCode,
                                                onUnlinkCoach = vm::unlinkCoach,
                                                onStartProgramDay = { prog, day ->
                                                    vm.startSessionFromProgramDay(prog, day) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onStartScheduledSession = { sid ->
                                                    vm.startScheduledSession(sid) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                }
                                            )
                                        }

                                        composable<ProgressRoute> {
                                            ProgressScreen(
                                                state = state,
                                                onStartWorkoutSheet = { showStartSheet = true },
                                                onRepeatSession = { full ->
                                                    vm.repeatWorkout(full) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onDeleteSession = vm::deleteHistorySession,
                                                onLogBodyMetric = vm::logBodyMetric,
                                                onDeleteBodyMetric = vm::deleteBodyMetric,
                                                onAddProgressPhoto = vm::addProgressPhoto,
                                                onSetWeeklyGoal = vm::setWeeklyGoal
                                            )
                                        }

                                        composable<LibraryRoute> { entry ->
                                            val route = entry.toRoute<LibraryRoute>()
                                            val muscleFilter = route.initialMuscle?.let {
                                                runCatching { MuscleGroup.valueOf(it) }.getOrNull()
                                            }
                                            LibraryScreen(
                                                state = state,
                                                initialMuscleFilter = muscleFilter,
                                                initialQuery = route.initialQuery,
                                                onAddCustomExercise = vm::saveCustomExercise,
                                                onToggleFavorite = vm::toggleFavoriteExercise,
                                                onOpenDetail = { ex ->
                                                    navController.navigate(ExerciseDetailRoute(ex.slug))
                                                },
                                                headerSlot = if (isCoachRole) {
                                                    {
                                                        CoachHeaderBar(
                                                            eyebrow = tr4("EXERCISE LIBRARY", "بانک حرکات", "مكتبة التمارين", "ÜBUNGSBIBLIOTHEK"),
                                                            title = tr4("Library", "حرکات", "التمارين", "Bibliothek"),
                                                            language = state.prefs.appLanguage,
                                                            isDarkTheme = darkTheme,
                                                            onSelectLanguage = vm::setAppLanguage,
                                                            onToggleTheme = vm::setThemeMode,
                                                            onLogout = vm::logout
                                                        )
                                                    }
                                                } else null
                                            )
                                        }

                                        composable<ExerciseDetailRoute> { entry ->
                                            val route = entry.toRoute<ExerciseDetailRoute>()
                                            val ex = state.exercises.firstOrNull { it.slug == route.slug }
                                            if (ex != null) {
                                                ExerciseDetailScreen(
                                                    exercise = ex,
                                                    state = state,
                                                    onBack = { navController.popBackStack() },
                                                    onToggleFavorite = vm::toggleFavoriteExercise,
                                                    onSaveConfig = vm::saveExerciseConfig,
                                                    onAddToRoutine = vm::addExerciseToRoutine,
                                                    onAddToActiveSession = { def ->
                                                        vm.addExerciseToActiveSession(def)
                                                        navController.navigate(SessionRoute)
                                                    },
                                                    onSelectExercise = { other ->
                                                        navController.navigate(ExerciseDetailRoute(other.slug))
                                                    },
                                                    resolveMedia = vm::resolveMediaFile,
                                                    onSaveExerciseMedia = vm::saveExerciseMedia,
                                                    onDeleteExerciseMedia = vm::deleteExerciseMedia
                                                )
                                            } else {
                                                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                                                    CircularProgressIndicator()
                                                }
                                            }
                                        }

                                        composable<ProfileRoute> {
                                            ProfileScreen(
                                                state = state,
                                                onOpenSettings = { navController.navigate(SettingsRoute) },
                                                onUpdateProfile = vm::updateProfile,
                                                onAddProgressPhoto = vm::addProgressPhoto,
                                                onAddGymPass = vm::addGymPass,
                                                onDeleteGymPass = vm::deleteGymPass,
                                                resolveMediaAny = vm::resolveMediaFileAny,
                                                onReplaceProgressPhoto = vm::replaceProgressPhoto,
                                                onDeleteProgressPhoto = vm::deleteProgressPhoto,
                                                onLogout = vm::logout
                                            )
                                        }

                                        composable<TrainRoute> { entry ->
                                            val route = entry.toRoute<TrainRoute>()
                                            TrainScreen(
                                                state = state,
                                                initialTab = route.initialTab,
                                                onBack = { navController.popBackStack() },
                                                onStartFromMuscles = { muscles, deload ->
                                                    vm.startWorkoutFromMuscles(muscles, deload) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onStartRoutine = { routine, deload ->
                                                    vm.startWorkoutFromRoutine(routine, deload) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onSaveRoutine = vm::saveRoutine,
                                                onDeleteRoutine = vm::deleteRoutine
                                            )
                                        }

                                        composable<PickExercisesRoute> {
                                            PickExercisesForWorkoutScreen(
                                                exercises = state.exercises,
                                                onBack = { navController.popBackStack() },
                                                onStartWithSlugs = { slugs ->
                                                    vm.startWorkoutFromSlugs("Custom Session", slugs, false) {
                                                        navController.navigate(SessionRoute) {
                                                            popUpTo<PickExercisesRoute> { inclusive = true }
                                                        }
                                                    }
                                                }
                                            )
                                        }

                                        composable<ToolsRoute> {
                                            ToolsScreen(
                                                unit = state.prefs.weightUnit,
                                                defaultWeightKg = state.prefs.bodyWeightKg,
                                                defaultHeightCm = state.prefs.heightCm,
                                                onBack = { navController.popBackStack() }
                                            )
                                        }

                                        composable<JournalRoute> {
                                            JournalScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onSaveJournal = vm::saveJournalEntry,
                                                onDeleteJournal = vm::deleteJournalEntry
                                            )
                                        }

                                        composable<NutritionRoute> {
                                            NutritionScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onLogFood = vm::logFood,
                                                onLogRichFood = vm::logRichFood,
                                                onSaveRecipe = vm::saveCustomRecipe,
                                                onLogSavedRecipe = vm::logSavedRecipe,
                                                onDeleteRecipe = vm::deleteCustomRecipe,
                                                onDeleteFood = vm::deleteFood,
                                                onLogWater = vm::logWater,
                                                onToggleSupplement = vm::toggleSupplement,
                                                onAddSupplement = vm::addSupplement,
                                                onDeleteSupplement = vm::deleteSupplement,
                                                onSetCalorieGoal = vm::setCalorieGoal,
                                                onSetProteinGoal = vm::setProteinGoal,
                                                onSaveCustomFood = vm::saveCustomFood,
                                                onDeleteCustomFood = vm::deleteCustomFood
                                            )
                                        }

                                        composable<CoachRoute> {
                                            SmartCoachScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onSetLanguage = vm::setAppLanguage,
                                                onApplyTargets = vm::applyCoachNutritionTargets,
                                                onStartPlannedDay = { day ->
                                                    vm.startPlannedWorkoutDay(day) {
                                                        navController.navigate(SessionRoute)
                                                    }
                                                },
                                                onLogAssessment = vm::logFitnessAssessment,
                                                onDeleteAssessment = vm::deleteFitnessAssessment,
                                                onActivateProtocol = vm::setActiveDietaryProtocol,
                                                onSaveProfile = vm::updateScienceProfile,
                                                onSetWeeklyDayStatus = vm::setWeeklyDayStatus,
                                                onSaveProtocolTuning = vm::saveProtocolTuning
                                            )
                                        }

                                        composable<GymHubRoute> {
                                            GymHubScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onSaveClass = vm::saveGymClass,
                                                onToggleEnroll = vm::toggleGymClassEnroll,
                                                onUpdateStatus = vm::updateGymClassStatus,
                                                onDeleteClass = vm::deleteGymClass
                                            )
                                        }

                                        composable<RecoveryRoute> {
                                            RecoveryScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onLogRecovery = vm::logRecovery,
                                                onDeleteRecovery = vm::deleteRecovery,
                                                onOpenStretches = {
                                                    navController.navigate(LibraryRoute(initialQuery = "stretch"))
                                                }
                                            )
                                        }

                                        composable<RoutesRoute> {
                                            RoutesScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onImportGpx = vm::importGpxText,
                                                onDeleteRoute = vm::deleteRoute
                                            )
                                        }

                                        composable<SessionRoute> {
                                            SessionScreen(
                                                session = state.activeSession,
                                                allExercises = state.exercises,
                                                pastSessions = state.sessions,
                                                weightUnit = state.prefs.weightUnit,
                                                elapsedSeconds = elapsed,
                                                isPaused = sessionPaused,
                                                restTimer = restTimer,
                                                onTogglePause = vm::toggleSessionPause,
                                                onAddExercise = vm::addExerciseToActiveSession,
                                                onRemoveExercise = vm::removeExerciseFromSession,
                                                onToggleSuperset = vm::toggleSuperset,
                                                onUpdateRestSeconds = vm::updateExerciseRest,
                                                onAddSet = vm::addSetToExercise,
                                                onUpdateSet = vm::updateSet,
                                                onDeleteSet = vm::deleteSet,
                                                onAdjustRest = vm::adjustRestTimer,
                                                onToggleRestPause = vm::toggleRestPause,
                                                onSkipRest = vm::stopRestTimer,
                                                onFinishWorkout = { notes ->
                                                    vm.finishActiveSession(notes) {
                                                        navController.popBackStack()
                                                    }
                                                },
                                                onDiscardWorkout = {
                                                    vm.discardActiveSession {
                                                        navController.popBackStack()
                                                    }
                                                },
                                                onBack = { navController.popBackStack() }
                                            )
                                        }

                                        composable<SettingsRoute> {
                                            SettingsScreen(
                                                state = state,
                                                onBack = { navController.popBackStack() },
                                                onSetTheme = vm::setThemeMode,
                                                onSetUnit = vm::setWeightUnit,
                                                onSetWeeklyGoal = vm::setWeeklyGoal,
                                                onSetDefaultRest = vm::setDefaultRest,
                                                onSetSound = vm::setSoundEnabled,
                                                onSetVibration = vm::setVibrationEnabled,
                                                onSetNutritionEnabled = vm::setNutritionEnabled,
                                                onSetCalorieGoal = vm::setCalorieGoal,
                                                onSetProteinGoal = vm::setProteinGoal,
                                                onSetChristmasMode = vm::setChristmasMode,
                                                onSelectPlace = vm::setActivePlace,
                                                onCreatePlace = vm::savePlace,
                                                onDeletePlace = vm::deletePlace,
                                                onGenerateJsonBackup = vm::generateJsonBackup,
                                                onGenerateCsvExport = vm::generateCsvExport,
                                                onImportJsonBackup = vm::importJsonBackup,
                                                onWipeAllData = vm::wipeAllData,
                                                onSetLanguage = vm::setAppLanguage,
                                                onLogout = vm::logout,
                                                onUpdateCoachProfile = vm::updateCoachProfile,
                                                onExportZipBackup = vm::exportZipBackup,
                                                onInspectZipBackup = vm::inspectZipBackupUri,
                                                onApplyZipBackup = vm::applyValidatedZipBackup,
                                                onRemoveDemoData = vm::removeDemoData
                                            )
                                        }
                                    }
                                }
                            }

                            if (isTopLevel && !useRail) {
                                if (isCoachRole) {
                                    CoachFloatingPillNavBar(
                                        selectedIndex = selectedTopIndex,
                                        onSelectTab = navigateTopTab,
                                        onQuickActionClick = { showCoachQuickCreate = true },
                                        modifier = Modifier.align(Alignment.BottomCenter)
                                    )
                                } else {
                                    FloatingPillNavBar(
                                        selectedIndex = selectedTopIndex,
                                        onSelectTab = navigateTopTab,
                                        onStartWorkoutClick = { showStartSheet = true },
                                        modifier = Modifier.align(Alignment.BottomCenter)
                                    )
                                }
                            }
                        }
                    }

                    if (showCoachQuickCreate) {
                        @OptIn(ExperimentalMaterial3Api::class)
                        ModalBottomSheet(
                            onDismissRequest = { showCoachQuickCreate = false },
                            containerColor = MaterialTheme.colorScheme.surfaceContainerLow
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 20.dp)
                                    .padding(bottom = 28.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    tr4("Quick Create", "ساخت سریع", "إنشاء سريع", "Schnell erstellen"),
                                    style = MaterialTheme.typography.titleLarge,
                                    modifier = Modifier.padding(bottom = 4.dp)
                                )
                                Button(
                                    onClick = { showCoachQuickCreate = false; showQuickClientDialog = true },
                                    shape = CircleShape,
                                    colors = ButtonDefaults.buttonColors(containerColor = PeachAccent, contentColor = Color(0xFF0E0E0E)),
                                    modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("fab_new_client")
                                ) {
                                    Icon(Icons.Rounded.PersonAdd, contentDescription = null)
                                    Spacer(Modifier.width(8.dp))
                                    Text(tr4("New Client", "شاگرد جدید", "متدرب جديد", "Neuer Klient"))
                                }
                                FilledTonalButton(
                                    onClick = { showCoachQuickCreate = false; showQuickWorkoutBuilder = true },
                                    shape = CircleShape,
                                    modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("fab_new_workout")
                                ) {
                                    Icon(Icons.Rounded.FitnessCenter, contentDescription = null)
                                    Spacer(Modifier.width(8.dp))
                                    Text(tr4("New Workout Plan", "برنامه تمرینی جدید", "برنامج تمرين جديد", "Neuer Trainingsplan"))
                                }
                                FilledTonalButton(
                                    onClick = { showCoachQuickCreate = false; showQuickDietBuilder = true },
                                    shape = CircleShape,
                                    modifier = Modifier.fillMaxWidth().defaultMinSize(minHeight = 52.dp).testTag("fab_new_diet")
                                ) {
                                    Icon(Icons.Rounded.Restaurant, contentDescription = null)
                                    Spacer(Modifier.width(8.dp))
                                    Text(tr4("New Diet Plan", "رژیم غذایی جدید", "خطة غذائية جديدة", "Neuer Ernährungsplan"))
                                }
                            }
                        }
                    }

                    if (showQuickClientDialog) {
                        ClientEditorDialog(
                            initial = null,
                            coachId = state.currentCoachProfile?.id ?: "",
                            onDismiss = { showQuickClientDialog = false },
                            onSave = {
                                vm.saveClient(it)
                                showQuickClientDialog = false
                                navigateTopTab(0)
                            }
                        )
                    }

                    if (showQuickWorkoutBuilder) {
                        CoachWorkoutBuilderDialog(
                            coachId = state.currentCoachProfile?.id ?: "",
                            clients = state.clients,
                            allExercises = state.exercises,
                            onDismiss = { showQuickWorkoutBuilder = false },
                            onSave = { saved, clientId ->
                                vm.saveProgram(saved)
                                if (!clientId.isNullOrBlank()) {
                                    vm.assignProgram(saved.id, clientId, "")
                                }
                                showQuickWorkoutBuilder = false
                                navigateTopTab(1)
                            }
                        )
                    }

                    if (showQuickDietBuilder) {
                        DietPlanBuilderDialog(
                            coachId = state.currentCoachProfile?.id ?: "",
                            clients = state.clients,
                            onDismiss = { showQuickDietBuilder = false },
                            onSave = { saved ->
                                vm.saveDietPlan(saved)
                                showQuickDietBuilder = false
                                navigateTopTab(2)
                            }
                        )
                    }

                    shareSheetPayload?.let { payload ->
                        CoachSharePlanSheet(
                            client = payload.client,
                            coach = state.currentCoachProfile,
                            coachFallbackName = state.currentAccount?.displayName ?: "Coach",
                            workout = payload.workout,
                            diet = payload.diet,
                            language = state.prefs.appLanguage,
                            initialScope = payload.scope,
                            onSaveClientPhone = { updated ->
                                if (updated.id.isNotBlank()) {
                                    vm.saveClient(updated)
                                }
                            },
                            onStatusMessage = vm::showStatusMessage,
                            onDismiss = { shareSheetPayload = null }
                        )
                    }

                    if (showStartSheet) {
                        StartWorkoutModalSheet(
                            routines = state.routines,
                            onDismiss = { showStartSheet = false },
                            onPickExercises = {
                                showStartSheet = false
                                navController.navigate(PickExercisesRoute)
                            },
                            onChooseFocus = {
                                showStartSheet = false
                                navController.navigate(TrainRoute(initialTab = 0))
                            },
                            onStartRoutine = { routine ->
                                showStartSheet = false
                                vm.startWorkoutFromRoutine(routine) {
                                    navController.navigate(SessionRoute)
                                }
                            },
                            onStartFreestyle = {
                                showStartSheet = false
                                vm.startWorkoutFromMuscles(emptySet(), false) {
                                    navController.navigate(SessionRoute)
                                }
                            }
                        )
                    }
                    }
                }
                }

                // Workout Summary & PR Celebration Dialog
                summaryResult?.let { summary ->
                    val lang = state.prefs.appLanguage
                    AlertDialog(
                        onDismissRequest = vm::dismissSummary,
                        icon = { Icon(Icons.Rounded.EmojiEvents, contentDescription = null, tint = PeachAccent) },
                        title = { Text(AppStrings.translate("Workout Complete!", lang)) },
                        text = {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(summary.title, style = MaterialTheme.typography.titleMedium)
                                val durLbl = when (lang) {
                                    com.varzin.app.domain.science.AppLanguage.FA -> "مدت زمان"
                                    com.varzin.app.domain.science.AppLanguage.AR -> "المدة"
                                    com.varzin.app.domain.science.AppLanguage.DE -> "Dauer"
                                    else -> "Duration"
                                }
                                val volLbl = when (lang) {
                                    com.varzin.app.domain.science.AppLanguage.FA -> "حجم"
                                    com.varzin.app.domain.science.AppLanguage.AR -> "الحجم"
                                    com.varzin.app.domain.science.AppLanguage.DE -> "Volumen"
                                    else -> "Volume"
                                }
                                val setLbl = when (lang) {
                                    com.varzin.app.domain.science.AppLanguage.FA -> "ست"
                                    com.varzin.app.domain.science.AppLanguage.AR -> "مجموعات"
                                    com.varzin.app.domain.science.AppLanguage.DE -> "Sätze"
                                    else -> "sets"
                                }
                                Text("$durLbl: ${formatClock(summary.durationSeconds)}", style = MaterialTheme.typography.bodyMedium)
                                Text("$volLbl: ${formatVolume(summary.totalVolumeKg, state.prefs.weightUnit)} · ${summary.completedSets} $setLbl", style = MaterialTheme.typography.bodyMedium)
                                if (summary.newPrExercises.isNotEmpty()) {
                                    val prPrefix = when (lang) {
                                        com.varzin.app.domain.science.AppLanguage.FA -> "رکوردهای جدید ۱RM"
                                        com.varzin.app.domain.science.AppLanguage.AR -> "أرقام 1RM جديدة"
                                        com.varzin.app.domain.science.AppLanguage.DE -> "Neue 1RM-PRs"
                                        else -> "New Est. 1RM PRs"
                                    }
                                    Surface(
                                        color = MaterialTheme.colorScheme.secondaryContainer,
                                        shape = MaterialTheme.shapes.small,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text(
                                            text = "$prPrefix: ${summary.newPrExercises.joinToString(", ")}",
                                            style = MaterialTheme.typography.labelLarge,
                                            modifier = Modifier.padding(10.dp)
                                        )
                                    }
                                }
                            }
                        },
                        confirmButton = {
                            Button(onClick = vm::dismissSummary) { Text(AppStrings.translate("Awesome", lang)) }
                        }
                    )
                }
            }
        }
    }
}
