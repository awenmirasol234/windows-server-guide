FROM node:22-alpine

WORKDIR /app

ENV HOST=0.0.0.0
ENV PORT=8080

COPY --chown=node:node index.html server.js healthcheck.js ./
COPY --chown=node:node css ./css
COPY --chown=node:node js ./js
COPY --chown=node:node assets ./assets

USER node

EXPOSE 8080

CMD ["node", "server.js"]
