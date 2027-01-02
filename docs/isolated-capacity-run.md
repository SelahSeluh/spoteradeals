# Isolated capacity run

This QA-only branch runs the release candidate against a local disposable PostgreSQL 17 container. It seeds 100,000 synthetic accounts and 200,000 synthetic booking records, and tests 10,000 authenticated requests with up to 500 in flight, rate limits, oversell protection, voucher races, refunds, and report isolation. Results do not establish deployed production capacity. No production credentials, live bookings or paid services are used.
