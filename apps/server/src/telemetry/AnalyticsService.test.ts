import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as AnalyticsService from "./AnalyticsService.ts";

it.effect("discards events without a transport or installation identity", () =>
  Effect.gen(function* () {
    const analytics = yield* AnalyticsService.AnalyticsService;
    assert.isFalse(yield* analytics.record("server.boot.heartbeat"));
    assert.isFalse(yield* analytics.record("feature.used", {}, { anonymous: true }));
    yield* analytics.flush;
  }).pipe(Effect.provide(AnalyticsService.layer)),
);
