# Test Doubles

Use the least powerful double that makes a real boundary deterministic:

- **Stub:** returns a controlled response.
- **Fake:** provides a lightweight working implementation, such as an in-memory repository.
- **Mock or spy:** records interactions for assertions; reserve this for interactions that are contractual behavior.

## Good boundaries for doubles

- third-party APIs and SDKs
- time and scheduling
- randomness and generated identifiers
- network access
- filesystem access when a temporary real filesystem is unsuitable
- expensive infrastructure when a test database or local service is impractical
- an owned adapter behind an established interface while testing its caller

Prefer a real test database or local service when its semantics are central to the behavior and it remains fast and deterministic.

## Avoid mocking internal structure

Do not replace owned collaborators merely because they are separate classes or files. A test that mocks each internal hop usually specifies the current architecture instead of the outcome.

Prefer:

```typescript
const payments = new StubPayments({ approved: true });
const checkout = createCheckout({ payments });

expect(await checkout.submit(validCart)).toMatchObject({ status: "confirmed" });
```

Avoid interaction-only assertions unless they express a promise:

```typescript
expect(payments.charge).toHaveBeenCalledWith(cart.total);
```

The interaction may be contractual when, for example, an idempotent retry must not charge twice. In that case, assert the meaningful constraint rather than every incidental call:

```typescript
await checkout.submit(request);
await checkout.submit(request);

expect(payments.chargesFor(request.id)).toHaveLength(1);
```

## Keep doubles honest

When an owned or third-party boundary is consequential:

1. Give the boundary a small, typed interface.
2. Keep the fake or stub behavior simple and unconditional where possible.
3. Add contract tests that run the same expectations against the double and real adapter.
4. Avoid reproducing transport parsing, routing, or business rules inside mock setup.

If the double needs complex branching to imitate production, use a more realistic boundary test or redesign the seam.

