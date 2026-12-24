import { createClient } from 'npm:@supabase/supabase-js@2'
import { createDeleteAccountHandler } from './handler.ts'

Deno.serve(
  createDeleteAccountHandler({
    getEnv: (name) => Deno.env.get(name),
    createClient: (url, key, options) => createClient(url, key, options),
  }),
)
