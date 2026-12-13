Pod::Spec.new do |s|
  s.name           = 'AppleIntelligence'
  s.version        = '1.0.0'
  s.summary        = 'Monta o cartão falado com a IA da Apple no aparelho.'
  s.description    = 'Módulo local do Pinny: usa o Foundation Models (iOS 26, Apple Intelligence) para transformar a frase falada no rascunho de um cartão, sem nada sair do iPhone.'
  s.author         = 'Enzo Felix'
  s.homepage       = 'https://github.com/EnzoFelyx/Pinny'
  s.license        = { :type => 'Proprietary' }
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # Só existe no iOS 26: ligado de forma fraca para o app continuar abrindo em iOS mais antigo.
  s.weak_frameworks = 'FoundationModels'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.{h,m,swift}'
end
