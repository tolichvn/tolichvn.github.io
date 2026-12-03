package com.tolichvannien.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

/** Bản debug: vẽ widget ở hai cỡ để chụp màn hình kiểm tra. */
public class WidgetPreviewActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER);
        col.setBackgroundColor(Color.rgb(60, 80, 110));
        int[][] sizes = {{160, 170}, {120, 125}};
        for (int[] s : sizes) {
            FrameLayout box = new FrameLayout(this);
            View v = TolichWidget.build(this).apply(this, box);
            box.addView(v);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(s[0]), dp(s[1]));
            lp.setMargins(0, dp(16), 0, dp(16));
            col.addView(box, lp);
        }
        setContentView(col);
    }

    int dp(int v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }
}
