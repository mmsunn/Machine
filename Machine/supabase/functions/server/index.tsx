import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Machine inventory interface
interface Machine {
  id: string;
  machineNumber: string;
  location: string;
  description: string;
  paymentSystem: string;
  otherDetails: string;
  type: string;
  color: string;
  mapLink: string;
}

// Health check endpoint
app.get("/make-server-21f0ab75/health", (c) => {
  return c.json({ status: "ok" });
});

// Get all machines
app.get("/make-server-21f0ab75/machines", async (c) => {
  try {
    const machines = await kv.getByPrefix("machine:");
    return c.json({ machines: machines || [] });
  } catch (error) {
    console.error("Error fetching machines:", error);
    return c.json({ error: "Failed to fetch machines", details: String(error) }, 500);
  }
});

// Add a new machine
app.post("/make-server-21f0ab75/machines", async (c) => {
  try {
    const machine: Machine = await c.req.json();
    
    if (!machine.id) {
      return c.json({ error: "Machine ID is required" }, 400);
    }
    
    const key = `machine:${machine.id}`;
    await kv.set(key, machine);
    
    return c.json({ success: true, machine });
  } catch (error) {
    console.error("Error adding machine:", error);
    return c.json({ error: "Failed to add machine", details: String(error) }, 500);
  }
});

// Update a machine
app.put("/make-server-21f0ab75/machines/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const machine: Machine = await c.req.json();
    
    const key = `machine:${id}`;
    await kv.set(key, machine);
    
    return c.json({ success: true, machine });
  } catch (error) {
    console.error("Error updating machine:", error);
    return c.json({ error: "Failed to update machine", details: String(error) }, 500);
  }
});

// Delete a machine
app.delete("/make-server-21f0ab75/machines/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const key = `machine:${id}`;
    
    await kv.del(key);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting machine:", error);
    return c.json({ error: "Failed to delete machine", details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);