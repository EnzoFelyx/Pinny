import ExpoModulesCore

#if canImport(FoundationModels)
  import FoundationModels
#endif

// A IA da Apple no aparelho (Foundation Models, iOS 26 com Apple Intelligence). O app manda as
// instruções e a frase; o modelo devolve os campos do cartão já separados (geração guiada).
// Nada sai do iPhone. Sem o modelo, o app usa o interpretador por regras.
public class AppleIntelligenceModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AppleIntelligence")

    // "available", "deviceNotEligible", "appleIntelligenceNotEnabled", "modelNotReady",
    // "languageNotSupported" ou "unsupported" (iOS antes do 26).
    AsyncFunction("getAvailabilityAsync") { () -> String in
      #if canImport(FoundationModels)
        if #available(iOS 26.0, *) {
          return CardSuggester.availability()
        }
      #endif
      return "unsupported"
    }

    AsyncFunction("suggestCardAsync") {
      (instructions: String, prompt: String) async throws -> [String: String] in
      #if canImport(FoundationModels)
        if #available(iOS 26.0, *) {
          return try await CardSuggester.suggest(instructions: instructions, prompt: prompt)
        }
      #endif
      throw AppleIntelligenceUnavailableException()
    }
  }
}

final class AppleIntelligenceUnavailableException: Exception, @unchecked Sendable {
  override var reason: String {
    "A IA da Apple não está disponível neste aparelho."
  }
}
