<div align="center">

# 🏗️ Production Microfrontends & Microservices

**A production-ready reference implementation of Microfrontends and Microservices**  
React · Node.js · TypeScript · RabbitMQ · Kafka · Docker

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.x-FF6600?logo=rabbitmq&logoColor=white)](https://www.rabbitmq.com/)
[![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-3.x-231F20?logo=apachekafka&logoColor=white)](https://kafka.apache.org/)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Microfrontends](#microfrontends)
- [Microservices](#microservices)
- [Messaging](#messaging)
- [Docker & Infrastructure](#docker--infrastructure)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

This repository is a **production-grade blueprint** for building scalable distributed systems using modern microfrontend and microservice patterns. Every piece is independently deployable, loosely coupled, and designed to work together as a cohesive system.

The goal is to provide a working starting point — not just boilerplate — that reflects real-world constraints: event-driven communication, async messaging, container orchestration, and frontend composition at scale.

---

## Architecture

### System Overview

```mermaid
graph TB
    subgraph CLIENT["🖥️  Client Layer"]
        SHELL["Shell / Host App"]
        MFE1["MFE: Dashboard\n(React remote)"]
        MFE2["MFE: Auth\n(React remote)"]
        MFE3["MFE: Settings\n(React remote)"]
    end

    subgraph GATEWAY["🔀  API Gateway / BFF"]
        GW["API Gateway\nNode.js + TypeScript"]
    end

    subgraph SERVICES["⚙️  Microservices"]
        US["User Service"]
        NS["Notification Service"]
        OS["Order Service"]
        AS["Audit Service"]
    end

    subgraph MESSAGING["📨  Messaging Layer"]
        RMQ["RabbitMQ\nTask Queues · RPC"]
        KFK["Apache Kafka\nEvent Streams"]
    end

    subgraph DATA["🗄️  Data Layer"]
        PG[("PostgreSQL")]
        MG[("MongoDB")]
    end

    MFE1 -- "Module Federation" --> SHELL
    MFE2 -- "Module Federation" --> SHELL
    MFE3 -- "Module Federation" --> SHELL
    SHELL -- "HTTP / WS" --> GW
    GW -- "REST" --> US
    GW -- "REST" --> NS
    GW -- "REST" --> OS
    US -- "Publish" --> RMQ
    NS -- "Subscribe" --> RMQ
    OS -- "Produce" --> KFK
    AS -- "Consume" --> KFK
    US --- PG
    OS --- PG
    NS --- MG
```

---

### Microfrontend Composition

```mermaid
flowchart LR
    subgraph SHELL["Shell App (Host)  —  :3000"]
        ROUTER["React Router"]
        CTX["Shared Context / Event Bus"]
    end

    subgraph REMOTES["Remote MFEs (independently deployed)"]
        D["dashboard\n:3001/remoteEntry.js"]
        A["auth\n:3002/remoteEntry.js"]
        S["settings\n:3003/remoteEntry.js"]
    end

    SHELL -- "dynamic import()" --> D
    SHELL -- "dynamic import()" --> A
    SHELL -- "dynamic import()" --> S
    D <-- "CustomEvent" --> CTX
    A <-- "CustomEvent" --> CTX
    S <-- "CustomEvent" --> CTX
```

---

### Request & Event Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant US as User Service
    participant RMQ as RabbitMQ
    participant NS as Notification Service
    participant KFK as Kafka
    participant AS as Audit Service

    C->>GW: POST /users/register
    GW->>US: REST call
    US->>US: Save to DB
    US->>RMQ: publish → user.created
    US-->>GW: 201 Created
    GW-->>C: Response

    RMQ->>NS: consume ← user.created
    NS->>NS: Send welcome email

    US->>KFK: produce → audit.events
    KFK->>AS: consume ← audit.events
    AS->>AS: Store audit log
```

---

### RabbitMQ Exchange Topology

```mermaid
graph LR
    P1["User Service\nProducer"] --> EX["topic exchange\napp.events"]
    P2["Order Service\nProducer"] --> EX

    EX -- "user.*" --> Q1[["queue\nnotification.user"]]
    EX -- "orders.created" --> Q2[["queue\nnotification.orders"]]
    EX -- "#" --> Q3[["queue\naudit.all"]]

    Q1 --> C1["Notification\nService"]
    Q2 --> C2["Notification\nService"]
    Q3 --> C3["Audit\nService"]
```

---

### Docker Compose Service Map

```mermaid
graph TB
    subgraph NGINX["Nginx :80"]
        NX["Reverse Proxy\nMFE routing + API"]
    end

    subgraph APPS["Application Services"]
        SH["shell :3000"]
        GW["api-gateway :4000"]
        US["user-service :4001"]
        NS["notification-service :4002"]
    end

    subgraph INFRA["Infrastructure"]
        RMQ["RabbitMQ\n5672 / 15672"]
        KFK["Kafka :9092"]
        ZK["Zookeeper :2181"]
        PG["PostgreSQL :5432"]
        MG["MongoDB :27017"]
    end

    NX --> SH
    NX --> GW
    GW --> US
    GW --> NS
    US --> RMQ
    US --> PG
    NS --> RMQ
    NS --> MG
    KFK --> ZK
    US --> KFK
    NS --> KFK
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| 🎨 Frontend | React 18, TypeScript, Webpack 5 Module Federation |
| ⚙️ Backend | Node.js 20, Express / Fastify, TypeScript |
| 📨 Messaging | RabbitMQ (`amqplib`), Apache Kafka (`kafkajs`) |
| 🐳 Containers | Docker, Docker Compose |
| 🗄️ Database | PostgreSQL, MongoDB (database-per-service) |
| 🔐 Auth | JWT, OAuth2 |
| 🧪 Testing | Jest, Vitest, Supertest |
| 🚀 CI/CD | GitHub Actions |

---

## Repository Structure

```
/
├── microfrontends/
│   ├── shell/                      # Host / Shell MFE (Module Federation host)
│   │   ├── src/
│   │   └── webpack.config.ts
│   │
│   └── mfe/
│       ├── dashboard/              # Dashboard Microfrontend (remote)
│       ├── auth/                   # Auth Microfrontend (remote)
│       └── ...                     # Add more MFEs here
│
├── microservices/
│   ├── api-gateway/                # API Gateway / BFF
│   ├── user-service/               # User management microservice
│   ├── notification-service/       # Notification microservice
│   └── ...                         # Add more services here
│
├── messaging/
│   ├── rabbitmq/                   # RabbitMQ consumers, producers, configs
│   └── kafka/                      # Kafka consumers, producers, topics
│
├── infra/
│   ├── docker-compose.yml          # Full local stack
│   ├── docker-compose.dev.yml      # Dev overrides
│   └── nginx/                      # Nginx config for MFE routing
│
├── shared/
│   ├── types/                      # Shared TypeScript types
│   └── utils/                      # Shared utilities
│
└── docs/                           # Architecture decision records (ADRs)
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20.x`
- **Docker** `>= 24.x` + **Docker Compose** `>= 2.x`
- **pnpm** `>= 9.x` (recommended) or npm / yarn

### 1. Clone the repository

```bash
git clone https://github.com/v0r123/micro-apps.git
cd micro-apps
```

### 2. Install dependencies

```bash
pnpm install
```

Or per-service:

```bash
cd services/user-service && npm install
```

### 3. Start the full stack with Docker

```bash
docker compose -f infra/docker-compose.yml up --build
```

This starts all microservices, RabbitMQ (Management UI: `http://localhost:15672`), Kafka + Zookeeper (or KRaft), PostgreSQL / MongoDB, and Nginx reverse proxy.

### 4. Start frontend (dev mode)

```bash
# Shell app
cd shell && pnpm dev

# MFE (in separate terminals or via turborepo)
cd mfe/dashboard && pnpm dev
```

Shell runs at `http://localhost:3000`. MFEs run on their own ports and are consumed by the shell at runtime.

---

## Microfrontends

Built with **Webpack 5 Module Federation**. Each MFE is a standalone React app that exposes components consumed by the Shell.

### Shell (`shell/`)

The host application. Loads remote MFEs at runtime via dynamic imports:

```ts
// shell/src/App.tsx
const Dashboard = React.lazy(() => import('dashboard/App'));
```

### Adding a new MFE

1. Create a folder under `mfe/your-feature/`
2. Configure `webpack.config.ts` to expose the entry:

```ts
new ModuleFederationPlugin({
  name: 'your_feature',
  filename: 'remoteEntry.js',
  exposes: {
    './App': './src/App',
  },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
})
```

3. Register the remote in the Shell's webpack config:

```ts
remotes: {
  your_feature: 'your_feature@http://localhost:3002/remoteEntry.js',
}
```

### MFE Communication

MFEs communicate without direct imports using a **shared event bus** or **custom DOM events**:

```ts
// Emit from MFE A
window.dispatchEvent(new CustomEvent('user:updated', { detail: { id: '123' } }));

// Listen in MFE B
window.addEventListener('user:updated', (e) => { ... });
```

---

## Microservices

Each service under `services/` is a fully standalone Node.js + TypeScript application:

```
services/user-service/
├── src/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── messaging/        # RabbitMQ / Kafka producers for this service
│   └── index.ts
├── Dockerfile
├── package.json
└── tsconfig.json
```

**Design principles:** Single Responsibility (each service owns one domain), Database per Service (no shared databases), all external traffic goes through the API Gateway, and every service exposes `GET /health`.

---

## Messaging

### RabbitMQ

Used for **task queues** and **RPC patterns** (request/reply with correlation IDs).

**Publishing a message:**

```ts
import { producer } from '@messaging/rabbitmq/producer';

await producer.publish('user.created', {
  userId: '123',
  email: 'user@example.com',
});
```

**Consuming:**

```ts
import { consumer } from '@messaging/rabbitmq/consumer';

consumer.subscribe('user.created', async (msg) => {
  console.log('New user:', msg);
});
```

### Kafka

Used for **event streaming**, **audit logs**, and **high-throughput pipelines**.

**Producing an event:**

```ts
import { kafkaProducer } from '@messaging/kafka/producer';

await kafkaProducer.send({
  topic: 'orders.events',
  messages: [{ key: 'orders-1', value: JSON.stringify({ status: 'confirmed' }) }],
});
```

**Consuming a topic:**

```ts
import { kafkaConsumer } from '@messaging/kafka/consumer';

await kafkaConsumer.subscribe({ topic: 'orders.events', fromBeginning: false });
await kafkaConsumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value!.toString());
    console.log('Order event:', event);
  },
});
```

---

## Docker & Infrastructure

```bash
docker compose -f infra/docker-compose.yml up --build           # start all
docker compose -f infra/docker-compose.yml down -v              # stop + remove volumes
docker compose -f infra/docker-compose.yml logs -f user-service # tail logs
```

### Service ports (defaults)

| Service | Port |
|---|---|
| Shell (MFE Host) | 3000 |
| API Gateway | 4000 |
| User Service | 4001 |
| Notification Service | 4002 |
| RabbitMQ AMQP | 5672 |
| RabbitMQ Management UI | 15672 |
| Kafka | 9092 |
| PostgreSQL | 5432 |
| MongoDB | 27017 |

---

## Environment Variables

Each service has a `.env.example`. Copy and fill before running:

```bash
cp services/user-service/.env.example services/user-service/.env
```

**Common variables:**

```env
NODE_ENV=development
PORT=4001

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/users

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# Kafka
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=user-service

# Auth
JWT_SECRET=your-secret-here
JWT_EXPIRES_IN=7d
```

---

## Extending the Project

### Adding a new Microfrontend

1. Create a folder under `microfrontends/mfe/your-feature/`
2. Add `package.json` with a unique `name` field
3. Configure `webpack.config.js` to expose the entry module:

```ts
new ModuleFederationPlugin({
  name: 'mfYourFeature',
  filename: 'remoteEntry.js',
  exposes: {
    './Module': './src/index.tsx',
  },
  shared: {
    react: { singleton: true, requiredVersion: '^18.2.0', eager: true },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0', eager: true },
  },
})
```

4. Register the remote in the Shell's webpack config and dynamic loader
5. Implement the `MicrofrontendLifecycle` interface in `src/index.tsx`:

```ts
import { MicrofrontendLifecycle } from '@mfe/types';

const lifecycle: MicrofrontendLifecycle = {
  async bootstrap(api) { ... },
  async mount(container, props) { ... },
  async unmount(container) { ... },
};

export default lifecycle;
```

---

### Enabling i18n in a Microfrontend

**Step 1.** Add `i18next` and `react-i18next` as singletons in the MFE's `webpack.config.js`:

```js
shared: {
  'i18next': {
    singleton: true,
    requiredVersion: '^25.7.3',
  },
  'react-i18next': {
    singleton: true,
    requiredVersion: '^16.5.1',
  },
}
```

This ensures the MFE uses the same i18n instance as the Shell instead of creating its own.

**Step 2.** Use `createMfeI18n` from `@mfe/i18n-core` to register translations into the Shell's i18n instance:

```ts
// mfe/your-feature/src/shared/i18n/index.ts
import { createMfeI18n } from '@mfe/i18n-core';
import en from './locales/en/your-feature.json';
import ru from './locales/ru/your-feature.json';
import de from './locales/de/your-feature.json';

export const initializeYourFeatureI18n = createMfeI18n({
  mfeName: 'YourFeature',
  namespace: 'your-feature',
  translations: { en, ru, de },
});
```

Call it in `bootstrap`:

```ts
async bootstrap(api) {
  initializeYourFeatureI18n();
},
```

---

### Enabling i18n type hints in a Microfrontend

Type hints for `t('namespace:key')` require two steps.

**Step 1.** Add the translation interface to `packages/i18n-types/src/your-feature.ts`:

```ts
export interface YourFeatureTranslations {
  title: string;
  description: string;
  // ... all keys from your JSON
}
```

**Step 2.** Register it in `packages/i18n-types/src/augmentation.d.ts`:

```ts
import type { YourFeatureTranslations } from './your-feature';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: {
      // existing namespaces...
      'your-feature': YourFeatureTranslations;
    };
  }
}
```

**Step 3.** Add the augmentation file to the MFE's `tsconfig.json`:

```jsonc
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "paths": {
      "@mfe/i18n-types": ["../../packages/i18n-types/src"]
    }
  },
  "include": [
    "src",
    "../../packages/i18n-types/src/augmentation.d.ts"
  ]
}
```

---

### Sharing Shell functionality with Microfrontends

The Shell exposes shared functionality via `window.__SHELL_*__` globals. To add new shared functionality:

**Step 1.** Define the interface in `packages/types/src/`:

```ts
// packages/types/src/your-feature.ts
export interface IYourManager {
  doSomething(): void;
  getValue(): string;
}
```

Export it from `packages/types/src/index.ts`:

```ts
export * from './your-feature';
```

**Step 2.** Register the implementation in Shell (conventionally in `shell/src/core/`):

```ts
// shell/src/bootstrap.tsx
import { YourManager } from './core/your-feature/YourManager';
(window as any).__YOUR_MANAGER__ = YourManager;
```

**Step 3.** Consume it in any MFE with full type safety:

```ts
import type { IYourManager } from '@mfe/types';

const getYourManager = (): IYourManager => (window as any).__YOUR_MANAGER__;
```

---

### Adding route-aware Microfrontends

If your MFE needs to handle multiple routes, implement `getRoutes` in `src/index.tsx`. See `mfe/mf-settings` for a full example:

```ts
import { SettingsPage } from './pages/settings';
import { ProfilePage } from './pages/profile/ProfilePage';
import { SecretProfilePage } from './pages/profile/SecretProfilePage';

const lifecycle: MicrofrontendLifecycle = {
  async bootstrap(api) { ... },
  async mount(container, props) { ... },
  async unmount(container) { ... },

  getRoutes() {
    return [
      { path: '/',        component: SettingsPage },
      { path: '/profile', component: ProfilePage  },
      { path: '/profile/secret', component: SecretProfilePage  },
    ];
  },
};
```

The Shell's dynamic loader picks up these routes automatically and registers them in React Router.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/): `git commit -m "feat(user-service): add email verification"`
4. Push and open a Pull Request

### Commit convention

```
feat:     new feature
fix:      bug fix
docs:     documentation only
refactor: code change without feature/fix
chore:    build, deps, tooling
```

---

## Roadmap

- [x] Shell + MFE setup with Module Federation
- [x] Base microservice template (Express + TypeScript)
- [x] API Gateway with JWT auth
- [ ] RabbitMQ producer/consumer patterns
- [ ] Kafka event streaming pipeline
- [ ] Docker Compose full stack
- [ ] Kubernetes manifests (Helm charts)
- [ ] Distributed tracing (OpenTelemetry)
- [ ] Service discovery
- [ ] CI/CD pipelines (GitHub Actions)
- [ ] Monitoring (Prometheus + Grafana)

---

## License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**.

You are free to use, modify, and distribute this software. However, any modifications — **including running it as a network service** — must also be released under the same AGPL-3.0 license. This ensures the source stays open for everyone.

See the [LICENSE](./LICENSE) file for the full license text, or visit [gnu.org/licenses/agpl-3.0](https://www.gnu.org/licenses/agpl-3.0).

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
