package com.loam2003.nooralqibla;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.hardware.*;
import android.util.Base64;
import android.view.Surface;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

@CapacitorPlugin(name = "NoorDevice")
public class NoorDevice extends Plugin implements SensorEventListener {
    private SensorManager manager;
    private Sensor vector;
    private boolean enabled;
    private long last;
    private final float[] matrix = new float[9];
    private final float[] rotated = new float[9];
    private final float[] angles = new float[3];

    @PluginMethod public void updateWidget(PluginCall call) {
        JSArray times = call.getArray("times");
        if (times == null) { call.reject("Missing times"); return; }
        Context c = getContext();
        c.getSharedPreferences("widget",0).edit().putString("times",times.toString()).apply();
        PrayerWidget.refresh(c);
        call.resolve();
    }
    @Override public void load() {
        android.app.NotificationManager nm = getContext().getSystemService(android.app.NotificationManager.class);
        for (String mode : new String[]{"short","silent","vibrate"}) {
            boolean vibrate = mode.equals("vibrate");
            android.app.NotificationChannel channel = new android.app.NotificationChannel("noor_"+mode,
                vibrate ? "اهتزاز" : mode.equals("silent") ? "صامت" : "تنبيه قصير",
                android.app.NotificationManager.IMPORTANCE_DEFAULT);
            if (!mode.equals("short")) channel.setSound(null,null);
            channel.enableVibration(vibrate);
            channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PRIVATE);
            nm.createNotificationChannel(channel);
        }
        manager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        vector = manager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
    }

    @PluginMethod public void startHeading(PluginCall call) {
        if (vector == null) {
            call.reject("No rotation sensor");
            return;
        }
        enabled = manager.registerListener(this, vector, SensorManager.SENSOR_DELAY_UI);
        if (enabled) call.resolve();
        else call.reject("Sensor unavailable");
    }

    @Override protected void handleOnPause() { manager.unregisterListener(this); }
    @Override protected void handleOnResume() {
        if (enabled) manager.registerListener(this, vector, SensorManager.SENSOR_DELAY_UI);
    }
    @Override protected void handleOnDestroy() { manager.unregisterListener(this); }
    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override public void onSensorChanged(SensorEvent event) {
        if (event.timestamp - last < 60000000L) return;
        last = event.timestamp;
        SensorManager.getRotationMatrixFromVector(matrix, event.values);
        int x = SensorManager.AXIS_X, y = SensorManager.AXIS_Y;
        switch (getActivity().getWindowManager().getDefaultDisplay().getRotation()) {
            case Surface.ROTATION_90: x = SensorManager.AXIS_Y; y = SensorManager.AXIS_MINUS_X; break;
            case Surface.ROTATION_180: x = SensorManager.AXIS_MINUS_X; y = SensorManager.AXIS_MINUS_Y; break;
            case Surface.ROTATION_270: x = SensorManager.AXIS_MINUS_Y; y = SensorManager.AXIS_X; break;
        }
        SensorManager.remapCoordinateSystem(matrix, x, y, rotated);
        SensorManager.getOrientation(rotated, angles);
        // With the phone upright use the rear camera axis instead of the top edge.
        double azimuth = Math.abs(angles[1]) > Math.PI / 3
            ? Math.atan2(-rotated[2], -rotated[5]) : angles[0];
        JSObject sample = new JSObject();
        sample.put("degrees", (Math.toDegrees(azimuth) + 360) % 360);
        sample.put("accuracy", event.accuracy);
        notifyListeners("heading", sample);
    }

    @PluginMethod public void exportBackup(PluginCall call) {
        Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/octet-stream")
            .putExtra(Intent.EXTRA_TITLE, call.getString("filename", "noor.noor"));
        startActivityForResult(call, picker, "saveBackup");
    }

    @ActivityCallback
    private void saveBackup(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("Cancelled");
            return;
        }
        getBridge().execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (out == null) throw new java.io.IOException();
                out.write(Base64.decode(call.getString("payload", ""), Base64.DEFAULT));
            } catch (Exception error) {
                call.reject("Write failed");
                return;
            }
            call.resolve();
        });
    }
}
