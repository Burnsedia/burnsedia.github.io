---
title: "Lesson 4: Connecting Django and Vue.js"
description: "Wire a Vue 3 Vite frontend to a Django REST API with Djoser, SimpleJWT, CORS headers, Pinia, and Axios token refresh."
seoTitle: "Connect Vue 3 to Django REST API with JWT & CORS"
seoDescription: "Connect a Vue 3 Vite frontend to a Django REST Framework backend using Djoser, SimpleJWT, Axios refresh interceptors, and production CORS settings."
pubDate: "2025-10-24"
tags: ["Django", "DRF", "Vue 3", "Vite", "Djoser", "JWT", "CORS", "Axios"]
lesson: 4
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "How do I fix CORS errors between Vue 3 and Django?"
    answer: "Install django-cors-headers, put CorsMiddleware above CommonMiddleware in MIDDLEWARE, and list your exact Vue dev and production origins in CORS_ALLOWED_ORIGINS."
  - question: "How does JWT authentication work between Vue and Django REST Framework?"
    answer: "Vue posts credentials to the Djoser/SimpleJWT token endpoint, attaches the access token in the Authorization header via an Axios interceptor, and refreshes it automatically when a 401 response comes back."
  - question: "Should Vue and Django be deployed on the same domain or separately?"
    answer: "You can host Vue statically on Netlify or Vercel and Django on Fly.io. Configure explicit CORS_ALLOWED_ORIGINS on Django, set VITE_API_URL at build time, and use HTTPS on both."
---

Once your Django API and JWT endpoints work in curl or the DRF browsable API, the next step is connecting a real frontend. This lesson wires a Vue 3 (Vite + TypeScript) client to the Django REST Framework backend from the previous lessons.

By the end, you will have CORS configured on Django, a Pinia auth store that handles login, token rotation, and blacklist logout, an Axios client that attaches Bearer tokens and retries 401 responses once after refreshing, protected Vue Router routes, and working local, Docker, and production configs.

## Prerequisites

Make sure you have completed the previous two lessons first:

- [Lesson 2: Building a REST API with Django and DRF](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/) (your `/api/quotes/` endpoint works)
- [Lesson 3: Adding Authentication with Djoser and SimpleJWT](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/) (Djoser JWT endpoints and the `/api/auth/jwt/logout/` blacklist endpoint are wired up)

You will also need Python 3.11+, Node 20+, and Docker if you want to use the optional Compose setup.

This lesson assumes Django runs at `http://127.0.0.1:8000` and Vite runs at `http://127.0.0.1:5173`. If you added `permission_classes = [AllowAny]` to `QuoteViewSet` while testing Lesson 3, remove that line so `/api/quotes/` falls back to `IsAuthenticated` and actually tests your JWT header.

## 1. Enable CORS in Django

Browsers block cross-origin requests from `http://localhost:5173` to `http://127.0.0.1:8000` unless Django explicitly allows that origin. Install `django-cors-headers`:

```bash
pip install django-cors-headers
```

Update `settings.py`:

```python
INSTALLED_APPS = [
    # ...
    "corsheaders",
    "rest_framework",
    "djoser",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    # ...
]

# Exact scheme, host, and port with no trailing slash
CORS_ALLOWED_ORIGINS = [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
]

# Only required if you send cookies or sessions cross-origin
CSRF_TRUSTED_ORIGINS = [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
]
```

Keep `CorsMiddleware` above `CommonMiddleware` (and above any middleware that can return a response directly, like WhiteNoise). Also double-check that `SIMPLE_JWT["AUTH_HEADER_TYPES"]` in `settings.py` is set to `("Bearer",)` as configured in Lesson 3, because the Vue code below sends `Authorization: Bearer <token>`.

Restart your Django dev server after saving `settings.py`.

## 2. Create the Vue 3 app with Vite

Scaffold a Vue 3 TypeScript project with Vite and install Axios, Pinia, and Vue Router:

