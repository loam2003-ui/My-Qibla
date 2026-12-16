package com.loam2003.nooralqibla;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(NoorDevice.class);
        super.onCreate(state);
    }
}
