FROM node:24-alpine
ENV NODE_ENV=production FRANCO_HOST=0.0.0.0 FRANCO_PORT=3000 FRANCO_DB=/data/franco.sqlite
WORKDIR /srv/franco
COPY --chown=node:node package.json ./
COPY --chown=node:node server ./server
COPY --chown=node:node app ./app
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "server/main.cjs"]
