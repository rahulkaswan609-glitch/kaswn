package com.rahulkhatabook.app.utils

import android.content.Context
import android.content.Intent
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import androidx.core.content.FileProvider
import com.rahulkhatabook.app.data.dao.CustomerBalanceRow
import com.rahulkhatabook.app.data.entity.TransactionEntity
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object ExportHelper {
    fun generatePdfStatement(
        context: Context,
        customer: CustomerBalanceRow,
        transactions: List<TransactionEntity>,
        businessName: String
    ): File {
        val doc = PdfDocument()
        val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create()
        val page = doc.startPage(pageInfo)
        val canvas = page.canvas
        val titlePaint = Paint().apply { textSize = 18f; isFakeBoldText = true }
        val bodyPaint = Paint().apply { textSize = 11f }

        var y = 48f
        canvas.drawText("$businessName — Rahul Khata Statement", 36f, y, titlePaint)
        y += 24f
        canvas.drawText("Customer: ${customer.name} (+91 ${customer.phone})", 36f, y, bodyPaint)
        y += 20f
        canvas.drawText(
            "Udhar: Rs. ${customer.totalUdhar} | Jama: Rs. ${customer.totalJama} | Net: Rs. ${customer.balance}",
            36f, y, bodyPaint
        )
        y += 28f

        val df = SimpleDateFormat("dd MMM yyyy hh:mm a", Locale.getDefault())
        transactions.take(30).forEach { tx ->
            canvas.drawText(
                "${df.format(Date(tx.timestamp))} | ${tx.type} | Rs. ${tx.amount} | ${tx.description}",
                36f, y, bodyPaint
            )
            y += 18f
        }

        doc.finishPage(page)
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "${customer.name.replace(" ", "_")}_Statement.pdf")
        FileOutputStream(file).use { doc.writeTo(it) }
        doc.close()
        return file
    }

    fun generateExcelCsv(
        context: Context,
        customers: List<CustomerBalanceRow>,
        transactions: List<TransactionEntity>
    ): File {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "Rahul_Khata_Report.csv")
        val custMap = customers.associateBy { it.id }
        val sb = StringBuilder("Date,Customer,Mobile,Type,Amount,Description\n")
        val df = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault())
        transactions.forEach { tx ->
            val c = custMap[tx.customerId]
            sb.append(""${df.format(Date(tx.timestamp))}","${c?.name ?: ""}","${c?.phone ?: ""}",${tx.type},${tx.amount},"${tx.description.replace(""", "'")}"\n")
        }
        file.writeText(sb.toString())
        return file
    }

    fun shareFile(context: Context, file: File, mimeType: String) {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, "Share via"))
    }
}
