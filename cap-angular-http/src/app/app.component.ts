import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { HTTP } from '@awesome-cordova-plugins/approov-advanced-http/ngx';
import { Platform } from '@ionic/angular';
import { TIMEOUT_SECONDS } from '../shapes/outcome.js';
import { mountScreen } from '../shapes/screen.js';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
})

export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  private http: HTTP = new HTTP();
  readonly VERSION = 'v3';
  readonly HELLO_URL = `https://shapes.approov.io/hello`;
  readonly SHAPE_URL = `https://shapes.approov.io/${this.VERSION}/shapes`;
  readonly API_KEY = "yXClypapWNHIifHUWmBIyPFAm";

  // Sent on every request, so the Shapes API can count each quickstart
  readonly QUICKSTART_ID = 'quickstart-ionic-angular-http';

  // The screen is drawn in src/shapes, inside this element
  @ViewChild('shapesHost') shapesHost!: ElementRef<HTMLElement>;
  private unmountScreen = () => {};

  constructor(private httpClient: HttpClient, private platform: Platform) {
    // PROVIDE THE CONFIGURATION STRING BELOW
    this.http.approovInitialize("<enter-your-config-string-here>");
  }

  ngOnInit(): void {
    // The app gives up on each request after 15 seconds. The plugin stops
    // its own request then too.
    this.platform.ready().then(() => this.http.setRequestTimeout(TIMEOUT_SECONDS));
  }

  ngAfterViewInit(): void {
    // the screen calls sendRequest for each tap
    this.unmountScreen = mountScreen(this.shapesHost.nativeElement, {
      subtitle: 'Ionic Angular · HttpClient',
      helloUrl: this.HELLO_URL,
      shapesUrl: this.SHAPE_URL,
      send: this.sendRequest,
    });
  }

  ngOnDestroy(): void {
    this.unmountScreen();
  }

  // Sends one GET request with HttpClient and reads the body as text whatever
  // the status. done gets the HttpResponse or HttpErrorResponse. Returns a
  // function that cancels the request.
  sendRequest = (url: string, done: (result: HttpResponse<string> | HttpErrorResponse) => void) => {
    const request = this.httpClient
      .get(url, { headers: this.requestHeaders(), observe: 'response', responseType: 'text' })
      .subscribe({ next: done, error: done });
    return () => request.unsubscribe();
  };

  // The headers for both requests. Hello does not need the API key to pass, but
  // the API uses it to count the first step of the quickstart.
  requestHeaders(): { [name: string]: string } {
    return { 'Api-Key': this.API_KEY, 'X-Approov-Quickstart': this.QUICKSTART_ID };
  }
}
