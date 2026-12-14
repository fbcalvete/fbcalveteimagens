// Configuração pública do Supabase (a chave "anon" é pública por desenho;
// a segurança vem das políticas RLS e da lista de acesso no banco).
// Os dados ficam no schema "gestao" do projeto Nico.
window.APP_CONFIG = {
  SUPABASE_URL: "https://lyuwldmlgpdyexrvmqvl.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx5dXdsZG1sZ3BkeWV4cnZtcXZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDAyMjQsImV4cCI6MjEwMDQ3NjIyNH0.iEGqdUz7-WoULpAbQ_lp-zHjNR_s97-HJtugPRmon3Q",
  SCHEMA: "gestao",
  BUCKET: "gestao-anexos",
  // Chave pública do Google Maps (Maps JavaScript API + Geocoding API). A proteção vem da restrição por domínio no Google Cloud.
  GOOGLE_MAPS_KEY: "AIzaSyAysjFfXSE-FXu1ajtmWoSScAB4WRGDgIE"
};
