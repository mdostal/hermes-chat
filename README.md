# Hermes Chat

Hermes Chat contains the standalone React chat panel and the Node.js Slack service entrypoint
for the Hermes Pantheon plugin.

## Development

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Create a `.env` file:**
    Copy the `.env.example` file to a new file named `.env` for the frontend/dev server values.
    ```bash
    cp .env.example .env
    ```

3.  **Set up Slack bot credentials:**
    The bot loads credentials from `~/.hermes/slack.env` (the same file the live `dostal_agent`
    bot already uses), not from `.env`, so an existing install needs no migration. Copy
    `slack.env.example` there and fill in real values:
    ```bash
    cp slack.env.example ~/.hermes/slack.env
    ```
    Set `SLACK_APP_TOKEN` to connect via Socket Mode (recommended), or omit it and set
    `SLACK_SIGNING_SECRET` to run in HTTP mode instead. If credentials are missing or invalid,
    the bot fails fast on startup with a message telling you what to fix.

4.  **Run the React development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

5.  **Build and run the Slack service:**
    ```bash
    npm run build:server
    npm start
    ```
    The bot responds to `/route`, `/stats`, `/plan`, and `/board` slash commands, and attempts
    natural language intent matching on plain messages/mentions before falling back to help text.

## Build

To compile the Slack service to `dist/` and create the React production build, run:
```bash
npm run build
```

## Type Checking

To run the TypeScript type checker, run:
```bash
npm run typecheck
```
