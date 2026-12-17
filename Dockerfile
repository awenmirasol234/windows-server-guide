FROM node:22-alpine

WORKDIR /app

ENV HOST=0.0.0.0
ENV PORT=8080

COPY --chown=node:node index.html server.js css js assets ./

USER node

EXPOSE 8080

CMD ["node", "server.js"]
