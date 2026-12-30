FROM postgres:16-alpine

USER root

RUN apk update \
    && apk upgrade --no-cache \
    && apk add --no-cache su-exec \
    && ln -sf /sbin/su-exec /usr/local/bin/gosu
