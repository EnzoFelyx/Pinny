#if canImport(FoundationModels)
  import Foundation
  import FoundationModels

  // Os campos que o modelo preenche. Texto simples (vazio = não dito): o app valida e converte
  // tudo de novo com o Zod antes da prévia.
  @available(iOS 26.0, *)
  @Generable
  struct CardSuggestion {
    @Guide(description: "Título curto do cartão, só com palavras da frase (sem acrescentar verbos), sem o prazo, a prioridade ou a coluna")
    var title: String

    @Guide(description: "Detalhes ditos além do título, com as palavras da frase; vazio se não houver")
    var details: String

    @Guide(description: "Dia do prazo no formato AAAA-MM-DD, tirado do calendário do pedido; vazio se a frase não fala de dia")
    var dueDate: String

    @Guide(description: "Horário do prazo no formato HH:MM, de 00:00 a 23:59; vazio se a frase não fala de horário")
    var dueTime: String

    @Guide(description: "Prioridade dita na frase", .anyOf(["none", "low", "medium", "high"]))
    var priority: String

    @Guide(description: "Nome exato de uma das colunas do pedido, só se a frase disser a coluna; vazio se não disser")
    var column: String
  }

  @available(iOS 26.0, *)
  enum CardSuggester {
    static func availability() -> String {
      let model = SystemLanguageModel.default
      switch model.availability {
      case .available:
        let speaksPortuguese = model.supportedLanguages.contains { $0.languageCode == .portuguese }
        return speaksPortuguese ? "available" : "languageNotSupported"
      case .unavailable(.deviceNotEligible):
        return "deviceNotEligible"
      case .unavailable(.appleIntelligenceNotEnabled):
        return "appleIntelligenceNotEnabled"
      case .unavailable(.modelNotReady):
        return "modelNotReady"
      case .unavailable:
        return "unsupported"
      }
    }

    static func suggest(instructions: String, prompt: String) async throws -> [String: String] {
      let session = LanguageModelSession(instructions: instructions)
      // Sempre a resposta mais provável: a mesma frase gera o mesmo cartão.
      let response = try await session.respond(
        to: prompt,
        generating: CardSuggestion.self,
        options: GenerationOptions(samplingMode: .greedy)
      )
      let card = response.content
      return [
        "title": card.title,
        "details": card.details,
        "dueDate": card.dueDate,
        "dueTime": card.dueTime,
        "priority": card.priority,
        "column": card.column,
      ]
    }
  }
#endif
