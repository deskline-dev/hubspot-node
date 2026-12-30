"use strict";

/**
 * The tool surface. It mirrors the SDK's record layer: the SDK
 * exposes one resource class per HubSpot resource with the
 * operations Deskline exposes for it, so this server exposes one
 * tool per operation and takes the resource as a parameter. The
 * resource list is the SDK's RESOURCES (13 resources);
 * the fallback copy below is the same list, used before the SDK is
 * built.
 */

const FALLBACK_RESOURCES = [
  "accounts",
  "activities",
  "companies",
  "contacts",
  "custom-object-schemas",
  "custom-objects",
  "deals",
  "leads",
  "lists",
  "notes",
  "opportunities",
  "pipelines",
  "users",
];

/** The SDK's RESOURCES when the SDK is built, else the copy above. */
function getResources() {
  try {
    // eslint-disable-next-line global-require
    const sdk = require("deskline-hubspot");
    if (Array.isArray(sdk.RESOURCES) && sdk.RESOURCES.length > 0) {
      return sdk.RESOURCES.map((entry) => entry.resource);
    }
  } catch {
    // SDK not built yet; the fallback list above is the same resources.
  }
  return [...FALLBACK_RESOURCES];
}

const WRITE_TOOLS = new Set([
  "hubspot_create_record",
  "hubspot_update_record",
  "hubspot_void_record",
  "hubspot_delete_record",
  "hubspot_batch_records",
]);

function buildTools(resources) {
  const resource = {
    type: "string",
    enum: resources,
    description: "HubSpot resource, by its API name.",
  };
  const recordId = { type: "string", description: "The record's ID." };
  return [
    {
      name: "hubspot_list_records",
      description:
        "List one page of HubSpot records of a given resource through Deskline, in real time. Returns the page plus its next cursor.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          limit: { type: "number", description: "Page size." },
          cursor: { type: "string", description: "Cursor from a previous page." },
        },
        required: ["resource"],
      },
    },
    {
      name: "hubspot_get_record",
      description: "Get one HubSpot record by ID.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "hubspot_create_record",
      description:
        "Create a HubSpot record. The data object carries the record's fields.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          data: { type: "object", description: "Fields for the new record." },
        },
        required: ["resource", "data"],
      },
    },
    {
      name: "hubspot_update_record",
      description:
        "Update a HubSpot record. The data object carries the fields to change.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          recordId,
          data: { type: "object", description: "Fields to change." },
        },
        required: ["resource", "recordId", "data"],
      },
    },
    {
      name: "hubspot_void_record",
      description: "Void a HubSpot record, where HubSpot supports voiding that resource.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "hubspot_delete_record",
      description:
        "Delete a HubSpot record. Needs a delete-scoped Deskline API key; the server sends the required confirmation.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "hubspot_batch_records",
      description:
        "Apply one operation to many HubSpot records of one resource in a single call.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          records: { type: "array", items: { type: "object" }, description: "The records to apply the operation to." },
          itemOperation: { type: "string", enum: ["create", "update", "delete"], description: "The operation to apply to each record." },
        },
        required: ["resource", "records"],
      },
    }
  ];
}

module.exports = { buildTools, getResources, WRITE_TOOLS, FALLBACK_RESOURCES };
