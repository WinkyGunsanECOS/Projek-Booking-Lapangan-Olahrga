# Backend deployment requirements

## Application and database

- Set `APP_ENV=production` and `APP_DEBUG=false` in the deployment environment.
- Serve the API only over HTTPS.
- Use PostgreSQL by setting `DB_CONNECTION=pgsql`. Automated tests select SQLite in memory through `phpunit.xml`.
- Ensure PostgreSQL has the `btree_gist` extension required by the booking overlap migration. Coordinate extension creation with the database administrator if the application role lacks permission.
- The `bookings_no_overlap` exclusion constraint protects `pending` and `confirmed` bookings for the same field and date. Its half-open `[)` time range permits adjacent bookings and bookings on different fields.
- Review `php artisan migrate:status` before deploying. Apply reviewed migrations as a release step; do not use `migrate:fresh` or `db:wipe`.
- PostgreSQL status-check constraints are added `NOT VALID`: new or updated rows are checked, but pre-existing rows are not scanned. Before validating them, inspect existing booking/payment statuses and resolve any out-of-list values only through an approved data process. Then validate with PostgreSQL's `ALTER TABLE ... VALIDATE CONSTRAINT` for each constraint.

## Scheduler

The application schedules `bookings:expire-pending` every minute and prevents overlapping executions. Run Laravel's scheduler once per minute from the deployment host or a dedicated scheduler service, for example:

```cron
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
```

In a container deployment, run `php artisan schedule:run` from a dedicated scheduler container/service on the same cadence. Do not rely on a developer's terminal session. Scheduler failures are logged without including exception details in the scheduled failure message.

## Proxy and payment simulation

- If requests pass through a reverse proxy or load balancer, configure Laravel's trusted proxies to the actual proxy addresses. Do not trust arbitrary forwarded IP headers; login and registration throttles are IP-based.
- The simulated payment endpoint is available only in `local` and `testing`. It is not a payment gateway and must not be used to represent a real payment in production.
- Do not run `DatabaseSeeder` in production; review seeders before any deployment use.
