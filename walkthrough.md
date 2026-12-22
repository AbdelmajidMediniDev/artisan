# Security Summary

**Reviewed Files**: 28
**Issues Resolved**: 11

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Seller Ownership & Fallback | `server.ts` | 123 | Seller routes fell back to a default artisan ID when `artisanId` was missing and did not verify `artisan.userId` ownership against the signed-in user. | High | Fixed | Added `resolveSellerArtisan` returning an explicit error when `artisanId` is absent or `artisan.userId !== req.auth.userId`, plus approval status checks on mutations. |
| Role Assignment on Registration | `server.ts` | 438 | Registration accepted role values cleanly, requiring explicit enforcement that administrative roles can never be claimed from client payloads. | High | Fixed | Enforced server-side allowlist mapping any unrecognized or `admin` role submission to least-privilege `customer`. |
| Query Injection & Type Coercion | `server/auth.ts` | 113, 136 | Object/operator payloads in email, ID, or numeric fields could pass loose checks or propagate to database queries. | High | Fixed | Added `isValidEmail`, `isSafeId`, strict `asString`, and object-rejecting `asPositiveNumber` across auth, catalog, order, seller, and admin endpoints. |
| JWT Algorithm & Issuer Pinning | `server/auth.ts` | 24 | Token signing/verification did not explicitly pin algorithm and issuer claims. | Medium | Fixed | Pinned `HS256` and `issuer: 'artisan.tn'` in both `signToken` and `verifyToken` and checked live account `active` status on every request. |
| CORS & Security Headers | `server.ts` | 157, 169 | Missing CORS origin restrictions and defensive response headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, `/uploads` CSP). | Medium | Fixed | Disabled `X-Powered-By`, added security headers, enforced strict origin validation on `/api/*`, and sandboxed `/uploads` with `default-src 'none'; sandbox`. |
| API Abuse & Brute Force | `server/auth.ts`, `server.ts` | 214, 194 | Auth, mutation, and catalog endpoints had no request throttling and shared a large JSON payload limit. | Medium | Fixed | Added sliding-window `authLimiter` (30 req/15m), `mutationLimiter` (60 req/m), `apiLimiter` (300 req/m), and `250kb` global JSON body limit (`4mb` on `/api/uploads`). |
| Sensitive Field Exposure | `server/auth.ts`, `server.ts` | 200, 105 | Public artisan, product, and customer order payloads included internal `commissionRate`, `commissionAmount`, and internal `userId` values. | Medium | Fixed | Added `sanitizeArtisanPublic`, `sanitizeProductPublic`, and `sanitizeOrderForCustomer` to strip internal commercial and account fields. |
| Duplicate Cart Line Stock Bypass | `server.ts` | 844 | Submitting duplicate lines for the same `productId` in `POST /api/orders` checked stock per line instead of total quantity. | Medium | Fixed | Aggregated requested quantities per `productId` before validating stock and max line quantity limits, and switched order codes to `crypto.randomInt`. |
| Order Cross-Account Access | `server.ts` | 947 | Order lookup required strict separation between buyer, involved seller, and admin. | High | Fixed | Enforced explicit ownership verification in `GET /api/orders/:id` allowing access only to the buyer, an artisan fulfilling an item, or an admin. |
| Admin Self-Lockout | `server.ts` | 1434 | An admin account could accidentally suspend or demote itself via `PATCH /api/admin/users/:id`. | Low | Fixed | Blocked self-suspension (`active: false`) and self-demotion on the active administrator's own ID. |
| CSV Formula Injection | `src/pages/admin/AdminReportsPage.tsx` | 37 | Admin CSV export wrote raw string fields that could be evaluated as formulas in spreadsheet software. | Medium | Fixed | Added `csvCell` escaping leading `=`, `+`, `-`, `@`, tab, and carriage return characters alongside standard CSV quoting. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Password Storage | `server.ts` | Passwords are hashed with `bcryptjs` (`hashSync` / `compareSync`) and `passwordHash` is stripped by `sanitizeUser`. |
| Raster Image Uploads | `server.ts` | Uploads require authentication, enforce 2.5 MB size cap, validate base64 prefix and binary magic bytes (JPEG/PNG/WEBP), and write UUID filenames inside resolved `UPLOAD_DIR`. |
| Safe Image URLs | `server/auth.ts` | `asSafeImageUrl` rejects traversal (`..`, `\`), control chars, and non-HTTPS schemes (`javascript:`, `data:`, `file:`) for persisted URLs. |
| XSS Protection | `src/` | React JSX auto-escapes rendered values without raw HTML sinks outside JSON-LD script tags safely serialized via `JSON.stringify`. |
| Secret Handling | `server/auth.ts`, `.env.example` | Secrets are read server-side from `process.env` (`JWT_SECRET`, `MONGODB_URI`) and never exposed to client bundles. |

## PoC Verification

### Unauthenticated & Privilege Escalation Protection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Role & Ownership Enforcement |
| Impact | High |
| Affected File | `server.ts:438`, `server.ts:974`, `server.ts:1408` |
| Test Scenario | `POST /api/auth/register` with `role: "admin"`, customer requests to `/api/seller/dashboard` and `/api/admin/users`, and seller cross-shop `PUT`/`DELETE /api/seller/products/prod-4`. |

#### How It Was Fixed
Registration clamps non-seller roles to `customer`, `requireRole` gates seller/admin routes, and `resolveSellerArtisan` plus per-resource ownership checks block cross-atelier modifications.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/auth/register` receives `{ role: "admin" }` at `server.ts:438` | Assigned `role = 'customer'` |
| 2 | Customer token calls `/api/seller/dashboard` or `/api/admin/users` (`server.ts:976`, `1408`) | Rejected at `requireRole` with HTTP `403` |
| 3 | Seller A token sends `PUT /api/seller/products/prod-4` (`server.ts:1169`) | Ownership mismatch returns HTTP `403` |

#### Conclusion
**Fix Verified** - Neither registration tampering nor cross-account seller/admin calls can gain elevated privileges or modify another artisan's catalog.

### Query Injection & Malformed Input Rejection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Object / Operator Injection & Unsafe Path Parameters |
| Impact | High |
| Affected File | `server/auth.ts:113`, `server.ts:508`, `server.ts:660` |
| Test Scenario | `POST /api/auth/login` with `email: {"$gt": ""}`, and `GET /api/products/bad$id`. |

#### How It Was Fixed
Strict string and identifier validators (`isValidEmail`, `isSafeId`, `asPositiveNumber`) reject non-primitive objects and special characters before database lookups.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/auth/login` passes `req.body.email` to `asString` (`server.ts:506`) | Non-string object returns `null` |
| 2 | `isValidEmail` fails at `server.ts:508` | Rejected with HTTP `400` before `db.findUserByEmail` |
| 3 | `GET /api/products/bad$id` checks `isSafeId` (`server.ts:660`) | Rejected with HTTP `400` |

#### Conclusion
**Fix Verified** - Object payloads and unsafe identifier characters are rejected prior to database queries.

### Duplicate-Line Stock Bypass & Cross-Customer Order Access
#### Summary
| Field | Value |
|---|---|
| Issue Type | Stock Validation Bypass & Order Access Control |
| Impact | High |
| Affected File | `server.ts:844`, `server.ts:947` |
| Test Scenario | `POST /api/orders` with duplicate line items exceeding stock, and Customer B calling `GET /api/orders/:id` for Customer A's order. |

#### How It Was Fixed
Order creation sums quantities per `productId` prior to stock validation, and `GET /api/orders/:id` verifies buyer, involved seller, or admin identity.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/orders` aggregates quantities in `requestedTotals` (`server.ts:844`) | Combined quantity compared against `product.stock` at line `875` -> HTTP `400` |
| 2 | `GET /api/orders/:id` checks `isAdmin`, `isOwner`, and `isOrderSeller` (`server.ts:958-965`) | Unauthorized buyer receives HTTP `403` |

#### Conclusion
**Fix Verified** - Stock limits cannot be bypassed via split cart lines and order details remain private to authorized parties.

### Magic-Byte Upload Spoofing & Untrusted CORS Origins
#### Summary
| Field | Value |
|---|---|
| Issue Type | Malicious File Upload & Permissive Origin Handling |
| Impact | Medium |
| Affected File | `server.ts:44`, `server.ts:169`, `server.ts:395` |
| Test Scenario | Authenticated `POST /api/uploads` submitting SVG markup under `data:image/png;base64,...`, and API request with `Origin: https://evil.example`. |

#### How It Was Fixed
The CORS middleware rejects unapproved `Origin` headers with HTTP `403`, and `/api/uploads` verifies JPEG/PNG/WEBP magic bytes before saving any file.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `Origin: https://evil.example` checked against `allowedOrigins` (`server.ts:174`) | Blocked with HTTP `403` |
| 2 | Upload buffer inspected by `detectImageExtension(buf)` (`server.ts:411`) | SVG payload returns `null` -> HTTP `400`, no file written |

#### Conclusion
**Fix Verified** - Spoofed non-raster uploads and untrusted cross-origin API requests are blocked at the server boundary.
