# Viva preparation

Be explicit: code exists for many paths, but runtime verification is incomplete.

## Task 1

**Why one history?** The20-item display projects the canonical50-item history.

**How are duplicates merged?** Maximum timestamp wins per product ID.

**How are limits enforced?** The sorted merged array is sliced to 50.

**How is anonymous state persisted?** Five AsyncStorage chunks; native JWTs separately use SecureStore. Browser persistence is verified.

**What happens at login?** Anonymous entries are posted then cleared on success.

**What prevents lost updates?** Version compare-and-swap with bounded retries.

**Is sync real time?** Authenticated SSE invalidation plus MongoDB change streams now trigger re-fetches; native/device timing is unverified.

**What evidence exists?** Pure history and real concurrent DB merge tests pass; browser anonymous/login flow also passes.

## Task 2

**Why transactions?** Stock, order, queue and cart changes must commit together.

**What identifies a cart row?** User, product and SKU unique index.

**Why store quoted price?** Checkout can reject unnoticed price changes.

**How is total calculated?** Integer minor-unit price times quantity, summed server-side.

**How is overselling addressed?** Conditional stock decrement inside a transaction.

**What does save later change?** A boolean on the same variant-preserving row.

**What if the database is standalone?** Transaction checkout fails; no unsafe fallback.

**Are concurrency tests proven?** Real MongoDB replica-set tests verify concurrent adds, checkout idempotency and rollback.

## Task 3

**Which signals matter?** Browsing, wishlist, purchases, favorite categories and popularity.

**Explain weights.** Views decay with weight3; wishlist5; purchases4; favorites6.

**Explain normalization.** Affinity and popularity are each divided by their maximum with floor1.

**Explain final score.** 60% normalized affinity plus15% category/brand/price similarity plus25% normalized popularity.

**What happens for new users?** Only popularity contributes; deterministic ID breaks ties.

**Why no collaborative filtering?** The supplied sparse catalog lacks a reliable user-interaction matrix.

**What does the benchmark prove?** Only synthetic ranking sanity and measured JavaScript execution time.

**What is the scaling limitation?** All products are loaded and sorted; no measured database query latency.

## Task 4

**Is native push working?** Real Expo adapter exists but is disabled by default; tests use explicitly local transport and do not prove device delivery.

**What categories exist?** Order,payment,shipping,delivery,price-drop,back-in-stock,promotion,abandoned-cart.

**Why a persistent queue?** Events survive process lifetime in MongoDB.

**How are duplicates blocked?** Unique event key.

**How are preferences used?** Worker skips categories listed in Activity.disabled.

**How are tokens protected?** Authenticated ownership and a unique token index.

**How do retries work?** Processing exceptions reschedule exponentially up to five attempts.

**What is unfinished?** Native permission/token acquisition and disabled-by-default push adapter are implemented. Physical Android delivery passed with the owner’s configured Expo and Firebase projects.

## Task 5

**How is system mode resolved?** React Native useColorScheme inside the provider.

**Where is selection saved?** SecureStore theme key and authenticated Activity patch.

**Is it AsyncStorage?** Yes; required AsyncStorage is installed and used for preferences/history.

**What is centralized?** Provider plus initial color/spacing/radius/font/icon tokens.

**Does every screen update?** Screen style factories and shared text/input defaults consume the palette; visual coverage still needs device verification.

**Do remote devices synchronize?** SSE invalidation fetches backend preference changes; device behavior is unverified.

**Is account switching isolated?** Storage keys are per-account; provider resets on identity change and guards stale refresh responses.

**What should be tested next?** Restart, system changes, remote updates and all screen contrast states.

## Task 6

**Why snapshots?** Catalog edits must not change purchased names, prices or variants.

**How are filters combined?** One owner-scoped query with optional status,payment,date conditions.

**How is invoice access secured?** Bearer user must own the order.

**How is reorder priced?** Current catalog prices and current variant stock are checked.

**What can be cancelled?** Processing orders only, with transactional stock restoration.

**What does return do?** Records request for delivered orders; operator approves Returned transactionally, then signed refunded event completes a simulated refund.

**How are payment signatures checked?** HMAC SHA256 over raw bytes and timing-safe comparison.

**How are repeated payment events handled?** Unique event IDs inside the payment transaction; audit stored in PaymentEvent.


## Final physical Android verification update
The corrected app installed and launched on a physical Moto G85 5G. Android notification permission, device registration, actual Expo/FCM delivery (receipt `ok` and active device notification), notification tap routing to the matching order and native invoice save were verified. See [NATIVE_VERIFICATION.md](NATIVE_VERIFICATION.md) and native-build-output.txt. The tested Android build uses Expo-compatible react-native-svg 15.8.0. Physical iOS verification remains separate.
