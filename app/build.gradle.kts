plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    androidResources {
        ignoreAssetsPattern = "!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*.scc:*~:!*.backup:!*.before-*"
    }
    namespace = "com.securitypi.app"
    compileSdk = 35

    sourceSets {
        getByName("main") {
            assets.srcDir("../web")
        }
    }

    defaultConfig {
        applicationId = "com.securitypi.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}
dependencies {
    implementation("androidx.documentfile:documentfile:1.0.1")
    implementation("androidx.core:core-splashscreen:1.0.1")
}
