#!/bin/sh
set -e
pnpm install --ignore-scripts
exec "$@"
