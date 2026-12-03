package com.tolichvannien.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

import java.util.Calendar;
import java.util.TimeZone;

/** Widget tờ lịch ngoài màn hình chính. Tính hoàn toàn trên máy, không cần mạng. */
public class TolichWidget extends AppWidgetProvider {

    static final String ACTION_MIDNIGHT = "com.tolichvannien.app.WIDGET_MIDNIGHT";
    static final TimeZone VN = TimeZone.getTimeZone("Asia/Ho_Chi_Minh");

    static final int INK = 0xFF1C3F94, GREEN = 0xFF0B7A4C, RED = 0xFFC8202C;

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = build(context);
        for (int id : ids) manager.updateAppWidget(id, views);
        scheduleMidnight(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String a = intent.getAction();
        if (ACTION_MIDNIGHT.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a)) {
            updateAll(context);
        }
    }

    @Override
    public void onDisabled(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(midnightIntent(context));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, TolichWidget.class));
        if (ids.length == 0) return;
        RemoteViews views = build(context);
        for (int id : ids) manager.updateAppWidget(id, views);
        scheduleMidnight(context);
    }

    static RemoteViews build(Context context) {
        Calendar c = Calendar.getInstance(VN);
        int d = c.get(Calendar.DAY_OF_MONTH), m = c.get(Calendar.MONTH) + 1, y = c.get(Calendar.YEAR);
        LunarCalc.Lunar L = LunarCalc.solar2lunar(d, m, y);
        int dow = LunarCalc.dayOfWeek(L.jd);
        String fest = LunarCalc.festival(d, m, L);
        boolean holiday = fest.length() > 0 && !fest.equals("Mùng 1") && !fest.equals("Rằm");
        int color = (dow == 0 || holiday) ? RED : (dow == 6 ? GREEN : INK);

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_tolich);
        v.setTextViewText(R.id.w_band, "Tháng " + m + ", " + y);
        v.setInt(R.id.w_band, "setBackgroundColor", color);
        v.setTextViewText(R.id.w_day, String.valueOf(d));
        v.setTextColor(R.id.w_day, color);
        v.setTextViewText(R.id.w_wd, LunarCalc.WD[dow]);
        v.setTextColor(R.id.w_wd, color);
        v.setTextViewText(R.id.w_lunar, L.d + " tháng " + LunarCalc.LM[L.m] + (L.leap ? " nhuận" : ""));
        v.setTextViewText(R.id.w_canchi, "Ngày " + LunarCalc.dayCanChi(L.jd) + ", năm " + LunarCalc.yearCanChi(L.y));
        if (fest.length() > 0) {
            v.setTextViewText(R.id.w_fest, fest);
            v.setViewVisibility(R.id.w_fest, View.VISIBLE);
        } else {
            v.setViewVisibility(R.id.w_fest, View.GONE);
        }

        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(context, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        return v;
    }

    static PendingIntent midnightIntent(Context context) {
        Intent i = new Intent(context, TolichWidget.class).setAction(ACTION_MIDNIGHT);
        return PendingIntent.getBroadcast(context, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Hẹn cập nhật lại ngay sau nửa đêm giờ Việt Nam. Không cần quyền báo thức chính xác. */
    static void scheduleMidnight(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar next = Calendar.getInstance(VN);
        next.add(Calendar.DAY_OF_MONTH, 1);
        next.set(Calendar.HOUR_OF_DAY, 0);
        next.set(Calendar.MINUTE, 0);
        next.set(Calendar.SECOND, 30);
        next.set(Calendar.MILLISECOND, 0);
        am.set(AlarmManager.RTC, next.getTimeInMillis(), midnightIntent(context));
    }
}
