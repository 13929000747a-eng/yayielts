import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { adminKey } = await req.json()

    // In a real implementation, you might want to:
    // 1. Check against a secure admin_keys table in Supabase
    // 2. Use environment variables for admin keys
    // 3. Implement rate limiting
    // 4. Log admin access attempts
    
    const VALID_ADMIN_KEYS = [
      'duckielts2024',
      // Add more admin keys as needed
    ]

    if (VALID_ADMIN_KEYS.includes(adminKey)) {
      // Generate a simple admin token (in production, use JWT)
      const adminToken = btoa(JSON.stringify({
        isAdmin: true,
        timestamp: Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      }))

      return new Response(
        JSON.stringify({ 
          success: true, 
          isAdmin: true,
          adminToken 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    } else {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid admin key' 
        }),
        { 
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
  } catch (error) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})