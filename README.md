# Hermes Chat

Hermes Chat contains the standalone React chat panel and the Node.js Slack service entrypoint
for the Hermes Pantheon plugin.

## Development

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Create a `.env` file:**
    Copy the `.env.example` file to a new file named `.env` and fill in the Slack app values.
    ```bash
    cp .env.example .env
    ```

3.  **Run the React development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

4.  **Build and run the Slack service:**
    ```bash
    npm run build:server
    npm start
    ```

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
