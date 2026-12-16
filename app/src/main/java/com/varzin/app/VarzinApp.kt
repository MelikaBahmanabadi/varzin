package com.varzin.app

import android.app.Application
import com.varzin.app.data.preferences.UserPrefsRepository
import com.varzin.app.data.repository.GymRepository

class VarzinApp : Application() {
    val prefsRepository: UserPrefsRepository by lazy { UserPrefsRepository(this) }
    val repository: GymRepository by lazy { GymRepository(this, prefsRepository) }
}
