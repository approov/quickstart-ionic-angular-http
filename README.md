# Approov Quickstart: Ionic Angular Http

This quickstart is written specifically for Android and iOS apps that are implemented in [Ionic](https://ionicframework.com/) using the [`Angular Http or HttpClient`](https://angular.io/guide/http).

This uses a fork of the [`ionic-native-http-connection-backend` project](https://github.com/sneas/ionic-native-http-connection-backend) to allow Angular network requests to be redirected to the [Approov capable `cordova-plugin-advanced-http` plugin](https://www.npmjs.com/package/@approov/cordova-plugin-advanced-http). We would like to thank the developers of both of these projects.

A step-by-step tutorial guide using our [Shapes App](https://github.com/approov/quickstart-ionic-angular-http/blob/main/SHAPES-EXAMPLE.md) is also available.

The [Approov backend connection package](https://www.npmjs.com/package/@approov/ionic-native-http-connection-backend) works as follows:

- The package provides a `HttpBackend` interface for Angular's `HttpClient`
- This `HttpBackend` interface tries to use `@awesome-cordova-plugins/approov-advanced-http` whenever it is possible
- If `HttpBackend` finds it impossible to use `@awesome-cordova-plugins/approov-advanced-http`, it falls back to standard Angular code (`HttpXhrBackend`, which uses `XmlHttpRequest`)
- This strategy allows developers to use Angular's `HttpClient` transparently in both environments: Browser and Device.

To follow this guide you should have received an onboarding email for a trial or paid Approov account.

Note that the minimum OS requirement for iOS is 13 and for Android the minimum SDK version is 22 (Android 5.1). You cannot use Approov in apps that need to support OS versions older than this.

The Shapes example app in this repo uses Capacitor 8, so it needs iOS 15 or later and Android 7.0 (API level 24) or later.

## ADDING APPROOV

In order to use Approov you must add the Approov enabled Advanced HTTP package, its `@awesome-cordova-plugins` wrapper and the `Http` connection bridge as follows:

```
npm install @approov/cordova-plugin-advanced-http
npm install @awesome-cordova-plugins/approov-advanced-http
npm install @approov/ionic-native-http-connection-backend
```

This guide uses `@approov/cordova-plugin-advanced-http` 3.2.2, `@awesome-cordova-plugins/approov-advanced-http` 9.7.0 and `@approov/ionic-native-http-connection-backend` 10.0.1. The connection backend 10.0.1 asks for version 5 of `@awesome-cordova-plugins/approov-advanced-http`, which has no `HTTP` class, so npm would install a second, older copy for it. Add an `overrides` entry to your `package.json` so the backend uses the same version as your app, as the [Shapes example](https://github.com/approov/quickstart-ionic-angular-http/blob/main/cap-angular-http/package.json) does, then run `npm install` again:

```json
"overrides": {
  "@approov/ionic-native-http-connection-backend": {
    "@awesome-cordova-plugins/approov-advanced-http": "$@awesome-cordova-plugins/approov-advanced-http"
  }
}
```

With Xcode 27, the plugin's iOS code needs two compiler flags because it includes `netinet6/in6.h` directly. Add them to the `post_install` step of your `ios/App/Podfile`, as the [Shapes example](https://github.com/approov/quickstart-ionic-angular-http/blob/main/cap-angular-http/ios/App/Podfile) does:

```ruby
post_install do |installer|
  assertDeploymentTarget(installer)
  installer.pods_project.targets.each do |target|
    next unless target.name.start_with?('CordovaPlugins')
    target.build_configurations.each do |config|
      config.build_settings['OTHER_CFLAGS'] = '$(inherited) -Wno-error=private-header -D__KAME_NETINET_IN_H_INCLUDED_'
    end
  end
end
```

Note that for Android the minimum SDK version you can use is 21 (Android 5.0). Please [read this](https://approov.io/docs/latest/approov-usage-documentation/#targeting-android-11-and-above) section of the reference documentation if targeting Android 11 (API level 30) or above.

## USING APPROOV

In order to use Approov you must add `NativeHttpModule`, `NativeHttpBackend` and `NativeHttpFallback` as providers into the application's module:

```Typescript
import { NgModule } from '@angular/core';
import { HttpBackend, HttpXhrBackend } from '@angular/common/http';
import { NativeHttpModule, NativeHttpBackend, NativeHttpFallback } from '@approov/ionic-native-http-connection-backend';
import { Platform } from '@ionic/angular';

@NgModule({
    declarations: [],
    imports: [
        NativeHttpModule
    ],
    bootstrap: [],
    entryComponents: [],
    providers: [
        {provide: HttpBackend, useClass: NativeHttpFallback, deps: [Platform, NativeHttpBackend, HttpXhrBackend]},
    ],
})
```

You must also initialize the plugin in the initial `AppComponent` as follows:

```Typescript
import { HTTP } from '@awesome-cordova-plugins/approov-advanced-http/ngx';

export class AppComponent {
  private http: HTTP = new HTTP();

  constructor() {
    this.http.approovInitialize("<enter-your-config-string-here>");
  }
}
```

This initialization should be done prior to any network requests that you wish to protect.  The `<enter-your-config-string-here>` in the examples below is a custom string that configures your Approov account access. This will have been provided in your Approov onboarding email.

Existing Angular `Http` and `HttpClient` requests in your app will then use the Approov capable networking stack.

## CHECKING IT WORKS
Once the initialization is called, it is possible for any network requests to have Approov tokens or secret substitutions made. Initially you won't have set which API domains to protect, so the requests will be unchanged. It will have called Approov though and made contact with the Approov cloud service. You will see `ApproovService` logging indicating `UNKNOWN_URL` (Android) or `unknown URL` (iOS).

On Android, you can see logging using [`logcat`](https://developer.android.com/studio/command-line/logcat) output from the device. You can see the specific Approov output using `adb logcat | grep ApproovService`. On iOS, look at the console output from the device using the [Console](https://support.apple.com/en-gb/guide/console/welcome/mac) app from MacOS. This provides console output for a connected simulator or physical device. Select the device and search for `ApproovService` to obtain specific logging related to Approov.

Your Approov onboarding email should contain a link allowing you to access [Live Metrics Graphs](https://approov.io/docs/latest/approov-usage-documentation/#metrics-graphs). After you've run your app with Approov integration you should be able to see the results in the live metrics within a minute or so. At this stage you could even release your app to get details of your app population and the attributes of the devices they are running upon.

## NEXT STEPS
To actually protect your APIs and/or secrets there are some further steps. Approov provides two different options for protection:

* [API PROTECTION](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/API-PROTECTION.md): You should use this if you control the backend API(s) being protected and are able to modify them to ensure that a valid Approov token is being passed by the app. An [Approov Token](https://approov.io/docs/latest/approov-usage-documentation/#approov-tokens) is short lived crytographically signed JWT proving the authenticity of the call.

* [SECRETS PROTECTION](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/SECRETS-PROTECTION.md): This allows app secrets, including API keys for 3rd party services, to be protected so that they no longer need to be included in the released app code. These secrets are only made available to valid apps at runtime.

Note that it is possible to use both approaches side-by-side in the same app.

See [REFERENCE](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/REFERENCE.md) for a complete list of all of the Approov related methods.
