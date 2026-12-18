# API reference

JSON request/response unless PDF/raw webhook. Shopping routes require `Authorization: Bearer <token>`. User IDs in legacy URL paths are ignored; token subject determines ownership. Error body `{message}`. Typical statuses: 400 invalid input, 401 authentication/signature failure, 404 missing item, 409 conflicts, 500 database/configuration errors.

| Endpoint | Inputs | Result |
|---|---|---|
| POST /user/signup | fullName,email,password | user,token |
| POST /user/login | email,password | user,token |
| GET /product, /product/:id, /category | public | original catalog |
| GET /activity | bearer | views,theme,favorites,disabled |
| POST /activity/views | views:[{productId,at epoch ms}], max50 | views,recent |
| PATCH /activity | theme system/light/dark; favorites string[]; disabled category[] | preferences |
| GET /activity/recommendations | bearer | recommendations with scores/reasons; continueShopping |
| GET /bag/:userid | bearer | populated cart including saved rows |
| POST /bag | productId,sku or size,quantity | cart row |
| PATCH /bag/:id | version,quantity and/or saved | updated row;409 stale |
| DELETE /bag/:id | bearer | ok |
| GET /wishlist/:userid | bearer | populated wishlist |
| POST /wishlist | productId | unique item |
| DELETE /wishlist/:id | bearer | ok |
| POST /order/create/:userId | Idempotency-Key header; shippingAddress,paymentMethod | immutable order |
| GET /order/user/:userid | page,limit<=50,status,paymentMethod,from,to ISO dates,sort oldest/total/default newest | with page: items,total,page,limit,pages; otherwise legacy array |
| GET /order/:id/invoice | bearer | application/pdf attachment |
| POST /order/:id/reorder | bearer | ok; current-price cart |
| POST /order/:id/cancel | Processing only | ok |
| POST /order/:id/return | Delivered only | request recorded |
| POST /payment/webhook | raw JSON eventId,orderId,status paid/failed/refunded,amount; x-signature hex HMAC | ok |
| GET /notifications | bearer | last100 notifications |
| GET /notifications/categories | bearer | category names |
| POST /notifications/devices | token ExponentPushToken[...] | owned token |
| DELETE /notifications/devices | token | ok |

Example merge body: `{"views":[{"productId":"<catalog ObjectId>","at":1797436800000}]}`. Obtain a real catalog ID locally. Payment simulator: `node scripts/sign-payment.js event.json`, with PAYMENT_WEBHOOK_SECRET set; use resulting x-signature only against localhost. Do not use real payment details.


Additional endpoints in final revision:
- GET /sync: bearer-authenticated SSE `change` events. Re-fetch state on each change/reconnect; no private payload in event.
- GET /bag/validate: owner cart stock/price comparison.
- PATCH /bag/:id: supports acceptPrice:true with version; price is read from product.
- PATCH /admin/products/:id: price or sku+stock; x-admin-key required.
- PATCH /admin/orders/:id: valid status transition; x-admin-key required.
- POST /admin/campaigns: stable key and message; x-admin-key required.

Operator key is a separate secret, minimum32 characters, compared timing-safely. Missing/invalid key returns403. These routes are for local operator demonstrations, never mobile credentials. No real shipping/payment provider is integrated.

Final native integration: POST /notifications/devices accepts ExpoPushToken[...] or ExponentPushToken[...]. AsyncStorage is installed. Native registration is explicitly user initiated in Notifications and requires a physical device + own EAS project. Logout removes the registered token from the authenticated account. NOTIFICATION_TRANSPORT defaults to local; optional Expo adapter records ticket acceptance rather than guaranteed delivery.
