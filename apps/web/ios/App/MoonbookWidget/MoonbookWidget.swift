import SwiftUI
import WidgetKit

/// Widget « Note rapide » : un seul bouton qui ouvre l'app sur une note vide (Story 6.3). Aucune logique métier (AD-2).
struct QuickNoteEntry: TimelineEntry {
    let date: Date
}

struct QuickNoteProvider: TimelineProvider {
    func placeholder(in context: Context) -> QuickNoteEntry { QuickNoteEntry(date: .now) }
    func getSnapshot(in context: Context, completion: @escaping (QuickNoteEntry) -> Void) { completion(QuickNoteEntry(date: .now)) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<QuickNoteEntry>) -> Void) {
        completion(Timeline(entries: [QuickNoteEntry(date: .now)], policy: .never))
    }
}

private let surface = Color(red: 0x17 / 255, green: 0x12 / 255, blue: 0x10 / 255)
private let accent = Color(red: 0xD9 / 255, green: 0x97 / 255, blue: 0x5B / 255)
private let onAccent = Color(red: 0x1A / 255, green: 0x12 / 255, blue: 0x0C / 255)

struct QuickNoteView: View {
    var body: some View {
        Text(String(localized: "Note rapide"))
            .font(.system(size: 15, weight: .regular))
            .tracking(2)
            .textCase(.uppercase)
            .foregroundStyle(onAccent)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(accent)
            .widgetURL(URL(string: "moonbook://note"))
            .containerBackground(surface, for: .widget)
    }
}

@main
struct MoonbookWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "MoonbookQuickNote", provider: QuickNoteProvider()) { _ in QuickNoteView() }
            .configurationDisplayName("Moonbook")
            .description(String(localized: "Note rapide"))
            .supportedFamilies([.systemSmall, .accessoryRectangular])
    }
}
