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

# Generate a clean, minimal 512x512 app icon (dark slate + soft blue crescent & book)
try:
    from PIL import Image, ImageDraw
    for density, size in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
        img = Image.new("RGBA", (size, size), (15, 23, 42, 255))
        draw = ImageDraw.Draw(img)
        # Subtle outer ring
        pad = max(2, size // 10)
        draw.ellipse([pad, pad, size - pad, size - pad], outline=(96, 165, 250, 220), width=max(2, size // 24))
        # Minimalist crescent
        c_pad = size // 4
        draw.ellipse([c_pad, c_pad, size - c_pad, size - c_pad], fill=(96, 165, 250, 255))
        offset = size // 10
        draw.ellipse([c_pad + offset, c_pad - offset // 2, size - c_pad + offset, size - c_pad - offset // 2], fill=(15, 23, 42, 255))
        out_dir = pathlib.Path(f"android/app/src/main/res/mipmap-{density}")
        out_dir.mkdir(parents=True, exist_ok=True)
        img.save(out_dir / "ic_launcher.png")
        img.save(out_dir / "ic_launcher_round.png")
except Exception as e:
    print("Icon generation skipped:", e)
