# Online Food Ordering System - Client

## Environment variables

Create `client/.env.local` and add a public Mapbox token:

```env
VITE_MAPBOX_ACCESS_TOKEN=pk.your_public_mapbox_token
# Optional; defaults to Mapbox Streets v12
VITE_MAPBOX_STYLE_URL=mapbox://styles/mapbox/streets-v12
```

Only use a public, URL-restricted token (`pk...`) in the client. Keep the backend
`MAPBOX_ACCESS_TOKEN` separate and never expose a secret token through a `VITE_` variable.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
