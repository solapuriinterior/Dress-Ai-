# Dress AI SaaS pricing and billing architecture

Status: design baseline for implementation. Prices below are launch proposals, not published commitments.

## Product model

Dress AI is a multi-tenant B2B SaaS. Each authenticated owner manages one or more shops; each shop has its own catalogue, branding, embed configuration, usage limits and billing relationship. Customers use a shop's fitting room without receiving access to the owner's dashboard.

## Revenue model: subscription + prepaid credits

Use a hybrid model:
- A monthly or annual subscription unlocks the shop dashboard, catalogue, embed/API access and a monthly included try-on allowance.
- Every successful billable try-on consumes one credit (the exact credit cost can vary by AI model/quality and is stored in server-side configuration).
- When included credits run out, the shop can buy a prepaid top-up or enable an explicitly opted-in auto top-up.
- Failed provider jobs and cancelled jobs before provider acceptance do not consume customer credits. Provider cost reconciliation is tracked separately.
- Credits are non-transferable between shops by default. Refunds/adjustments are append-only ledger entries, never edits to historical ledger rows.

## Proposed launch tiers (draft)

| Tier | Monthly price (India) | Included credits | Intended customer |
| --- | ---: | ---: | --- |
| Starter | ₹999 | 100 | Small boutique |
| Growth | ₹2,999 | 500 | Growing clothing store |
| Pro | ₹5,999 | 1,500 | High-volume retailer |
| Enterprise | Quote | Custom | Multi-location / brand |

International prices should be configured per currency and market after payment-provider, tax and FX review. Do not simply convert INR at request time. Store integer minor units (paise/cents) and ISO currency codes. Annual billing can be introduced with a separately configured annual price rather than calculating it in the browser.

Top-up packs are a separate catalogue (for example 100 / 500 / 1,000 credits). Final price, expiry policy and market availability must be set before checkout is enabled.

## Core data model

- `saas_plans`: stable plan key, public display name, active flag and entitlements.
- `saas_plan_prices`: plan, billing interval, market, ISO currency, integer amount in minor units, provider price reference and effective dates.
- `shop_subscriptions`: shop, plan, provider, provider customer/subscription IDs, status, period boundaries and cancellation state.
- `credit_wallets`: one wallet per shop, cached available balance and optimistic version. Balance is a cache; the ledger is the source of truth.
- `credit_ledger`: append-only grants, reservations, captures, releases, purchases, refunds and admin adjustments. Include shop ID, amount (signed integer), reason, source reference and idempotency key.
- `billing_events`: verified webhook event IDs and processing status for deduplication and audit.
- `checkout_sessions`: server-created checkout attempts and their status; never trust a browser-supplied amount or plan entitlement.

All tenant-owned rows carry `shop_id`. RLS must verify that the authenticated user owns the shop via the existing shop ownership relationship. Public shop visitors must not be able to read subscription, wallet, ledger or billing-event rows.

## Safe usage reservation

1. Server authenticates the owner and resolves the shop from the database.
2. Server reads current subscription status and effective entitlements.
3. A Postgres transaction locks the shop wallet and atomically reserves credits using a unique idempotency key.
4. Only after reservation succeeds does the server submit the AI job.
5. On successful completion, reservation is captured. On a retryable/provider failure, reservation is released.
6. Webhook and job callbacks are idempotent; duplicate events cannot grant or consume credits twice.

Never accept shop ID, price, credit quantity, role, subscription status or wallet balance as trusted browser input. Use server-only credentials for billing and AI provider calls.

## Payment provider boundary

Implement a provider-neutral server interface:
- `createCheckoutSession`
- `verifyWebhook`
- `getSubscription`
- `cancelSubscription`
- `refundPayment`

Razorpay is a candidate for India-first INR checkout; Stripe is a candidate for supported international markets. Enable only providers and currencies supported by the merchant's country, account, tax setup and current provider terms. Provider secrets remain server-only. Never mark an order paid from the checkout return URL; only a verified webhook or server-side provider confirmation can do that.

## Rollout sequence

1. Confirm the connected Supabase project and inspect current applied schema before any DDL.
2. Add plan/price catalog and tenant-scoped subscription, wallet, ledger and webhook tables with RLS.
3. Add atomic reserve/capture/release SQL functions and tests for concurrency and duplicate requests.
4. Add server-only billing provider adapter and signed webhook endpoint.
5. Add owner billing page: current plan, usage, invoices/checkout, top-ups and cancellation.
6. Add platform-admin controls with audited manual adjustments.
7. Test India and international checkout in provider sandbox; verify taxes, refunds, failed renewals, grace period and webhook replay.
8. Launch behind feature flags. Do not enable paid checkout or auto top-up until legal entity, tax, provider account and refund terms are confirmed.

## Decisions still required before live billing

- Select the exact Supabase project/account for schema writes.
- Confirm legal merchant country/entity and available payment-provider accounts.
- Confirm international launch countries and currencies.
- Finalize top-up packs, expiry/refund rules, included credit policy and taxes.
- Confirm whether one owner can own multiple shops and whether a subscription is per shop or per owner.

## Non-goals for the first billing release

Do not add consumer subscriptions, automatic FX conversion, transferable credits, usage-based invoices, or automatic top-ups until the basic ledger and webhook reconciliation are proven.
