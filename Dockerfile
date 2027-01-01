#######################################
FROM node:24-alpine AS builder

# Bun installs the dependencies and runs the scripts; the tools it starts use Node
COPY --from=oven/bun:1-alpine /usr/local/bin/bun /usr/local/bin/bun

# Set app workdir
WORKDIR /app

# Copy frontend folders to the container
COPY ./frontend /app

RUN bun install --frozen-lockfile

# Create and seed the database shipped with the image
RUN bun run db:setup
RUN bun run build
# Nitro leaves the libSQL native binding out of its output
RUN cp -R node_modules/@libsql/linux-*-musl .output/server/node_modules/@libsql/

#######################################
FROM node:24-alpine AS runner

# Add a non-root user
RUN addgroup -S nuxt && adduser -S nuxt -G nuxt

# The server opens ./db.sqlite, so it runs from the directory holding the database
WORKDIR /app/data
RUN chown nuxt:nuxt /app/data

# Copy the frontend and the seeded database from the builder container
COPY --from=builder /app/.output /app/.output
COPY --from=builder --chown=nuxt:nuxt /app/db.sqlite /app/data/db.sqlite

USER nuxt

# Expose the frontend port
ENV PORT=8080
EXPOSE 8080

# Run the frontend server
CMD [ "node", "/app/.output/server/index.mjs" ]
