package com.varzin.app

import android.app.Application
import com.varzin.app.data.local.GymDatabase
import com.varzin.app.data.preferences.UserPrefsRepository
import com.varzin.app.data.repository.GymRepository

class VarzinApp : Application() {
    val database: GymDatabase by lazy { GymDatabase.getInstance(this) }
    val prefsRepository: UserPrefsRepository by lazy { UserPrefsRepository(this) }
    val repository: GymRepository by lazy { GymRepository(this, database, prefsRepository) }
}
