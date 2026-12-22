package com.rahulkhatabook.app

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.biometric.BiometricPrompt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.rahulkhatabook.app.data.database.KhataDatabase
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import com.rahulkhatabook.app.data.preferences.SecurityPreferences
import com.rahulkhatabook.app.ui.theme.RahulKhataTheme
import com.rahulkhatabook.app.utils.BackupManager
import com.rahulkhatabook.app.utils.WhatsAppHelper
import kotlinx.coroutines.launch

class MainActivity : FragmentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val db = KhataDatabase.getInstance(this)
        val dao = db.khataDao()
        val prefs = SecurityPreferences(this)

        setContent {
            var darkTheme by remember { mutableStateOf(prefs.darkMode) }
            var hindi by remember { mutableStateOf(prefs.language == "hi") }
            var unlocked by remember { mutableStateOf(prefs.pinHash == null) }
            var pinAttempt by remember { mutableStateOf("") }
            var pinError by remember { mutableStateOf(false) }

            val customers by dao.observeCustomerBalances().collectAsState(initial = emptyList())
            val scope = rememberCoroutineScope()
            var showAddCustomer by remember { mutableStateOf(false) }

            RahulKhataTheme(darkTheme = darkTheme) {
                if (!unlocked) {
                    Surface(modifier = Modifier.fillMaxSize()) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(Icons.Default.Lock, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Spacer(Modifier.height(12.dp))
                            Text(
                                if (hindi) "राहुल खाता बुक लॉक है" else "Rahul Khata Book Locked",
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(Modifier.height(12.dp))
                            OutlinedTextField(
                                value = pinAttempt,
                                onValueChange = { pinAttempt = it.take(4) },
                                label = { Text(if (hindi) "4-अंक का पिन" else "4-Digit PIN") }
                            )
                            if (pinError) {
                                Text(if (hindi) "गलत पिन" else "Incorrect PIN", color = Color.Red)
                            }
                            Spacer(Modifier.height(12.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(onClick = {
                                    if (prefs.verifyPin(pinAttempt)) unlocked = true else pinError = true
                                }) {
                                    Text(if (hindi) "खोलें" else "Unlock")
                                }
                                if (prefs.biometricEnabled) {
                                    OutlinedButton(onClick = {
                                        val prompt = BiometricPrompt(
                                            this@MainActivity,
                                            ContextCompat.getMainExecutor(this@MainActivity),
                                            object : BiometricPrompt.AuthenticationCallback() {
                                                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                                                    unlocked = true
                                                }
                                            }
                                        )
                                        prompt.authenticate(
                                            BiometricPrompt.PromptInfo.Builder()
                                                .setTitle("Unlock Rahul Khata Book")
                                                .setNegativeButtonText("Use PIN")
                                                .build()
                                        )
                                    }) {
                                        Text(if (hindi) "फिंगरप्रिंट" else "Fingerprint")
                                    }
                                }
                            }
                        }
                    }
                } else {
                    val totalUdhar = customers.sumOf { it.totalUdhar }
                    val totalJama = customers.sumOf { it.totalJama }
                    val pending = totalUdhar - totalJama

                    Scaffold(
                        topBar = {
                            @OptIn(ExperimentalMaterial3Api::class)
                            TopAppBar(
                                title = { Text(if (hindi) "राहुल खाता बुक" else "Rahul Khata Book") },
                                actions = {
                                    TextButton(onClick = {
                                        hindi = !hindi
                                        prefs.language = if (hindi) "hi" else "en"
                                    }) {
                                        Text(if (hindi) "EN" else "हिंदी")
                                    }
                                    TextButton(onClick = {
                                        darkTheme = !darkTheme
                                        prefs.darkMode = darkTheme
                                    }) {
                                        Text(if (darkTheme) "Light" else "Dark")
                                    }
                                }
                            )
                        },
                        floatingActionButton = {
                            FloatingActionButton(onClick = { showAddCustomer = true }) {
                                Icon(Icons.Default.Add, contentDescription = "Add Customer")
                            }
                        }
                    ) { padding ->
                        Column(
                            modifier = Modifier
                                .padding(padding)
                                .padding(16.dp)
                                .fillMaxSize()
                        ) {
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        if (hindi) "कुल बाकी: ${WhatsAppHelper.formatInr(pending)}"
                                        else "Pending Balance: ${WhatsAppHelper.formatInr(pending)}",
                                        style = MaterialTheme.typography.titleLarge,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        if (hindi) "कुल उधार: ${WhatsAppHelper.formatInr(totalUdhar)} · कुल जमा: ${WhatsAppHelper.formatInr(totalJama)}"
                                        else "Total Udhar: ${WhatsAppHelper.formatInr(totalUdhar)} · Total Jama: ${WhatsAppHelper.formatInr(totalJama)}"
                                    )
                                }
                            }
                            Spacer(Modifier.height(16.dp))
                            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(customers, key = { it.id }) { cust ->
                                    ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(14.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Column {
                                                Text(cust.name, fontWeight = FontWeight.SemiBold)
                                                Text("+91 ${cust.phone}", style = MaterialTheme.typography.bodySmall)
                                            }
                                            Column {
                                                Text(
                                                    WhatsAppHelper.formatInr(kotlin.math.abs(cust.balance)),
                                                    fontWeight = FontWeight.Bold,
                                                    color = if (cust.balance > 0) Color(0xFFB91C1C) else MaterialTheme.colorScheme.primary
                                                )
                                                TextButton(onClick = {
                                                    val msg = WhatsAppHelper.buildReminder(cust.name, cust.balance, prefs.businessName, hindi)
                                                    WhatsAppHelper.openWhatsApp(this@MainActivity, cust.phone, msg)
                                                }) {
                                                    Text("WhatsApp")
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        if (showAddCustomer) {
                            var name by remember { mutableStateOf("") }
                            var phone by remember { mutableStateOf("") }
                            var address by remember { mutableStateOf("") }
                            AlertDialog(
                                onDismissRequest = { showAddCustomer = false },
                                title = { Text(if (hindi) "नया ग्राहक जोड़ें" else "Add Customer") },
                                text = {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Name") })
                                        OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Mobile") })
                                        OutlinedTextField(value = address, onValueChange = { address = it }, label = { Text("Address") })
                                    }
                                },
                                confirmButton = {
                                    Button(onClick = {
                                        if (name.isNotBlank() && phone.length >= 10) {
                                            scope.launch {
                                                dao.insertCustomer(CustomerEntity(name = name.trim(), phone = phone.trim(), address = address.trim()))
                                                if (prefs.autoBackupEnabled) {
                                                    BackupManager.createLocalAutoBackup(this@MainActivity, dao)
                                                }
                                            }
                                            showAddCustomer = false
                                        }
                                    }) { Text("Save") }
                                },
                                dismissButton = {
                                    TextButton(onClick = { showAddCustomer = false }) { Text("Cancel") }
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}
