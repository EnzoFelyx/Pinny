import SwiftUI
import WidgetKit

// Nomes PostScript do Nunito (os .ttf vão para dentro da extensão pelo plugin withLiveActivity).
// Se a fonte não carregar, o SwiftUI usa a fonte do sistema.
enum PinnyFont {
  static func medium(_ size: CGFloat) -> Font { .custom("Nunito-Medium", size: size) }
  static func bold(_ size: CGFloat) -> Font { .custom("Nunito-Bold", size: size) }
  static func extraBold(_ size: CGFloat) -> Font { .custom("Nunito-ExtraBold", size: size) }
}

// Pílula "Faltam 19 min" (relógio e o tempo que falta, contado pelo próprio SwiftUI) ou, passado
// o prazo, "Atrasado".
@available(iOS 16.2, *)
struct DeadlinePill: View {
  let state: PinnyActivityAttributes.ContentState
  let isOverdue: Bool

  var body: some View {
    HStack(spacing: 4) {
      Image(systemName: isOverdue ? "exclamationmark.circle" : "clock")
        .font(.system(size: 12, weight: .bold))
      if isOverdue {
        Text(state.overdueLabel)
      } else {
        Text(state.remainingLabel)
        Text(state.dueAt, style: .relative)
          .fixedSize()
      }
    }
    .font(PinnyFont.bold(13))
    .foregroundColor(LiveActivityColors.textPrimary)
    .padding(.horizontal, 10)
    .padding(.vertical, 5)
    .background(Capsule().fill(isOverdue ? LiveActivityColors.peach : LiveActivityColors.butter))
    .accessibilityElement(children: .combine)
  }
}

// Barra do checklist: primary sobre border.
struct ChecklistBar: View {
  let done: Int
  let total: Int

  var body: some View {
    GeometryReader { proxy in
      ZStack(alignment: .leading) {
        Capsule().fill(LiveActivityColors.border)
        Capsule()
          .fill(LiveActivityColors.primary)
          .frame(width: proxy.size.width * CGFloat(min(done, total)) / CGFloat(max(total, 1)))
      }
    }
    .frame(height: 6)
    .accessibilityHidden(true)
  }
}

// A Live Activity da tela bloqueada (Figma "Atividade ao vivo · Tela bloqueada").
@available(iOS 16.2, *)
struct LockScreenView: View {
  let state: PinnyActivityAttributes.ContentState
  // Passado o prazo, o iOS marca a Live Activity como "velha" (staleDate = prazo).
  let isStale: Bool

  private var isOverdue: Bool { isStale || state.dueAt <= Date() }
  private var hasChecklist: Bool { state.checklistTotal > 0 }

  var body: some View {
    VStack(alignment: .leading, spacing: 8) {
      HStack {
        Label(state.appName, systemImage: "square.3.layers.3d")
          .font(PinnyFont.bold(15))
          .foregroundColor(LiveActivityColors.primary)
        Spacer(minLength: 8)
        DeadlinePill(state: state, isOverdue: isOverdue)
      }
      Text(state.title)
        .font(PinnyFont.extraBold(19))
        .foregroundColor(LiveActivityColors.textPrimary)
        .lineLimit(2)
        .truncationMode(.tail)
      HStack {
        Text(state.subtitle)
          .font(PinnyFont.medium(14))
          .foregroundColor(LiveActivityColors.textSecondary)
          .lineLimit(1)
        Spacer(minLength: 8)
        if hasChecklist {
          Text(state.checklistLabel)
            .font(PinnyFont.extraBold(14))
            .foregroundColor(LiveActivityColors.primary)
        }
      }
      if hasChecklist {
        ChecklistBar(done: state.checklistDone, total: state.checklistTotal)
      }
    }
    .padding(16)
  }
}
