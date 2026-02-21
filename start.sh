#!/bin/sh
# Simple `npm start` does not traverse 'SIGTERM', 'SIGINT' to the app

#npm run db:migration:up
node dist/src/migrate-up

exec node dist/src/main.js
