# Offline demonstration guide

## Preparation
Run README setup with a LOCAL replica set and locally available Expo dependencies. Seed only an isolated myntra_demo database. Use the self-contained `npm run demo` replica-set launcher and included web build as described in README. Synthetic products are prefixed [SYNTHETIC], have no downloaded images, and provide60 records for limit demonstrations.

## Activity and recommendations
Browse21 then51 products anonymously; Home should show the latest20. Revisit one and verify it moves to front without duplication. Login; inspect Activity.views <=50 and anonymous storage cleared. Open a second authenticated device and view another product: authenticated SSE invalidation should refresh Home. Use separate accounts to check isolation. Wishlist a category, choose Profile favorite categories, and purchase another category; inspect recommendation scores/reasons and purchased exclusions. Automated independent signal tests provide deterministic synthetic evidence.

## Cart and checkout
Product → choose explicit size/color/SKU → add. Bag → increase/decrease quantity → Save for Later → Restore. Saved state preserves variants and is excluded from total. In a separate local operator terminal, change inventory/price; refresh and observe warnings. Accept current price explicitly. Checkout → enter full shipping details → COD → place order. Verify server total, snapshots, stock decrement, cleared unsaved cart and order notification in MongoDB. Use integration.test.js with dedicated myntra_test replica set for concurrent adds, checkout idempotency and rollback checks.

## Orders
Orders → combine status/payment/from/to filters, choose sort and paginate. Expand an order for address, payment and timeline. Download invoice (web file or native app document path), reorder at current prices, cancel a Processing order and observe stock restored once. Operator transitions below can move another order to Delivered; request return in app, then approve Returned via operator route. Paid cancellation/return records refund-pending; signed local refunded event completes simulated refund.

## Operator-only local event simulation
Use localhost backend URL and `x-admin-key` set to the local ADMIN_SECRET; never include that secret in screenshots or the app.
- PATCH /admin/products/:id body {"price":99} emits wishlist price-drop if lower.
- PATCH /admin/products/:id body {"sku":"actual SKU","stock":10} emits back-in-stock when total stock rises from0.
- PATCH /admin/orders/:id body {"status":"Shipped"}, then Delivered, then after return request Returned.
- POST /admin/campaigns body {"key":"demo-campaign-1","message":"Synthetic local promotion"}. Repeating key does not duplicate events.
- Leave unsaved cart stale for1 hour; worker schedules reminder keyed to last change. For a deterministic local demonstration set only synthetic fixture updatedAt to over1 hour ago via MongoDB and record that manipulation.

Create local event.json with eventId,orderId,status paid/failed/refunded,amount. Set PAYMENT_WEBHOOK_SECRET and run `node scripts/sign-payment.js event.json`; POST exact same bytes to /payment/webhook with returned x-signature. No real transaction occurs. Tamper bytes and expect401; replay identical event and verify one audit row.

## Notifications and themes
Profile → Notifications → toggle category preference → trigger an event → inspect inbox/status/log. Tap update to navigate. Local-test does NOT mean native delivery. Native registration UI is implemented. On a physical device, configure your own EAS project ID and use Enable native push. External sending is off unless NOTIFICATION_TRANSPORT=expo is intentionally configured.
Profile → system/light/dark → check Home, category, product, bag, checkout, wishlist, profile, notifications, orders and auth screens. Restart; change system mode; repeat on second device and switch accounts. Browser checkout, theme restart and two-context sync were observed; physical-device checks remain manual. Profile favorite categories are persisted and affect ranking.


## Final physical Android verification update
The corrected app installed and launched on a physical Moto G85 5G. Android notification permission, device registration, actual Expo/FCM delivery (receipt `ok` and active device notification), notification tap routing to the matching order and native invoice save were verified. See [NATIVE_VERIFICATION.md](NATIVE_VERIFICATION.md) and native-build-output.txt. The tested Android build uses Expo-compatible react-native-svg 15.8.0. Physical iOS verification remains separate.
