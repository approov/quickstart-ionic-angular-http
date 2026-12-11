// Angular's own HttpResponse, HttpErrorResponse and HttpHeaders, so the tests
// pass the app's code what HttpClient passes it. @angular/common needs the
// compiler when it loads outside an Angular build.

import "@angular/compiler";

export { HttpErrorResponse, HttpHeaders, HttpResponse } from "@angular/common/http";
