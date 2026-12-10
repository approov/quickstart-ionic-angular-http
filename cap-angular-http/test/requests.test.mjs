// Tests for src/shapes/requests.js. Run from cap-angular-http with:
// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test test

import test from "node:test";
import assert from "node:assert/strict";
import { HttpErrorResponse, HttpHeaders, HttpResponse } from "./angular-http.mjs";

// Fake timers for every test, so no real 15 second timer keeps Node waiting
test.mock.timers.enable({ apis: ["setTimeout"] });

const requests = await import("../src/shapes/requests.js");

const SHAPES_URL = "https://shapes.approov.io/v3/shapes";
const HELLO_URL = "https://shapes.approov.io/hello";

// A stand-in for HttpClient: keeps each request so the test can answer it,
// and counts the requests that were cancelled
const fakeClient = () => {
    const sent = [];
    const cancelled = [];
    return {
        sent,
        cancelled,
        send: (url, done) => {
            const number = sent.length + 1;
            sent.push({ url, done });
            return () => cancelled.push(number);
        }
    };
};

const ok = (body, requestId) =>
    new HttpResponse({ status: 200, body, headers: new HttpHeaders(requestId ? { "X-Request-ID": requestId } : {}) });

test("a result arrives, is logged and clears busy", () => {
    const lines = [];
    requests.reset((line) => lines.push(line));
    const client = fakeClient();
    assert.equal(requests.startRequest("shape", SHAPES_URL, client.send), true);
    assert.equal(requests.getState().busy, "shape");
    client.sent[0].done(ok(JSON.stringify({ shape: "Circle", status: "ok" }), "abc"));
    const state = requests.getState();
    assert.equal(state.busy, null);
    assert.equal(state.outcome.title, "Circle");
    assert.deepEqual(lines, ["Shapes GET /v3/shapes 200 - abc"]);
});

test("taps while a request is in flight are ignored", () => {
    requests.reset(() => {});
    const client = fakeClient();
    assert.equal(requests.startRequest("shape", SHAPES_URL, client.send), true);
    assert.equal(requests.startRequest("hello", HELLO_URL, client.send), false);
    assert.equal(requests.startRequest("shape", SHAPES_URL, client.send), false);
    assert.equal(client.sent.length, 1);
    client.sent[0].done(new HttpErrorResponse({ status: -3, error: "Host could not be resolved" }));
    assert.equal(requests.startRequest("hello", HELLO_URL, client.send), true);
    assert.equal(client.sent.length, 2);
});

test("after 15 seconds the request is cancelled and shows the timeout", () => {
    const lines = [];
    requests.reset((line) => lines.push(line));
    const client = fakeClient();
    requests.startRequest("shape", SHAPES_URL, client.send);
    test.mock.timers.tick(14999);
    assert.equal(requests.getState().busy, "shape");
    test.mock.timers.tick(1);
    const state = requests.getState();
    assert.equal(state.busy, null);
    assert.equal(state.outcome.pill, "No response");
    assert.equal(state.outcome.body, "The request timed out after 15 seconds.");
    assert.deepEqual(client.cancelled, [1]);
    // a late answer changes nothing
    client.sent[0].done(ok(JSON.stringify({ shape: "Circle" })));
    assert.equal(requests.getState().outcome.body, "The request timed out after 15 seconds.");
    assert.deepEqual(lines, ["Shapes GET /v3/shapes no-response - -"]);
});

test("a result before the timeout cancels the timer", () => {
    requests.reset(() => {});
    const client = fakeClient();
    requests.startRequest("hello", HELLO_URL, client.send);
    test.mock.timers.tick(5000);
    client.sent[0].done(ok("Hello, World!"));
    test.mock.timers.tick(20000);
    assert.equal(requests.getState().outcome.title, "Connected");
    assert.deepEqual(client.cancelled, []);
});

test("only a shape response changes the install signature", () => {
    requests.reset(() => {});
    const client = fakeClient();
    requests.startRequest("shape", SHAPES_URL, client.send);
    client.sent[0].done(ok(JSON.stringify({ shape: "Square", message_signature: { install: "valid" } })));
    assert.equal(requests.getState().installSignature, "valid");
    requests.startRequest("shape", SHAPES_URL, client.send);
    client.sent[1].done(new HttpErrorResponse({ status: 400, error: JSON.stringify({ error: { code: "signature_invalid" } }) }));
    assert.equal(requests.getState().installSignature, "valid");
    requests.startRequest("hello", HELLO_URL, client.send);
    client.sent[2].done(ok("Hello"));
    assert.equal(requests.getState().installSignature, "valid");
});

test("a listener that subscribes later sees the request in flight and its result", () => {
    requests.reset(() => {});
    const client = fakeClient();
    requests.startRequest("shape", SHAPES_URL, client.send);
    // a screen drawn again mid-request reads the state, then subscribes
    assert.equal(requests.getState().busy, "shape");
    const seen = [];
    const stop = requests.subscribe((state) => seen.push(state.outcome && state.outcome.title));
    client.sent[0].done(ok(JSON.stringify({ shape: "Rectangle" })));
    assert.deepEqual(seen, ["Rectangle"]);
    stop();
});

test("a send that throws shows No response", () => {
    requests.reset(() => {});
    requests.startRequest("shape", SHAPES_URL, () => { throw new Error("client missing"); });
    const state = requests.getState();
    assert.equal(state.busy, null);
    assert.equal(state.outcome.pill, "No response");
    assert.equal(state.outcome.body, "client missing");
});
