package com.example.ui.safehaven

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

private val topics = listOf(
    "Getting started" to "Swipe or use Next to explore the app. Close returns to setup or Safe Haven. Quick exit leaves the guide and returns to the everyday screen.",
    "Setup" to "Review the permissions and add trusted contacts who have agreed to help. Verify their numbers and check your saved details.",
    "Safety plan" to "Review essential items and nearby support before you need them. Confirm centre details and travel arrangements independently.",
    "Vault" to "Unlock your records in private. Use fictional information during practice. Exported documents can remain visible outside the app.",
    "Emergency alerts" to "Avoid live SOS triggers during practice. Delivery depends on permissions, coverage and service availability. A queued alert cannot confirm receipt.",
    "South African helplines" to "If safe, call 112 from a mobile or 10111 for police. The GBV Command Centre number is 0800 428 428."
)

@Composable
internal fun UmkGuide(onExit: () -> Unit) {
    var open by remember { mutableStateOf(false) }
    OutlinedButton(onClick = { open = true }, modifier = Modifier.fillMaxWidth()) {
        Text("How to use Umkhuseli")
    }
    if (!open) return

    val pager = rememberPagerState(pageCount = { topics.size })
    val scope = rememberCoroutineScope()
    AlertDialog(
        onDismissRequest = onExit,
        title = { Text("Guide · ${pager.currentPage + 1} of ${topics.size}") },
        text = {
            Column {
                HorizontalPager(state = pager, modifier = Modifier.weight(1f, fill = false)) { page ->
                    val (title, body) = topics[page]
                    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState())) {
                        Text(title, style = MaterialTheme.typography.titleMedium)
                        Spacer(Modifier.height(8.dp))
                        Text(body)
                    }
                }
                Row {
                    TextButton(enabled = pager.currentPage > 0, onClick = {
                        scope.launch { pager.animateScrollToPage((pager.currentPage - 1).coerceAtLeast(0)) }
                    }) { Text("Back") }
                    TextButton(onClick = {
                        scope.launch { pager.animateScrollToPage((pager.currentPage + 1) % topics.size) }
                    }) { Text(if (pager.currentPage == topics.lastIndex) "Replay" else "Next") }
                }
            }
        },
        confirmButton = { TextButton(onClick = { open = false }) { Text("Close") } },
        dismissButton = { TextButton(onClick = onExit) { Text("Quick exit") } }
    )
}
