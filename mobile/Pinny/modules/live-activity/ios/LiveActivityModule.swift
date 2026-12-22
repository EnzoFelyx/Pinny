import ActivityKit
import ExpoModulesCore

// O que o JavaScript manda (o mesmo formato de modules/live-activity/index.ts).
struct LiveActivityPayload: Record {
  @Field var cardId: String = ""
  @Field var appName: String = ""
  @Field var title: String = ""
  @Field var subtitle: String = ""
  @Field var dueAtMs: Double = 0
  @Field var checklistDone: Int = 0
  @Field var checklistTotal: Int = 0
  @Field var checklistLabel: String = ""
  @Field var remainingLabel: String = ""
  @Field var overdueLabel: String = ""
}

// Inicia, atualiza e encerra a Live Activity do cartão com prazo próximo. Sem servidor nem push:
// só o app aberto (primeiro plano) consegue iniciar uma Live Activity, então ela depende de o app
// ter sido aberto antes do prazo.
public class LiveActivityModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LiveActivity")

    AsyncFunction("isAvailableAsync") { () -> Bool in
      guard #available(iOS 16.2, *) else { return false }
      return ActivityAuthorizationInfo().areActivitiesEnabled
    }

    AsyncFunction("listCardIdsAsync") { () -> [String] in
      guard #available(iOS 16.2, *) else { return [] }
      return Activity<PinnyActivityAttributes>.activities.map { $0.attributes.cardId }
    }

    AsyncFunction("startAsync") { (payload: LiveActivityPayload) async throws in
      guard #available(iOS 16.2, *) else { return }
      let attributes = PinnyActivityAttributes(cardId: payload.cardId)
      _ = try Activity.request(
        attributes: attributes,
        content: LiveActivityModule.content(for: payload),
        pushType: nil
      )
    }

    AsyncFunction("updateAsync") { (payload: LiveActivityPayload) async in
      guard #available(iOS 16.2, *) else { return }
      for activity in Activity<PinnyActivityAttributes>.activities
      where activity.attributes.cardId == payload.cardId {
        await activity.update(LiveActivityModule.content(for: payload))
      }
    }

    AsyncFunction("endAllAsync") { () async in
      guard #available(iOS 16.2, *) else { return }
      for activity in Activity<PinnyActivityAttributes>.activities {
        await activity.end(nil, dismissalPolicy: .immediate)
      }
    }
  }

  // Passa do prazo, a Live Activity fica "velha" (stale) e a extensão troca o contador por "Atrasado".
  @available(iOS 16.2, *)
  private static func content(for payload: LiveActivityPayload) -> ActivityContent<
    PinnyActivityAttributes.ContentState
  > {
    let dueAt = Date(timeIntervalSince1970: payload.dueAtMs / 1000)
    let state = PinnyActivityAttributes.ContentState(
      appName: payload.appName,
      title: payload.title,
      subtitle: payload.subtitle,
      dueAt: dueAt,
      checklistDone: payload.checklistDone,
      checklistTotal: payload.checklistTotal,
      checklistLabel: payload.checklistLabel,
      remainingLabel: payload.remainingLabel,
      overdueLabel: payload.overdueLabel
    )
    return ActivityContent(state: state, staleDate: dueAt)
  }
}
