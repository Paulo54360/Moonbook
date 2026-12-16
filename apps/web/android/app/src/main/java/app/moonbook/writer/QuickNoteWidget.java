package app.moonbook.writer;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

/** Widget « Note rapide » : un seul bouton qui ouvre l'app sur une note vide. Aucune logique métier (AD-2). */
public class QuickNoteWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("moonbook://note"), context, MainActivity.class);
        PendingIntent pending = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        for (int id : widgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.quick_note_widget);
            views.setOnClickPendingIntent(R.id.quick_note_button, pending);
            manager.updateAppWidget(id, views);
        }
    }
}
