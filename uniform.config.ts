import type { CLIConfiguration } from "@uniformdev/cli";

/**
 * `uniform sync push` / `pull` settings.
 *
 * Mode `createOrUpdate` never deletes anything: a push only adds or updates,
 * so it is safe to run against a project that already has content.
 * Switch to `mirror` once this project is yours and Uniform should match
 * uniform-data/ exactly (mirror deletes what is not in the source).
 */
const config: CLIConfiguration = {
  serialization: {
    format: "yaml",
    mode: "createOrUpdate",
    directory: "./uniform-data",
    entitiesConfig: {
      aggregate: {},
      asset: {},
      category: {},
      component: {},
      componentPattern: { publish: true },
      composition: { publish: true },
      compositionPattern: { publish: true },
      contentType: {},
      dataType: {},
      enrichment: {},
      entry: { publish: true },
      entryPattern: { publish: true },
      locale: {},
      previewUrl: {},
      projectMapDefinition: {},
      projectMapNode: {},
      prompt: {},
      quirk: {},
      redirect: {},
      signal: {},
      test: {},
      workflow: {},
    },
  },
};

module.exports = config;
