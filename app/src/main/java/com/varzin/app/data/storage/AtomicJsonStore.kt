package com.varzin.app.data.storage

import android.content.Context
import android.net.Uri
import com.varzin.app.data.model.BackupManifest
import com.varzin.app.data.model.MediaAssetRef
import com.varzin.app.data.model.MediaFolder
import com.varzin.app.data.model.StorageUsageInfo
import com.varzin.app.data.model.VARZIN_DATA_SCHEMA_VERSION
import kotlinx.serialization.KSerializer
import kotlinx.serialization.json.Json
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.UUID
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

data class ZipInspectionResult(
    val isValid: Boolean,
    val manifest: BackupManifest? = null,
    val jsonFiles: Map<String, String> = emptyMap(),
    val mediaFiles: Map<String, ByteArray> = emptyMap(),
    val errorMessage: String? = null
)

class AtomicJsonStore(private val context: Context) {
    val json: Json = Json {
        prettyPrint = true
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    val dataDir: File by lazy { File(context.filesDir, "data").apply { mkdirs() } }
    val mediaDir: File by lazy {
        File(context.filesDir, "media").apply {
            mkdirs()
            MediaFolder.entries.forEach { File(this, it.dirName).mkdirs() }
        }
    }
    val backupsDir: File by lazy { File(context.filesDir, "backups").apply { mkdirs() } }

    private val lock = Any()

    fun <T> read(fileName: String, serializer: KSerializer<T>, defaultValue: () -> T): T {
        synchronized(lock) {
            val target = File(dataDir, fileName)
            val backup = File(dataDir, "$fileName.bak")
            for (candidate in listOf(target, backup)) {
                if (candidate.exists() && candidate.length() > 0L) {
                    val decoded = runCatching {
                        val raw = candidate.readText(Charsets.UTF_8)
                        json.decodeFromString(serializer, raw)
                    }.getOrNull()
                    if (decoded != null) return decoded
                }
            }
            return defaultValue()
        }
    }

    fun <T> writeAtomic(fileName: String, value: T, serializer: KSerializer<T>): Boolean {
        synchronized(lock) {
            dataDir.mkdirs()
            val target = File(dataDir, fileName)
            val tmp = File(dataDir, "$fileName.tmp")
            val backup = File(dataDir, "$fileName.bak")
            return runCatching {
                val encoded = json.encodeToString(serializer, value)
                // Validate serialized JSON roundtrip before touching target
                json.decodeFromString(serializer, encoded)
                FileOutputStream(tmp).use { fos ->
                    fos.write(encoded.toByteArray(Charsets.UTF_8))
                    fos.fd.sync()
                }
                if (target.exists() && target.length() > 0L) {
                    target.copyTo(backup, overwrite = true)
                }
                if (target.exists() && !tmp.renameTo(target)) {
                    tmp.copyTo(target, overwrite = true)
                    tmp.delete()
                } else if (!target.exists()) {
                    if (!tmp.renameTo(target)) {
                        tmp.copyTo(target, overwrite = true)
                        tmp.delete()
                    }
                }
                true
            }.onFailure {
                tmp.delete()
            }.getOrDefault(false)
        }
    }

    fun saveMediaFromUri(
        folder: MediaFolder,
        uriString: String,
        replacingMediaId: String? = null
    ): MediaAssetRef? {
        return runCatching {
            val uri = Uri.parse(uriString)
            val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                ?: return null
            if (bytes.isEmpty()) return null
            saveMediaBytes(folder, bytes, "image/jpeg", replacingMediaId)
        }.getOrNull()
    }

    fun saveMediaBytes(
        folder: MediaFolder,
        bytes: ByteArray,
        mimeType: String = "image/jpeg",
        replacingMediaId: String? = null
    ): MediaAssetRef {
        val id = replacingMediaId?.takeIf { it.isNotBlank() } ?: "med_${UUID.randomUUID().toString().take(12)}"
        val ext = when {
            mimeType.contains("png", ignoreCase = true) -> "png"
            mimeType.contains("webp", ignoreCase = true) -> "webp"
            else -> "jpg"
        }
        val dir = File(mediaDir, folder.dirName).apply { mkdirs() }
        // Remove previous files for this id if replacing
        dir.listFiles()?.filter { it.nameWithoutExtension == id }?.forEach { it.delete() }
        val fileName = "$id.$ext"
        val outFile = File(dir, fileName)
        val tmp = File(dir, "$fileName.tmp")
        FileOutputStream(tmp).use {
            it.write(bytes)
            it.fd.sync()
        }
        if (!tmp.renameTo(outFile)) {
            tmp.copyTo(outFile, overwrite = true)
            tmp.delete()
        }
        val now = System.currentTimeMillis()
        return MediaAssetRef(
            id = id,
            folder = folder,
            fileName = fileName,
            mimeType = mimeType,
            sizeBytes = outFile.length(),
            createdAt = now,
            updatedAt = now
        )
    }

    fun resolveMediaFile(folder: MediaFolder, mediaId: String?): File? {
        if (mediaId.isNullOrBlank()) return null
        val dir = File(mediaDir, folder.dirName)
        if (!dir.exists()) return null
        return dir.listFiles()?.firstOrNull {
            it.isFile && (it.nameWithoutExtension == mediaId || it.name == mediaId)
        }
    }

    fun resolveMediaFileAnyFolder(mediaIdOrPath: String?): File? {
        if (mediaIdOrPath.isNullOrBlank()) return null
        val direct = File(mediaIdOrPath)
        if (direct.isAbsolute && direct.exists()) return direct
        for (folder in MediaFolder.entries) {
            resolveMediaFile(folder, mediaIdOrPath)?.let { return it }
        }
        return null
    }

    fun deleteMedia(folder: MediaFolder, mediaId: String?): Boolean {
        if (mediaId.isNullOrBlank()) return false
        val dir = File(mediaDir, folder.dirName)
        val matches = dir.listFiles()?.filter { it.nameWithoutExtension == mediaId || it.name == mediaId }.orEmpty()
        var deleted = false
        matches.forEach { if (it.delete()) deleted = true }
        return deleted
    }

    fun clearAllMediaAndData(keepBackups: Boolean = true) {
        synchronized(lock) {
            dataDir.listFiles()?.forEach { it.delete() }
            MediaFolder.entries.forEach { folder ->
                File(mediaDir, folder.dirName).listFiles()?.forEach { it.delete() }
            }
            if (!keepBackups) {
                backupsDir.listFiles()?.forEach { it.delete() }
            }
        }
    }

    fun computeStorageUsage(): StorageUsageInfo {
        val dataBytes = dataDir.listFiles()?.filter { it.isFile && !it.name.endsWith(".tmp") }?.sumOf { it.length() } ?: 0L
        var mediaBytes = 0L
        var mediaCount = 0
        MediaFolder.entries.forEach { folder ->
            val files = File(mediaDir, folder.dirName).listFiles()?.filter { it.isFile && !it.name.endsWith(".tmp") }.orEmpty()
            mediaCount += files.size
            mediaBytes += files.sumOf { it.length() }
        }
        val bFiles = backupsDir.listFiles()?.filter { it.isFile && it.name.endsWith(".zip") }.orEmpty()
        val backupBytes = bFiles.sumOf { it.length() }
        return StorageUsageInfo(
            dataBytes = dataBytes,
            mediaBytes = mediaBytes,
            backupBytes = backupBytes,
            mediaFileCount = mediaCount,
            backupFileCount = bFiles.size
        )
    }

    fun buildZipBackup(recordCounts: Map<String, Int>, destinationUri: Uri? = null): Result<Pair<File, BackupManifest>> {
        return runCatching {
            synchronized(lock) {
                val now = System.currentTimeMillis()
                val dataFiles = dataDir.listFiles()
                    ?.filter { it.isFile && it.name.endsWith(".json") }
                    .orEmpty()
                val mediaEntries = mutableListOf<Pair<String, File>>()
                MediaFolder.entries.forEach { folder ->
                    File(mediaDir, folder.dirName).listFiles()
                        ?.filter { it.isFile && !it.name.endsWith(".tmp") }
                        ?.forEach { f ->
                            mediaEntries.add("media/${folder.dirName}/${f.name}" to f)
                        }
                }
                val manifest = BackupManifest(
                    appName = "Varzin",
                    appVersion = "1.0.0",
                    schemaVersion = VARZIN_DATA_SCHEMA_VERSION,
                    platform = "android",
                    createdAt = now,
                    recordCounts = recordCounts,
                    mediaCount = mediaEntries.size
                )
                val outBytes = ByteArrayOutputStream()
                ZipOutputStream(outBytes).use { zos ->
                    // 1. manifest.json
                    zos.putNextEntry(ZipEntry("manifest.json"))
                    zos.write(json.encodeToString(BackupManifest.serializer(), manifest).toByteArray(Charsets.UTF_8))
                    zos.closeEntry()

                    // 2. data/*.json
                    dataFiles.forEach { df ->
                        zos.putNextEntry(ZipEntry("data/${df.name}"))
                        zos.write(df.readBytes())
                        zos.closeEntry()
                    }

                    // 3. media/{clients,exercises,progress}/*
                    mediaEntries.forEach { (zipPath, mf) ->
                        zos.putNextEntry(ZipEntry(zipPath))
                        zos.write(mf.readBytes())
                        zos.closeEntry()
                    }
                }
                val zipBytes = outBytes.toByteArray()
                val localZip = File(backupsDir, "varzin_backup_$now.zip")
                FileOutputStream(localZip).use {
                    it.write(zipBytes)
                    it.fd.sync()
                }
                if (destinationUri != null) {
                    context.contentResolver.openOutputStream(destinationUri)?.use { out ->
                        out.write(zipBytes)
                        out.flush()
                    }
                }
                localZip to manifest
            }
        }
    }

    fun inspectZipBackup(zipBytes: ByteArray): ZipInspectionResult {
        return runCatching {
            var manifest: BackupManifest? = null
            val jsonFiles = mutableMapOf<String, String>()
            val mediaFiles = mutableMapOf<String, ByteArray>()
            ZipInputStream(ByteArrayInputStream(zipBytes)).use { zis ->
                var entry = zis.nextEntry
                while (entry != null) {
                    if (!entry.isDirectory) {
                        val name = entry.name.replace('\\', '/').trimStart('/')
                        if (".." in name) return ZipInspectionResult(false, errorMessage = "Unsafe path in archive: $name")
                        val content = zis.readBytes()
                        when {
                            name == "manifest.json" -> {
                                manifest = json.decodeFromString(BackupManifest.serializer(), content.toString(Charsets.UTF_8))
                            }
                            name.startsWith("data/") && name.endsWith(".json") -> {
                                val text = content.toString(Charsets.UTF_8)
                                json.parseToJsonElement(text) // validate JSON syntax
                                jsonFiles[name.removePrefix("data/")] = text
                            }
                            name.startsWith("media/") -> {
                                mediaFiles[name.removePrefix("media/")] = content
                            }
                        }
                    }
                    zis.closeEntry()
                    entry = zis.nextEntry
                }
            }
            if (manifest == null) {
                return ZipInspectionResult(false, errorMessage = "Missing manifest.json in backup archive")
            }
            if (manifest!!.schemaVersion > VARZIN_DATA_SCHEMA_VERSION) {
                return ZipInspectionResult(false, errorMessage = "Unsupported schema version ${manifest!!.schemaVersion}")
            }
            if (jsonFiles.isEmpty()) {
                return ZipInspectionResult(false, errorMessage = "Backup archive contains no JSON data files")
            }
            ZipInspectionResult(
                isValid = true,
                manifest = manifest,
                jsonFiles = jsonFiles,
                mediaFiles = mediaFiles
            )
        }.getOrElse { ex ->
            ZipInspectionResult(false, errorMessage = ex.message ?: "Invalid ZIP archive")
        }
    }

    fun applyValidatedZipBackup(inspection: ZipInspectionResult): Boolean {
        if (!inspection.isValid) return false
        synchronized(lock) {
            return runCatching {
                clearAllMediaAndData(keepBackups = true)
                inspection.jsonFiles.forEach { (name, content) ->
                    val target = File(dataDir, name)
                    val tmp = File(dataDir, "$name.tmp")
                    FileOutputStream(tmp).use {
                        it.write(content.toByteArray(Charsets.UTF_8))
                        it.fd.sync()
                    }
                    if (!tmp.renameTo(target)) {
                        tmp.copyTo(target, overwrite = true)
                        tmp.delete()
                    }
                }
                inspection.mediaFiles.forEach { (relPath, bytes) ->
                    val safeRel = relPath.trimStart('/').replace("..", "")
                    val dest = File(mediaDir, safeRel)
                    dest.parentFile?.mkdirs()
                    FileOutputStream(dest).use {
                        it.write(bytes)
                        it.fd.sync()
                    }
                }
                true
            }.getOrDefault(false)
        }
    }

    companion object {
        fun generateSalt(): String {
            val bytes = ByteArray(16)
            SecureRandom().nextBytes(bytes)
            return bytes.joinToString("") { "%02x".format(it) }
        }

        fun hashPassword(password: String, salt: String): String {
            val md = MessageDigest.getInstance("SHA-256")
            val digest = md.digest("$salt:$password".toByteArray(Charsets.UTF_8))
            return digest.joinToString("") { "%02x".format(it) }
        }
    }
}
