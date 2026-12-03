import pathlib

manifest_path = pathlib.Path("android/app/src/main/AndroidManifest.xml")
xml = manifest_path.read_text(encoding="utf-8")

receiver = """        <receiver android:name=".DailyZikrWidgetProvider" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/daily_zikr_widget_info" />
        </receiver>
    </application>"""

if "DailyZikrWidgetProvider" not in xml:
    xml = xml.replace("    </application>", receiver)
    manifest_path.write_text(xml, encoding="utf-8")

gradle_path = pathlib.Path("android/app/build.gradle")
gradle = gradle_path.read_text(encoding="utf-8")
fix = """
configurations.all {
    resolutionStrategy {
        force 'org.jetbrains.kotlin:kotlin-stdlib:1.8.22'
        force 'org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.22'
        force 'org.jetbrains.kotlin:kotlin-stdlib-jdk7:1.8.22'
    }
}
"""
if "kotlin-stdlib:1.8.22" not in gradle:
    gradle_path.write_text(gradle + fix, encoding="utf-8")
