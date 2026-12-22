package com.rahulkhatabook.app.data.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.rahulkhatabook.app.data.dao.KhataDao
import com.rahulkhatabook.app.data.entity.CustomerEntity
import com.rahulkhatabook.app.data.entity.TransactionEntity

@Database(
    entities = [CustomerEntity::class, TransactionEntity::class],
    version = 1,
    exportSchema = false
)
abstract class KhataDatabase : RoomDatabase() {
    abstract fun khataDao(): KhataDao

    companion object {
        @Volatile
        private var INSTANCE: KhataDatabase? = null

        fun getInstance(context: Context): KhataDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    KhataDatabase::class.java,
                    "rahul_khata_book.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
