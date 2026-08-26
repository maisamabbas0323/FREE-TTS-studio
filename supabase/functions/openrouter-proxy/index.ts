import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");
const TEXT_API_KEY = Deno.env.get("TEXT_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { endpoint, body } = await req.json();

    if (!endpoint || !body) {
      return new Response(
        JSON.stringify({ error: "Missing endpoint or body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const allowedEndpoints = ["/audio/speech", "/chat/completions"];
    if (!allowedEndpoints.includes(endpoint)) {
      return new Response(
        JSON.stringify({ error: `Endpoint ${endpoint} is not allowed` }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const isOpenAiChat = endpoint === "/chat/completions";

    const apiKey = isOpenAiChat ? TEXT_API_KEY : OPENROUTER_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: `Server misconfiguration: ${isOpenAiChat ? 'TEXT_API_KEY' : 'OPENROUTER_API_KEY'} secret is not set in Supabase.` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof body !== 'object') {
      return new Response(
        JSON.stringify({ error: "Request body must be a JSON object" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://free-tts-studio.app",
      "X-Title": "FREE-TTS studio",
    };

    const response = await fetch(`https://openrouter.ai/api/v1${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (isOpenAiChat) {
      const data = await response.json();
      return new Response(JSON.stringify(data), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!response.ok) {
      let errorMsg = `OpenRouter error (HTTP ${response.status})`;
      try {
        const errData = await response.json();
        if (errData?.error?.message) errorMsg = errData.error.message;
      } catch {
        try {
          const errText = await response.text();
          if (errText) errorMsg = errText.substring(0, 200);
        } catch {
          // Ignore
        }
      }
      return new Response(JSON.stringify({ error: errorMsg }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const buffer = await response.arrayBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": contentType,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
