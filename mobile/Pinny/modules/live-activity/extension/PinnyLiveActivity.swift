import ActivityKit
import SwiftUI
import WidgetKit

@main
struct PinnyLiveActivityBundle: WidgetBundle {
  var body: some Widget {
    if #available(iOS 16.2, *) {
      PinnyLiveActivity()
    }
  }
}

// Ícone do Pinny (camadas) na ilha dinâmica.
private struct PinnyMark: View {
  let appName: String

  var body: some View {
    Image(systemName: "square.3.layers.3d")
      .foregroundColor(LiveActivityColors.primary)
      .accessibilityLabel(appName)
  }
}

@available(iOS 16.2, *)
struct PinnyLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: PinnyActivityAttributes.self) { context in
      LockScreenView(state: context.state, isStale: context.isStale)
        .activitySystemActionForegroundColor(LiveActivityColors.primary)
        // Tocar abre o cartão (rota /card/[cardId] do app).
        .widgetURL(Self.url(for: context.attributes.cardId))
    } dynamicIsland: { context in
      DynamicIsland {
        // Aberta: título e prazo.
        DynamicIslandExpandedRegion(.leading) {
          PinnyMark(appName: context.state.appName)
        }
        DynamicIslandExpandedRegion(.trailing) {
          DeadlinePill(
            state: context.state,
            isOverdue: context.isStale || context.state.dueAt <= Date()
          )
          // Ao lado da câmera quase não há espaço: sem caber, a pílula desce em vez de quebrar.
          .dynamicIsland(verticalPlacement: .belowIfTooWide)
        }
        DynamicIslandExpandedRegion(.bottom) {
          VStack(alignment: .leading, spacing: 2) {
            Text(context.state.title)
              .font(PinnyFont.extraBold(17))
              .lineLimit(2)
            Text(context.state.subtitle)
              .font(PinnyFont.medium(13))
              .foregroundColor(.secondary)
              .lineLimit(1)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          // Longe do canto arredondado, que corta a última linha.
          .padding(.horizontal, 6)
        }
      } compactLeading: {
        PinnyMark(appName: context.state.appName)
      } compactTrailing: {
        // O tempo que falta, contado pelo iOS; vencido, um aviso.
        if context.isStale || context.state.dueAt <= Date() {
          Image(systemName: "exclamationmark.circle")
            .foregroundColor(LiveActivityColors.peach)
            .accessibilityLabel(context.state.overdueLabel)
        } else {
          RemainingTime(dueAt: context.state.dueAt, isCondensed: true)
            .font(PinnyFont.bold(13))
        }
      } minimal: {
        PinnyMark(appName: context.state.appName)
      }
      .widgetURL(Self.url(for: context.attributes.cardId))
    }
  }

  private static func url(for cardId: String) -> URL? {
    URL(string: "pinny://card/\(cardId)")
  }
}
