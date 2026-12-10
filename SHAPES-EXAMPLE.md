# Shapes Example

A working example of this integration is provided in the `cap-angular-http` directory. It is an Ionic Angular app that uses Capacitor 8, so it runs on iOS 15 or later and Android 7.0 (API level 24) or later. Its requests are made with Angular's `HttpClient`, which the Approov connection backend sends through the Approov advanced HTTP plugin.

## WHAT YOU WILL NEED
* Access to a trial or paid Approov account
* [Android Studio](https://developer.android.com/studio) installed (version 2026.2 is used in this guide; the app uses Android Gradle Plugin 8.13, which needs Narwhal 3 Feature Drop 2025.1.3 or later, and JDK 21) if you will build the Android app. See information about [Android Development](https://ionicframework.com/docs/developing/android) for installation instructions. Note that the `ANDROID_HOME` value must be properly defined to allow building.
* [Xcode](https://developer.apple.com/xcode/) installed (version 27.2 is used in this guide) to build iOS version of application. See information about [iOS Development](https://ionicframework.com/docs/developing/ios) for installation instructions.
* [Cocoapods](https://cocoapods.org) installed to support iOS building (1.16.2 used in this guide)
* [NodeJS](https://nodejs.org/en/) installed in the system (version 26.13.1 was used in this guide). The version of npm was 11.20.0.
* [Ionic CLI](https://ionicframework.com/docs/intro/cli) installed in the system (version 7.2.1 was used in this guide). Note you may need to use `sudo` when using npm to install the Ionic CLI globally.
* The `approov` command line tool [installed](https://approov.io/docs/latest/approov-installation/) with access to your account
* An iOS device or simulator if you are using the iOS platform
* An Android device or emulator if you are using the Android platform
* The content of this repo

## THE SHAPES APP

The app has two buttons. **Say hello** calls `https://shapes.approov.io/hello`, which needs no protection, to check that the app can reach the server. **Get shape** calls `https://shapes.approov.io/v3/shapes`, which only returns a shape when the request has a valid Approov token. The protection meter at the top shows which checks that endpoint makes. After each request, a card shows the result: the shape, or the reason the API gave, what to check, and the request ID.

<p>
    <img src="readme-images/app-start.png" width="256" title="App start">
    <img src="readme-images/hello.png" width="256" title="Say hello">
</p>

Every request also sends an `X-Approov-Quickstart` header, so the Shapes API can count the requests from this quickstart. The app logs one line per result, for example `Shapes GET /v3/shapes 400 token_missing 6e91b433-...`. Send this line to Approov support if you need help.

## RUNNING THE SHAPES EXAMPLE

Firstly, clone this repo and do the following to install dependencies in `cap-angular-http`:

```
cd cap-angular-http
npm install
```

The app already includes the Approov plugin and the connection backend, as described in the [README](README.md). If you run it before you add your configuration string, the Approov SDK is not initialized. **Get shape** then sends the request without an Approov token, and the API rejects it with `token_missing`:

<p>
    <img src="readme-images/shape-token-missing.png" width="256" title="No Approov token">
</p>

Now find the Approov initialization statement at line 29 of the `src/app/app.component.ts` file:

```Typescript
this.http.approovInitialize("<enter-your-config-string-here>");
```
The Approov SDK needs a configuration string to identify the account associated with the app. It will have been provided in the Approov onboarding email (it will be something like `#123456#K/XPlLtfcwnWkzv99Wj5VmAxo4CrU267J1KlQyoz8Qo=`). Copy this to replace the text `<enter-your-config-string-here>`.

Now run the app on either Android or iOS as follows:

## Android

If you wish to run on a physical Android device then connect it to your host platform over USB. See [Run apps on a hardware device](https://developer.android.com/studio/run/device) for full instructions. Use `adb devices` to verify that this device is connected and no other device or emulator is running.

Add the local certificate used to sign apps in Android Studio. The following assumes it is in PKCS12 format:

```
approov appsigncert -add ~/.android/debug.keystore -storePassword android -autoReg
```

See [Android App Signing Certificates](https://approov.io/docs/latest/approov-usage-documentation/#android-app-signing-certificates) if your keystore format is not recognized or if you have any issues adding the certificate. 

Firstly you need to prepare the Android build with:

```
ionic cap sync android
```

and then you can run the app on your device or emulator with:

```
ionic cap run android
```

You should be able to run the Shapes app and press **Get shape** to successfully get different shapes. This indicates that Approov tokens are being successfully added to the Angular `HttpClient` requests.

## iOS

If you run on a physical device then you will need to obtain an `.ipa` file. Since this is quite involved we suggest that you instead ensure that attestation [always passes](https://approov.io/docs/latest/approov-usage-documentation/#adding-a-device-security-policy) on a specific device. Launch the app using:

```
ionic cap sync ios
```

and then you can run the app on your device or simulator with:

```
ionic cap run ios
```

Make the device always pass by executing:

```
approov forcepass -addDevice latest
```

Relaunch the app (after waiting at least 30 seconds) to force it to obtain a new Approov token.

You should be able to run the Shapes app and press **Get shape** to successfully get different shapes. This indicates that Approov tokens are being successfully added to the Angular `HttpClient` requests.

<p>
    <img src="readme-images/shape-approoved.png" width="256" title="Shape with Approov">
</p>

## WHAT CAN GO WRONG

If you still see `token_missing`, check that the configuration string is the one from your onboarding email, then look for `ApproovService` in the device log (see [CHECKING IT WORKS](README.md#checking-it-works)). If Approov stops a request before it is sent, the card says "Not sent" and explains why. For example, a proxy that intercepts the connection fails Approov's certificate pinning.

The app uses `/v3/shapes`. The Shapes API also has `/v5/shapes`, which checks a message signature from the app install when message signing is on for your account. The Approov advanced HTTP plugin does not add that signature, so this example stays on `/v3/shapes`.
