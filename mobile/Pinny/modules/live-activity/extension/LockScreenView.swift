import SwiftUI
import WidgetKit

// Nomes PostScript do Nunito (os .ttf vão para dentro da extensão pelo plugin withLiveActivity).
// Se a fonte não carregar, o SwiftUI usa a fonte do sistema.
enum PinnyFont {
  static func medium(_ size: CGFloat) -> Font { .custom("Nunito-Medium", size: size) }
  static func bold(_ size: CGFloat) -> Font { .custom("Nunito-Bold", size: size) }
  static func extraBold(_ size: CGFloat) -> Font { .custom("Nunito-ExtraBold", size: size) }
}

// O tempo que falta, contado pelo próprio iOS, sem segundos: "19 min", "2 h e 15 min"; na ilha
// compacta (isCondensed), "2h 15min". Antes do iOS 18 não há contador nativo sem segundos: fica o
// numérico ("2:15:30"), que não depende de idioma.
@available(iOS 16.2, *)
struct RemainingTime: View {
  let dueAt: Date
  var isCondensed = false

  // Arredonda para cima, como quem olha o relógio: às 9:41 faltam 19 min para as 10:00.
  private static let roundUpSeconds: TimeInterval = 59
  private static let hour: TimeInterval = 3600
  private static let fullMinutes: TimeInterval = 59 * 60

  private var countdownEnd: Date { dueAt.addingTimeInterval(Self.roundUpSeconds) }

  // O contador nativo ocupa toda a largura que recebe, e pedir a largura ideal dele (fixedSize) dá
  // infinito e derruba a extensão. Por isso quem dá a largura é este texto comum, invisível; com
  // horas, ele reserva os 59 min, porque a largura não muda enquanto o contador anda.
  private var widthText: String {
    let left = max(countdownEnd.timeIntervalSinceNow, 0)
    let hours = (left / Self.hour).rounded(.down)
    guard #available(iOS 18.0, *) else { return hours > 0 ? "\(Int(hours)):00:00" : "00:00" }

    let reserved = hours > 0 ? hours * Self.hour + Self.fullMinutes : left
    let now = Date()
    return (now..<now.addingTimeInterval(reserved)).formatted(
      Date.ComponentsFormatStyle(
        style: isCondensed ? .condensedAbbreviated : .abbreviated,
        locale: Locale(identifier: "pt_BR"),
        fields: [.hour, .minute]))
  }

  var body: some View {
    Text(widthText)
      .hidden()
      .overlay(alignment: .leading) {
        counter
          .minimumScaleFactor(0.8)
      }
      .monospacedDigit()
      .lineLimit(1)
  }

  @ViewBuilder private var counter: some View {
    if #available(iOS 18.0, *) {
      // sizeDependent: o iOS abrevia ("19 minutos" vira "19 min") para caber na largura.
      Text(
        .currentDate,
        format: .offset(to: countdownEnd, allowedFields: [.hour, .minute], sign: .never)
          .locale(Locale(identifier: "pt_BR"))
      )
      .textVariant(.sizeDependent)
    } else {
      Text(timerInterval: min(Date(), dueAt)...dueAt, countsDown: true)
    }
  }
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
        RemainingTime(dueAt: state.dueAt)
      }
    }
    .font(PinnyFont.bold(13))
    .lineLimit(1)
    // A largura do conteúdo é sempre finita: quem a dá é o texto de medida do RemainingTime.
    .fixedSize()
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
        // Sem isto, o cartão reserva as 2 linhas, mas o texto encolhe para uma.
        .fixedSize(horizontal: false, vertical: true)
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
    .background(LiveActivityColors.surface)
  }
}
