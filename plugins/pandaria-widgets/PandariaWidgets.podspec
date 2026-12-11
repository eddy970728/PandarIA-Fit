require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'PandariaWidgets'
  s.version = package['version']
  s.summary = package['description']
  s.license = 'UNLICENSED'
  s.homepage = 'https://eddy970728.github.io/PandarIA-Fit/'
  s.author = package['author']
  s.source = { :git => 'https://github.com/eddy970728/PandarIA-Fit.git', :tag => 'v' + package['version'] }
  s.source_files = 'ios/Sources/**/*.swift'
  s.ios.deployment_target = '15.0'
  s.dependency 'Capacitor'
  s.weak_frameworks = 'WidgetKit', 'ActivityKit'
  s.swift_version = '5.9'
end
