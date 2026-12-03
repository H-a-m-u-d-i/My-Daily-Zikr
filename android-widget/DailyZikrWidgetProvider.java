package com.dailyzikr.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class DailyZikrWidgetProvider extends AppWidgetProvider {

    private static final String ACTION_NEXT_ZIKR = "com.dailyzikr.app.ACTION_NEXT_ZIKR";
    private static final String PREFS_NAME = "DailyZikrWidgetPrefs";
    private static final String KEY_INDEX = "zikr_index";

    private static final String[][] AZKAR = {
        {
            "After Finishing a Meal",
            "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
            "All praise is due to Allah who has fed me this and provided it for me without any might or power on my part.",
            "Sunan Abi Dawud 4023"
        },
        {
            "Upon Receiving Pleasant News",
            "الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ",
            "All praise is due to Allah by whose favor all good things are perfected.",
            "Sunan Ibn Majah 3803"
        },
        {
            "Morning & Evening Protection",
            "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
            "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm.",
            "Sunan Abi Dawud 5088"
        },
        {
            "When Leaving Home",
            "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
            "In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.",
            "Sunan Abi Dawud 5095"
        },
        {
            "Before Going to Sleep",
            "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
            "In Your name, O Allah, I die and I live.",
            "Sahih al-Bukhari 6324"
        },
        {
            "SubhanAllahi wa bihamdihi",
            "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
            "Glory be to Allah and praise Him.",
            "Sahih al-Bukhari 6405"
        }
    };

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_NEXT_ZIKR.equals(intent.getAction())) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            int nextIndex = (prefs.getInt(KEY_INDEX, 0) + 1) % AZKAR.length;
            prefs.edit().putInt(KEY_INDEX, nextIndex).apply();

            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName thisWidget = new ComponentName(context, DailyZikrWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(thisWidget);
            onUpdate(context, manager, ids);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        int index = prefs.getInt(KEY_INDEX, 0) % AZKAR.length;
        String[] zikr = AZKAR[index];

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.daily_zikr_widget);
        views.setTextViewText(R.id.widget_title, zikr[0]);
        views.setTextViewText(R.id.widget_arabic, zikr[1]);
        views.setTextViewText(R.id.widget_translation, zikr[2]);
        views.setTextViewText(R.id.widget_source, zikr[3]);

        // Tap widget body to open the app
        Intent openIntent = new Intent(context, MainActivity.class);
        PendingIntent openPending = PendingIntent.getActivity(
            context, 0, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        // Tap "Next" button to cycle zikr right on the home screen
        Intent nextIntent = new Intent(context, DailyZikrWidgetProvider.class);
        nextIntent.setAction(ACTION_NEXT_ZIKR);
        PendingIntent nextPending = PendingIntent.getBroadcast(
            context, 1, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_next_btn, nextPending);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
