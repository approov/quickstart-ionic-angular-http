# Approov Tutorial: Ionic Angular HttpClient

**This tutorial is for [Ionic](https://ionicframework.com/docs/angular/overview) Angular apps on Android and iOS, built with [Capacitor](https://capacitorjs.com/), that make their API calls with Angular's [`HttpClient`](https://angular.dev/guide/http).** It adds Approov to a sample app with the [Approov connection backend](https://github.com/approov/ionic-native-http-connection-backend) and the [Approov Advanced HTTP plugin](https://www.npmjs.com/package/@approov/cordova-plugin-advanced-http). Using another framework or networking library? See the [other quickstarts](https://approov.io/resource/quickstarts/).

The sample app, Shapes, asks an API for a random shape. Right now, anyone who copies the app's API key gets a shape too. **After this tutorial, only your app does.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/how-it-works-dark.svg">
  <img alt="Now the Shapes app and anyone with a copied API key both get a shape. After this tutorial the app proves to the Approov cloud that it is genuine, gets a token and sends it with each request, so a copied key is rejected." src="readme-images/how-it-works-light.svg">
</picture>

## How the HttpClient package works

You don't change your `HttpClient` calls. The Approov connection backend becomes the backend that `HttpClient` sends its requests through. On a device, it hands each request to the Approov Advanced HTTP plugin, which adds what Approov needs. In this tutorial that is a provider change in step 6.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/package-dark.svg">
  <img alt="Your code calls HttpClient as before. The Approov connection backend sends each request on a device through the Approov Advanced HTTP plugin. Once you start Approov, the plugin's Approov service layer adds the Approov token, fills in secure strings, and checks the connection goes to the real API. The service layer uses the Approov SDK, which talks to the Approov cloud." src="readme-images/package-light.svg">
</picture>

This tutorial uses `@approov/ionic-native-http-connection-backend` 10.0.1, `@approov/cordova-plugin-advanced-http` 3.2.2 and `@awesome-cordova-plugins/approov-advanced-http` 9.7.0. Every Approov method the plugin adds is in its [REFERENCE.md](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/REFERENCE.md).

## What you will do

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/journey-dark.svg">
  <img alt="What the API checks as you go: API key only at step 1, an Approov token from step 7, and at step 8 the API key is delivered at runtime as a secure string." src="readme-images/journey-light.svg">
</picture>

Eight steps, about 20 minutes. Each line of code you change is marked with a `STEP` comment and its number.

## Before you start

* An Approov account. Your **config string** is in your onboarding email.
* The [Approov CLI](https://docs.approov.io/getting-started/cli-installation/), signed in. Step 8 needs an admin role.
* [Node.js](https://nodejs.org/) 22 or later and the [Ionic CLI](https://ionicframework.com/docs/intro/cli): `npm install -g @ionic/cli`.
* For Android: [Android Studio](https://developer.android.com/studio) Narwhal 3 Feature Drop 2025.1.3 or later, JDK 21, and `ANDROID_HOME` set. An emulator or phone with Android 7.0 (API 24) or later.
* For iOS: Xcode, [CocoaPods](https://cocoapods.org/), and a simulator or iPhone with iOS 15 or later.
* This repo:

    ```sh
    git clone https://github.com/approov/quickstart-ionic-angular-http.git
    ```

## Run it

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-1-dark.svg">
  <img alt="Step 1 of 8, run it. Changes: run the app." src="readme-images/step-1-light.svg">
</picture>

### Run the app

The app is in `cap-angular-http`. In a terminal, install its packages, then build and run it:

```sh
cd quickstart-ionic-angular-http/cap-angular-http
npm install
ionic cap run android    # or: ionic cap run ios
```

Pick your emulator, simulator or phone when asked. Tap **Get shape**.

<img src="readme-images/shapes-good.png" width="240" alt="The Shapes app on Android showing a shape, with only the API key segment of the protection meter filled">

The meter at the top shows what the API checks. Right now it checks only an API key, and the key is inside the app. **Anyone who copies the key gets a shape too.**

<details>
<summary>What else is on the screen</summary>

* **Say hello** checks that the app can reach `https://shapes.approov.io/hello`.
* When a request fails, the card under the shape says why and what to check.
* Each result is also logged, for example `Shapes GET /v3/shapes 400 token_missing <request ID>`. On Android, see it with `adb logcat | grep "Shapes GET"`. On iOS, run the app from Xcode (`ionic cap open ios`) and look in its console. Include that line if you contact Approov support.
* Each request sends `X-Approov-Quickstart: quickstart-ionic-angular-http`, so the Shapes API can count how many people reach each step.
</details>

<details>
<summary>Running on an iPhone</summary>

Open the Xcode project with `ionic cap open ios`. In **Signing & Capabilities**, pick your team, and change the bundle identifier if Xcode says it is taken. Then run `ionic cap run ios` and pick your iPhone.
</details>

## Set up Approov

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-setup-dark.svg">
  <img alt="You change package.json, app.component.ts and app.module.ts, and run approov api -add and approov appsigncert -add in the terminal, so the Approov cloud knows your API and your app." src="readme-images/part-setup-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-2-dark.svg">
  <img alt="Step 2 of 8, set up Approov. Changes: package.json, terminal." src="readme-images/step-2-light.svg">
</picture>

### Add the Approov packages

First, in `cap-angular-http/package.json`, add this `overrides` block between the `devDependencies` block and the `"description"` line:

```json
  "overrides": {
    "@approov/ionic-native-http-connection-backend": {
      "@awesome-cordova-plugins/approov-advanced-http": "$@awesome-cordova-plugins/approov-advanced-http"
    }
  },
```

Then, in the `cap-angular-http` folder, add the packages:

```sh
npm install @approov/cordova-plugin-advanced-http@3.2.2 cordova-plugin-file@8.0.1 @awesome-cordova-plugins/approov-advanced-http@9.7.0 @approov/ionic-native-http-connection-backend@10.0.1
```

<details>
<summary>What each package does, and why the override</summary>

* `@approov/cordova-plugin-advanced-http` is the Approov Advanced HTTP plugin. It holds the Approov SDK and sends requests from native code.
* `cordova-plugin-file` is a plugin it needs. Capacitor does not add a Cordova plugin's dependencies for you.
* `@awesome-cordova-plugins/approov-advanced-http` is the wrapper you call the plugin through. You use it in step 5.
* `@approov/ionic-native-http-connection-backend` sends `HttpClient` requests through the plugin. You turn it on in step 6.

The connection backend 10.0.1 asks for version 5 of the wrapper, which has no `HTTP` class. The override makes it use your version 9.7.0 instead, so both use the same copy. Add it before you install: npm does not replace a copy it has already installed.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-3-dark.svg">
  <img alt="Step 3 of 8, set up Approov. Changes: terminal." src="readme-images/step-3-light.svg">
</picture>

### Tell Approov about the API

```sh
approov api -add shapes.approov.io
```

<details>
<summary>Why</summary>

The plugin adds an Approov token only to requests to domains you add here. Approov signs tokens for `shapes.approov.io` with a key the Shapes API knows, so the API can check them.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-4-dark.svg">
  <img alt="Step 4 of 8, set up Approov. Changes: terminal." src="readme-images/step-4-light.svg">
</picture>

### Register your debug build

**Android:**

```sh
approov appsigncert -add ~/.android/debug.keystore -storePassword android -autoReg -dev
```

On Windows the keystore is `%USERPROFILE%\.android\debug.keystore`. **The change takes up to 30 seconds to arrive**, so carry on with steps 5 and 6.

**iOS simulator:** apps on the simulator are not signed, so there is no certificate to register. In step 6 you tell Approov to pass your simulator instead.

<details>
<summary>Why, and what if it fails</summary>

Approov gives a valid token only to an app signed with a certificate you registered. Android debug builds of a Capacitor app are signed with this keystore. `-dev` marks it as a [development certificate](https://docs.approov.io/operations/app-signing-certificates/development-and-testing/), so the app also passes on an emulator and under the debugger. Never use `-dev` for your release certificate.

If this keystore is already registered without `-dev`, the command fails. Find its fingerprint with `approov appsigncert -list`, remove it with `approov appsigncert -remove <fingerprint>`, and add it again.

On an iPhone, register your Apple development certificate instead. See [add app signing certificates](https://docs.approov.io/getting-started/add-app-signing-certificates/).
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-5-dark.svg">
  <img alt="Step 5 of 8, set up Approov. Changes: app.component.ts." src="readme-images/step-5-light.svg">
</picture>

### Start Approov when the app starts

In `src/app/app.component.ts`, uncomment the `STEP 5` import, the `STEP 5` line that creates `http`, and the two `STEP 5` lines in the constructor. Replace `<enter-your-config-string-here>` with your config string:

```ts
import { HTTP } from '@awesome-cordova-plugins/approov-advanced-http/ngx';
...
  private http: HTTP = new HTTP();
...
    this.http.approovInitialize("<enter-your-config-string-here>");
    this.platform.ready().then(() => this.http.setRequestTimeout(TIMEOUT_SECONDS));
```

The config string tells the Approov SDK which account your app belongs to, and holds that account's public key. It looks like `#123456#K/XPlLtfcwnWkzv99Wj5VmAxo4CrU267J1KlQyoz8Qo=`. It is not a secret. If you can't find it, run `approov sdk -getConfigString`.

<details>
<summary>Why in the constructor, and what the second line does</summary>

Angular creates `AppComponent` once when the app starts, before you can tap a button. A request sent before Approov is initialized goes out without an Approov token. Settings such as secure string headers go straight after `approovInitialize`, as you will see in step 8.

The second line makes the plugin give up on a request after 15 seconds, as the app does. Your own app needs it only if it sets its own timeout.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-6-dark.svg">
  <img alt="Step 6 of 8, set up Approov. Changes: app.module.ts, run the app, terminal." src="readme-images/step-6-light.svg">
</picture>

### Send requests through Approov

In `src/app/app.module.ts`, uncomment the `STEP 6` import. Then swap the `STEP 6` lines in `@NgModule`:

```ts
  //imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule, HttpClientModule],
  imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule, NativeHttpModule],
  providers: [{ provide: HttpBackend, useClass: NativeHttpFallback, deps: [Platform, NativeHttpBackend, HttpXhrBackend] }],
```

Run the app again:

```sh
ionic cap run android    # or: ionic cap run ios
```

Tap **Get shape**. You still get a shape, because the app still calls `v1`, which checks only the API key. But the request now goes through Approov, which adds a token.

The first request after you install the app can take a while, because Approov fetches its first token. If the card says the request timed out, tap **Get shape** again.

**iOS simulator:** tell Approov to pass the device that fetched a token most recently, which is your simulator. Then wait 30 seconds before step 7.

```sh
approov forcepass -addDevice latest
```

<details>
<summary>What the connection backend does with each request</summary>

`NativeHttpModule` brings in `HttpClient`, so you no longer need `HttpClientModule`. The provider makes `NativeHttpFallback` the backend for every `HttpClient` request. On a device, it sends the request through the Approov plugin. In a browser, for example with `ionic serve`, there is no plugin, so it falls back to Angular's own backend, without Approov.

For each request to a domain you added in step 3, the plugin:

* fetches an Approov token and sends it in the `Approov-Token` header
* checks that the connection goes to the real API, using Approov's [Managed Trust Roots](https://docs.approov.io/security-configuration/dynamic-pinning/#managed-trust-roots), so a proxy can't read or change the request

If Approov stops a request, the card says **Not sent** and why. **Say hello** goes to the same domain, so it gets a token too. `/hello` does not check it.
</details>

## Prove it's your app

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-token-dark.svg">
  <img alt="The app proves to the Approov cloud that it is genuine and gets a token. Its request carries the API key and the Approov token, and the Shapes API checks both." src="readme-images/part-token-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-7-dark.svg">
  <img alt="Step 7 of 8, prove it's your app. Changes: app.component.ts, run the app." src="readme-images/step-7-light.svg">
</picture>

### Check the Approov token

In `src/app/app.component.ts`, change `v1` to `v3` in `VERSION`:

```ts
  readonly VERSION = 'v3';
```

Run the app again and tap **Get shape**. You should see:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/meter-v3-dark.svg">
  <img alt="Protection meter with API key and Approov on, Signature off" src="readme-images/meter-v3-light.svg">
</picture>

**A copied key is no longer enough.** The v3 endpoint also needs a valid Approov token, and only your app, on a device that passed Approov's checks, gets one. No shape? See [If you don't get a shape](#if-you-dont-get-a-shape).

<details>
<summary>Why there is no signing step</summary>

Other Approov quickstarts go on to sign each request and call `v5`, which also checks the signature. The Approov Advanced HTTP plugin can't sign requests with the app install's key yet, so this tutorial stops at `v3`. If your account puts install public keys in tokens (`approov policy -setInstallPubKey on`), `v5` can reject this app's requests with `signature_missing`.
</details>

## Runtime Secrets

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-secret-dark.svg">
  <img alt="Your code sends a placeholder. The Approov package swaps in the real key, which the Approov cloud delivers at runtime as a secure string only to a genuine app, and the Shapes API gets the real key." src="readme-images/part-secret-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-8-dark.svg">
  <img alt="Step 8 of 8, Runtime Secrets. Changes: app.component.ts, terminal, run the app." src="readme-images/step-8-light.svg">
</picture>

### Deliver the API key at runtime

Use this when you can't change the API, for example when a third party runs it. With Approov Runtime Secrets, the key no longer ships in your app. Approov stores it as a **secure string** and delivers it at runtime, only to your genuine app.

1. In `src/app/app.component.ts`, change `v3` back to `v1` in `VERSION`, and replace the API key with a placeholder:

    ```ts
      readonly API_KEY = "shapes_api_key_placeholder";
    ```

2. Store the real key in Approov as a secure string:

    ```sh
    approov secstrings -addKey shapes_api_key_placeholder -predefinedValue yXClypapWNHIifHUWmBIyPFAm
    ```

3. In `src/app/app.component.ts`, uncomment the `STEP 8` line in the constructor:

    ```ts
        this.http.approovAddSubstitutionHeader("Api-Key", "");
    ```

Run the app again and tap **Get shape**. You get a shape, **but the key is no longer in the app.** The app sends the placeholder, and the plugin swaps in the secure string just before the request leaves, only on a device that passed Approov's checks.

<details>
<summary>More about secure strings</summary>

The `STEP 8` line tells the plugin that the `Api-Key` header holds the name of a [secure string](https://docs.approov.io/backend-integration/secure-strings/). You can use both approaches in one app: tokens for the APIs you run, secure strings for the ones you don't. The plugin's [SECRETS-PROTECTION.md](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/SECRETS-PROTECTION.md) has the other ways to use them.
</details>

## If you don't get a shape

The card under the shape says what went wrong. Tap the copy button to copy the request ID for support.

<img src="readme-images/shapes-token-missing.png" width="240" alt="The Shapes app showing a token_missing rejection with a hint">

| The card shows | Check |
|---|---|
| `token_missing` | Steps 5 and 6 are done, with your config string, and `approov api -list` shows `shapes.approov.io` (step 3). |
| `token_signature_invalid` | The device failed Approov's checks. Check step 4 (Android) or the `forcepass` command in step 6 (iOS simulator), and wait 30 seconds after it. |
| `api_key_invalid` | In step 8, check the `secstrings` command and the `STEP 8` line. |
| Not sent, with an ARC | Approov stopped the request. Send the ARC to support, or [decode it](https://docs.approov.io/app-integration/frontend/attestation/#decoding-an-attestation-response-code). |
| Not sent, pinning check | A proxy such as Charles or mitmproxy is intercepting traffic. Turn it off. |
| No response, timed out after 15 seconds | The first token fetch after an install can be slow, mostly on an emulator. Tap **Get shape** again. |

<details>
<summary>Still stuck</summary>

* See why a device failed: the plugin logs each token it fetches, with its `arc` value. On Android, run `adb logcat -s ApproovService` and look for `token for shapes.approov.io`. On iOS, search for `ApproovService` in the Console app. More in [loggable tokens](https://docs.approov.io/core-concepts/approov-tokens/architecture-and-security/#loggable-tokens).
* See your account's results with `approov metrics`. They show up within a minute.
* If your device fails your security policy, for example because it is rooted, force the device that fetched a token most recently to pass:

    ```sh
    approov forcepass -addDevice latest
    ```
</details>

## Next: your own app

The Shapes API did the server side for you. For your own app:

1. Add Approov as in steps 2, 5 and 6: add the four packages and the override, call `approovInitialize` when your app starts, and make `NativeHttpFallback` the `HttpBackend` in your `AppModule`. The plugin's [REFERENCE.md](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/REFERENCE.md) lists every Approov method, and its [API-PROTECTION.md](https://github.com/approov/quickstart-ionic-advancedhttp/blob/main/API-PROTECTION.md) has more options, such as the token header and prefetching.

   With Xcode 27, the plugin's iOS code needs two compiler flags. Add them to the `post_install` step of your `ios/App/Podfile`, as [the Shapes app does](cap-angular-http/ios/App/Podfile):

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
2. [Check Approov tokens on your backend](https://docs.approov.io/getting-started/integrate-backend/). Until your backend checks them, your API is not protected.
3. [Register your release signing certificate](https://docs.approov.io/getting-started/add-app-signing-certificates/).
4. [Go live](https://docs.approov.io/getting-started/go-live/): monitor first, then reject requests without a valid token.
