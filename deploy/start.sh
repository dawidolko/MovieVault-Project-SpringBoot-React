#!/bin/sh
# start.sh: the one process tree of the container: nginx with the pages and the Spring Boot API behind it. The database is
# in the memory of the API, so a new start of the API is a reset; that happens every night at 02:00 UTC and also makes
# a new signing key, which ends all sessions. nginx stays up meanwhile and answers the API calls with 503.
# When nginx or the API ends by itself, the container ends with it and Docker starts it again.
set -eu
root="${DEMO_ROOT:-/app}"
conf="${DEMO_CONF:-/etc/nginx/demo.conf}"

if [ "${DEMO_INDEX:-false}" = true ]; then
    : > /tmp/robots.conf
else
    echo 'add_header X-Robots-Tag "noindex, nofollow" always;' > /tmp/robots.conf
fi

# The heap, the stacks and the code cache are kept small on purpose: the demo has few visitors at a time.
start_api() {
    java -Xms32m -Xmx96m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:MaxMetaspaceSize=128m \
        -XX:ReservedCodeCacheSize=48m -XX:+ExitOnOutOfMemoryError -Djava.io.tmpdir=/tmp \
        -jar "$root/app.jar" --spring.profiles.active=demo &
    api=$!
}

next_reset() {
    now="$(date +%s)"
    reset_at="$((now + 86400 - (now - 7200) % 86400))"
}

# shellcheck disable=SC2329
stop() {
    kill "$api" 2> /dev/null || true
    kill -QUIT "$web" 2> /dev/null || true
    wait "$api" "$web" 2> /dev/null || true
    exit 0
}

start_api
nginx -e /dev/stderr -c "$conf" -g "daemon off;" &
web=$!
trap stop TERM INT QUIT
next_reset

echo "start: nginx listens on port 3000, the API is starting"
while kill -0 "$api" 2> /dev/null && kill -0 "$web" 2> /dev/null; do
    if [ "$(date +%s)" -ge "$reset_at" ]; then
        echo "start: nightly reset"
        kill "$api"
        wait "$api" || true
        start_api
        next_reset
    fi
    sleep 5 &
    wait $! || true
done
echo "start: nginx or the API has ended" >&2
exit 1