```bash
npm create vite@latest vue-client -- --template vue-ts
cd vue-client
npm install
npm install axios pinia vue-router
```

The `--template vue-ts` flag sets up TypeScript and points `index.html` at `src/main.ts` so the code below runs without extra wiring.

If you want Tailwind CSS for the utility classes used in the page components below, install Tailwind v4 with its Vite plugin:

```bash
npm install -D tailwindcss @tailwindcss/vite
```

Register the plugin in `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
});
```

Replace the contents of `src/style.css` with:

```css
@import "tailwindcss";
```

Then update `src/main.ts` to install Pinia before Vue Router (the router guard calls `useAuthStore()`, so Pinia needs to be registered first):

```ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router";
import App from "./App.vue";
import "./style.css";

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount("#app");
```

## 3. Add Vue Router and protected routes

Create `src/router/index.ts`:

```ts
import { createRouter, createWebHistory } from "vue-router";
import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";
import { useAuthStore } from "../stores/auth";

const routes = [
  { path: "/", name: "home", component: Home },
  { path: "/login", name: "login", component: Login },
  {
    path: "/dashboard",
    name: "dashboard",
    component: Dashboard,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
});

export default router;
```

Calling `useAuthStore()` inside `router.beforeEach` instead of at the top of the file avoids Pinia initialization errors before `app.use(createPinia())` runs.

## 4. Build the Pinia auth store

Create `src/stores/auth.ts`:

```ts
import { defineStore } from "pinia";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface AuthUser {
  id: number;
  email: string;
}

export const useAuthStore = defineStore("auth", {
  state: () => ({
    access: localStorage.getItem("access") || "",
    refresh: localStorage.getItem("refresh") || "",
    user: null as AuthUser | null,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.access),
  },
  actions: {
    async login(email: string, password: string) {
      const { data } = await axios.post(`${API}/api/auth/jwt/create/`, {
        email,
        password,
      });
      this.access = data.access;
      this.refresh = data.refresh;
      localStorage.setItem("access", this.access);
      localStorage.setItem("refresh", this.refresh);
      await this.fetchUser();
    },
    async refreshToken() {
      if (!this.refresh) {
        throw new Error("No refresh token available.");
      }
      const { data } = await axios.post(`${API}/api/auth/jwt/refresh/`, {
        refresh: this.refresh,
      });
      this.access = data.access;
      localStorage.setItem("access", this.access);
      if (data.refresh) {
        this.refresh = data.refresh;
        localStorage.setItem("refresh", this.refresh);
      }
    },
    async fetchUser() {
      if (!this.access) return;
      const { data } = await axios.get(`${API}/api/auth/users/me/`, {
        headers: { Authorization: `Bearer ${this.access}` },
      });
      this.user = data;
    },
    async logout() {
      try {
        if (this.refresh) {
          await axios.post(
            `${API}/api/auth/jwt/logout/`,
            { refresh: this.refresh },
            {
              headers: { Authorization: `Bearer ${this.access}` },
            }
          );
        }
      } catch {
        // Clear local tokens even if the backend rejects an expired token.
      }
      this.access = "";
      this.refresh = "";
      this.user = null;
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
    },
  },
});
```

Two details here are easy to trip over:

