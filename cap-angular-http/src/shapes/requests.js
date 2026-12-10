// The one request in flight, and the last result. They live here, apart from
// the screen, so the screen can be drawn again at any time and still show a
// request that is in flight or a result that came back meanwhile.

import * as outcomes from "./outcome.js";

const initialState = () => ({
    // "hello" or "shape" while a request is in flight, else null
    busy: null,
    // the outcome of the last request, or null before the first one
    outcome: null,
    // message_signature.install from the last shape response
    installSignature: null
});

let state = initialState();
let listeners = [];
// goes up on reset, so a request from before a reset changes nothing
let generation = 0;
let log = (line) => console.log(line);

function update(changes) {
    state = Object.assign({}, state, changes);
    listeners.slice().forEach((listener) => listener(state));
}

// Calls listener(state) after every change. Returns a function that stops it.
export function subscribe(listener) {
    listeners.push(listener);
    return () => {
        listeners = listeners.filter((other) => other !== listener);
    };
}

export function getState() {
    return state;
}

// Sends one request with send(url, done), which calls done(result) with the
// HttpResponse or HttpErrorResponse, and returns a function that cancels the
// request. Gives up after TIMEOUT_MS: the request is cancelled, and the
// result does not wait for it. Calls done(outcome) once.
export function runRequest(hello, url, send, done) {
    let finished = false;
    let cancel = null;
    const timer = setTimeout(() => {
        if (finished) {
            return;
        }
        finished = true;
        if (typeof cancel === "function") {
            try {
                cancel();
            } catch (e) {
                // the request may have ended already
            }
        }
        done(outcomes.fromTimeout());
    }, outcomes.TIMEOUT_MS);

    function finish(result) {
        if (finished) {
            return;
        }
        finished = true;
        clearTimeout(timer);
        done(outcomes.fromHttpResult(hello, result));
    }

    try {
        cancel = send(url, finish);
    } catch (error) {
        finish({ status: -1, error: error && error.message ? error.message : String(error) });
    }
}

// Starts a request unless one is in flight. Taps while a request is in flight
// are ignored, and a failed request is never retried. Returns false when the
// tap was ignored.
export function startRequest(kind, url, send) {
    if (state.busy) {
        return false;
    }
    update({ busy: kind });
    const started = generation;
    runRequest(kind === "hello", url, send, (outcome) => {
        if (started !== generation) {
            return;
        }
        log(outcomes.logLine(outcomes.pathOf(url), outcome));
        const changes = { busy: null, outcome };
        // only a shape response changes what the meter shows for v5
        if (outcome.isShape) {
            changes.installSignature = outcome.installSignature;
        }
        update(changes);
    });
    return true;
}

// For the tests: back to the state at launch, and where log lines go
export function reset(logger) {
    generation += 1;
    listeners = [];
    log = logger || ((line) => console.log(line));
    state = initialState();
}
