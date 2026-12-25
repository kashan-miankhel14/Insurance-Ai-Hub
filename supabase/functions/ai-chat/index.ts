import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

type Company = {
  company_name: string;
  company_description: string | null;
  company_insurance_types: Array<{
    insurance_types: { name: string } | null;
  }>;
};

// A consistent system prompt used for all AI providers
const getSystemPrompt = (context: string) => `You are an expert insurance advisor for the Insurance AI Hub platform. 

Your role is to:
- Provide accurate, helpful information about insurance types (health, auto, home, life)
- Guide users to the right insurance products and companies
- Answer questions about insurance coverage, claims, and policies
- Help users understand insurance terminology and concepts
- Recommend when users should contact specific insurance companies for quotes

${context}

**IMPORTANT RULE:** If the user's query is about a specific company and that company is NOT in the 'Relevant Companies' context provided above, you MUST clearly state that you do not have information about that specific company. Do NOT invent information.

Keep your responses concise and informative.`;

// Helper function to call any OpenAI-compatible API
const callAIProvider = async (
  url: string, 
  apiKey: string, 
  model: string, 
  messages: ChatMessage[],
  providerName: string,
  context: string
) => {
  console.log(`Attempting to use ${providerName} with model: ${model}`);
  
  const response = await fetch(url, {
      method: 'POST',
      headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
      },
      body: JSON.stringify({
      model,
        messages: [
        { role: "system", content: getSystemPrompt(context) },
          ...messages
        ],
      max_tokens: 1000
    })
    });

    if (!response.ok) {
    const errorText = await response.text();
    console.error(`${providerName} API Error:`, errorText);
    throw new Error(`${providerName} API returned error: ${response.status}`);
    }

    const data = await response.json();
  return data.choices[0].message.content;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create a Supabase client with the Auth context of the logged-in user.
    const supabaseClient = createClient(
      // Supabase API URL - env var populated by Supabase CLI.
      Deno.env.get('SUPABASE_URL') ?? '',
      // Supabase API ANON KEY - env var populated by Supabase CLI.
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      // Create client with Auth context of the user that called the function.
      // This way your row-level-security (RLS) policies are applied.
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // Parse the request
    const { messages } = await req.json() as { messages: ChatMessage[] };

    // 1. --- Retrieval Step ---
    // Get the last user message to use as the query
    const userQuery = messages[messages.length - 1].content;
    let companyContext = "";

    // A simple list of "stop words" to filter out from the user's query
    const stopWords = new Set(['a', 'an', 'the', 'is', 'in', 'it', 'of', 'for', 'on', 'with', 'tell', 'me', 'about', 'can', 'you']);
    // Process the user's query to get meaningful keywords
    const keywords = userQuery.toLowerCase().split(/\s+/).filter(word => !stopWords.has(word) && word.length > 2);

    if (keywords.length > 0) {
      // Find company profiles that match the keywords in the user's query
      const searchString = keywords.join(' | '); // Format for PostgreSQL full-text search
      const { data: companies, error: companiesError } = await supabaseClient
        .from('company_profiles')
        .select(`
          company_name,
          company_description,
          company_insurance_types (
            insurance_types ( name )
          )
        `)
        .eq('status', 'approved')
        .or(`company_name.ilike.%${keywords[0]}%,company_description.ilike.%${keywords[0]}%`) // Fallback for single keyword
        .or(keywords.map(kw => `company_name.ilike.%${kw}%`).join(','))
        .limit(5);

      if (companiesError) {
        console.error("Error fetching companies:", companiesError);
        // Don't throw, just proceed without company context
      }

      if (companies && companies.length > 0) {
        console.log(`Found ${companies.length} relevant companies.`);
        // Format the retrieved company data into a string for the AI prompt
        const relevantCompanies = companies as Company[];
        companyContext = `
Here is a list of relevant, approved insurance companies from our platform that may be related to the user's query. Please use this information to inform your response and recommend a specific company if it is highly relevant.

Relevant Companies:
${relevantCompanies.map(c => `
- Company Name: ${c.company_name}
  Description: ${c.company_description}
  Services Offered: ${c.company_insurance_types.map(cit => cit.insurance_types?.name).filter(Boolean).join(', ')}
`).join('')}
`;
      } else {
        console.log("No relevant companies found for the query.");
      }
    }
    
    let assistantMessage = null;
    let providerUsed = null;
    
    // 1. Try OpenAI first (if configured)
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (openAIApiKey) {
      try {
        assistantMessage = await callAIProvider(
          'https://api.openai.com/v1/chat/completions',
          openAIApiKey,
          'gpt-4o-mini', // Use a current OpenAI model
          messages,
          'OpenAI',
          companyContext
        );
        providerUsed = 'OpenAI';
        console.log('Successfully used OpenAI');
      } catch (error) {
        console.warn('OpenAI failed, falling back to Groq:', error.message);
      }
    } else {
      console.log('OpenAI key not configured, skipping primary provider');
    }
    
    // 2. Try Groq as fallback
    if (!assistantMessage) {
      const groqApiKey = Deno.env.get('GROQ_API_KEY');
      if (!groqApiKey) {
        throw new Error('Neither OPENAI_API_KEY nor GROQ_API_KEY is configured');
      }
      
      assistantMessage = await callAIProvider(
        'https://api.groq.com/openai/v1/chat/completions',
        groqApiKey,
        'llama-3.1-8b-instant', // Current Groq model
        messages,
        'Groq',
        companyContext
      );
      providerUsed = 'Groq';
      console.log('Successfully used Groq');
    }
    
    // Log which provider was used
    console.log(`AI response generated using ${providerUsed}`);

    // Return the response
    return new Response(JSON.stringify({ 
      message: assistantMessage,
      provider: providerUsed // Optional: tell the client which provider was used
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error in function:', error);
    
    // Return a user-friendly error message
    return new Response(JSON.stringify({ 
      error: `AI service unavailable: ${error.message}`
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
