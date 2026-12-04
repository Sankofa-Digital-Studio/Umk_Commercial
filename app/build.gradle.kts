import java.net.URI
import java.security.MessageDigest
import java.util.zip.ZipFile
import com.google.gms.googleservices.GoogleServicesPlugin.MissingGoogleServicesStrategy

plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.kotlin.compose)
  alias(libs.plugins.google.devtools.ksp)
  alias(libs.plugins.secrets)
  alias(libs.plugins.google.services)
}

android {
  namespace = "com.example"
  compileSdk = 36

  defaultConfig {
    applicationId = "com.aistudio.sankofa.safe"
    minSdk = 24
    targetSdk = 36
    versionCode = 6
    versionName = "2.6.2"

    testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
  }

  // Do not remove or modify these signingConfigs. They are necessary for building, installing,
  // and updating Android apps in AI Studio.
  signingConfigs {
    create("release") {
      val keystorePath = System.getenv("KEYSTORE_PATH") ?: "${rootDir}/my-upload-key.jks"
      storeFile = file(keystorePath)
      storePassword = System.getenv("STORE_PASSWORD")
      keyAlias = "upload"
      keyPassword = System.getenv("KEY_PASSWORD")
    }
    create("debugConfig") {
      storeFile = file("${rootDir}/debug.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
  }

  buildTypes {
    release {
      isCrunchPngs = false
      // Enable R8 shrinking and obfuscation for production builds
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
      // Do not remove or modify this signingConfig assignment. It is necessary for Android apps in
      // AI Studio.
      signingConfig = signingConfigs.getByName("release")
    }
    debug {
      isMinifyEnabled = false
      // Do not remove or modify this signingConfig assignment. It is necessary for Android apps in
      // AI Studio.
      signingConfig = signingConfigs.getByName("debugConfig")
    }
  }

  // Isolated install for preview and emulator testing. SOS uses a local simulation.
  buildTypes.create("simulation") {
    initWith(buildTypes.getByName("debug"))
    applicationIdSuffix = ".simulation"
    versionNameSuffix = "-simulation"
    signingConfig = signingConfigs.getByName("debug")
    matchingFallbacks += "debug"
  }
  testBuildType = "simulation"

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_11
    targetCompatibility = JavaVersion.VERSION_11
  }



  buildFeatures {
    compose = true
    buildConfig = true
  }

  testOptions { unitTests { isIncludeAndroidResources = true } }

  dependenciesInfo {
    includeInApk = false
    includeInBundle = true
  }

  packaging {
    resources {
      excludes += "/META-INF/{AL2.0,LGPL2.1}"
    }
  }
}

// Configure the Secrets Gradle Plugin to use .env and .env.example files
// to match the convention used in Web projects.
secrets {
  propertiesFileName = ".env"
  defaultPropertiesFileName = ".env.example"
  ignoreList.add("FIREBASE_APPCHECK_DEBUG_TOKEN")
}

googleServices { missingGoogleServicesStrategy = MissingGoogleServicesStrategy.WARN }

// Some unused dependencies are commented out below instead of being removed.
// This makes it easy to add them back in the future if needed.
dependencies {
  implementation("com.alphacephei:vosk-android:0.3.75")
  implementation(platform(libs.androidx.compose.bom))
  implementation(platform(libs.firebase.bom))
  // implementation(libs.accompanist.permissions)
  implementation(libs.androidx.activity.compose)
  implementation(libs.androidx.biometric)
  // implementation(libs.androidx.camera.camera2)
  // implementation(libs.androidx.camera.core)
  // implementation(libs.androidx.camera.lifecycle)
  // implementation(libs.androidx.camera.view)
  // Use only icons-core and cherry-pick from extended to minimise bundle size
  implementation(libs.androidx.compose.material.icons.core)
  implementation(libs.androidx.compose.material.icons.extended)
  implementation(libs.androidx.compose.material3)
  implementation(libs.androidx.compose.ui)
  implementation(libs.androidx.compose.ui.graphics)
  implementation(libs.androidx.compose.ui.tooling.preview)
  implementation(libs.androidx.core.ktx)
  // implementation(libs.androidx.datastore.preferences)
  implementation(libs.androidx.lifecycle.runtime.compose)
  implementation(libs.androidx.lifecycle.runtime.ktx)
  implementation(libs.androidx.lifecycle.viewmodel.compose)
  // implementation(libs.androidx.navigation.compose)
  implementation(libs.androidx.room.ktx)
  implementation(libs.androidx.room.runtime)
  // implementation(libs.coil.compose)
  implementation(libs.converter.moshi)
  implementation(libs.firebase.ai)
  // Uncomment to use Firestore:
  // implementation(libs.firebase.firestore)

  // Uncomment ALL FOUR of the following dependencies together to use Firebase Auth and Google
  // Sign-In via Credential Manager:
  // implementation(libs.firebase.auth)
  // implementation(libs.androidx.credentials)
  // implementation(libs.androidx.credentials.play.services)
  // implementation(libs.googleid)
  implementation(libs.firebase.appcheck.recaptcha)
  implementation(libs.firebase.appcheck.debug)
  implementation(libs.kotlinx.coroutines.android)
  implementation(libs.kotlinx.coroutines.core)
  implementation(libs.logging.interceptor)
  implementation(libs.moshi.kotlin)
  implementation(libs.okhttp)
  // implementation(libs.play.services.location)
  implementation(libs.retrofit)
  testImplementation(libs.androidx.compose.ui.test.junit4)
  testImplementation(libs.androidx.core)
  testImplementation(libs.androidx.junit)
  testImplementation(libs.junit)
  testImplementation(libs.kotlinx.coroutines.test)
  testImplementation(libs.robolectric)
  androidTestImplementation(platform(libs.androidx.compose.bom))
  androidTestImplementation(libs.androidx.compose.ui.test.junit4)
  androidTestImplementation(libs.androidx.espresso.core)
  androidTestImplementation(libs.androidx.junit)
  androidTestImplementation(libs.androidx.runner)
  debugImplementation(libs.androidx.compose.ui.test.manifest)
  debugImplementation(libs.androidx.compose.ui.tooling)
  ksp(libs.androidx.room.compiler)
  ksp(libs.moshi.kotlin.codegen)
}

// Build-time download only. The APK contains the verified model and needs no network to listen.
abstract class PrepareDuressSpeechModel : DefaultTask() {
  @get:OutputDirectory abstract val assetsDirectory: DirectoryProperty
  @get:LocalState abstract val archiveDirectory: DirectoryProperty
  @get:Internal abstract val offline: Property<Boolean>

  @TaskAction
  fun prepare() {
    val model = "vosk-model-small-en-us-0.15"
    val checksum = "30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498"
    val directory = archiveDirectory.get().asFile.apply { mkdirs() }
    val archive = directory.resolve("$model.zip")

    fun verified(file: File): Boolean {
      if (!file.isFile) return false
      val digest = MessageDigest.getInstance("SHA-256")
      file.inputStream().buffered().use { stream ->
        val buffer = ByteArray(64 * 1024)
        while (true) {
          val size = stream.read(buffer)
          if (size < 0) break
          digest.update(buffer, 0, size)
        }
      }
      return digest.digest().joinToString("") { "%02x".format(it) } == checksum
    }

    if (!verified(archive)) {
      check(!offline.get()) { "The offline speech model is missing. Run the Android build once with network access." }
      val temporary = File.createTempFile("speech-model-", ".zip", directory)
      try {
        val connection = URI("https://alphacephei.com/vosk/models/$model.zip").toURL().openConnection()
        connection.connectTimeout = 15_000
        connection.readTimeout = 45_000
        connection.getInputStream().use { input -> temporary.outputStream().use { input.copyTo(it) } }
        check(verified(temporary)) { "The offline speech model failed checksum verification." }
        temporary.copyTo(archive, overwrite = true)
      } finally {
        temporary.delete()
      }
    }

    val target = assetsDirectory.get().asFile.resolve("model-en-us").apply { mkdirs() }.canonicalFile
    ZipFile(archive).use { zip ->
      zip.entries().asSequence().filter { !it.isDirectory && it.name.startsWith("$model/") }.forEach { entry ->
        val output = target.resolve(entry.name.removePrefix("$model/")).canonicalFile
        check(output.toPath().startsWith(target.toPath()))
        output.parentFile.mkdirs()
        zip.getInputStream(entry).use { input -> output.outputStream().use { input.copyTo(it) } }
      }
    }
    check(target.resolve("am/final.mdl").isFile) { "The offline speech model is incomplete." }
    target.resolve("uuid").writeText(checksum)
  }
}

val prepareDuressSpeechModel = tasks.register<PrepareDuressSpeechModel>("prepareDuressSpeechModel") {
  assetsDirectory.set(layout.buildDirectory.dir("generated/duress-assets"))
  archiveDirectory.set(layout.buildDirectory.dir("duress-model"))
  offline.set(gradle.startParameter.isOffline)
}

androidComponents.onVariants { variant ->
  variant.sources.assets?.addGeneratedSourceDirectory(prepareDuressSpeechModel, PrepareDuressSpeechModel::assetsDirectory)
}
