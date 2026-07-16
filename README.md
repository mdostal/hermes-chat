# Hermes Chat Panel

This is a standalone React application that provides a chat interface for the Hermes service.

## Development

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Create a `.env` file:**
    Copy the `.env.example` file to a new file named `.env` and fill in the values for the gateway URL and token.
    ```bash
    cp .env.example .env
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

## Build

To create a production build, run:
```bash
npm run build
```

## Type Checking
To run the TypeScript type checker, run:
```bash
npm run typecheck
```
