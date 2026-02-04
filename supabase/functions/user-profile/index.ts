import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.0'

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
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the user from the JWT
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return await handleGetProfile(supabaseClient, user.id)
      case 'POST':
      case 'PUT':
        return await handleUpsertProfile(supabaseClient, user.id, req)
      case 'DELETE':
        return await handleDeleteProfile(supabaseClient, user.id)
      default:
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
  } catch (error) {
    console.error('Error in user-profile function:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

async function handleGetProfile(supabaseClient: any, userId: string) {
  const { data: profile, error } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error && error.code === 'PGRST116') {
    // Profile doesn't exist yet, return empty profile
    return new Response(JSON.stringify({ 
      profile: {
        id: userId,
        target_score: 6.5,
        english_level: 'intermediate',
        learning_style: 'visual',
        study_frequency: 'weekly',
        interests: [],
        personality_traits: []
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (error) {
    throw error
  }

  return new Response(JSON.stringify({ profile }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

async function handleUpsertProfile(supabaseClient: any, userId: string, req: Request) {
  const body = await req.json()
  const { profile } = body

  if (!profile) {
    return new Response(JSON.stringify({ error: 'Profile data is required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Ensure the profile belongs to the authenticated user
  const profileData = {
    ...profile,
    id: userId,
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabaseClient
    .from('profiles')
    .upsert(profileData, { onConflict: 'id' })
    .select()
    .single()

  if (error) {
    throw error
  }

  return new Response(JSON.stringify({ profile: data }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

async function handleDeleteProfile(supabaseClient: any, userId: string) {
  const { error } = await supabaseClient
    .from('profiles')
    .delete()
    .eq('id', userId)

  if (error) {
    throw error
  }

  return new Response(JSON.stringify({ message: 'Profile deleted successfully' }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}