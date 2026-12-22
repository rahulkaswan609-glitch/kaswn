package com.rahulkhatabook.app.utils

import android.content.Context
import android.content.Intent
import android.net.Uri
import java.net.URLEncoder
import java.text.NumberFormat
import java.util.Locale

object WhatsAppHelper {
    fun formatInr(amount: Double): String {
        val fmt = NumberFormat.getNumberInstance(Locale("en", "IN"))
        return "₹" + fmt.format(amount)
    }

    fun buildReminder(
        customerName: String,
        balance: Double,
        businessName: String,
        hindi: Boolean
    ): String {
        val amt = formatInr(kotlin.math.abs(balance))
        return if (hindi) {
            "नमस्ते $customerName जी,\n\n*$businessName* की ओर से निवेदन है कि आपके खाते में *$amt* बकाया (उधार) है। कृपया समय पर भुगतान करें। धन्यवाद!"
        } else {
            "Hello $customerName,\n\nGentle payment reminder from *$businessName*. Your pending balance is *$amt*. Kindly settle at your convenience. Thank you!"
        }
    }

    fun openWhatsApp(context: Context, phone: String, message: String) {
        val clean = phone.filter { it.isDigit() }
        val intl = if (clean.length == 10) "91$clean" else clean
        val encoded = URLEncoder.encode(message, "UTF-8")
        val uri = Uri.parse("https://wa.me/$intl?text=$encoded")
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }
}
