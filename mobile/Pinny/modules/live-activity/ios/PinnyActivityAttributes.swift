import ActivityKit
import Foundation

// Compartilhado entre o módulo do app (que inicia a Live Activity) e a extensão (que a desenha):
// o plugin withLiveActivity adiciona este mesmo arquivo aos dois alvos. Não tem texto próprio:
// tudo que aparece chega pronto em pt-BR do JavaScript (src/i18n/pt-BR.ts).
@available(iOS 16.2, *)
struct PinnyActivityAttributes: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    var appName: String
    var title: String
    // "Hoje, 10:00 · Em andamento".
    var subtitle: String
    // Prazo, em segundos desde 1970 (o SwiftUI conta o tempo que falta sozinho).
    var dueAt: Date
    var checklistDone: Int
    var checklistTotal: Int
    // "2 de 3".
    var checklistLabel: String
    // "Faltam" e "Atrasado".
    var remainingLabel: String
    var overdueLabel: String
  }

  // Id do cartão: o toque na Live Activity abre pinny://card/<cardId>.
  var cardId: String
}
