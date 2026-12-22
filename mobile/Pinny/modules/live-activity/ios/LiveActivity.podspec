Pod::Spec.new do |s|
  s.name           = 'LiveActivity'
  s.version        = '1.0.0'
  s.summary        = 'Inicia, atualiza e encerra a Live Activity do Pinny.'
  s.description    = 'Módulo local do Pinny: mostra na tela bloqueada o cartão com prazo próximo (ActivityKit).'
  s.author         = 'Enzo Felix'
  s.homepage       = 'https://github.com/EnzoFelyx/Pinny'
  s.license        = { :type => 'Proprietary' }
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.swift_version  = '5.4'
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.{h,m,swift}'
end