- Saving `data.refresh` inside `refreshToken()` is required when `ROTATE_REFRESH_TOKENS = True` and `BLACKLIST_AFTER_ROTATION = True` are enabled in SimpleJWT (as in Lesson 3). Without storing the rotated refresh token, the very next refresh or logout call sends the old blacklisted token and fails with a 401.
- The `POST /api/auth/jwt/logout/` call hits the custom blacklist view from Lesson 3 (or SimpleJWT's `TokenBlacklistView` if you mounted that instead). Djoser does not expose a `/jwt/logout/` route on its own.

The store uses raw `axios` intentionally so login, refresh, and logout calls never go through the response interceptor below and trigger an infinite refresh loop.

> Security note: Storing JWTs in `localStorage` is vulnerable to XSS if a malicious script ever runs on your domain. For many small SaaS apps, short access lifetimes plus refresh rotation are an acceptable tradeoff to ship fast. If you handle sensitive financial or health data, move tokens into `HttpOnly` cookies behind a same-site backend or BFF layer.

## 5. Add the Axios client and refresh interceptor

Create `src/lib/http.ts`:

```ts
import axios, { type InternalAxiosRequestConfig } from "axios";
import router from "../router";
import { useAuthStore } from "../stores/auth";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const http = axios.create({
  baseURL: API,
});

http.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.access) {
    config.headers.set("Authorization", `Bearer ${auth.access}`);
  }
  return config;
});

let isRefreshing = false;
let pending: Array<{
  resolve: () => void;
  reject: (error: unknown) => void;
}> = [];

function flushPending(error?: unknown) {
  const queued = pending;
  pending = [];
  queued.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
}

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const auth = useAuthStore();
    const original = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      auth.refresh
    ) {
      original._retry = true;

      if (isRefreshing) {
        await new Promise<void>((resolve, reject) => {
          pending.push({ resolve, reject });
        });
        original.headers.set("Authorization", `Bearer ${auth.access}`);
        return http(original);
      }

      isRefreshing = true;
      try {
        await auth.refreshToken();
        flushPending();
        original.headers.set("Authorization", `Bearer ${auth.access}`);
        return http(original);
      } catch (refreshError) {
        flushPending(refreshError);
        await auth.logout();
        router.push({ name: "login" });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default http;
```

Use `http` for all normal API requests outside `src/stores/auth.ts`. If two API calls return `401` at the same time, only the first triggers `/api/auth/jwt/refresh/`. The second waits in `pending` and retries once the new token arrives, or rejects immediately if the refresh fails.

## 6. Create the pages and navigation

Create `src/pages/Login.vue`:

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

async function submit() {
  loading.value = true;
  error.value = "";
  try {
    await auth.login(email.value, password.value);
    const rawRedirect = route.query.redirect;
    const redirect =
      typeof rawRedirect === "string" && rawRedirect.startsWith("/")
        ? rawRedirect
        : "/dashboard";
    router.push(redirect);
  } catch {
    error.value = "Invalid credentials.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="max-w-md mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">Login</h1>
    <form @submit.prevent="submit" class="space-y-4">
      <input
        v-model="email"
        type="email"
        required
        placeholder="Email"
        class="w-full border p-2 rounded"
      />
      <input
        v-model="password"
        type="password"
        required
        placeholder="Password"
        class="w-full border p-2 rounded"
      />
      <button
        type="submit"
        :disabled="loading"
        class="w-full py-2 rounded bg-black text-white"
      >
        {{ loading ? "Logging in..." : "Login" }}
      </button>
      <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
    </form>
  </div>
</template>
```

Create `src/pages/Dashboard.vue` to fetch the protected quotes endpoint:

```vue
<script setup lang="ts">
import { onMounted, ref } from "vue";
import http from "../lib/http";

interface Quote {
  id: number;
  text: string;
  author: string;
}

const quotes = ref<Quote[]>([]);
const error = ref("");

onMounted(async () => {
  try {
    const { data } = await http.get("/api/quotes/");
    quotes.value = data.results ?? data;
  } catch {
    error.value = "Failed to load quotes.";
  }
});
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">Dashboard</h1>
    <p v-if="error" class="text-red-600">{{ error }}</p>
    <ul class="space-y-3">
      <li v-for="q in quotes" :key="q.id" class="border rounded p-3">
        <p class="font-medium">"{{ q.text }}"</p>
        <p class="text-sm text-gray-500">- {{ q.author }}</p>
      </li>
    </ul>
  </div>
</template>
```

Create `src/pages/Home.vue`:

```vue
<script setup lang="ts"></script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-2">Home</h1>
    <p>Welcome. Use the navigation bar to log in and open your dashboard.</p>
  </div>
</template>
```

Replace `src/App.vue` with a simple nav bar that redirects back to `/login` when the user logs out:

```vue
<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth";

const auth = useAuthStore();
const router = useRouter();

async function handleLogout() {
  await auth.logout();
  router.push({ name: "login" });
}
</script>

<template>
  <nav class="p-4 border-b flex gap-4">
    <router-link to="/">Home</router-link>
    <router-link to="/dashboard">Dashboard</router-link>
    <router-link v-if="!auth.isAuthenticated" to="/login">Login</router-link>
    <button v-else @click="handleLogout">Logout</button>
  </nav>
  <router-view />
</template>
```

## 7. Set Vite environment variables

Create `.env` inside `vue-client/`:

```
VITE_API_URL=http://127.0.0.1:8000
```

Vite exposes variables prefixed with `VITE_` on `import.meta.env` (which `src/stores/auth.ts` and `src/lib/http.ts` already read). Because Vite inlines those values into the browser bundle at build time, never put private keys or secrets in `VITE_*` variables.

Start the frontend:

```bash
npm run dev
```

## 8. Run both services with Docker Compose (optional)

If you want to run Django and Vite together in Docker for local development, add a `compose.yaml` at the root of your repo:

```yaml
services:
  api:
    build: ./server
    env_file:
      - ./server/.env
    ports:
      - "8000:8000"
  web:
    image: node:22-alpine
    working_dir: /app
    command: sh -c "npm install && npm run dev -- --host 0.0.0.0 --port 5173"
    volumes:
      - ./vue-client:/app
      - /app/node_modules
    environment:
      - VITE_API_URL=http://localhost:8000
    ports:
      - "5173:5173"
    depends_on:
      - api
```

`VITE_API_URL` must be `http://localhost:8000`, not `http://api:8000`. Because Vue runs in your host browser instead of inside Docker's internal network, the browser hits the published port on localhost and sends `Origin: http://localhost:5173`. Your existing `CORS_ALLOWED_ORIGINS` list already covers that without opening `CORS_ALLOW_ALL_ORIGINS = True`. The anonymous `/app/node_modules` volume keeps the container's dependencies from colliding with your host directory.

## 9. Production notes for Fly.io and Netlify

When you deploy the two apps separately:

- Host the Django API on Fly.io using Docker, and read `CORS_ALLOWED_ORIGINS` from an environment variable set to your production frontend origin (for example `https://yourdomain.com`).
- Host the Vue SPA on Netlify, Vercel, or Fly.io, and set `VITE_API_URL` in your build environment (for example `https://api.yourdomain.com`) before running `npm run build`.
- Add an SPA fallback rule on your static host because Vue Router uses `createWebHistory()`. On Netlify, put `/* /index.html 200` in `public/_redirects` so refreshing `/dashboard` directly does not return a 404.
- Keep access token lifetimes short (15 to 60 minutes) and leave refresh token rotation and blacklisting turned on.

## Verify the flow locally

Before moving on, test these four cases with both dev servers running:

1. Visit `http://localhost:5173/dashboard` while logged out and confirm Vue Router redirects you to `/login?redirect=/dashboard`.
2. Log in with an active user from Lesson 3 and verify you land on `/dashboard` with quotes loaded from `/api/quotes/`.
3. Corrupt the `access` value in DevTools Application storage and reload `/dashboard`. In the Network tab, you should see one 401, one `POST /api/auth/jwt/refresh/`, and a successful retry of `GET /api/quotes/` with a new `access` and `refresh` token saved.
4. Click Logout, confirm you return to `/login`, and verify `/api/auth/jwt/logout/` returned `205` (or `200`).

Next up, automate your tests and Fly.io deploys in [Lesson 5: Django CI/CD Pipeline with GitHub Actions](/courses/django-saas-foundations/lesson-05-django-ci-cd-pipeline-with-github-actions/).
