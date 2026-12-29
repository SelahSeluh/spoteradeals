-- Dedicated Spotera commerce database, server role only. No public Data API access.
create schema if not exists spotera;
revoke all on schema spotera from public;
-- Separate row tables preserve existing record representation for migration compatibility.
do $$
declare t text;
begin
 foreach t in array array['users','bookings','audit_logs','points_ledger','family_requests','family_quotes','verified_ratings','merchant_applications','partner_tickets','payment_reversals'] loop
  execute format('create table if not exists spotera.%I (environment text not null check(environment in (''production'',''sandbox'')), id text not null check(length(id) between 1 and 256), data jsonb not null check(jsonb_typeof(data) = ''object''), primary key(environment,id))',t);
  execute format('alter table spotera.%I enable row level security',t);
  execute format('revoke all on spotera.%I from public',t);
 end loop;
end;
$$;
create table if not exists spotera.migration_state(environment text primary key check(environment in ('production','sandbox')), source_checksum text not null, source_counts jsonb not null, imported_at timestamptz not null default now());
alter table spotera.migration_state enable row level security;
revoke all on spotera.migration_state from public;
-- Uniqueness provides defense in depth independently of server transaction checks.
create unique index if not exists spotera_users_email on spotera.users(environment,lower(data->>'email'));
create unique index if not exists spotera_booking_voucher on spotera.bookings(environment,(data->>'bookingCode')) where coalesce(data->>'bookingCode','')<>'';
create unique index if not exists spotera_checkout_session on spotera.bookings(environment,(data->>'checkoutSessionId')) where coalesce(data->>'checkoutSessionId','')<>'';
create unique index if not exists spotera_payment_intent on spotera.bookings(environment,(data->>'paymentIntentId')) where coalesce(data->>'paymentIntentId','')<>'';
create unique index if not exists spotera_ledger_booking_type on spotera.points_ledger(environment,(data->>'bookingId'),(data->>'type'));
create unique index if not exists spotera_quote_request_business on spotera.family_quotes(environment,(data->>'requestId'),(data->>'businessId'));
create index if not exists spotera_booking_customer on spotera.bookings(environment,(data->>'userId'));
create index if not exists spotera_booking_venue on spotera.bookings(environment,(data->>'businessId'));
create index if not exists spotera_booking_slot on spotera.bookings(environment,(data->>'dealId'),(data->>'date'),(data->>'timeSlot'));
create index if not exists spotera_ledger_customer on spotera.points_ledger(environment,(data->>'userId'));
create index if not exists spotera_request_customer on spotera.family_requests(environment,(data->>'ownerId'));
create index if not exists spotera_quote_request on spotera.family_quotes(environment,(data->>'requestId'));
create index if not exists spotera_quote_business on spotera.family_quotes(environment,(data->>'businessId'));
create index if not exists spotera_ticket_business on spotera.partner_tickets(environment,(data->>'businessId'));
create index if not exists spotera_rating_deal on spotera.verified_ratings(environment,(data->>'dealId'));
create index if not exists spotera_reversal_intent on spotera.payment_reversals(environment,(data->>'intent'));
-- Durable distributed quota buckets (one atomic row update per use).
create table if not exists spotera.request_limits(environment text not null, bucket text not null, window_start bigint not null, hits integer not null check(hits>=0), primary key(environment,bucket,window_start));
alter table spotera.request_limits enable row level security;
revoke all on spotera.request_limits from public;
create index if not exists spotera_limit_expiry on spotera.request_limits(window_start);
