package com.varzin.app.ui.components

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.FitnessCenter
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/**
 * Renders animated 2-3 frame SVG path data from assets/art/<slug>.txt
 * with EvenOdd winding and union-bounds auto-fitting for Varzin's exercise art system.
 */
@Composable
fun ExerciseArtView(
    slug: String,
    modifier: Modifier = Modifier,
    animate: Boolean = true,
    tint: Color = MaterialTheme.colorScheme.onSurface,
    containerColor: Color = MaterialTheme.colorScheme.surfaceContainerHigh
) {
    val context = LocalContext.current
    var paths by remember(slug) { mutableStateOf<List<Path>>(emptyList()) }
    var unionBounds by remember(slug) { mutableStateOf(Rect(0f, 0f, 512f, 512f)) }
    var frameIndex by remember(slug) { mutableIntStateOf(0) }

    LaunchedEffect(slug) {
        val loaded = withContext(Dispatchers.IO) {
            runCatching {
                context.assets.open("art/$slug.txt").bufferedReader().useLines { lines ->
                    lines.map { it.trim() }
                        .filter { it.isNotEmpty() }
                        .map { pathData ->
                            PathParser().parsePathString(pathData).toPath().apply {
                                fillType = PathFillType.EvenOdd
                            }
                        }
                        .toList()
                }
            }.getOrDefault(emptyList())
        }
        paths = loaded
        unionBounds = if (loaded.isEmpty()) {
            Rect(0f, 0f, 512f, 512f)
        } else {
            val rects = loaded.map { it.getBounds() }
            val minX = rects.minOf { it.left }
            val minY = rects.minOf { it.top }
            val maxX = rects.maxOf { it.right }
            val maxY = rects.maxOf { it.bottom }
            val w = (maxX - minX).coerceAtLeast(1f)
            val h = (maxY - minY).coerceAtLeast(1f)
            val side = maxOf(w, h) * 1.14f
            val cx = (minX + maxX) / 2f
            val cy = (minY + maxY) / 2f
            Rect(cx - side / 2f, cy - side / 2f, cx + side / 2f, cy + side / 2f)
        }
        frameIndex = 0
    }

    LaunchedEffect(paths, animate) {
        if (animate && paths.size > 1) {
            while (true) {
                delay(650L)
                frameIndex = (frameIndex + 1) % paths.size
            }
        }
    }

    Box(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(containerColor)
            .padding(6.dp),
        contentAlignment = Alignment.Center
    ) {
        if (paths.isEmpty()) {
            Icon(
                imageVector = Icons.Rounded.FitnessCenter,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary.copy(alpha = 0.65f),
                modifier = Modifier.fillMaxSize(0.55f)
            )
        } else {
            val currentPath = paths[frameIndex.coerceIn(0, paths.lastIndex)]
            val vbSide = maxOf(unionBounds.width, unionBounds.height).coerceAtLeast(1f)
            Canvas(modifier = Modifier.fillMaxSize()) {
                val scaleFactor = minOf(size.width, size.height) / vbSide
                val dx = (size.width - vbSide * scaleFactor) / 2f
                val dy = (size.height - vbSide * scaleFactor) / 2f
                scale(scaleX = scaleFactor, scaleY = scaleFactor, pivot = androidx.compose.ui.geometry.Offset.Zero) {
                    drawContext.transform.translate(
                        dx / scaleFactor - unionBounds.left,
                        dy / scaleFactor - unionBounds.top
                    )
                    drawPath(path = currentPath, color = tint)
                }
            }
        }
    }
}

/**
 * Loads medal artwork from assets/badges/<key>.webp or <key>_off.webp
 */
@Composable
fun BadgeArtwork(
    assetKey: String,
    unlocked: Boolean,
    contentDescription: String,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val filename = if (unlocked) "badges/$assetKey.webp" else "badges/${assetKey}_off.webp"
    val bitmap by produceState<Bitmap?>(initialValue = null, key1 = filename) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                context.assets.open(filename).use { BitmapFactory.decodeStream(it) }
            }.getOrNull()
        }
    }
    if (bitmap != null) {
        Image(
            bitmap = bitmap!!.asImageBitmap(),
            contentDescription = contentDescription,
            contentScale = ContentScale.Fit,
            modifier = modifier
        )
    } else {
        Box(
            modifier = modifier
                .clip(RoundedCornerShape(16.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerHigh),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.FitnessCenter,
                contentDescription = contentDescription,
                tint = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
