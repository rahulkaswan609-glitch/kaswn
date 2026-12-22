-keepattributes *Annotation*
-keepclassmembers class * {
    @androidx.room.* <methods>;
}
-keep class com.rahulkhatabook.app.data.entity.** { *; }
