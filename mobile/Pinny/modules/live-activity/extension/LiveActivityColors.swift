import SwiftUI

// COR-HARDCODED: a extensão (WidgetKit) é Swift e não lê o tema do JavaScript. Este é o único
// arquivo da extensão com cores; cada uma espelha o token de src/theme/colors.ts do comentário
// (o teste liveActivityColors.test.ts confere que continuam iguais).
enum LiveActivityColors {
  // colors.surface
  static let surface = Color(hex: 0xFFFEFB)
  // colors.textPrimary
  static let textPrimary = Color(hex: 0x39352F)
  // colors.textSecondary
  static let textSecondary = Color(hex: 0x6F6A62)
  // colors.primary
  static let primary = Color(hex: 0x776098)
  // colors.border
  static let border = Color(hex: 0xE8E2D8)
  // colors.butter
  static let butter = Color(hex: 0xF6EDBE)
  // colors.peach
  static let peach = Color(hex: 0xF6DECE)
}

extension Color {
  fileprivate init(hex: UInt32) {
    self.init(
      red: Double((hex >> 16) & 0xFF) / 255,
      green: Double((hex >> 8) & 0xFF) / 255,
      blue: Double(hex & 0xFF) / 255
    )
  }
}
