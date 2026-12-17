package com.loam2003.nooralqibla;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.*;

public class PrayerWidget extends AppWidgetProvider {
    private static final String REFRESH = "com.loam2003.nooralqibla.NEXT";
    @Override public void onReceive(Context context, Intent intent) {
        if (REFRESH.equals(intent.getAction())) refresh(context);
        else super.onReceive(context, intent);
    }
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        AppWidgetManager manager = AppWidgetManager.getInstance(c);
        ComponentName component = new ComponentName(c, PrayerWidget.class);
        if (manager.getAppWidgetIds(component).length == 0) return;
        RemoteViews views = new RemoteViews(c.getPackageName(), R.layout.prayer_widget);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        views.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(c, 0,
            new Intent(c, MainActivity.class), flags));
        long now = System.currentTimeMillis(), at = 0;
        String title = "افتح نور القبلة لتحديث المواقيت";
        try {
            JSONArray days = new JSONArray(c.getSharedPreferences("widget",0).getString("times","[]"));
            for (int i=0; i<days.length(); i++) {
                JSONObject row = days.getJSONObject(i);
                if (row.getLong("at") <= now) continue;
                at = row.getLong("at");
                title = row.getString("title");
                break;
            }
        } catch (JSONException ignored) { at = 0; }
        views.setTextViewText(R.id.widget_name, title);
        views.setViewVisibility(R.id.widget_timer, at>now ? View.VISIBLE : View.GONE);
        if (at>now) {
            views.setChronometerCountDown(R.id.widget_timer,true);
            views.setChronometer(R.id.widget_timer,SystemClock.elapsedRealtime()+at-now,null,true);
            AlarmManager alarms = (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
            alarms.setAndAllowWhileIdle(AlarmManager.RTC,at,PendingIntent.getBroadcast(c,0,
                new Intent(c, PrayerWidget.class).setAction(REFRESH),flags));
        }
        manager.updateAppWidget(component,views);
    }
}
