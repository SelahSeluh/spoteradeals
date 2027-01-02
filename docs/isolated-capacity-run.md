# Isolated capacity runs

The first run passed: 100,000 synthetic accounts, 200,000 bookings, 10,000 authenticated HTTP requests with 500 in flight, zero errors. It also passed quota, capacity contention, redemption, refund and reporting checks (run 53255617026).

The next run increases the test to 100,000 authenticated requests with up to 1,000 in flight on the same disposable PostgreSQL 17 environment. Neither run uses hosted data, production credentials or live bookings, nor certifies production capacity.
