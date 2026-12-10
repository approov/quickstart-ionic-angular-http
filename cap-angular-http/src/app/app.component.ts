import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { HTTP } from '@awesome-cordova-plugins/approov-advanced-http/ngx';
import { Platform } from '@ionic/angular';
import { TIMEOUT_SECONDS } from '../shapes/outcome.js';
import { startRequest, subscribe } from '../shapes/requests.js';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})

export class AppComponent implements OnInit, OnDestroy {
  private http: HTTP = new HTTP();
  readonly imageBaseUrl = 'assets/';
  readonly imageExtension = 'png';
  readonly VERSION = 'v3';
  readonly HELLO_URL = `https://shapes.approov.io/hello`;
  readonly SHAPE_URL = `https://shapes.approov.io/${this.VERSION}/shapes`;
  readonly API_KEY = "yXClypapWNHIifHUWmBIyPFAm";

  // Sent on every request, so the Shapes API can count each quickstart
  readonly QUICKSTART_ID = 'quickstart-ionic-angular-http';
  private image = 'approov';
  message = 'Tap Hello to Start...';
  imageUrl = this.getImageUrl(this.image);
  private unsubscribe = () => {};

  constructor(private httpClient: HttpClient, private platform: Platform, private changes: ChangeDetectorRef) {
    // PROVIDE THE CONFIGURATION STRING BELOW
    this.http.approovInitialize("<enter-your-config-string-here>");
  }

  ngOnInit(): void {
    this.unsubscribe = subscribe((state: any) => this.show(state));
    // The app gives up on each request after 15 seconds. The plugin stops
    // its own request then too.
    this.platform.ready().then(() => this.http.setRequestTimeout(TIMEOUT_SECONDS));
  }

  ngOnDestroy(): void {
    this.unsubscribe();
  }

  onHelloClick(): void {
    startRequest('hello', this.HELLO_URL, this.sendRequest);
  }

  onShapeClick(): void {
    startRequest('shape', this.SHAPE_URL, this.sendRequest);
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

  getImageUrl(name: string): string {
    return `${this.imageBaseUrl}${name}.${this.imageExtension}`;
  }

  // Shows the request in flight or the last result
  private show(state: any) {
    const outcome = state.outcome;
    if (state.busy) {
      this.imageUrl = this.getImageUrl('approov');
      this.message = 'Fetching Data.....';
    } else if (outcome) {
      const images: { [graphic: string]: string } = { hello: 'hello', rejected: 'confused', offline: 'confused', idle: 'approov' };
      this.imageUrl = this.getImageUrl(images[outcome.graphic] || outcome.graphic);
      this.message = [outcome.pill, outcome.code, outcome.title, outcome.body, outcome.hint]
        .filter((part) => part).join(' · ');
    }
    this.changes.detectChanges();
  }
}
