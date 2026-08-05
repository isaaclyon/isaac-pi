# Test Quality

## Behavior over implementation

A durable test describes a capability through an interface a caller uses:

```typescript
test("a valid cart can be checked out", async () => {
  const result = await checkout(validCart, validPaymentMethod);

  expect(result.status).toBe("confirmed");
  expect(result.orderId).toBeDefined();
});
```

Both assertions describe one outcome: successful checkout. Splitting them would add ceremony without creating clearer behavioral boundaries.

Avoid tests whose only claim is that an internal collaborator was called:

```typescript
test("checkout calls payment processing", async () => {
  await checkout(validCart, validPaymentMethod);

  expect(paymentProcessor.process).toHaveBeenCalled();
});
```

That test can pass while checkout returns the wrong result, and it can fail after a harmless internal refactor.

## Independent expectations

An expectation must have an independent source of truth.

```typescript
// Weak: the test repeats the same calculation the implementation may use.
const expected = items.reduce((sum, item) => sum + item.price, 0);
expect(calculateTotal(items)).toBe(expected);

// Strong: the worked example has a known result.
expect(calculateTotal([{ price: 10 }, { price: 5 }])).toBe(15);
```

Useful sources include:

- an acceptance criterion or protocol specification
- a hand-worked example
- a known literal or fixture
- an invariant independent of the implementation strategy
- a trusted reference implementation used for differential testing

## Sensitive but stable

A good test balances two properties:

- **Sensitive:** it fails when promised behavior is absent or wrong.
- **Stable:** it does not fail merely because internal structure changes.

During the red step, prove sensitivity by observing the intended failure. During later refactoring, stability comes from exercising a public seam rather than private structure.

## Warning signs

Reconsider a test when:

- its name describes method calls rather than caller-visible behavior
- it reaches private methods or module internals
- a harmless refactor requires rewriting most mocks
- setup contains branching logic that mirrors production dispatch
- the expected value repeats the production algorithm
- a large snapshot obscures which behavior matters
- it passes before the requested behavior exists
- it fails because the harness is broken rather than because behavior is missing

