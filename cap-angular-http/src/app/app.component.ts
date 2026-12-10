import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HTTP } from '@awesome-cordova-plugins/approov-advanced-http/ngx';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})

export class AppComponent {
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

  constructor(private httpClient: HttpClient) {
    // PROVIDE THE CONFIGURATION STRING BELOW
    this.http.approovInitialize("<enter-your-config-string-here>");
  }

  onHelloClick(): void {
    this.httpClient.get(this.HELLO_URL, { headers: this.requestHeaders(), responseType: 'text' }).subscribe({
      next: (response: string) => {
        console.log('Hello Response => ', response);
        this.message = response;
        this.imageUrl = this.getImageUrl('hello');
      },
      error: (errorResponse: HttpErrorResponse) => {
        console.log('Hello API Error Response ', errorResponse);
        this.message = `Error: ${errorResponse.status}, Message: ${errorResponse.statusText}`;
        this.imageUrl = this.getImageUrl('confused');
      }
    });
  }

  onShapeClick(): void {
    this.httpClient.get(this.SHAPE_URL, { headers: this.requestHeaders() }).subscribe({
      next: (response: any) => {
        console.log('Shapes Response => ', response);
        this.message = response.status;
        this.imageUrl = this.getImageUrl(response.shape.toLowerCase());
      },
      error: (err: HttpErrorResponse) => {
        console.log('Shapes API Error Response => ', err);
        this.message = `Error: ${err.status}, Message: ${err.statusText}`;
        this.imageUrl = this.getImageUrl('confused');
      }
    });
  }

  // The headers for both requests. Hello does not need the API key to pass, but
  // the API uses it to count the first step of the quickstart.
  requestHeaders(): { [name: string]: string } {
    return { 'Api-Key': this.API_KEY, 'X-Approov-Quickstart': this.QUICKSTART_ID };
  }

  getImageUrl(name: string): string {
    return `${this.imageBaseUrl}${name}.${this.imageExtension}`;
  }
}
