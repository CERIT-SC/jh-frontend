This project was build on Storybook template provided by Chroma Software Inc.

# Project Instructions

## Getting Started

To set up the project, first install the necessary dependencies:

```bash
npm install
```

## Project Structure

The different pages of the website are located in the following files:

- `src/FormPage.jsx`
- `src/SpawnPending.jsx`
- `src/NotRunning.jsx`
- `src/LoginPage.jsx`
- `src/HomePage.jsx`

## Running the Project in Development Mode

You can run individual pages in a development environment using the following commands:

- For `FormPage.jsx`:
  ```bash
  npm run dev:form
  ```
- For `SpawnPending.jsx`:
  ```bash
  npm run dev:spawn_p
  ```
- For `LoginPage.jsx`:
  ```bash
  npm run dev:login
  ```
- For `NotRunning.jsx`:
  ```bash
  npm run dev:not_running
  ```
- For `HomePage.jsx`:
  ```bash
  npm run dev:home
  ```

## Component Development with Storybook

For component development, you can start a Storybook environment:

```bash
npm run storybook
```

## Building the Project

To build the project for production, use the following command:

```bash
npm run build:{build_target}
```

## Creating ConfigMaps

If you want to create ConfigMaps from the built project, use the `create_config_maps.sh` script. Before running it, make sure it is executable:

```bash
chmod +x create_config_maps.sh
```

Then execute the script with the target namespace:

```bash
./create_config_maps.sh --target {build_target} --namespace {namespace}
```

Options:

- `--target {build_target}` — `hub` (default), `cas`, or `elter-ri` publish the shared `dist_hub/` build. `c9088` is not yet migrated.
- `--namespace {namespace}` — Kubernetes namespace to apply the ConfigMaps to (required)
- `--skip-build` — reuse the selected target's build output instead of building
- `--local` — generate ConfigMap YAML files locally (`static-files*.yaml`, git-ignored) instead of applying them to a Kubernetes cluster
- `--dry-run` — print the kubectl commands without applying any changes
- `--help` — show usage

Example:

```bash
./create_config_maps.sh --target cas --namespace jupyterhub-cas-ns
```

### eLTER

- Shared preview: `npm run dev:form`, then open `/spawn.html?instance=elter`.
  The same `instance=elter` query works on Home and Login.
- Reference frontend: `npm run dev-elter:home` or `npm run dev-elter:form`.
- Before deploying `--target elter-ri`, verify that the staging Hub emits
  `instance.brand: elter` and the `#spawn-options` JSON. Set `accent: tertiary`
  on the eLTER tool category so its tab uses the eLTER accent. For the
  delete-only storage card, set `storage.delete_home` to
  `{ enabled: true, checked_value: "yes", layout: "persistent-home-card", warning: "" }`;
  leave the separate persistent home picker, MetaCentrum and projects disabled.
  Keep S3 enabled and supply the per-user image and bucket lists on the Hub.
  Keep `instance.pages.home.resource_usage` enabled. To show live GPU
  availability on Spawn, enable both `resources.gpu.enabled` and
  `resources.gpu.live_status` in spawn options; the GPU metrics service must
  be available.

## Creating interface for new instance

To create a new interface for a hub, feel free to copy the code of other hubs and add/remove features from *Page.jsx files. When making a new FormPage.jsx, be careful to change the form configuration; for example, a normal hub uses persistent home, but others use only delhome. To change FormPage docker images data, make a new data folder with formData.js where you define the images that should be used. Also, if the hub has auto-fill with the last form data, please change the gatherFormData script. After completing the interface, make sure to update package.json with scripts for this instance. Update the create_config_maps.sh as well to accommodate the new instance.


