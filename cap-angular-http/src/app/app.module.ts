import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpBackend, HttpClientModule, HttpXhrBackend } from '@angular/common/http';
import { IonicModule, Platform } from '@ionic/angular';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

// *** STEP 6: UNCOMMENT THE LINE BELOW TO SEND REQUESTS THROUGH APPROOV ***
//import { NativeHttpModule, NativeHttpBackend, NativeHttpFallback } from '@approov/ionic-native-http-connection-backend';

@NgModule({
  declarations: [AppComponent],
  // *** STEP 6: COMMENT OUT THE LINE BELOW ***
  imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule, HttpClientModule],
  // *** STEP 6: UNCOMMENT THE LINES BELOW TO SEND REQUESTS THROUGH APPROOV ***
  //imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule, NativeHttpModule],
  //providers: [{ provide: HttpBackend, useClass: NativeHttpFallback, deps: [Platform, NativeHttpBackend, HttpXhrBackend] }],
  bootstrap: [AppComponent],
})

export class AppModule {}
