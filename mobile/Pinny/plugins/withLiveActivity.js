// Config plugin: cria o alvo "PinnyLiveActivity" (extensão WidgetKit da Live Activity) no projeto
// do Xcode a cada prebuild, porque ios/ fica fora do git e é recriada. O Swift da extensão mora em
// modules/live-activity/extension (versionado); o plugin copia para ios/PinnyLiveActivity, junto
// com o PinnyActivityAttributes.swift do módulo (compilado nos dois alvos) e as fontes Nunito.
// Também liga NSSupportsLiveActivities no Info.plist do app. Rodar de novo não duplica o alvo.
const fs = require('fs');
const path = require('path');
const { withInfoPlist, withXcodeProject } = require('expo/config-plugins');

const TARGET_NAME = 'PinnyLiveActivity';
const BUNDLE_ID_SUFFIX = 'LiveActivity';
const DEPLOYMENT_TARGET = '16.4';
const SWIFT_VERSION = '5.0';
const IPHONE_ONLY = '"1"';
const EXTENSION_DIR = path.join('modules', 'live-activity', 'extension');
const SHARED_SWIFT = path.join('modules', 'live-activity', 'ios', 'PinnyActivityAttributes.swift');
// Os mesmos pesos que o app carrega (app.json, expo-font), achados pelo Node (vale com hoisting).
const FONTS = [
  '@expo-google-fonts/nunito/500Medium/Nunito_500Medium.ttf',
  '@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf',
  '@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf',
];

const INFO_PLIST_NAME = `${TARGET_NAME}-Info.plist`;

// Só pt-BR, como o app (app.json): o contador do iOS usa o idioma da extensão, não o do formato.
function buildInfoPlist(fontFiles) {
  const fonts = fontFiles.map((file) => `    <string>${file}</string>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>pt-BR</string>
  <key>CFBundleLocalizations</key>
  <array>
    <string>pt-BR</string>
  </array>
  <key>CFBundleDisplayName</key>
  <string>Pinny</string>
  <key>CFBundleExecutable</key>
  <string>$(EXECUTABLE_NAME)</string>
  <key>CFBundleIdentifier</key>
  <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>$(PRODUCT_NAME)</string>
  <key>CFBundlePackageType</key>
  <string>$(PRODUCT_BUNDLE_PACKAGE_TYPE)</string>
  <key>CFBundleShortVersionString</key>
  <string>$(MARKETING_VERSION)</string>
  <key>CFBundleVersion</key>
  <string>$(CURRENT_PROJECT_VERSION)</string>
  <key>NSExtension</key>
  <dict>
    <key>NSExtensionPointIdentifier</key>
    <string>com.apple.widgetkit-extension</string>
  </dict>
  <key>UIAppFonts</key>
  <array>
${fonts}
  </array>
</dict>
</plist>
`;
}

// Copia os arquivos da extensão para ios/PinnyLiveActivity e devolve os nomes (Swift e fontes).
function copyExtensionFiles({ projectRoot, platformProjectRoot }) {
  const targetDir = path.join(platformProjectRoot, TARGET_NAME);
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });

  const sourceDir = path.join(projectRoot, EXTENSION_DIR);
  const swiftFiles = fs.readdirSync(sourceDir).filter((file) => file.endsWith('.swift'));
  for (const file of swiftFiles) {
    fs.copyFileSync(path.join(sourceDir, file), path.join(targetDir, file));
  }
  const sharedName = path.basename(SHARED_SWIFT);
  fs.copyFileSync(path.join(projectRoot, SHARED_SWIFT), path.join(targetDir, sharedName));

  const fontFiles = FONTS.map((font) => {
    const name = path.basename(font);
    fs.copyFileSync(require.resolve(font, { paths: [projectRoot] }), path.join(targetDir, name));
    return name;
  });
  fs.writeFileSync(path.join(targetDir, INFO_PLIST_NAME), buildInfoPlist(fontFiles));

  return { swiftFiles: [...swiftFiles, sharedName], fontFiles };
}

function hasTarget(project) {
  const targets = project.pbxNativeTargetSection();
  return Object.values(targets).some(
    (target) => typeof target === 'object' && String(target.name).replace(/"/g, '') === TARGET_NAME,
  );
}

function applyBuildSettings(project, { appBundleId, bundleId, teamId }) {
  const configurations = project.pbxXCBuildConfigurationSection();
  // A extensão tem de ter a mesma versão e o mesmo número de build do app.
  const appSettings = Object.values(configurations).find(
    (configuration) =>
      configuration.buildSettings?.PRODUCT_BUNDLE_IDENTIFIER?.replace(/"/g, '') === appBundleId,
  )?.buildSettings;
  const version = appSettings?.MARKETING_VERSION ?? '1.0';
  const buildNumber = appSettings?.CURRENT_PROJECT_VERSION ?? '1';
  for (const configuration of Object.values(configurations)) {
    const settings = configuration.buildSettings;
    if (!settings || String(settings.PRODUCT_NAME).replace(/"/g, '') !== TARGET_NAME) continue;
    Object.assign(settings, {
      SWIFT_VERSION,
      IPHONEOS_DEPLOYMENT_TARGET: DEPLOYMENT_TARGET,
      TARGETED_DEVICE_FAMILY: IPHONE_ONLY,
      PRODUCT_BUNDLE_IDENTIFIER: `"${bundleId}"`,
      MARKETING_VERSION: version,
      CURRENT_PROJECT_VERSION: buildNumber,
      CODE_SIGN_STYLE: 'Automatic',
      CLANG_ENABLE_MODULES: 'YES',
      ...(teamId ? { DEVELOPMENT_TEAM: teamId } : {}),
    });
  }
}

function withExtensionTarget(config) {
  return withXcodeProject(config, (modConfig) => {
    const project = modConfig.modResults;
    // Sempre recopia o Swift (editar a extensão e rodar o prebuild sem --clean vale); o alvo, só
    // se ainda não existir.
    const { swiftFiles, fontFiles } = copyExtensionFiles(modConfig.modRequest);
    if (hasTarget(project)) return modConfig;

    const bundleId = `${modConfig.ios.bundleIdentifier}.${BUNDLE_ID_SUFFIX}`;

    const group = project.addPbxGroup(
      [...swiftFiles, ...fontFiles, INFO_PLIST_NAME],
      TARGET_NAME,
      TARGET_NAME,
    );
    const mainGroup = project.getFirstProject().firstProject.mainGroup;
    project.addToPbxGroup(group.uuid, mainGroup);

    const target = project.addTarget(TARGET_NAME, 'app_extension', TARGET_NAME, bundleId);
    project.addBuildPhase(swiftFiles, 'PBXSourcesBuildPhase', 'Sources', target.uuid);
    project.addBuildPhase([], 'PBXFrameworksBuildPhase', 'Frameworks', target.uuid);
    project.addBuildPhase(fontFiles, 'PBXResourcesBuildPhase', 'Resources', target.uuid);

    applyBuildSettings(project, {
      appBundleId: modConfig.ios.bundleIdentifier,
      bundleId,
      teamId: modConfig.ios.appleTeamId,
    });
    return modConfig;
  });
}

module.exports = function withLiveActivity(config) {
  const withPlist = withInfoPlist(config, (modConfig) => {
    modConfig.modResults.NSSupportsLiveActivities = true;
    return modConfig;
  });
  return withExtensionTarget(withPlist);
};
