package com.rahulkhatabook.app.data.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity
import kotlinx.coroutines.flow.Flow

data class CustomerBalanceRow(
    val id: Long,
    val name: String,
    val phone: String,
    val address: String,
    val totalUdhar: Double,
    val totalJama: Double,
    val txCount: Int
) {
    val balance: Double get() = totalUdhar - totalJama
}

@Dao
interface KhataDao {
    @Query("""
        SELECT c.id, c.name, c.phone, c.address,
               COALESCE(SUM(CASE WHEN t.type = 'UDHAR' THEN t.amount ELSE 0 END), 0.0) AS totalUdhar,
               COALESCE(SUM(CASE WHEN t.type = 'JAMA' THEN t.amount ELSE 0 END), 0.0) AS totalJama,
               COUNT(t.id) AS txCount
        FROM customers c
        LEFT JOIN transactions t ON c.id = t.customerId
        GROUP BY c.id
        ORDER BY c.updatedAt DESC
    """)
    fun observeCustomerBalances(): Flow<List<CustomerBalanceRow>>

    @Query("SELECT * FROM customers ORDER BY name ASC")
    suspend fun getAllCustomersOnce(): List<CustomerEntity>

    @Query("SELECT * FROM transactions ORDER BY timestamp DESC")
    fun observeAllTransactions(): Flow<List<TransactionEntity>>

    @Query("SELECT * FROM transactions ORDER BY timestamp DESC")
    suspend fun getAllTransactionsOnce(): List<TransactionEntity>

    @Query("SELECT * FROM transactions WHERE customerId = :customerId ORDER BY timestamp ASC")
    fun observeCustomerLedger(customerId: Long): Flow<List<TransactionEntity>>

    @Query("SELECT * FROM transactions WHERE timestamp BETWEEN :startMillis AND :endMillis ORDER BY timestamp DESC")
    fun observeTransactionsInRange(startMillis: Long, endMillis: Long): Flow<List<TransactionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: CustomerEntity): Long

    @Update
    suspend fun updateCustomer(customer: CustomerEntity)

    @Delete
    suspend fun deleteCustomer(customer: CustomerEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransaction(tx: TransactionEntity): Long

    @Update
    suspend fun updateTransaction(tx: TransactionEntity)

    @Delete
    suspend fun deleteTransaction(tx: TransactionEntity)

    @Query("DELETE FROM transactions")
    suspend fun clearAllTransactions()

    @Query("DELETE FROM customers")
    suspend fun clearAllCustomers()
}
