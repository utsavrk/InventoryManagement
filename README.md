# InventoryManagement

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.5.

## Prerequisites

* **Node.js:** v22.12.0

## Default Login Credentials

The following users are pre-configured in the system for testing:

| Full Name | Username | Password | Role ID |
| --- | --- | --- | --- |
| **Admin User** | `admin` | `admin` | `role_admin` |
| **Supervisor User** | `supervisor` | `supervisor` | `role_supervisor` |
| **Sales User** | `sales` | `password` | `role_salesperson` |

I would transition from a client-side architecture to a server-side processing model by offloading transactional logic to a backend API as it would ensure better data integrity, security, and performance if the system scaled significantly.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
