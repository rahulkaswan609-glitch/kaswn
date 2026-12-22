package com.rahulkhatabook.app.utils

import android.content.Context
import com.rahulkhatabook.app.data.dao.KhataDao
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

object BackupManager {
    suspend fun createLocalAutoBackup(context: Context, dao: KhataDao): File {
        val customers = dao.getAllCustomersOnce()
        val transactions = dao.getAllTransactionsOnce()

        val root = JSONObject().apply {
            put("app", "Rahul Khata Book")
            put("exportedAt", System.currentTimeMillis())
            put("customers", JSONArray().apply {
                customers.forEach { c ->
                    put(JSONObject().apply {
                        put("id", c.id)
                        put("name", c.name)
                        put("phone", c.phone)
                        put("address", c.address)
                        put("createdAt", c.createdAt)
                    })
                }
            })
            put("transactions", JSONArray().apply {
                transactions.forEach { t ->
                    put(JSONObject().apply {
                        put("id", t.id)
                        put("customerId", t.customerId)
                        put("type", t.type)
                        put("amount", t.amount)
                        put("description", t.description)
                        put("timestamp", t.timestamp)
                    })
                }
            })
        }

        val dir = File(context.filesDir, "backups").apply { mkdirs() }
        val file = File(dir, "rahul_khata_auto_backup.json")
        file.writeText(root.toString(2))
        return file
    }

    suspend fun restoreFromJson(jsonText: String, dao: KhataDao) {
        val root = JSONObject(jsonText)
        val custArray = root.getJSONArray("customers")
        val txArray = root.getJSONArray("transactions")

        dao.clearAllTransactions()
        dao.clearAllCustomers()

        val idMap = mutableMapOf<Long, Long>()
        for (i in 0 until custArray.length()) {
            val obj = custArray.getJSONObject(i)
            val oldId = obj.getLong("id")
            val newId = dao.insertCustomer(
                CustomerEntity(
                    name = obj.getString("name"),
                    phone = obj.getString("phone"),
                    address = obj.optString("address", ""),
                    createdAt = obj.optLong("createdAt", System.currentTimeMillis())
                )
            )
            idMap[oldId] = newId
        }

        for (i in 0 until txArray.length()) {
            val obj = txArray.getJSONObject(i)
            val mappedCustomerId = idMap[obj.getLong("customerId")] ?: continue
            dao.insertTransaction(
                TransactionEntity(
                    customerId = mappedCustomerId,
                    type = obj.getString("type"),
                    amount = obj.getDouble("amount"),
                    description = obj.optString("description", ""),
                    timestamp = obj.optLong("timestamp", System.currentTimeMillis())
                )
            )
        }
    }
}
